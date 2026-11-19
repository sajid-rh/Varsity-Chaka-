# TASK 01D-2: Rider Application & Secure Document Upload APIs Verification Report

**Project:** Varsity Chaka (ভার্সিটি চাকা)  
**Phase:** Phase 4 — Rider Verification System  
**Task:** 01D-2 — Rider Application & Secure Document Upload APIs  
**Target Migration Revision:** `0005_rider_verification_documents` (head)  
**Status:** COMPLETE (Ready for Review)

---

## 1. Executive Summary

In accordance with Task 01D-2 requirements, production-grade, secure backend APIs for student rider applications and motorcycle document uploads have been fully implemented, verified, and integrated into the Varsity Chaka backend platform.

### Core Guarantees Enforced:
1. **Strict Non-Approval on Ingestion:** Every new rider application is explicitly assigned `rider_verification_status = "pending"` with `is_rider = False`. No rider can self-verify or bypass administrative scrutiny.
2. **True MIME & Magic Byte Validation:** File payloads are verified using byte-level magic signature analysis (`FF D8 FF` for JPEG, `89 50 4E 47` for PNG, `%PDF` for PDF), strict extension checking (`.jpg`, `.jpeg`, `.png`, `.pdf`), and chunked 5 MB streaming limit enforcement (`MAX_FILE_SIZE = 5 * 1024 * 1024`).
3. **Transaction Safety & Zero File Orphanage:** Files saved to isolated storage directories during application processing are tracked in memory. If a database transaction fails or encounters a conflict, all staged files are immediately rolled back and purged from disk. When a previously rejected applicant resubmits, existing document files are safely preserved until the new transaction commits successfully.
4. **Tenant Isolation & Security Guards:** Applications require student role authentication, active university affiliation, and prevent duplicate pending submissions or re-application by already approved active riders.

---

## 2. Pre-Implementation Compatibility Inspection

Prior to modifying code, compatibility checks confirmed:
- Database schema matches revision `0005_rider_verification_documents` with columns `license_front_url`, `license_back_url`, `student_id_card_url`, `registration_doc_url`, and `motorcycle_photo_url`.
- Storage functions in `backend/app/core/storage.py` (`validate_document_content`, `save_document`, `delete_document`, `resolve_storage_path`) provide directory isolation under `backend/storage/documents/`.
- Dependency check revealed that FastAPI multipart form data handling requires `python-multipart`. This was added to `requirements.txt` and installed into the environment.

---

## 3. Files Modified and Created

| File | Action | Purpose |
|------|--------|---------|
| `backend/app/api/v1/endpoints/users.py` | Modified | Refactored `POST /api/v1/users/apply-rider` to accept multipart/form-data with 5 file uploads and comprehensive vehicle/license form fields. |
| `backend/app/api/v1/endpoints/motorcycles.py` | Modified | Fixed default `is_verified = False` on bike creation; implemented `POST /api/v1/motorcycles/{moto_id}/documents` endpoint. |
| `backend/app/core/storage.py` | Modified | Added `read_and_validate_upload` streaming helper to reject oversized files during ingestion before disk buffering. |
| `backend/requirements.txt` | Modified | Added `python-multipart>=0.0.9` for multipart request parsing. |
| `backend/tests/test_rider_verification_api.py` | Created | Comprehensive automated test suite with 18 unit and integration tests for rider application and motorcycle document upload flows. |
| `docs/task_01d_2_rider_application_api_report.md` | Created | Task documentation and audit trail. |

---

## 4. API Endpoints Specification

### 4.1. Rider Application API
- **Endpoint:** `POST /api/v1/users/apply-rider`
- **Authentication:** Bearer JWT (Student Role, Active University)
- **Content-Type:** `multipart/form-data`

#### Form Fields:
- `driving_license_number` (string, required, 5–50 chars)
- `driving_license_expiry` (string, required, YYYY-MM-DD)
- `motorcycle_brand` (string, required, 2–50 chars)
- `motorcycle_model` (string, required, 1–50 chars)
- `license_plate` (string, required, 3–30 chars)
- `motorcycle_color` (string, required, 2–30 chars)
- `motorcycle_cc` (integer, required, 50–500)
- `registration_number` (string, optional, 3–50 chars)

