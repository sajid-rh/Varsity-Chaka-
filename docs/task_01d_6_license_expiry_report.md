# Varsity Chaka (ভার্সিটি চাকা) — Task 01D-6 Implementation Report
## Verification Expiry Management & Automated Safeguards

**Document Reference:** `docs/task_01d_6_license_expiry_report.md`  
**Phase:** Phase 4 — Rider Verification System  
**Task:** Task 01D-6 (Verification Expiry Management & Automated Safeguards)  
**Status:** COMPLETE & VERIFIED  
**Date:** November 17, 2026  
**Alembic Revision Head:** `0005_rider_verification_documents`  

---

## 1. Executive Summary

Task 01D-6 establishes automated safeguards, continuous license expiration tracking, operational ride gating, and administrative oversight across institutional tenants in Varsity Chaka. 

Prior to this task, expired BRTA driving licenses could theoretically offer rides if approved in the past, and unverified motorcycles could be chosen during ride creation. Task 01D-6 closes these compliance vulnerabilities by implementing deterministic server-side gates at trip creation, an expiry telemetry and scanning engine with anti-spam notification controls, and a reverification lifecycle allowing vetted riders to update expiring credentials without losing account continuity.

---

## 2. Core Safeguards Implemented

### 2.1 Server-Side Driving License Expiration Gating
- **Endpoint Enforced:** `POST /api/v1/rides` (`backend/app/api/v1/endpoints/rides.py`)
- **Evaluation Rule:** When an approved rider initiates a new ride, the system verifies:
  1. `user.is_rider` is `True` and `user.rider_verification_status` is `"approved"`.
  2. `user.driving_license_expiry` is populated and syntactically valid (`YYYY-MM-DD`).
  3. `exp_date < datetime.now(timezone.utc).date()`.
- **Enforcement Action:** If expired, the request is immediately rejected with `HTTP 400 Bad Request`:
  > *"Your driving license expired on YYYY-MM-DD. You cannot create new rides until you update and reverify your credentials."*
- **Integrity Guarantee:** Zero rides can be published with an expired license.

### 2.2 Server-Side Motorcycle Verification Gating
- **Endpoint Enforced:** `POST /api/v1/rides` (`backend/app/api/v1/endpoints/rides.py`)
- **Evaluation Rule:** When a motorcycle ID is specified during ride creation:
  1. System confirms the motorcycle belongs to the authenticated user.
  2. System evaluates `motorcycle.is_verified`.
- **Enforcement Action:** If `not motorcycle.is_verified`, the request is rejected with `HTTP 400 Bad Request`:
  > *"The selected motorcycle has not been verified by university administration. Please select a verified motorcycle."*
- **Integrity Guarantee:** Unvetted or rejected vehicles cannot be deployed into the campus mobility fleet.

### 2.3 Rider Reverification Lifecycle
- **Endpoint Enforced:** `POST /api/v1/users/become-rider` (`backend/app/api/v1/endpoints/users.py`)
- **Workflow:** 
  - Standard approved riders with valid licenses cannot create duplicate applications (`HTTP 400`).
  - However, if an approved rider's driving license has expired (`exp_date < today`), the system permits submission of renewed license credentials, renewed document scans (front, back, student ID), and new motorcycle registration documents.
  - The application cleanly transitions from `"approved"` to `"pending"`, setting `is_rider = False` until campus administration re-inspects and approves the renewed documents.

---

## 3. Administrative Expiry Telemetry & Automation APIs

### 3.1 License Expiry Telemetry API
- **Route:** `GET /api/v1/admin/verification/expiry-stats`
- **Controller:** `app/api/v1/endpoints/admin.py` -> `AdminService.get_verification_expiry_stats`
- **Access Control:** Restricted to `admin`, `super_admin`, and `university_admin`.
- **Multi-Tenant Isolation:** `university_admin` automatically receives statistics strictly partitioned to their institutional tenant ID. `super_admin` can view all universities or filter by `university_id`.
- **Payload Response:**
  ```json
  {
    "total_riders": 42,
    "valid": 35,
    "expiring_30d": 5,
    "expiring_7d": 2,
    "expired": 2
  }
  ```

