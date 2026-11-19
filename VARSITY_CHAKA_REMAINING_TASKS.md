# VARSITY CHAKA (ভার্সিটি চাকা) — REMAINING DEVELOPMENT ROADMAP & ACTIONABLE TASK LIST
**Updated Engineering Task Matrix for Phase C and Final Production Launch**  
**Updated On:** November 19, 2026 | **Author:** Principal Software Architect & QA Lead  

---

## Priority Classification Framework

- **P0 — Critical (Launch Blockers):** Security vulnerabilities, production credential enforcement, and core failure recovery.
- **P1 — High Priority (Phase C Core Experience & Reliability):** Eliminating hardcoded fallbacks in student portals, dynamic ride ID resolution in SOS, and database persistence for public contacts & support inquiries.
- **P2 — Medium Priority (Platform Synchronization & Code Optimization):** Moving client-side `localStorage` saved routes to the relational database, and optimizing Vite chunk code-splitting.
- **P3 — Production Deployment & External Gateways:** Production PostgreSQL migration, SSL certificates, and external telco SMS credentials.

---

## Phase C Work Packages (Active Priority Phase)

### 1. Fix Hardcoded Values in Student Portals (P1)
- [ ] **Task C.1: Dynamic Ongoing Ride ID Resolution in Rider SOS Dispatch**
  - **Issue:** `RiderSafetyHelp.js` line 100 hardcodes `fetchWithAuth("/api/v1/safety/rides/1/sos", ...)`.
  - **Remediation:** Fetch active ongoing ride from `/api/v1/my-rides` or user context. If rider has an active trip in progress, dispatch SOS with the exact ride ID; if not in trip, dispatch a general campus security alert.
  - **Target Files:** [frontend/src/pages/rider/RiderSafetyHelp.js](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/frontend/src/pages/rider/RiderSafetyHelp.js)
- [ ] **Task C.2: Genuine HTML5 Geolocation Coordinate Capture**
  - **Issue:** `PassengerSafety.js` line 153 and `RiderDispatch.js` use static fallback coordinates (`23.8769, 90.3204`).
  - **Remediation:** Request live device coordinates via `navigator.geolocation.getCurrentPosition()`. Use campus coordinates strictly as an ungranted-permission fallback.
  - **Target Files:** [frontend/src/pages/passenger/PassengerSafety.js](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/frontend/src/pages/passenger/PassengerSafety.js), [frontend/src/pages/rider/RiderDispatch.js](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/frontend/src/pages/rider/RiderDispatch.js)

### 2. Database Persistence for Inquiries & Public Inbound (P1)
- [ ] **Task C.3: Public Contact Message Persistence**
  - **Issue:** `Contact.js` form submission simulates success feedback without saving messages to the database.
  - **Remediation:** Create `ContactMessage` SQLAlchemy model, Pydantic schemas, and endpoint `POST /api/v1/contact`. Persist name, email, role, subject, message, and created timestamp.
  - **Target Files:** `backend/app/models/contact_message.py`, `backend/app/schemas/contact.py`, `backend/app/api/v1/endpoints/contact.py`, [frontend/src/pages/Contact.js](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/frontend/src/pages/Contact.js)
- [ ] **Task C.4: Student Support Inquiries / Tickets Relational Persistence**
  - **Issue:** `PassengerAccountHelp.js` generates dummy random `#VC-xxxx` ticket numbers without database records.
  - **Remediation:** Create `SupportTicket` model and endpoints (`POST /api/v1/support/tickets`, `GET /api/v1/support/tickets/my`). Connect student dashboard to view real ticket statuses (open, in_review, resolved).
  - **Target Files:** `backend/app/models/support_ticket.py`, `backend/app/schemas/support.py`, `backend/app/api/v1/endpoints/support.py`, [frontend/src/pages/passenger/PassengerAccountHelp.js](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/frontend/src/pages/passenger/PassengerAccountHelp.js)

### 3. Transition Client-Side State to Relational Database (P2)
- [ ] **Task C.5: Database-Backed Saved Routes**
  - **Issue:** `PassengerJourneys.js` stores user saved commuter routes in browser `localStorage` (`varsity_saved_routes`).
  - **Remediation:** Create `SavedRoute` model (`id, user_id, name, origin, destination, corridor, departure_time`) and endpoints (`GET/POST/DELETE /api/v1/users/saved-routes`). Update `PassengerJourneys.js` to sync with the database.
  - **Target Files:** `backend/app/models/saved_route.py`, `backend/app/schemas/saved_route.py`, `backend/app/api/v1/endpoints/users.py`, [frontend/src/pages/passenger/PassengerJourneys.js](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/frontend/src/pages/passenger/PassengerJourneys.js)

### 4. Frontend Performance & Bundle Code-Splitting (P2)
- [ ] **Task C.6: Code-Splitting & Lazy Loading in Router**
  - **Issue:** Monolithic 935 KB bundle warning on Vite build due to static imports of 30+ pages in `router.js`.
  - **Remediation:** Configure Vite `manualChunks` in `vite.config.js` or asynchronous lazy loading in `router.js` to split bundles into lightweight chunks under 250 KB each.
  - **Target Files:** [frontend/vite.config.js](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/frontend/vite.config.js), [frontend/src/router.js](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/frontend/src/router.js)

---

## Production Deployment & Infrastructure (P0 / P3)

- [ ] **Task D.1: Production Secret Key Enforcement Guard**
  - In `backend/app/core/config.py`, raise startup error if `ENVIRONMENT == "production"` and `SECRET_KEY` equals default development secret.
- [ ] **Task D.2: Production Docker Compose & Nginx SSL Configuration**
  - Verify containerized startup with PostgreSQL target and Let's Encrypt SSL certificates.
