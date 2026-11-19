# VARSITY CHAKA — PHASE EXECUTION ROADMAP
## MILESTONES, DEPENDENCY GRAPH & IMPLEMENTATION SCHEDULE

**Lead Architect:** Principal Software Architect & QA Lead  
**Last Updated:** November 19, 2026  
**Active Phase:** Phase C — Student Mobility Real-World Hardening & Data Persistence  

---

## 1. Project Phase Progression

```
+-----------------------------------------------------------------------------------+
|  [PHASE A] Database Integrity & Safe Remediation (COMPLETED & VERIFIED - 100%)    |
|  - 325 orphan records purged (54 requests, 82 rides, 189 notifs)                  |
|  - PRAGMA foreign_key_check = 0 violations, PRAGMA foreign_keys = ON enforced     |
|  - Test isolation configured in conftest.py; DIU 405 records preserved 100%      |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
|  [PHASE B] Super Admin Placeholder Remediation (COMPLETED & VERIFIED - 100%)       |
|  - 4 views dynamic: AdminRidesMatching, AdminCommunication, AdminFinance, Analytics|
|  - 11 new REST endpoints connected, 0 fake setTimeout toasts, real CSV exports   |
|  - 22 functional test scenarios passing (100%), 0px horizontal overflow           |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
|  [PHASE C] Student Mobility Hardening & Data Persistence (CURRENT ACTIVE PHASE)   |
|  - Dynamic Ongoing Ride ID in Rider SOS Dispatch (RiderSafetyHelp.js)             |
|  - Live HTML5 Geolocation Coordinate Capture in Passenger/Rider Dispatch          |
|  - Database Persistence for Public Contact Messages (Contact.js -> /api/contact)  |
|  - Relational Support Inquiries & Ticket System (PassengerAccountHelp.js)         |
|  - Relational Saved Routes Sync (PassengerJourneys.js -> /api/users/saved-routes)  |
|  - Frontend Bundle Code-Splitting Optimization (< 250 KB chunks in Vite)          |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
|  [PHASE D] Production Infrastructure & Launch Handover (FINAL DEPLOYMENT PHASE)   |
|  - Mandatory Production Cryptographic Secret Enforcement (config.py)              |
|  - Production Docker Compose & Managed PostgreSQL 16 Provisioning                 |
|  - SSL / Reverse Proxy Hardening & Commercial Domain Binding                      |
+-----------------------------------------------------------------------------------+
```

---

## 2. Phase C Implementation Breakdown

### Work Package C-1: Student Mobility Hardening
1. **Dynamic Ride SOS:**
   - Detect active ride from `GET /api/v1/my-rides` or current session.
   - Dispatch SOS with real ride ID to `/api/v1/safety/rides/{ride_id}/sos`.
   - Fallback to generic campus emergency trigger if user is not in an active trip.
2. **Dynamic HTML5 Geolocation:**
   - Request `navigator.geolocation.getCurrentPosition()`.
   - Update live location marker with real lat/lng.
   - Keep campus coordinates strictly as an ungranted fallback.

### Work Package C-2: Inquiries & Contact Persistence
1. **Public Contact Messages:**
   - Database model `ContactMessage` (`id, name, email, role, subject, message, created_at, is_resolved`).
   - Endpoint: `POST /api/v1/contact`.
   - Admin view: Visible in Super Admin Communication.
2. **Support Inquiries / Tickets:**
   - Database model `SupportTicket` (`id, user_id, ticket_number, category, subject, description, status, created_at, updated_at`).
   - Endpoints: `POST /api/v1/support/tickets`, `GET /api/v1/support/tickets/my`.
   - Student view: Live status tracker in `PassengerAccountHelp.js`.

### Work Package C-3: Saved Routes Sync
1. **Relational Saved Routes:**
   - Database model `SavedRoute` (`id, user_id, name, origin, destination, corridor, departure_time, created_at`).
   - Endpoints: `GET /api/v1/users/saved-routes`, `POST /api/v1/users/saved-routes`, `DELETE /api/v1/users/saved-routes/{id}`.
   - Student view: Replaces `localStorage` in `PassengerJourneys.js`.

### Work Package C-4: Frontend Bundle Code-Splitting
1. **Vite Manual Chunks:**
   - Configure `manualChunks` in `vite.config.js` to split Leaflet, vendor libraries, admin portal, and passenger/rider portals into discrete chunks under 250 KB each.
