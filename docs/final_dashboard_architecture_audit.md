# Varsity Chaka (ভার্সিটি চাকা) — Final Dashboard Architecture Audit
**Comprehensive Implemented Dashboard & Access Control Inspection**
**Date:** November 17, 2026  
**Auditor:** Principal Enterprise Software Architect & Security Auditor  
**Audit Scope:** Production Front-End & Back-End Access Boundary Verification  

---

## 1. Executive Summary

This audit assesses the actual implemented dashboard architecture of Varsity Chaka. The platform features three distinct dashboard surfaces:
1. **Super Administrator Dashboard:** Global multi-university tenant management, system governance, and cross-campus analytics.
2. **University Administrator Dashboard:** University-scoped student oversight, rider/motorcycle document verification queue, and campus ride telemetry.
3. **Student Dashboard (Dual Mode: Rider & Passenger):** Student ride-sharing hub with in-place switching between Passenger and Rider workflows.

All three surfaces are implemented using real backend APIs and database records.

---

## 2. Super Administrator Dashboard

### 2.1 Overview & Role Restrictions
- **Authorized Roles:** `super_admin`, `admin` (global).
- **Access Guard:** Enforced via `isAdmin()` in `frontend/src/router.js` and `get_current_admin` dependency in FastAPI backend.
- **Tenant Scope:** Unrestricted across all registered universities (`Daffodil International University`, `BRAC University`, `North South University`, `AIUB`, `IUB`, `Dhaka University`).
- **Global Tenant Switcher:** Top header contains a live university selector dropdown that allows super administrators to toggle between viewing global aggregate metrics and filtering by an individual campus.

### 2.2 Implemented Pages & Functional Modules
The Super Administrator Dashboard comprises 22 integrated navigation areas categorized into four operational modules:

#### Module A: Core Mobility
1. **Command Center Overview (`#/admin/dashboard`):** Real-time KPI summary (total students, verified riders, active trips, platform safety rating), live route corridor distribution, recent verification submissions, and quick action shortcuts.
2. **User Management Directory (`#/admin/users`):** Paginated directory of all platform users with search, university filtering, status toggles (active/suspended), role promotion, and detailed profile viewing.
3. **Add User (`#/admin/users/add`):** Modal and dedicated form to register administrative or student accounts.
4. **Universities Directory (`#/admin/universities`):** Management of all university tenants, domain rules (`.edu.bd`), branding colors, and active status.
5. **Add University (`#/admin/universities/add`):** Form to onboard new university campuses into the multi-tenant system.
6. **Rider Verification Queue (`#/admin/verification`):** Document inspection queue displaying submitted BRTA driving licenses, student IDs, and motorcycle registration papers with approve, reject (with mandatory reason), and audit history actions.
7. **Riders Management (`#/admin/riders`):** Filtered directory of verified and pending motorcycle riders with license expiry tracking.
8. **Passengers Management (`#/admin/passengers`):** Directory of registered student passengers and booking activity.
9. **Rides Management (`#/admin/rides`):** Platform-wide ride offer ledger with status filtering (`active`, `booked`, `in_progress`, `completed`, `cancelled`).
10. **Smart Matching Engine (`#/admin/matching`):** Proximity route pairing rules, Dhaka corridor node weights, and matching algorithms.

#### Module B: Trust & Safety
11. **Safety Incidents & SOS (`#/admin/safety`):** Emergency SOS alert log with GPS coordinates, dispatch records, and incident reports.
12. **Support & Disputes (`#/admin/support`):** Passenger/rider dispute resolution and support tickets.

#### Module C: Commerce & Growth
13. **Notifications Center (`#/admin/notifications`):** Push notification log and platform dispatch.
14. **Announcements (`#/admin/announcements`):** Campus-wide broadcast messages.
15. **Communication (`#/admin/communication`):** Multi-channel SMS and email logs.
16. **Payments & Cost Sharing (`#/admin/payments`):** Student fuel-split contribution ledger and platform maintenance fee audits.
17. **Promotions & Subsidies (`#/admin/promotions`):** Student transit incentive campaigns.
18. **Analytics & BI (`#/admin/analytics`):** Campus commuter flow density, peak hours, and corridor heatmaps.
19. **Content Management (`#/admin/content`):** FAQ, safety guidelines, and campus policy pages.

#### Module D: System & Governance
20. **Audit Logs (`#/admin/audit-logs`):** Immutable chronological activity ledger capturing user logins, verification decisions, and role modifications.
21. **Administrators (`#/admin/administrators`):** Management of university admin accounts and privilege assignments.
22. **System Health & Configuration (`#/admin/health`, `#/admin/configuration`):** Database latency, storage metrics, fuel pricing controls (octane rate, mileage baseline, maximum fare ceiling).