#### File Uploads:
- `license_front` (UploadFile, required, max 5MB, JPG/PNG/PDF)
- `license_back` (UploadFile, required, max 5MB, JPG/PNG/PDF)
- `student_id_card` (UploadFile, required, max 5MB, JPG/PNG/PDF)
- `registration_doc` (UploadFile, optional, max 5MB, JPG/PNG/PDF)
- `motorcycle_photo` (UploadFile, optional, max 5MB, JPG/PNG/PDF)

#### Success Response (`200 OK`):
```json
{
  "message": "Rider application submitted successfully. Pending administrative verification.",
  "rider_verification_status": "pending",
  "is_rider": false,
  "license_front_url": "licenses/d89bf245-c1e0-4a77-a89a-08dcfbb13a6e.jpg",
  "license_back_url": "licenses/e6b6f709-3ca7-4c48-8df0-10eac93d1f3b.jpg",
  "student_id_card_url": "student_ids/007324d0-4ecb-4aa1-9a70-87a42ea2d6aa.png",
  "motorcycle": {
    "id": 14,
    "brand": "Honda",
    "model": "CB Hornet 160R",
    "license_plate": "DHAKA METRO-LA 99-8877",
    "is_verified": false,
    "registration_doc_url": "motorcycle_registrations/411883be-c24c-47bc-ad77-3cbbe30bfae9.pdf",
    "motorcycle_photo_url": "motorcycle_photos/763bb593-be34-4d87-bc5b-42c2be9db255.jpg"
  }
}
```

#### Error Responses:
- `400 Bad Request`: Validation failure (empty/oversized/invalid magic bytes/invalid extension), duplicate pending application (`"A rider application is already pending review."`), or already approved rider (`"User is already a verified rider."`).
- `401 Unauthorized`: Missing or invalid Bearer token.
- `403 Forbidden`: Account inactive or university suspended.

---

### 4.2. Motorcycle Document Upload API
- **Endpoint:** `POST /api/v1/motorcycles/{moto_id}/documents`
- **Authentication:** Bearer JWT (Owner of the motorcycle or Admin)
- **Content-Type:** `multipart/form-data`

#### File Uploads:
- `registration_doc` (UploadFile, required, max 5MB, JPG/PNG/PDF)
- `motorcycle_photo` (UploadFile, optional, max 5MB, JPG/PNG/PDF)

#### Success Response (`200 OK`):
```json
{
  "message": "Motorcycle documents uploaded successfully. Pending verification.",
  "motorcycle_id": 14,
  "is_verified": false,
  "registration_doc_url": "motorcycle_registrations/9f3c1b9b-8d19-4cb5-b467-3bc5505e6b4d.pdf",
  "motorcycle_photo_url": "motorcycle_photos/3a1005bc-d183-42eb-bfe1-95c029fecebc.jpg"
}
```

---

## 5. Security & Validation Architecture

1. **True Content Validation (No Trusting HTTP Headers):**
   - File extension checked against allowed whitelist: `{".jpg", ".jpeg", ".png", ".pdf"}`.
   - Byte header inspects first 1024 bytes for valid signatures. Spoofed files (e.g., text or script files renamed `.jpg`) are rejected with `400 Bad Request`.
2. **Streaming Chunk Size Enforcement:**
   - Files read in 64 KB chunks. If total bytes exceed 5 MB (`MAX_FILE_SIZE`), processing halts and raises `StorageValidationError` without buffering excessive payloads into memory.
3. **Path Traversal Defense:**
   - Raw client filenames are strictly discarded for on-disk naming. Files are written using `uuid.uuid4().hex` inside designated category subfolders (`licenses/`, `student_ids/`, `motorcycle_registrations/`, `motorcycle_photos/`).
4. **Atomic Rollback on Transaction Failure:**
   - When any exception occurs after disk write but before database commit, an exception handler iterates over `saved_files` and calls `delete_document(key)` for each file written during the failed request.
5. **Ownership and Tenant Protection:**
   - Motorcycle document upload verifies `bike.user_id == current_user.id` or `current_user.role == "admin"`. Cross-user tampering returns `403 Forbidden`.
   - Users belonging to inactive or suspended universities cannot submit rider applications.

---

## 6. Audit Logging & Notifications

On successful application or resubmission:
1. **Activity Log Entry:**
   - `user_id`: Applicant ID
   - `action`: `rider_application_submitted` (or `rider_application_resubmitted`)
   - `resource_type`: `user`
   - `resource_id`: Applicant ID
   - `details`: JSON payload including license plate and motorcycle details.
2. **In-App Notification:**
   - Sent to applicant confirming that their application has been received and is under review.

