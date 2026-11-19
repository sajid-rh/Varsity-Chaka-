# Varsity Chaka — Task 01D: Rider Verification System Deep Audit & Implementation Roadmap

**Document Reference:** `docs/task_01d_rider_verification_audit.md`  
**Audit Scope:** Phase 4 — Rider Verification System (Backend, Storage, Admin Cockpit, Security, Frontend)  
**Execution Mode:** Strict Read-Only Audit (Zero Code Alterations, Zero Database Mutations)  
**Date:** November 17, 2026  
**Auditor:** Antigravity Agentic Systems Core  
**Database State:** SQLite (`varsity_chaka.db`), Revision `0004_sync_extended_columns (head)`  
**Backend Status:** FastAPI (`127.0.0.1:8000`), Operational & Healthy  

---

## Executive Summary

Phase 4 of **Varsity Chaka** is designed to establish an enterprise-grade trust and safety perimeter by vetting university student motorcycle riders. Its mission is to ensure that every student who offers a ride holds an authentic Bangladesh Road Transport Authority (BRTA) driving license, has verified university credentials, rides an authorized and roadworthy motorcycle, adheres to strict 1:1 passenger capacity rules, and carries two helmets for mandatory rider and passenger safety.

This comprehensive audit investigated the actual existing codebase across all backend endpoints, services, data models, file handling mechanisms, admin review workflows, security boundaries, and frontend user interfaces.

### Core Audit Verdict

| Functional Area | Status | Critical Findings |
|---|---|---|
| **Rider Application API** | **Partial & Insecure** | `POST /api/v1/users/apply-rider` takes text-only inputs and immediately sets `rider_verification_status = "approved"` and `is_rider = True`. It bypasses review entirely and auto-provisions rider privileges. |
| **Document Storage & File Upload** | **Missing (0%)** | Zero file upload handlers exist. No `UploadFile`, no multipart parsing, no upload directory, no document verification models, and no MIME or file size validation. |
| **Motorcycle Management** | **Partial & Unvetted** | `POST /api/v1/motorcycles` automatically defaults `is_verified = True`. There is no vehicle document upload (registration certificate / blue book / tax token) and no admin approval flow. |
| **Admin Review Workflow** | **Partial & Disconnected** | `PATCH /admin/users/{id}/verify-rider` exists in the backend but is disconnected from the main verification center. Rejection does not revoke `is_rider` or save rejection reasons to user profiles. |
| **Expiry & Lifecycle Management** | **Missing (0%)** | `driving_license_expiry` is stored as an unvalidated string. There is no automated expiry calculation, no scheduled warning, and no gate blocking expired licenses during ride creation. |
| **Frontend Rider Application** | **Incomplete UI** | `BecomeRider.js` captures text fields only, lacks document uploaders, lacks pending/rejected status handling, and redirects immediately to offer rides. |
| **Admin Cockpit UI** | **Placeholder State** | `AdminVerification.js` and `AdminRidersPassengers.js` display static placeholder notices ("Scheduled for Phase 4") without approval/rejection action buttons. |

---

## 1. Backend Architecture & API Audit

### 1.1 Existing Rider Application Endpoint

**Endpoint:** `POST /api/v1/users/apply-rider` (`backend/app/api/v1/endpoints/users.py:88-134`)

```python
@router.post("/apply-rider", response_model=UserResponse, summary="Apply for Rider Status")
def apply_for_rider_status(
    app_in: RiderApplyRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_user.driving_license_number = app_in.driving_license_number.strip()
    current_user.driving_license_expiry = app_in.driving_license_expiry.strip()
    current_user.rider_verification_status = "approved"  # <-- CRITICAL FLAW
    current_user.is_rider = True                        # <-- CRITICAL FLAW
    ...
    new_bike = Motorcycle(
        ...,
        is_verified=True,                               # <-- CRITICAL FLAW
    )
```

