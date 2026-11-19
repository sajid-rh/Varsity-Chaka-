# TASK 01D-3: Admin Rider Verification & Approval Workflow Backend Report

**Project:** Varsity Chaka (ভার্সিটি চাকা)  
**Phase:** Phase 4 — Rider Verification System  
**Task:** TASK 01D-3 (Admin Rider Verification & Approval Workflow Backend)  
**Execution Date:** November 17, 2026  
**Status:** Completed & 100% Verified  
**Current Alembic Revision:** `0005_rider_verification_documents` (Head)

---

## 1. Executive Summary & Objective

In accordance with the approved Phase 4 Rider Verification Roadmap, **TASK 01D-3** has implemented the complete, multi-tenant administrative verification and approval workflow backend.

Previously:
- **TASK 01D-1** established the secure document storage foundation with strict file validation, UUID-based relative storage keys, and Alembic revision `0005_rider_verification_documents`.
- **TASK 01D-2** implemented the student-facing rider application and motorcycle document upload APIs (`POST /api/v1/users/apply-rider` and `POST /api/v1/motorcycles/{moto_id}/upload-document`), enforcing pending-by-default status.

**TASK 01D-3** completes the administrative lifecycle, enabling authorized Super Admins and University Admins to review pending rider applications, stream sensitive verification documents securely with strict access control, approve or reject rider applicants and motorcycles, and revoke existing rider privileges with automatic safety cancellations and historical data preservation.

---

## 2. Verification Architecture & Multi-Tenant Authorization Matrix

The verification subsystem strictly enforces tenant boundaries across all operational endpoints:

