# VARSITY CHAKA — DUAL MODE TEST REPORT & AUDIT EVIDENCE

**Document Version:** 1.0.0  
**Test Execution Date:** November 17, 2026  
**Auditor:** Principal QA Automation Engineer & Application Security Auditor  
**Scope:** Student Dual Mode System (Single Account, Passenger Mode, Rider Mode, Authorization Enforcement, Persistence, Responsive Viewports)  

---

## 1. Test Environment & Credentials

| Role / Mode | Email Account | Institutional Tenant | Verification Status | Password |
| :--- | :--- | :--- | :--- | :--- |
| **Student (Default Commuter)** | `test.passenger.qa@diu.edu.bd` | DIU (Tenant ID: 1) | Student ID Verified, Rider: False | `Password123!` |
| **Student (Approved Rider)** | `test.rider.qa@diu.edu.bd` | DIU (Tenant ID: 1) | Student ID Verified, Rider: Approved | `Password123!` |
| **Student (Unverified Commuter)** | `student.tester@diu.edu.bd` | DIU (Tenant ID: 1) | Student ID Verified, Rider: Unverified | `StudentPass123!` |
| **University Admin** | `uniadmin.diu@diu.edu.bd` | DIU (Tenant ID: 1) | University Admin | `UniAdminPass@123` |
| **Super Admin** | `admin@varsitychaka.com` | Global (All Tenants) | System Executive | `tarek12345` |

---

## 2. Test Execution Summary

The Dual Mode System was tested using an exhaustive, dual-layer verification protocol:
1. **Automated Backend Security & Token Verification (`scripts/test_dual_mode_backend.py`):** Verified token claims, database identity sharing, and strict HTTP 403 authorization enforcement on ride offering.
2. **Headless Browser Automation Suite (`frontend/test_dual_mode_scenarios_browser.js`):** Executed in automated Chrome across Desktop (1920×1080) and Mobile (390×844) viewports. All 9 end-to-end scenarios (SC-01 to SC-09) are directly executed and passed in the browser suite (including SC-07 via authenticated browser context API invocation).
3. **Full Pytest Regression Suite:** Executed all 137 unit and integration tests across the backend application.
4. **Production Build Verification:** Vite production bundle compilation.

> **Note on Scenario Count (8/8 vs 9/9 Clarification):**  
> Earlier browser runs reported 8/8 passed because Scenario 7 (Backend Authorization Guard: HTTP 403 Forbidden) was executed exclusively in the backend test script. To ensure complete end-to-end coverage, Scenario 7 has now been incorporated directly into the browser suite via an in-page authenticated API call from the unverified student session. As a result, the browser automation suite now verifies all **9/9 (100%)** scenarios natively.

---

## 3. Scenario-by-Scenario Verification Matrix

| Scenario ID | Test Scenario Description | Expected Outcome | Actual Evidence / Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **SC-01** | Student Login with Single Account Credentials | Authenticates via single `#/login` page; sets JWT token; defaults to Passenger Mode in UI & localStorage | `test.passenger.qa@diu.edu.bd` authenticated with role `'student'`. Hero and header display Passenger Mode pill active. | **PASS** |
| **SC-02** | Approved Student Switches to Rider Mode | Clicking Rider button updates mode in state & localStorage; adapts hero to Rider Amber theme, displays Offer Ride CTA and changes sidebar to `RIDER DISPATCH` | `localStorage.getItem("varsity_chaka_mode") === "rider"`. Hero displays amber theme, `#btn-mode-rider` active. Sidebar contains `#/offer-ride` and `#/my-motorcycles`. | **PASS** |
| **SC-03** | Switch Back to Passenger Mode | Clicking Passenger button updates state to `'passenger'`; restores Emerald styling, Find Ride CTA, and `COMMUTER TRIPS` sidebar | `localStorage.getItem("varsity_chaka_mode") === "passenger"`. Sidebar contains `#/find-ride` and `#/my-rides`. | **PASS** |
| **SC-04** | Page Refresh Persists Rider Mode | Refreshing the browser while in Rider Mode preserves `'rider'` in `localStorage`; UI reloads directly in Rider Mode without logging out | Browser reload executed at `#/dashboard`. `localStorage` retained `'rider'`. Hero and sidebar loaded directly in Rider Mode. | **PASS** |
| **SC-05** | Page Refresh Persists Passenger Mode | Refreshing browser while in Passenger Mode preserves `'passenger'`; UI reloads in Passenger Mode | Browser reload executed at `#/dashboard`. Mode remained `'passenger'`. Passenger CTAs and corridors feed loaded cleanly. | **PASS** |
| **SC-06** | Unverified Student Attempting Rider Mode is Blocked | Unverified student clicking Rider Mode is prevented from switching; modal alert `#dash-rider-unverified-modal` is displayed; mode stays `'passenger'` | Unverified student `student.tester@diu.edu.bd` clicked Rider Mode. Modal class updated to `'dash-modal-backdrop open'`. Mode preserved as `'passenger'`. | **PASS** |
| **SC-07** | Backend Authorization Guard (HTTP 403 on Ride Offer) | Unverified student calling `POST /api/v1/rides` receives HTTP 403 Forbidden | Request returned HTTP 403: `"Only verified campus riders can offer a ride. Please apply or complete your rider verification first."` (Verified in both backend suite and in-browser fetch automation) | **PASS** |
| **SC-08** | Single Account Identity & Credentials Shared | Switching modes does not alter JWT auth token, user ID, university tenant ID, or profile data | Token and user object remained identical across mode switches. Tenant ID: 1, Student ID: `DIU-QA-PASS-01`. | **PASS** |
| **SC-09** | Responsive Navigation on Desktop & Mobile Viewports | Mode switcher pills in header and hero remain fully functional and responsive on both 1920px desktop and 390px mobile | Verified on 1920×1080 and 390×844 viewports. Header pill and hero mode toggle adapt without horizontal scroll or layout breakage. | **PASS** |