#### Deficiencies Identified:
1. **Instant Auto-Approval Vulnerability:** Any student account can submit arbitrary strings and instantly gain approved rider privileges without human or automated administrative verification.
2. **No Document Payload:** `RiderApplyRequest` accepts only text fields (`driving_license_number`, `driving_license_expiry`, `motorcycle_brand`, `motorcycle_model`, `license_plate`, `motorcycle_color`, `motorcycle_cc`). No scanned documents, photos, or digital files can be attached.
3. **No Pending Queue State:** The application status never enters `"pending"`. As a result, the admin verification queue cannot populate applicants through the standard workflow.
4. **Missing Audit Logging:** No entry is written to `activity_logs` when a student applies for rider status. Only a local user `Notification` is created.
5. **No Re-Application Support:** If a user was previously rejected, the endpoint lacks logic to clear previous rejection notes or transition from `"rejected"` to `"pending"`.

---

### 1.2 Motorcycle Management Endpoints

**File:** `backend/app/api/v1/endpoints/motorcycles.py`

| Endpoint | Method | Role / Capability | Implementation State & Vulnerabilities |
|---|---|---|---|
| `/api/v1/motorcycles` | `GET` | List user motorcycles | Genuinely implemented. Filters by `current_user.id`. |
| `/api/v1/motorcycles` | `POST` | Register motorcycle | **Flawed:** Lines 63–64 set `is_verified=True` immediately upon creation. No vehicle registration paper or tax token upload exists. |
| `/api/v1/motorcycles/{id}` | `PUT` | Update motorcycle | Implemented for metadata. Does not reset verification if license plate changes. |
| `/api/v1/motorcycles/{id}/activate` | `POST` | Set active primary bike | Genuinely implemented. Switches active flag among user's fleet. |
| `/api/v1/motorcycles/{id}` | `DELETE` | Delete motorcycle | Implemented. Does not prevent deletion if active rides exist. |

#### Deficiencies Identified:
1. **Unvetted Vehicle Access:** A student can register any vehicle plate and start offering rides immediately because `is_verified` defaults to `True`.
2. **Missing Admin Vehicle Approval Endpoint:** There is no dedicated administrative endpoint (`PATCH /api/v1/admin/motorcycles/{id}/verify`) to review, approve, or reject vehicle registration papers.

---

### 1.3 Admin Verification Services & Endpoints

**File:** `backend/app/services/admin_service.py` & `backend/app/api/v1/endpoints/admin.py`

#### 1. `review_rider_verification` (`admin_service.py:697-750`)
- **Endpoint:** `PATCH /api/v1/admin/users/{user_id}/verify-rider`
- **Payload:** `AdminRiderVerificationAction(status="approved" | "rejected", note=Optional[str])`
- **Flaws Identified:**
  - **Incomplete Rejection Logic:** When `status == "rejected"`, `user.rider_verification_status` is set to `"rejected"`, but `user.is_rider` is **not** reset to `False`! If the user was already marked as a rider, they retain rider access in parts of the application.
  - **Rejection Reason Lost to User:** The administrator's `note` is written only into the platform `activity_logs` table. No column exists on the `User` model to hold `rejection_reason`. When the student logs in, they cannot see why their verification failed.
  - **Motorcycle Desynchronization:** Approving or rejecting a rider does not update the verification state of the rider's registered motorcycles.
  - **Tenant Boundary Leakage:** `review_rider_verification` does not verify whether a `university_admin` belongs to the same `university_id` as the student being audited. A university admin from DIU can modify verification statuses for students at BRACU or DU.

#### 2. `get_verification_summary` (`admin_service.py:1200-1256`)
- **Endpoint:** `GET /api/v1/admin/verification/summary`
- **Metrics Computed:** `total_users`, `verified_students`, `pending_email_verifications`, `registered_riders`, `pending_rider_documents`, `verified_riders`.
- **Finding:** `pending_rider_documents` is computed via `select(count).where(User.rider_verification_status == "pending")`. Because `apply-rider` immediately approves riders, this count is perpetually `0` in production.

---

### 1.4 Trip Creation Safeguards & License Enforcement

**File:** `backend/app/api/v1/endpoints/rides.py:146-200` (`offer_ride`)

```python
# 1. Verification Check: Only verified campus riders
if not current_user.is_rider or current_user.rider_verification_status != "approved":
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Only verified campus riders can offer a ride. Please apply or complete your rider verification first.",
    )
```