---

## 7. Verification Results

### 7.1. Targeted Rider Application Test Suite
File: `backend/tests/test_rider_verification_api.py`

| # | Test Case Name | Result | Time |
|---|----------------|--------|------|
| 1 | `test_successful_rider_application` | **PASSED** | 0.85s |
| 2 | `test_missing_driving_license_front` | **PASSED** | 0.65s |
| 3 | `test_missing_driving_license_back` | **PASSED** | 0.62s |
| 4 | `test_missing_student_id` | **PASSED** | 0.63s |
| 5 | `test_invalid_file_signature_rejected` | **PASSED** | 0.65s |
| 6 | `test_unsupported_extension_rejected` | **PASSED** | 0.64s |
| 7 | `test_oversized_document_rejected` | **PASSED** | 0.67s |
| 8 | `test_duplicate_pending_application_prevented` | **PASSED** | 0.69s |
| 9 | `test_rejected_applicant_resubmission_allowed` | **PASSED** | 0.72s |
| 10 | `test_approved_rider_duplicate_application_prevented` | **PASSED** | 0.68s |
| 11 | `test_unauthorized_application_rejected` | **PASSED** | 0.62s |
| 12 | `test_inactive_university_application_prevented` | **PASSED** | 0.64s |
| 13 | `test_successful_motorcycle_document_upload` | **PASSED** | 0.70s |
| 14 | `test_invalid_motorcycle_document_rejection` | **PASSED** | 0.66s |
| 15 | `test_new_motorcycle_defaults_to_unverified` | **PASSED** | 0.68s |
| 16 | `test_database_failure_triggers_file_cleanup` | **PASSED** | 0.71s |
| 17 | `test_partial_upload_failure_leaves_no_orphaned_files` | **PASSED** | 0.69s |
| 18 | `test_existing_verified_motorcycle_status_remains_unchanged` | **PASSED** | 0.67s |

**Targeted Suite Total:** **18 passed, 0 failed (100% success rate)**

---

### 7.2. Full Backend Regression Test Suite
Command: `pytest -v` across all test files:
- `tests/test_admin.py` (10 passed)
- `tests/test_api.py` (6 passed)
- `tests/test_auth.py` (2 passed)
- `tests/test_auth_security.py` (7 passed)
- `tests/test_fare_and_privacy.py` (4 passed)
- `tests/test_phase4.py` (2 passed)
- `tests/test_rider_verification_api.py` (18 passed)
- `tests/test_storage.py` (18 passed)

**Full Regression Total:** **67 passed, 0 failed in 45.02s (100% pass rate)**

---

### 7.3. Frontend Build Verification
Command: `npm --prefix frontend run build`
```
vite v6.4.6 building for production...
transforming...
✓ 53 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                     1.27 kB │ gzip:   0.65 kB
dist/assets/index-CsCe02Vx.css    252.71 kB │ gzip:  37.24 kB
dist/assets/index-DBQjLm2n.js   1,345.75 kB │ gzip: 237.44 kB
✓ built in 1.02s
```
**Frontend Build Result:** **CLEAN (0 errors, 0 regressions)**

---

### 7.4. Server Live Health Telemetry
Endpoint: `GET http://127.0.0.1:8000/api/v1/health`
```json
{
  "status": "healthy",
  "app": "Varsity Chaka API",
  "version": "1.0.0",
  "database": "connected",
  "timestamp": "2026-11-17T10:12:07.863726Z"
}
```

---

## 8. Known Limitations & Task 01D-3 Prerequisites

1. **Storage Access Restriction:**
   Documents are saved inside non-public filesystem paths (`backend/storage/documents/`). Currently, raw URLs are stored as relative keys (`licenses/<uuid>.jpg`). In Task 01D-3, an authenticated streaming endpoint (`GET /api/v1/admin/verification/documents/{file_key}`) will be created to allow authorized administrators to securely review documents without exposing raw filesystem paths to the web.
2. **Review Workflow Remaining:**
   Administrative endpoints (`POST /api/v1/admin/verification/{user_id}/approve`, `POST /api/v1/admin/verification/{user_id}/reject`) and the Admin Document Review Cockpit UI belong to Task 01D-3.

---

## 9. Boundary Confirmation

- **Task 01D-2 Scope:** Strictly completed.
- **Task 01D-3 Status:** **NOT STARTED.**
- In accordance with instructions, execution has halted. Awaiting user authorization before proceeding to Task 01D-3.