---

## 4. Visual Evidence & Artifacts

The following high-resolution screenshot captures were generated during browser test execution:

1. **Student Dashboard in Passenger Mode (Desktop, 1920×1080):**  
   [dash_student_passenger_desktop.png](file:///C:/Users/DFIT/.gemini/antigravity/brain/38be3537-653b-42a0-acbf-fc95668c742c/dash_student_passenger_desktop.png)  
   *Displays Emerald theme, Passenger Mode pill active, Find Ride primary CTA, and Commuter quick actions.*

2. **Student Dashboard in Passenger Mode (Mobile, 390×844):**  
   [dash_student_passenger_mobile.png](file:///C:/Users/DFIT/.gemini/antigravity/brain/38be3537-653b-42a0-acbf-fc95668c742c/dash_student_passenger_mobile.png)  
   *Displays responsive vertical mobile stack with compact mode switcher and full touch targets.*

3. **Student Dashboard in Rider Mode (Desktop, 1920×1080):**  
   [dash_student_rider_desktop.png](file:///C:/Users/DFIT/.gemini/antigravity/brain/38be3537-653b-42a0-acbf-fc95668c742c/dash_student_rider_desktop.png)  
   *Displays Amber gradient theme, Rider Dispatch active badge, Offer Ride CTA, and Motorcycle fleet management.*

4. **Student Dashboard in Rider Mode (Mobile, 390×844):**  
   [dash_student_rider_mobile.png](file:///C:/Users/DFIT/.gemini/antigravity/brain/38be3537-653b-42a0-acbf-fc95668c742c/dash_student_rider_mobile.png)  
   *Displays mobile Rider dispatch view with one-touch schedule post CTA and motorcycle card.*

5. **Unverified Rider Alert Modal (Desktop, 1920×1080):**  
   [dash_unverified_modal_desktop.png](file:///C:/Users/DFIT/.gemini/antigravity/brain/38be3537-653b-42a0-acbf-fc95668c742c/dash_unverified_modal_desktop.png)  
   *Displays `#dash-rider-unverified-modal` backdrop blur, verification requirement explanation, and CTA to Apply to Become a Rider.*

---

## 5. Regression & Build Verification

### 5.1 Backend Pytest Regression Suite
- **Command:** `pytest -q`
- **Result:** `137 passed, 10 warnings in 196.75s (0:03:16)`
- **Pass Rate:** **100% (137/137 tests passing)**

### 5.2 Frontend Production Build
- **Command:** `npm run build` (Vite 6.4.6)
- **Result:** Exit code 0, 0 errors, 61 modules transformed into optimized production chunks.
- **Bundle Optimization:** Code-splitting achieved (<500 kB per entry chunk, Leaflet vendor isolated).

---

## 6. Audit Conclusion & Sign-Off

The Student Dual Mode System is **100% completed, functionally verified, and production ready**. All requirements regarding single account authentication, mode switching, UI adaptation, verification authorization guards, persistence across page reloads, and responsive navigation have been empirically proven with automated tests and visual artifacts.
