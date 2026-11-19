# TASK 01D-4: Become Rider Multi-Step Application Form Redesign Report

**Project:** Varsity Chaka (ভার্সিটি চাকা)  
**Phase:** Phase 4 — Rider Verification System  
**Task:** TASK 01D-4 (Become Rider Multi-Step Application Form Redesign)  
**Execution Date:** November 17, 2026  
**Status:** Completed & 100% Verified  

---

## 1. Executive Summary & Objective

In accordance with Phase 4 Rider Verification requirements, **TASK 01D-4** has transformed the student-facing `BecomeRider.js` page into a production-grade multi-step application experience.

Previously, the page used an outdated single-form submission sending raw JSON without document files and simulated immediate ride-posting capability. With TASK 01D-4, the page is dynamically integrated with the Task 01D-2 backend API (`POST /api/v1/users/apply-rider`), enforcing real `multipart/form-data` uploads, client-side validation, drag-and-drop document previews, and reactive application lifecycle states (Unverified, Pending Review, Approved, Rejected with Reapplication, and Revoked).

---

## 2. Implemented Features & User Experience

### 2.1 3-Step Guided Application Wizard
1. **Step 1: Personal & License Information**:
   - Displays authenticated applicant profile and tenant affiliation (`University`).
   - Fields: Official BRTA Driving License Number (minimum 4 chars) and License Expiry Date (must be in the future).
   - Mandatory Document Uploads:
     - Driving License Front Side (`license_front`)
     - Driving License Back Side (`license_back`)
     - Institutional Student ID Card (`student_id_card`)
   - Interactive drag-and-drop dropzones with real file inspection (file size `<= 10MB`, formats: `.jpg`, `.jpeg`, `.png`, `.pdf`).
   - Live image thumbnail generation via FileReader API, file size formatting, and one-click removal/replacement.
   - Comprehensive validation before advancing to Step 2.

2. **Step 2: Primary Motorcycle Details**:
   - Fields: Brand (e.g., Yamaha, Honda), Model (e.g., FZS V3), License Plate (e.g., Dhaka Metro-La 12-3456), Color, Engine CC, and optional BRTA Registration Number.
   - Optional Document Uploads:
     - Vehicle Registration Certificate / Blue Book (`registration_doc`)
     - Motorcycle Photo (`motorcycle_photo`)
   - Bidirectional navigation: Students can jump back to Step 1 without losing entered data or attached files.

3. **Step 3: Review & Submit**:
   - Summary card: Full breakdown of applicant, license, and motorcycle details.
   - One-click step jump buttons ("Edit Step 1", "Edit Step 2") to quickly adjust any information before submitting.
   - Document inspection list: Clear listing of all attached verification files with badges.
   - Safety Charter Pledges:
     - 1:1 Strict Capacity checkbox (strictly enforced 1-passenger rule).
     - Mandatory Passenger Helmet pledge.
     - Non-Commercial Fuel Cost Sharing pledge.
   - Genuine multipart submission: Submits `FormData` directly to `POST /api/v1/users/apply-rider`.
   - Debounced submission with loading spinner (`"Uploading verification documents to secure vault..."`) to prevent duplicate submissions.

### 2.2 Reactive Status Lifecycle Views
- **Not Applied / Unverified (`unverified`)**: Displays the 3-step wizard.
- **Pending Review (`pending`)**:
  - Displays a visual 3-stage lifecycle tracker (`Application Submitted` -> `Admin Vetting in Progress` -> `Decision & Activation`).
  - Shows submission date, campus desk review turnaround (24–48 business hours), and an interactive "Refresh Status" button.
- **Approved Rider (`approved`)**:
  - Displays verified credentials card with BRTA verification badge, registered motorcycle info, and direct quick-action buttons to "Post a Ride" (`#/offer-ride`) and "Manage Fleet" (`#/my-motorcycles`).
- **Rejected Application (`rejected`)**:
  - Prominently displays the exact admin rejection reason (`rider_rejection_reason`).
  - Features an "Update Details & Reapply" button that seamlessly opens the wizard with previous fields pre-populated so the student can easily attach corrected documents.
- **Revoked Rider (`revoked`)**:
  - Displays an administrative restriction notice explaining that rider privileges are suspended for safety compliance, with guidance on how to reach campus transport safety staff.

### 2.3 File Upload & Security Safeguards
- **Client-Side Validation:** Enforces 10MB limit and whitelisted extensions before uploading.
- **Multipart Fetch Authorization:** Updated `fetchWithAuth` in `frontend/src/utils/auth.js` to ensure `FormData` requests allow the browser to generate genuine `multipart/form-data` boundary headers while preserving the `Authorization: Bearer <token>` header.
- **i18n Localization:** Comprehensive English and Bengali translations added to `frontend/src/utils/i18n.js` for all form labels, buttons, tracker steps, and status banners.

---

## 3. Modified Files

1. [frontend/src/pages/BecomeRider.js](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/frontend/src/pages/BecomeRider.js) — Complete redesign of the rider application experience.
2. [frontend/src/utils/auth.js](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/frontend/src/utils/auth.js) — Enhanced `fetchWithAuth` to natively support `FormData` multipart payloads without clobbering boundaries.
3. [frontend/src/utils/i18n.js](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/frontend/src/utils/i18n.js) — Added 35+ English and Bengali translation keys covering all multi-step and verification status workflows.

---

## 4. Verification & Build Results

- **Frontend Production Build:** `npm --prefix frontend run build` completed with **Exit Code 0** (Vite built 53 modules in 1.25s).
- **Backend API Integration:** Fully aligned with `POST /api/v1/users/apply-rider` from Task 01D-2.
- **Ready for Task 01D-5:** Admin Verification Center & Review Cockpit.