### 3.2 Automated Expiry Scan & Notification Engine
- **Route:** `POST /api/v1/admin/verification/scan-expiries`
- **Controller:** `app/api/v1/endpoints/admin.py` -> `AdminService.scan_and_notify_license_expiries`
- **Trigger:** Can be invoked on-demand by administrators or invoked periodically via cron / background workers.
- **Evaluation Logic:**
  1. Scans all active riders (`is_rider == True` or `rider_verification_status == "approved"`).
  2. Partitions into:
     - **Expired:** `expiry < today` -> Dispatches high-severity alert to student informing them that ride offerings are locked.
     - **Expiring <= 7 Days:** Dispatches urgent countdown alert warning them of imminent suspension.
     - **Expiring <= 30 Days:** Dispatches advance preparation reminder to acquire renewed BRTA credentials.
- **Anti-Spam Duplicate Suppression:**
  - Queries `notifications` table for `user_id == rider.id`, `type == "license_expiry"`, and `created_at >= (now - 7 days)`.
  - If a notification was dispatched within the last 7 days, redundant notifications are suppressed to prevent spamming students.
- **Audit Logging:** Every scan execution logs an entry in `activity_logs` with `event_type="license_expiry_scan"`, admin ID, university ID, and telemetry summary.

### 3.3 Verification Queue Expiry Filtering
- **Route Parameter:** `GET /api/v1/admin/verification/riders/queue?expiry_status={all|valid|expiring_soon|expired}`
- **Controller:** `AdminService.get_rider_verification_queue`
- **Implementation:** Integrated into the multi-tenant query pipeline, enabling campus staff to quickly triage applications from riders with expiring licenses.

---

## 4. Verification & Automated Test Evidence

A dedicated comprehensive test suite was implemented in `backend/tests/test_license_expiry_and_safeguards.py` covering all safeguards and automated workflows:

| Test Case | Scenario Evaluated | Result |
|---|---|---|
| `test_ride_creation_fails_if_driving_license_expired` | Expired rider attempts `POST /rides` -> HTTP 400 | **PASSED** |
| `test_ride_creation_succeeds_if_driving_license_valid` | Valid rider with verified bike creates ride -> HTTP 201 | **PASSED** |
| `test_ride_creation_fails_if_motorcycle_not_verified` | Valid rider selects unverified motorcycle -> HTTP 400 | **PASSED** |
| `test_license_expiry_stats_calculation` | Accurate calculation of total, valid, expiring_30d, expiring_7d, expired | **PASSED** |
| `test_queue_filtering_by_expiry_status` | Queue filtering by `expiry_status="expiring_soon"` and `"valid"` | **PASSED** |
| `test_scan_license_expiries_and_dispatch_notifications` | Evaluation and dispatch of in-app alerts across categories | **PASSED** |
| `test_scan_license_expiries_anti_duplicate_prevention` | Consecutive scans suppress duplicate notifications within 7 days | **PASSED** |
| `test_expired_rider_resubmission_allowed` | Expired rider successfully submits renewal application -> transitions to pending | **PASSED** |

**Test Execution Outcome:**
```
======================= 8 passed, 4 warnings in 18.26s ========================
```

---

## 5. Architectural Compliance & Security Review

1. **Alembic Database Integrity:** No disruptive schema alterations required. All features leverage the version-controlled `0005_rider_verification_documents` migration head.
2. **Multi-Tenant Boundaries:** Institutional tenant isolation strictly enforced across scanning, stats generation, queue filtering, and ride lifecycle.
3. **Defense-in-Depth:** Document validation (Task 01D-1, 01D-2), administrative oversight (Task 01D-3, 01D-5), and runtime safeguards (Task 01D-6) form a continuous security perimeter.