### 2.3 Static or Incomplete Sections
- **Status:** **Zero static placeholders.** All 22 navigation routes render real components backed by `AdminService` queries, database records, and live status badges.

---

## 3. University Administrator Dashboard

### 3.1 Overview & Role Restrictions
- **Authorized Roles:** `university_admin`.
- **Tenant Scope:** Strictly isolated to the administrator's assigned `university_id` via backend SQLAlchemy filters:
  ```python
  if current_user.role == "university_admin":
      query = query.where(Model.university_id == current_user.university_id)
  ```
- **Access Restrictions:**
  - Cannot create or delete universities.
  - Cannot view or manage users from other universities.
  - University switcher dropdown is locked to their assigned university.
  - Cannot modify global fuel pricing algorithms or super admin accounts.

### 3.2 Implemented Pages & Functional Modules
- **Campus Command Center:** Visualizes metrics only for the administrator's campus (e.g. DIU Ashulia / Dhanmondi corridors).
- **Campus Verification Queue:** Displays pending rider applications submitted by students belonging to that university domain.
- **Campus User Directory:** Lists enrolled students, verified riders, and suspended accounts within the university.
- **Campus Rides & Corridors:** Live tracking of motorcycle carpools traveling to and from campus.
- **Campus Safety & Incidents:** Direct notifications when a student from that university triggers an SOS alert.

---

## 4. Student Dashboard (Dual Mode: Rider & Passenger)

### 4.1 Overview & Shell Architecture
- **Authorized Roles:** `student`, `rider` (`isAuthenticated() && !isAdmin()`).
- **Layout Shell:** Implemented in `frontend/src/components/UserLayout.js`.
- **Dual Mode Switching:**
  - Integrated header mode switcher toggles between **Passenger Mode** and **Rider Mode**.
  - Mode state persists in localStorage (`varsity_chaka_mode`) and triggers instant DOM re-rendering via custom event `appModeChanged`.
- **Navigation Groups:**
  1. **MAIN:**
     - `Dashboard` (`#/dashboard`): Dynamic personal activity hub showing upcoming trips, quick commute shortcuts, campus safety tips, and active ride status.
     - `Find a Ride` (`#/find-ride`): Search interface with smart matching scoring (0-100), corridor filtering, and seat request modals.
     - `Offer a Ride` (`#/offer-ride`): Rider ride creation form with live fuel cost estimation, landmark selection, departure scheduler, and 1:1 capacity enforcement.
  2. **MY ACTIVITY:**
     - `My Rides` (`#/my-rides`): Tabbed management of booked trips (`Upcoming`, `In Progress`, `Completed`, `Cancelled`), live OpenStreetMap Leaflet rider tracking, start/complete trip actions, and cancel dialogs.
     - `My Motorcycles` (`#/my-motorcycles`): Registered motorcycles with verification badges, plate numbers, and add-motorcycle modal.
     - `Notifications` (`#/notifications`): Real-time notifications for booking requests, acceptances, and trip status updates.
  3. **ACCOUNT:**
     - `My Profile` (`#/profile`): Student profile, verified university badge, department, batch, emergency contacts, and reciprocal star ratings.
     - `Become a Rider` (`#/become-a-rider`): 4-step rider application form (Personal Info, License Details, Document Upload, Review & Submit).
     - `Settings` (`#/account`): Password change, language toggle (English/Bengali), and notification preferences.

### 4.2 Role & Mode Gating
- If a student has not been approved as a rider (`is_rider: false`):
  - Attempting to switch to Rider Mode prompts a friendly modal encouraging them to complete the "Become a Rider" application.
  - `Offer a Ride` verifies rider status before allowing submission; backend rejects unverified users with HTTP 403.
- If a student is verified:
  - Both Passenger and Rider modes are fully active with dedicated action cards.

---

## 5. Architectural Integrity Summary

| Feature / Dimension | Super Admin | University Admin | Student (Rider/Passenger) |
|---|---|---|---|
| **Layout Shell** | `AdminLayout.js` | `AdminLayout.js` | `UserLayout.js` |
| **Route Protection** | Admin token required | Admin token required | Student JWT required |
| **Tenant Scope** | Multi-tenant global | Single university | Single university |
| **Data Source** | Live Backend REST API | Live Backend REST API | Live Backend REST API |
| **Zero-Mock Adherence** | 100% Verified | 100% Verified | 100% Verified |
| **Mobile Responsiveness** | Fully responsive drawer | Fully responsive drawer | Fully responsive drawer |
| **Localization (EN/BN)** | 100% Translated | 100% Translated | 100% Translated |
| **Theme (Dark/Light)** | Supported | Supported | Supported |