| Endpoint | Super Admin (`super_admin`) | University Admin (`university_admin`) | Student (`student`) / Passenger |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/admin/verification/riders/queue` | **Allowed** (Platform-wide or filtered by `university_id`) | **Allowed** (Strictly scoped to own university tenant) | **403 Forbidden** |
| `GET /api/v1/documents/{category}/{filename}` | **Allowed** (Any valid verification document) | **Allowed** (Documents belonging to students in own tenant only) | **Allowed ONLY for own documents**; other users: **403 Forbidden** |
| `PATCH /api/v1/admin/users/{user_id}/verify-rider` | **Allowed** (Any pending applicant across platform) | **Allowed** (Only pending applicants within own university) | **403 Forbidden** |
| `PATCH /api/v1/admin/users/{user_id}/reject-rider` | **Allowed** (Any pending applicant across platform) | **Allowed** (Only pending applicants within own university) | **403 Forbidden** |
| `POST /api/v1/admin/users/{user_id}/revoke-rider` | **Allowed** (Any approved rider across platform) | **Allowed** (Only approved riders within own university) | **403 Forbidden** |
| `PATCH /api/v1/admin/motorcycles/{moto_id}/verify` | **Allowed** (Any motorcycle across platform) | **Allowed** (Only motorcycles owned by students in own tenant) | **403 Forbidden** |
| `PATCH /api/v1/admin/motorcycles/{moto_id}/reject` | **Allowed** (Any motorcycle across platform) | **Allowed** (Only motorcycles owned by students in own tenant) | **403 Forbidden** |

---

## 3. Implemented API Endpoint Specifications

### 3.1 Admin Verification Queue
- **Route:** `GET /api/v1/admin/verification/riders/queue`
- **Query Parameters:**
  - `university_id` (Optional `int`): Super Admins can filter by specific campus. For University Admins, this parameter is forcibly overridden or validated against `current_user.university_id` (attempting to view another campus returns `403 Forbidden`).
  - `status_filter` (Optional `str`, default `"pending"`): Supports `"pending"`, `"approved"`, `"rejected"`, `"revoked"`, or `"all"`.
  - `search` (Optional `str`): Searches across student full name, email, student ID, and driving license number.
  - `skip` (`int`, default 0) & `limit` (`int`, default 20).
- **Response Structure (`AdminRiderQueueResponse`):**
  - `total`: Total matching records.
  - `page`: Current page number.
  - `limit`: Records per page.
  - `items`: List of `AdminRiderQueueItem` records containing:
    - Applicant identity: `id`, `full_name`, `email`, `student_id`, `department`, `batch`, `phone`, `gender`.
    - Tenant info: `university_id`, `university_name`, `university_slug`.
    - Verification state: `rider_verification_status`, `driving_license_number`, `driving_license_expiry`, `rider_applied_at`, `rider_verified_at`, `rider_rejection_reason`.
    - Document links: Clean secure streaming paths for `license_front`, `license_back`, `student_id_card`.
    - Associated motorcycles: List of owner's motorcycles with verification status, plate, registration number, and document streaming links.

### 3.2 Secure Document Streaming Endpoint
- **Route:** `GET /api/v1/documents/{category}/{filename}`
- **Security Protections:**
  1. **Category Whitelist:** Only `"licenses"`, `"student_ids"`, `"motorcycle_registrations"`, and `"motorcycle_photos"` are permitted.
  2. **Extension Whitelist:** Only `.jpg`, `.jpeg`, `.png`, and `.pdf` files are served.
  3. **Path Traversal Protection:** Resolved through `resolve_storage_path` which verifies that the resolved path is strictly contained within `settings.STORAGE_DIR`. Requests containing `..`, null bytes, or outside symlinks return `400 Bad Request`.
  4. **Strict Multi-Tenant & Ownership Authorization:**
     - A student can ONLY stream their own uploaded documents.
     - University Admins can ONLY stream documents belonging to students registered in their own university.
     - Super Admins can stream documents platform-wide.
     - Unrelated students or unauthorized users receive `403 Forbidden`.
  5. **Anti-Sniffing & Content Safety Headers:**
     - `X-Content-Type-Options: nosniff`
     - `Content-Disposition: inline; filename="{filename}"`
     - Correct MIME typing: `image/jpeg`, `image/png`, `application/pdf`. Executable or script execution is impossible.

### 3.3 Rider Approval Workflow
- **Route:** `PATCH /api/v1/admin/users/{user_id}/verify-rider`
- **Validation & Guards:**
  1. User must exist and belong to the admin's university tenant (or admin must be Super Admin).
  2. User's `rider_verification_status` must currently be `"pending"`. Non-pending users cannot be verified (`400 Bad Request`).
  3. Driving license expiry date must be in the future (`driving_license_expiry >= current_date`). Expired licenses are rejected with `400 Bad Request`.
  4. Physical existence of all mandatory documents (`license_front`, `license_back`, `student_id_card`) on disk is verified before approval. If missing from disk, approval fails with `400 Bad Request`.
  5. If the applicant submitted a motorcycle registration document, its physical presence on disk is verified.
- **State Mutations:**
  - `user.is_rider = True`
  - `user.rider_verification_status = "approved"`
  - `user.student_id_verified = True`
  - `user.rider_verified_at = utc_now`
  - `user.rider_rejection_reason = None`
  - Motorcycle (if registered) is marked `is_verified = True` and `is_active = True`.
- **Side Effects:**
  - Creates an in-app `Notification` alerting the student of successful verification.
  - Writes an immutable `ActivityLog` entry recording the reviewing admin's ID, action, and target user.

### 3.4 Rider Rejection Workflow
- **Route:** `PATCH /api/v1/admin/users/{user_id}/reject-rider`
- **Payload (`AdminRiderRejectionAction`):**
  - `rejection_reason`: Required string (minimum 5 characters).
- **Guards:**
  - Enforces tenant isolation.
  - Mandatory rejection reason must be supplied.
  - Documents remain safely stored on disk for administrative audit and appeal review (not deleted prematurely).
- **State Mutations:**
  - `user.is_rider = False`
  - `user.rider_verification_status = "rejected"`
  - `user.rider_rejection_reason = rejection_reason`
- **Side Effects:**
  - In-app `Notification` sent to the applicant with the clear rejection reason.
  - `ActivityLog` audit record generated.

### 3.5 Rider Revocation Workflow
- **Route:** `POST /api/v1/admin/users/{user_id}/revoke-rider`
- **Payload (`AdminRiderRevokeAction`):**
  - `reason`: Required string (minimum 5 characters).
- **Guards & Lifecycle Safety:**
  - User must currently have `is_rider == True` or `rider_verification_status == "approved"`.
  - Enforces tenant isolation.
  - **Active Ride Safety Cancellation:** Any active rides hosted by this rider with status `"active"` or `"pending"` are cancelled automatically (`ride.status = "cancelled"`).
  - **Historical Ride Preservation:** Completed and past rides remain intact for accounting, rating history, and audit compliance.
- **State Mutations:**
  - `user.is_rider = False`
  - `user.rider_verification_status = "revoked"`
  - `user.rider_rejection_reason = reason`
- **Side Effects:**
  - In-app `Notification` sent to user explaining revocation.
  - `ActivityLog` audit record generated.
  - User is immediately blocked from creating new rides (`POST /api/v1/rides` enforces `is_rider == True` and `status == "approved"`).

### 3.6 Motorcycle Verification & Rejection
- **Route:** `PATCH /api/v1/admin/motorcycles/{moto_id}/verify`
- **Route:** `PATCH /api/v1/admin/motorcycles/{moto_id}/reject`
- **Guards & Behavior:**
  - Enforces tenant isolation via motorcycle owner's `university_id`.
  - Approval checks physical existence of registration document if uploaded.
  - Rejection requires mandatory reason (minimum 5 characters).
  - Emits in-app `Notification` to motorcycle owner and records `ActivityLog`.

---

## 4. Code Changes & Architecture Cleanliness

The following backend files were updated or created:

1. **`backend/app/schemas/admin.py`**:
   - Added `AdminRiderRejectionAction`, `AdminRiderRevokeAction`, `AdminMotorcycleRejectionAction`, `AdminMotorcycleVerifyResponse`.
   - Added `AdminRiderQueueDocumentItem`, `AdminRiderQueueMotorcycleItem`, `AdminRiderQueueItem`, and `AdminRiderQueueResponse`.
   - Extended `AdminUserDetail` schema with rider verification fields (`rider_verification_status`, `driving_license_number`, `driving_license_expiry`, `student_id_verified`, `rider_applied_at`, `rider_verified_at`, `rider_rejection_reason`, `license_front_url`, `license_back_url`, `student_id_card_url`).

2. **`backend/app/services/admin_service.py`**:
   - Added `check_admin_tenant_access(current_user, target_university_id, action_name)` helper.
   - Implemented `get_rider_verification_queue`.
   - Implemented `verify_rider`, `reject_rider`, and `revoke_rider`.
   - Implemented `verify_motorcycle` and `reject_motorcycle`.
   - Preserved legacy `review_rider_verification` forwarding to `verify_rider`/`reject_rider` for 100% backward compatibility with `adminService.js`.

3. **`backend/app/api/v1/endpoints/admin.py`**:
   - Added route handlers for:
     - `GET /verification/riders/queue`
     - `PATCH /users/{user_id}/verify-rider`
     - `PATCH /users/{user_id}/reject-rider`
     - `POST /users/{user_id}/revoke-rider`
     - `PATCH /motorcycles/{moto_id}/verify`
     - `PATCH /motorcycles/{moto_id}/reject`

4. **`backend/app/api/v1/endpoints/documents.py` (New)**:
   - Dedicated secure document streaming router mounted at `/api/v1/documents`.
   - Implemented `GET /{category}/{filename}` with whitelist validations, traversal protection, owner/tenant authorization, and anti-sniff headers.

5. **`backend/app/core/storage.py`**:
   - Updated `resolve_storage_path` to resolve keys transparently whether prefixed with `"documents/"` or unprefixed (`"{category}/{uuid}.ext"`).

6. **`backend/app/api/v1/api.py`**:
   - Mounted `documents.router` with prefix `"/documents"`.

---

## 5. Automated Verification Results

### 5.1 Targeted Admin Verification Workflow Test Suite
File: `backend/tests/test_admin_verification_workflow.py`  
Test Count: **26 tests**  
Result: **26 PASSED in 80.53s (100% pass rate)**

```
tests/test_admin_verification_workflow.py::test_super_admin_queue_access_all_universities PASSED
tests/test_admin_verification_workflow.py::test_super_admin_queue_filter_by_university PASSED
tests/test_admin_verification_workflow.py::test_university_admin_queue_access_scoped_to_own_tenant PASSED
tests/test_admin_verification_workflow.py::test_university_admin_cross_tenant_queue_access_rejected PASSED
tests/test_admin_verification_workflow.py::test_unauthorized_student_queue_access_rejected PASSED
tests/test_admin_verification_workflow.py::test_unauthenticated_queue_access_rejected PASSED
tests/test_admin_verification_workflow.py::test_secure_document_streaming_by_applicant_owner PASSED
tests/test_admin_verification_workflow.py::test_secure_document_streaming_by_super_admin PASSED
tests/test_admin_verification_workflow.py::test_secure_document_streaming_by_university_admin_own_tenant PASSED
tests/test_admin_verification_workflow.py::test_secure_document_streaming_by_university_admin_cross_tenant_rejected PASSED
tests/test_admin_verification_workflow.py::test_secure_document_streaming_by_other_student_rejected PASSED
tests/test_admin_verification_workflow.py::test_secure_document_streaming_path_traversal_rejected PASSED
tests/test_admin_verification_workflow.py::test_secure_document_streaming_missing_file_returns_404 PASSED
tests/test_admin_verification_workflow.py::test_valid_rider_approval_workflow PASSED
tests/test_admin_verification_workflow.py::test_rider_approval_fails_if_not_pending PASSED
tests/test_admin_verification_workflow.py::test_rider_approval_fails_if_driving_license_expired PASSED
tests/test_admin_verification_workflow.py::test_rider_approval_fails_if_documents_missing_from_disk PASSED
tests/test_admin_verification_workflow.py::test_cross_tenant_rider_approval_rejected PASSED
tests/test_admin_verification_workflow.py::test_valid_rider_rejection_workflow PASSED
tests/test_admin_verification_workflow.py::test_rider_rejection_fails_without_mandatory_reason PASSED
tests/test_admin_verification_workflow.py::test_cross_tenant_rider_rejection_rejected PASSED
tests/test_admin_verification_workflow.py::test_valid_rider_revocation_workflow PASSED
tests/test_admin_verification_workflow.py::test_rider_revocation_fails_for_non_rider PASSED
tests/test_admin_verification_workflow.py::test_motorcycle_verification_approval PASSED
tests/test_admin_verification_workflow.py::test_motorcycle_verification_rejection PASSED
tests/test_admin_verification_workflow.py::test_cross_tenant_motorcycle_verification_rejected PASSED
```

### 5.2 Full Backend Regression Test Suite
Command: `pytest -v`  
Total Tests Collected: **93 items**  
Result: **93 PASSED in 124.76s (100% pass rate, 0 failures)**

- `tests/test_admin.py`: 10 passed
- `tests/test_admin_verification_workflow.py`: 26 passed
- `tests/test_api.py`: 6 passed
- `tests/test_auth.py`: 2 passed
- `tests/test_auth_security.py`: 7 passed
- `tests/test_fare_and_privacy.py`: 4 passed
- `tests/test_phase4.py`: 2 passed
- `tests/test_rider_verification_api.py`: 18 passed
- `tests/test_storage.py`: 18 passed

### 5.3 Frontend Build Status
Command: `npm --prefix frontend run build`  
Result: **Exit Code 0** (Vite v6.4.6 built production bundle cleanly in 1.03s, 0 syntax or compilation errors).

### 5.4 Live API Health Check
Endpoint: `GET http://127.0.0.1:8000/api/v1/health`  
Output:
```json
{
    "status": "healthy",
    "app": "Varsity Chaka API",
    "version": "1.0.0",
    "database": "connected",
    "timestamp": "2026-11-17T10:38:22.382331Z"
}
```

---

## 6. Scope Boundaries & Next Phase Readiness

- **Task Scope Strictly Maintained:** Only Task 01D-3 backend was implemented.
- **Frontend & UI Intact:** No frontend UI components (`BecomeRider.js`, `AdminRiderVerifications.js`, etc.) were created or modified during this task.
- **Database Schema Integrity:** Alembic migration revision remains at `0005_rider_verification_documents` (head). Zero database drift.
- **Ready for Task 01D-4:** The backend is now fully prepared to support **Task 01D-4: Frontend Become Rider Multi-Step Application Form Redesign** or **Task 01D-5: Admin Rider Verification Queue & Document Modal UI**.
