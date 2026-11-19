# Varsity Chaka (ভার্সিটি চাকা) — Prioritized Bug Fix & Polish Roadmap
**Actionable Engineering Tasks for Production Staging & Public Launch**

---

## 1. Priority P0 — Critical Pre-Launch Blockers (Immediate Action)

### Task P0-1: Dynamic Base URL in Password Reset Emails
- **Problem:** `backend/app/core/mail.py` hardcodes `http://localhost:5173/#/reset-password?token=...`. Remote users receiving password reset emails cannot open the link.
- **Remediation:**
  1. Add `FRONTEND_BASE_URL: str = "http://localhost:5173"` to `backend/app/core/config.py`.
  2. In `mail.py`, reference `settings.FRONTEND_BASE_URL`.
  3. In `.env.production`, set `FRONTEND_BASE_URL=https://varsitychaka.com`.
- **Estimated Effort:** 15 minutes.

### Task P0-2: Production Email & SMS Credentials Setup
- **Problem:** Real OTP verification emails and emergency SOS SMS dispatches fall back to in-memory logger outputs.
- **Remediation:**
  1. Populate SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`) in `.env.production`.
  2. Integrate an active Bangladeshi SMS Gateway client (e.g., SSL Wireless or BulkSMSBD) in `backend/app/api/v1/endpoints/safety.py`.
- **Estimated Effort:** 2 hours.

---

## 2. Priority P1 — High Priority Operational Hardening (Week 1 of Staging)

### Task P1-1: Service Worker Production Pre-Cache Synchronization
- **Problem:** `frontend/public/sw.js` attempts to cache unbundled `/src/styles/*.css` paths which do not exist in Vite's production `dist/` directory.
- **Remediation:**
  Update `sw.js` cache manifest to dynamically cache Vite's hashed assets or cache `/` and `/index.html` with network-fallback for compiled assets.
- **Estimated Effort:** 45 minutes.

### Task P1-2: In-Process Periodic Scheduler for Stale Trip Completion
- **Problem:** `TripLifecycleService.auto_complete_stale_trips` currently requires an external HTTP trigger or cron job.
- **Remediation:**
  In `backend/app/main.py`, spawn an `asyncio` background task inside FastAPI's `lifespan` context that executes `auto_complete_stale_trips` every 30 minutes.
- **Estimated Effort:** 30 minutes.

### Task P1-3: Docker Compose Nginx Build Volume Alignment
- **Problem:** `docker-compose.yml` mounts host `./frontend/dist` directory into Nginx. On fresh VPS servers without local Node.js installed, this folder is empty.
- **Remediation:**
  Use a named Docker volume (`frontend_dist`) shared between the `backend` build stage and `nginx`, or configure a dedicated multi-stage Nginx container build.
- **Estimated Effort:** 30 minutes.

---

## 3. Priority P2 — Performance & Code Splitting (Week 2 of Staging)

### Task P2-1: Frontend Route Code Splitting
- **Problem:** Single production JS chunk is 1,616 kB, generating Vite chunk warnings and slowing initial page load on mobile connections.
- **Remediation:**
  1. Refactor `frontend/src/router.js` to dynamically import heavy pages (`AdminDashboard.js`, `AdminVerification.js`, `LiveRideMap.js`).
  2. Configure `build.rollupOptions.output.manualChunks` in `vite.config.js` to isolate `leaflet` into a vendor chunk.
- **Estimated Effort:** 2 hours.

### Task P2-2: PostgreSQL Concurrency Row Locking
- **Problem:** Under SQLite, transactions are serialized globally. Under high-concurrency PostgreSQL, simultaneous seat requests could theoretically race.
- **Remediation:**
  In `backend/app/api/v1/endpoints/ride_requests.py`, add `.with_for_update()` to ride selection queries during booking and acceptance.
- **Estimated Effort:** 1 hour.

---

## 4. Priority P3 — Long-Term Polish & Feature Enhancements (Post-Launch)

### Task P3-1: Real-Time WebSockets Telemetry
- **Enhancement:** Upgrade the 4-second polling loop in `LiveRideMap.js` to a bidirectional WebSocket channel for sub-second motorcycle telemetry streaming.
- **Estimated Effort:** 1 day.

### Task P3-2: Automated BRTA OCR Verification
- **Enhancement:** Integrate an OCR pipeline (Tesseract or Google Cloud Vision) to extract driving license numbers and expiry dates automatically from uploaded images.
- **Estimated Effort:** 2 days.

---

## 5. Summary Implementation Roadmap

```
[ Immediate: P0 ]
├── P0-1: Dynamic URL in Password Reset Emails (15m)
└── P0-2: Production SMTP & SMS Credentials (2h)

[ Staging Week 1: P1 ]
├── P1-1: Service Worker Production Paths (45m)
├── P1-2: In-Process Asyncio Stale Trip Sweeper (30m)
└── P1-3: Docker Compose Shared Volume (30m)

[ Staging Week 2: P2 ]
├── P2-1: Frontend Route-Level Code Splitting (2h)
└── P2-2: PostgreSQL Pessimistic Row Locking (1h)
```
**Total Required Engineering Effort to Reach Flawless Public Launch: ~7.5 hours.**
