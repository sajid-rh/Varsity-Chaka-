# Varsity Chaka (ভার্সিটি চাকা) — Critical Security Findings
**Independent Application Security, Vulnerability & OWASP Audit**

---

## 1. Vulnerability Findings & Risk Classification

### FINDING SEC-01: Hardcoded Localhost in Password Reset Emails (Medium Risk)
- **Affected File:** `backend/app/core/mail.py` (Line 90)
- **Description:** `reset_link` is constructed as:
  ```python
  reset_link = f"http://localhost:5173/#/reset-password?token={reset_token}"
  ```
- **Security & Operational Impact:** In a live production or staging deployment, any user requesting a password reset will receive an email linking to `localhost:5173` rather than the deployed domain (e.g. `https://varsitychaka.com`). Remote students will be unable to reset their passwords.
- **Recommended Remediation:** Replace hardcoded `http://localhost:5173` with `settings.FRONTEND_BASE_URL` (with fallback to `request.base_url`).

---

### FINDING SEC-02: Absence of Production Database Row-Locking on Concurrent Seat Booking (Low/Medium Risk)
- **Affected File:** `backend/app/api/v1/endpoints/ride_requests.py` (Lines 152, 260)
- **Description:** In `create_ride_request` and `accept_ride_request`, available seats are checked via standard SELECT queries without pessimistic row locking (`with_for_update()`).
- **Security & Operational Impact:** Under SQLite, transaction locking is global, preventing concurrency issues. However, when deployed to PostgreSQL in high-traffic production environments, simultaneous requests from competing passengers could create a race condition where multiple bookings are confirmed for a single available motorcycle seat.
- **Recommended Remediation:** When running on PostgreSQL, wrap seat checks and state transitions in `select(Ride).with_for_update()`.

---

### FINDING SEC-03: In-Memory Rate Limiting Not Distributed Across Multiple Workers (Low Risk)
- **Affected File:** `backend/app/core/rate_limit.py`
- **Description:** `SlidingWindowRateLimiter` maintains IP hit records inside a local Python dictionary protected by a `threading.Lock()`.
- **Security & Operational Impact:** If Uvicorn runs with multiple worker processes (e.g. `--workers 4` as configured in `Dockerfile`), each worker process maintains its own independent in-memory rate-limiting dictionary. An attacker could potentially distribute requests across workers and exceed the nominal 15 req/min threshold by a factor of 4.
- **Recommended Remediation:** For multi-worker or multi-server enterprise production, transition rate-limit tracking to a shared Redis store via `redis-py` or an API gateway like Nginx/Cloudflare.

---

### FINDING SEC-04: Lack of Live SMS Gateway Integration for Emergency SOS (Medium Operational Risk)
- **Affected File:** `backend/app/api/v1/endpoints/safety.py` (Line 180)
- **Description:** When an emergency SOS alert is triggered, emergency contact dispatches are logged to the console via `logger.warning([EMERGENCY_SMS_DISPATCH])`.
- **Security & Operational Impact:** Real-world guardians and family members will not receive SMS alerts on their mobile phones until a commercial Bangladeshi SMS gateway API is configured.
- **Recommended Remediation:** Integrate a commercial SMS API provider (e.g., SSL Wireless, Greenweb, or Twilio) using environment secrets `SMS_GATEWAY_API_KEY` and `SMS_GATEWAY_SENDER_ID`.

---

### FINDING SEC-05: Missing Production Domain Scoping in Default CORS (Low Risk)
- **Affected File:** `backend/app/core/config.py` & `backend/app/main.py`
- **Description:** Default `BACKEND_CORS_ORIGINS` defaults to `["*"]` if not configured in `.env`. Local regex permits any `localhost` or `127.0.0.1` origin.
- **Security & Operational Impact:** While convenient for local development and QA testing, unrestricted CORS in production could permit cross-origin requests from untrusted web applications.
- **Recommended Remediation:** Ensure `.env.production` explicitly defines `BACKEND_CORS_ORIGINS=["https://varsitychaka.com","https://app.varsitychaka.com"]` and disable wildcard origins in production environments.

---

## 2. OWASP Top 10 Evaluation Matrix

| OWASP Vulnerability Category | Status in Varsity Chaka | Evidence & Controls |
|---|:---:|---|
| **A01: Broken Access Control** | **PASS** | Strict multi-tenant university ID filtering on all ride, motorcycle, and user queries. Cross-tenant access returns 403 Forbidden. |
| **A02: Cryptographic Failures** | **PASS** | Bcrypt password hashing (work factor 12). Signed HMAC-SHA256 JWT tokens. |
| **A03: Injection** | **PASS** | SQLAlchemy 2.0 parameterized queries eliminate SQL injection. UUID file renaming eliminates shell/path injection. |
| **A04: Insecure Design** | **PASS** | Authoritative fuel split ceiling (৳250), 1:1 motorcycle capacity restriction, phone masking prior to trip confirmation. |
| **A05: Security Misconfiguration** | **ACCEPTABLE** | Standard exception handlers suppress stack traces in API responses. Minor: dynamic reset URL required. |
| **A06: Vulnerable Components** | **PASS** | Up-to-date Python 3.12/3.13 packages, FastAPI 0.115+, Vite 6.4+. |
| **A07: Identification & Auth** | **PASS** | Sliding-window IP rate limiting prevents credential stuffing. Strict domain validation blocks unauthorized email registration. |
| **A08: Software & Data Integrity** | **PASS** | Binary magic-byte inspection blocks executable upload attacks. Alembic migration history strictly tracks schema revisions. |
| **A09: Security Logging & Monitoring** | **PASS** | Centralized `ActivityLog` model records trip completions, SOS alerts, and admin actions. |
| **A10: Server-Side Request Forgery** | **PASS** | No arbitrary user-supplied URL fetching in backend services. Map geocoding utilizes hardcoded landmark registry. |