#### Deficiencies Identified:
1. **No License Expiry Verification:** The ride creation endpoint does not check `current_user.driving_license_expiry`. A rider with an expired license can continue to offer rides indefinitely.
2. **No Motorcycle Verification Check:** The endpoint checks whether the motorcycle is active (`bike.is_active`), but completely ignores `bike.is_verified`. An unverified vehicle can be scheduled on public campus corridors.

---

## 2. Document Verification & Storage Audit

### 2.1 File Upload & Storage Infrastructure

A comprehensive search of the codebase for `UploadFile`, `File(...)`, `multipart/form-data`, and file storage paths confirmed:

| Document Type | Model Field | Upload Endpoint | Storage Path | Verification Status |
|---|---|---|---|---|
| **Driving License (Front)** | **None** | **Missing** | **None** | Unimplemented |
| **Driving License (Back)** | **None** | **Missing** | **None** | Unimplemented |
| **Student ID Card Photo** | **None** | **Missing** | **None** | Unimplemented |
| **BRTA Registration Certificate** | **None** | **Missing** | **None** | Unimplemented |
| **Motorcycle Tax Token / Fitness** | **None** | **Missing** | **None** | Unimplemented |

#### Key Technical Observations:
1. **Zero Multipart Handlers:** No FastAPI endpoint in `backend/app/` imports `UploadFile` or `File`.
2. **Missing Static Files Mount:** `FastAPI` in `app/main.py` has no static file mounts (`StaticFiles`) for documents or media.
3. **No File Sanitization Routines:** There are no utility functions for filename sanitization, UUID file name generation, path traversal defense, file type verification (magic number sniffing), or payload size validation.

---

## 3. Admin Review & Lifecycle Workflow Audit

### 3.1 Verification State Machine Analysis

The current state machine for `rider_verification_status` exhibits serious gaps:

```mermaid
stateDiagram-v2
    [*] --> unverified : User Registration
    unverified --> approved : apply-rider (Instant Auto-Approval Bug)
    unverified --> pending : Intended Phase 4 Design (Currently Missing)
    pending --> approved : Admin Approval via PATCH /verify-rider
    pending --> rejected : Admin Rejection (Note lost, is_rider not reset)
    rejected --> pending : Re-application (Currently Unsupported)
    approved --> suspended : Admin Status Revocation (Currently Missing)
```

### 3.2 Audit Findings in Admin Cockpits

1. **Missing Pending Rider View:**
   - In `AdminVerification.js:401-414`, the `Riders` view displays a disclaimer banner stating:
     > *"Phase 4 Rider Verification Architecture: In accordance with project phasing, driving license upload, BRTA motorcycle registration auditing, and helmet adherence verification pipelines will be introduced in Phase 4."*
   - There are no action buttons, document inspection links, or review modals.
2. **Broken Filtering in Admin Riders Page:**
   - In `AdminRidersPassengers.js:196`, the `"pending"` subpage filters users using:
     ```javascript
     if (subpage === "pending") riders = riders.filter((u) => !u.is_email_verified);
     ```
     It filters by **email verification** rather than `rider_verification_status === "pending"`.
3. **Dashboard Quick-Inspect Limitations:**
   - In `AdminDashboard.js:1704-1709`, inspect buttons for `btn-approve-rider` and `btn-reject-rider` are rendered only when `user.rider_verification_status === "pending"`. Because applications never stay pending, this UI is never triggered.
   - The inspect modal displays only two text strings: license number and expiry date.

---

## 4. Security, Access Control & Privacy Audit

### 4.1 Document Access Control (PII Protection)

Driving licenses, national IDs, and vehicle ownership documents are sensitive Personal Identifiable Information (PII). When document uploads are implemented:

- **Public Static Hosting Risk:** Storing uploaded files in a publicly mounted directory (e.g. `app.mount("/static/uploads", ...)`) without authentication would allow any person or web crawler to enumerate and download student driving licenses.
- **Mandatory Control:** Document files must be stored in a private directory outside web roots (e.g. `backend/uploads/documents/`) and served strictly through an authenticated, authorization-checked API endpoint (`GET /api/v1/documents/{doc_id}`).
- **Access Rule:** An uploaded document must only be retrievable by:
  1. The authenticated user who owns the document.
  2. A verified platform administrator (`super_admin` or `university_admin` matching the user's institution).

### 4.2 MIME Spoofing & File Upload Vulnerabilities

Because file uploads have not yet been built, the system currently lacks:
- **Magic-Byte Sniffing:** Verifying file headers (`%PDF-`, `\xFF\xD8\xFF`, `\x89PNG`, `RIFF...WEBP`) rather than trusting user-submitted `Content-Type` headers or file extensions.
- **Filename Sanitization:** Uploaded files must be renamed to cryptographically random UUIDs (`uuid4().hex + extension`) to prevent directory traversal (`../../etc/passwd`) and remote code execution vulnerabilities.
- **File Size Quotas:** Strict per-file ceiling (maximum 5 MB) to prevent denial-of-service (DoS) disk exhaustion attacks.

### 4.3 Multi-Tenant University Isolation

In `backend/app/services/admin_service.py`, several administrative endpoints fail to enforce tenant boundaries:
- `review_rider_verification` does not verify `current_admin.university_id == target_user.university_id` when `current_admin.role == UserRole.UNIVERSITY_ADMIN`.
- A university administrator from Daffodil International University (DIU) could maliciously or accidentally approve or reject rider documents for a student registered at another institution.

### 4.4 Audit Trail Completeness

| Platform Event | Currently Logged in `activity_logs`? | Severity / Gap |
|---|---|---|
| Rider Verification Approved by Admin | Yes (`rider_verification_approved`) | Properly recorded |
| Rider Verification Rejected by Admin | Yes (`rider_verification_rejected`) | Properly recorded |
| Student Submits Rider Application | **No** | High Gap: Missing submission timestamp and applicant audit record |
| Student Registers New Motorcycle | **No** | Medium Gap: Missing vehicle addition audit trail |
| Admin Revokes / Suspends Rider Privilege | **No** | High Gap: No dedicated revocation action or log |
| Rider License Reaches Expiry Date | **No** | Medium Gap: No automated expiry notification or audit event |

---

## 5. Frontend UI/UX Flow Audit

### 5.1 "Become a Rider" Flow (`frontend/src/pages/BecomeRider.js`)

1. **Form Layout:**
   - Step 1: Driving License Number & Expiry Date (Text input and HTML date picker).
   - Step 2: Motorcycle Brand, Model, License Plate, Color, Engine Capacity (CC).
   - Step 3: Safety Pledges (Checkboxes for 1:1 capacity, 2 helmets, fuel cost-sharing).
2. **Missing UI Capabilities:**
   - **No File Upload Component:** No dropzone, file selector, camera capture, or document preview for license front, license back, or student ID.
   - **No Status Handling:**
     - If the student has already applied and is `"pending"`, the page has no state for "Application Under Review".
     - If the student was `"rejected"`, the page does not display the rejection reason or offer a corrective re-upload flow.
     - The page only checks `user.is_rider`. If `true`, it shows "Already Verified" and links to `#/offer-ride`.
   - **Premature Redirect:** On submit, it sets `setAuth(null, data)` and immediately redirects the user to `#/offer-ride` after 1.5 seconds, cementing the false assumption of instant approval.

### 5.2 Motorcycle Fleet Management (`frontend/src/pages/Motorcycles.js`)

1. **Fleet Summary Grid:**
   - Shows "Total", "Verified", "Pending Review", and "Primary Motorcycle".
   - Because `is_verified` is forced to `True` in the backend, the "Pending Review" counter is always 0.
2. **Add Motorcycle Modal:**
   - Fields: Brand, Model, Year, Color, License Plate, Reg. No, CC, Active Checkbox.
   - Missing: Document upload field for vehicle registration paper or tax token scan.

### 5.3 Admin Verification Cockpit (`frontend/src/pages/admin/AdminVerification.js`)

1. **Sub-navigation Tabs:** Overview, Pending, Students, Riders, History, Rejected.
2. **Riders Tab:**
   - Contains a static notice banner explaining that Phase 4 document verification is scheduled.
   - Displays a table with columns: `Rider Name`, `Student ID`, `University Email`, `Email Verified`, `Document Verification`, `Seat Capacity`.
   - The `Document Verification` column displays a static badge: `"Scheduled for Phase 4"`.
   - There are **no action buttons** to review, approve, reject, or view credentials.
3. **Rejected Tab:**
   - Displays a hardcoded empty state: `"No Rejected Applications — All registrations currently on file adhere to the university domain whitelist policy."`
   - It does not query or display rejected riders.

---

## 6. Database Schema & Alembic Migration Impact Analysis

### 6.1 Current Schema State (Revision `0004`)

Currently, `User` and `Motorcycle` contain only basic text and boolean flags:

```sql
-- Existing User table fields (Phase 1–3)
User.rider_verification_status  VARCHAR(20) DEFAULT 'unverified'
User.driving_license_number     VARCHAR(100) NULL
User.driving_license_expiry     VARCHAR(50) NULL
User.student_id_verified        BOOLEAN DEFAULT 0
User.is_rider                   BOOLEAN DEFAULT 0

-- Existing Motorcycle table fields (Phase 2)
Motorcycle.registration_number  VARCHAR(50) NULL
Motorcycle.is_verified          BOOLEAN DEFAULT 1  -- Insecure default!
```

### 6.2 Required Schema Extension (Target Revision `0005`)

To support genuine document verification, admin auditing, and lifecycle management, the database schema must be extended via a formal Alembic migration (`0005_rider_verification_documents`):

#### 1. Table `users` Additions:
| Column Name | Type | Nullable | Default | Description |
|---|---|---|---|---|
| `license_front_url` | `VARCHAR(512)` | Yes | `NULL` | Relative path to verified driving license front scan |
| `license_back_url` | `VARCHAR(512)` | Yes | `NULL` | Relative path to verified driving license back scan |
| `student_id_card_url` | `VARCHAR(512)` | Yes | `NULL` | Relative path to student institutional ID photo |
| `rider_rejection_reason` | `VARCHAR(500)` | Yes | `NULL` | Administrator explanation if application is rejected |
| `rider_applied_at` | `DATETIME(timezone=True)` | Yes | `NULL` | Timestamp when rider application was submitted |
| `rider_verified_at` | `DATETIME(timezone=True)` | Yes | `NULL` | Timestamp when verification was approved/reviewed |

#### 2. Table `motorcycles` Additions & Modifications:
| Column Name | Type | Nullable | Default | Description |
|---|---|---|---|---|
| `registration_doc_url` | `VARCHAR(512)` | Yes | `NULL` | Relative path to BRTA registration paper / blue book photo |
| `motorcycle_photo_url` | `VARCHAR(512)` | Yes | `NULL` | Photo of the motorcycle with license plate visible |
| `rejection_reason` | `VARCHAR(500)` | Yes | `NULL` | Administrator vehicle rejection explanation |
| `is_verified` | `BOOLEAN` | No | `FALSE` | **Correction:** Default must be `False` until admin audits documents |

---

## 7. Prioritized Implementation Roadmap

The implementation of Phase 4: Rider Verification System is structured into **six distinct, sequential tasks**:

```mermaid
flowchart TD
    T1["TASK 01D-1: Document Storage Architecture & Schema Extension (Alembic 0005)"] --> T2["TASK 01D-2: Rider Application & Document Upload APIs"]
    T2 --> T3["TASK 01D-3: Admin Review Cockpit APIs & Multi-Tenant Authorization"]
    T3 --> T4["TASK 01D-4: Become a Rider Frontend UI & Document Upload Experience"]
    T4 --> T5["TASK 01D-5: Admin Verification Center & Rider Review Cockpit UI"]
    T5 --> T6["TASK 01D-6: Verification Expiry Management & Automated Safeguards"]
```

---

### Task 01D-1: Document Storage Architecture & Database Schema Extension
- **Objectives:**
  1. Create private local document storage directory structure: `backend/uploads/documents/licenses/`, `backend/uploads/documents/student_ids/`, `backend/uploads/documents/motorcycles/`.
  2. Implement secure storage utility (`backend/app/core/storage.py`):
     - UUID-based file renaming to prevent collisions and path traversal.
     - Extension whitelist: `.jpg`, `.jpeg`, `.png`, `.webp`, `.pdf`.
     - File magic-bytes validation using header signatures.
     - File size enforcement (max 5 MB).
  3. Create authenticated document streaming endpoint:
     - `GET /api/v1/documents/{category}/{filename}`
     - Enforces ownership or administrative role check before serving bytes.
  4. Author and apply Alembic migration `0005_rider_verification_documents` adding document path columns and changing `Motorcycle.is_verified` default to `False`.
- **Target Files:**
  - `backend/app/core/storage.py` (New)
  - `backend/app/models/user.py`
  - `backend/app/models/motorcycle.py`
  - `backend/alembic/versions/0005_rider_verification_documents.py` (New)
  - `backend/app/api/v1/endpoints/documents.py` (New)
  - `backend/app/api/v1/api.py`

---

### Task 01D-2: Rider Application & Document Upload APIs
- **Objectives:**
  1. Refactor `POST /api/v1/users/apply-rider` to accept multipart form data with document files (`license_front`, `license_back`, `student_id_card`) alongside vehicle metadata.
  2. Set initial status to `'pending'` (NOT `'approved'`) and `is_rider = False`.
  3. Set motorcycle `is_verified = False` and associate vehicle document upload.
  4. Support re-application if status was previously `'rejected'`.
  5. Emit audit event to `activity_logs` (`event_type="rider_application_submitted"`).
  6. Add unit and integration tests verifying application lifecycle, status gating, and file storage.
- **Target Files:**
  - `backend/app/api/v1/endpoints/users.py`
  - `backend/app/schemas/user.py`
  - `backend/app/api/v1/endpoints/motorcycles.py`
  - `backend/tests/test_rider_verification.py` (New)

---

### Task 01D-3: Admin Review Cockpit APIs & Multi-Tenant Authorization
- **Objectives:**
  1. Add dedicated endpoint `GET /api/v1/admin/verification/riders/queue` returning pending rider applications with document URLs, user details, and vehicle information.
  2. Enhance `review_rider_verification` in `admin_service.py`:
     - When approved: `rider_verification_status = "approved"`, `is_rider = True`, `rider_verified_at = now()`, primary motorcycle `is_verified = True`.
     - When rejected: `rider_verification_status = "rejected"`, `is_rider = False`, `rider_rejection_reason = note`.
     - Enforce `university_admin` tenant isolation (`current_admin.university_id == target_user.university_id`).
  3. Add administrative endpoint `POST /api/v1/admin/users/{user_id}/revoke-rider` to suspend rider privileges without deleting the user account.
  4. Enhance `POST /api/v1/rides` (`offer_ride`) to check driving license expiration and motorcycle verification status.
- **Target Files:**
  - `backend/app/api/v1/endpoints/admin.py`
  - `backend/app/services/admin_service.py`
  - `backend/app/api/v1/endpoints/rides.py`
  - `backend/app/schemas/admin.py`

---

### Task 01D-4: "Become a Rider" Frontend UI & Document Upload Experience
- **Objectives:**
  1. Redesign `frontend/src/pages/BecomeRider.js`:
     - Implement clean, responsive document upload zones with drag-and-drop, file type validation, and instant thumbnail preview for License Front, License Back, and Student ID.
     - Implement status-driven views:
       - **Unverified:** Multi-step guided application form.
       - **Pending Review:** Professional "Application Under Review" card displaying submitted details and estimated review timeline (24–48 hours).
       - **Rejected:** Alert banner with admin rejection note and an interactive "Update Documents & Re-apply" button.
       - **Approved:** Rider badge, quick access to Offer Ride, and Active Motorcycle manager.
  2. Update frontend authentication state management when application status changes.
- **Target Files:**
  - `frontend/src/pages/BecomeRider.js`
  - `frontend/src/utils/i18n.js` (Add English and Bengali translation keys for document verification)
  - `frontend/src/styles/main.css` (Add document dropzone styles)

---

### Task 01D-5: Admin Verification Center & Rider Review Cockpit UI
- **Objectives:**
  1. Upgrade `frontend/src/pages/admin/AdminVerification.js`:
     - Replace static Phase 4 notice with an active Rider Review Queue table.
     - Provide single-click "Review Documents" action triggering a modal inspection cockpit.
     - Inspection Cockpit Modal:
       - Side-by-side view: Applicant metadata vs high-resolution document scans.
       - Image modal with zoom, rotate, and full-screen preview.
       - Action buttons: "Approve Rider" (with confirmation) and "Reject Application" (requiring mandatory rejection reason input).
  2. Implement real data binding for `AdminVerification.js` "Rejected" tab showing rejected candidates, rejection reasons, and audit logs.
  3. Align `AdminRidersPassengers.js` "Pending" tab to filter accurately by `rider_verification_status === "pending"`.
- **Target Files:**
  - `frontend/src/pages/admin/AdminVerification.js`
  - `frontend/src/pages/admin/AdminRidersPassengers.js`
  - `frontend/src/services/adminService.js`

---

### Task 01D-6: Verification Expiry Management & Automated Safeguards
- **Objectives:**
  1. Implement automated license expiry evaluator in `backend/app/services/verification_service.py`:
     - Parse and validate `driving_license_expiry` against current UTC time.
     - Transition expired riders to `rider_verification_status = "expired"`, deactivate active ride offers, and send in-app notification.
  2. Add operational alert in `AdminService.get_alerts()` for licenses expiring within 30 days.
  3. Add expiry renewal prompt on student dashboard.
- **Target Files:**
  - `backend/app/services/verification_service.py` (New)
  - `backend/app/services/admin_service.py`
  - `frontend/src/pages/Dashboard.js`

---

## 8. Audit Findings Matrix & Action Checklist

| ID | Finding Description | Severity | Target Task | Remediation Action |
|---|---|---|---|---|
| **VET-01** | `apply-rider` immediately grants approved rider status | **Critical** | Task 01D-2 | Change initial status to `'pending'`, `is_rider = False` |
| **VET-02** | Zero document upload capability (licenses, vehicle papers) | **Critical** | Task 01D-1, 01D-2 | Add storage manager, upload endpoints, and multipart parsing |
| **VET-03** | Motorcycle `is_verified` defaults to `True` upon registration | **High** | Task 01D-1, 01D-2 | Change DB default to `False`, require vehicle document audit |
| **VET-04** | Admin rejection does not reset `is_rider` to `False` | **High** | Task 01D-3 | Update `review_rider_verification` logic in `admin_service.py` |
| **VET-05** | Admin rejection note is lost to the student | **High** | Task 01D-1, 01D-3 | Add `rider_rejection_reason` column to `User` and expose in API |
| **VET-06** | `offer_ride` allows rides with unverified bikes or expired licenses | **High** | Task 01D-3, 01D-6 | Add gate in `rides.py` checking expiry and `is_verified` |
| **VET-07** | `university_admin` can review riders from other universities | **Medium** | Task 01D-3 | Add tenant check: `current_admin.university_id == user.university_id` |
| **VET-08** | No document access authorization (potential PII leak) | **Critical** | Task 01D-1 | Serve documents only via authenticated endpoint with RBAC |
| **VET-09** | `AdminVerification.js` displays static Phase 4 placeholder | **Medium** | Task 01D-5 | Replace placeholder with real review queue and review modal |
| **VET-10** | `BecomeRider.js` lacks document pickers and status views | **High** | Task 01D-4 | Build dropzone UI and pending/rejected status handling |

---

## 9. Conclusion & Next Steps

This deep audit has established an evidence-based diagnosis of Phase 4: Rider Verification System. The system currently possesses foundational data fields and simulated workflows, but requires genuine document upload infrastructure, secure storage, rigorous state transition rules, and an interactive admin review cockpit to function as an enterprise-grade platform.

**Current Codebase State:** Completely untouched. All tests pass (31/31 backend tests, clean frontend build). Alembic revision is synchronized at `0004_sync_extended_columns`.

**Awaiting User Authorization:** Implementation will commence with **TASK 01D-1: Document Storage Architecture & Database Schema Extension (Alembic 0005)** upon approval.
