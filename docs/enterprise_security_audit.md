# VARSITY CHAKA (ভার্সিটি চাকা)
## Enterprise Application Security Audit & Threat Modeling Report

**Audit Date:** November 17, 2026  
**Auditor:** Senior Application Security Architect  
**Scope:** Full-Stack Codebase, API Gateways, Storage Subsystems, Multi-Tenant Boundaries, and Database Schemas  
**Standards Referenced:** OWASP ASVS 4.0, OWASP API Security Top 10 (2023), CWE Top 25  

---

## 1. Executive Security Summary

An exhaustive security inspection was conducted across the Varsity Chaka codebase. The platform exhibits high security hygiene in core areas:
- **Zero Plaintext Passwords:** Salted `bcrypt` hashing strictly enforced.
- **Secure File Storage:** Private storage vault outside web root with SHA-256 content addressing, magic byte header verification, and strict path traversal defenses.
- **Authentication Hardening:** Email OTP disclosure (SEC-01) has been completely eliminated from public API responses; password reset tokens are single-use with cryptographic 15-minute expirations.
- **SQL Injection Immunity:** All database interactions utilize SQLAlchemy 2.0 ORM parameterized queries with zero raw string concatenation.
- **Strict Multi-Tenant Scoping:** University administrator access is validated against assigned university tenant IDs on all administrative queues.

---

## 2. Vulnerability Findings & Risk Register

| Vulnerability ID | Vulnerability Title | Severity | Affected File / Endpoint | Status |
| :--- | :--- | :---: | :--- | :---: |
| **SEC-AUDIT-01** | Development Reset Token Exposure Endpoint | **MEDIUM** | `backend/app/api/v1/endpoints/auth.py` (`GET /dev/reset-token`) | Gated by Environment |
| **SEC-AUDIT-02** | Review Reciprocity Status Mismatch | **MEDIUM** | `backend/app/api/v1/endpoints/reviews.py` (`POST /api/v1/reviews`) | Logic Defect |
| **SEC-AUDIT-03** | Missing Rate Limiting on Password Reset Endpoints | **MEDIUM** | `backend/app/api/v1/endpoints/auth.py` (`POST /forgot-password`) | Architecture Gap |
| **SEC-AUDIT-04** | Permissive Default CORS Origins | **LOW** | `backend/app/core/config.py` (`BACKEND_CORS_ORIGINS`) | Configuration |
| **SEC-AUDIT-05** | Production Secret Key Fallback in Configuration | **LOW** | `backend/app/core/config.py` (`SECRET_KEY`) | Configuration |
| **SEC-AUDIT-06** | Lack of Server-Side Geolocation Jittering for Observers | **INFORMATIONAL**| `backend/app/api/v1/endpoints/locations.py` | Privacy Architecture |

---

## 3. Deep-Dive Vulnerability Analysis & Remediation

### SEC-AUDIT-01: Development Reset Token Exposure Endpoint
- **Severity:** **MEDIUM** (Potential High if deployed with `ENVIRONMENT=development` in staging/production)
- **CWE:** CWE-489 (Active Debug Code)
- **Affected Endpoint:** `GET /api/v1/auth/dev/reset-token?email=...`
- **Analysis:**
  ```python
  @router.get("/dev/reset-token", summary="Dev Helper: Fetch Active Reset Token")
  def get_dev_reset_token(email: str, db: Session = Depends(get_db)):
      if settings.ENVIRONMENT != "development":
          raise HTTPException(status_code=403, detail="Endpoint disabled in production.")
      user = db.scalars(select(User).where(func.lower(User.email) == email.strip().lower())).first()
      return {"email": user.email, "reset_token": user.reset_password_token}
  ```
  While the endpoint is guarded by `settings.ENVIRONMENT != "development"`, retaining development backdoor routes in the main production codebase introduces risk if configuration defaults are mismanaged.
- **Remediation:** Remove this route entirely prior to production deployment, or move it to a test harness file outside the API router.

---

### SEC-AUDIT-02: Review Reciprocity Status Mismatch
- **Severity:** **MEDIUM** (Functional Denial of Service on Review Feature)
- **CWE:** CWE-840 (Business Logic Defect)
- **Affected Endpoint:** `POST /api/v1/reviews`
- **Analysis:**
  Lines 32–38 of `backend/app/api/v1/endpoints/reviews.py`:
  ```python
  is_passenger = db.scalars(
      select(RideRequest).where(
          RideRequest.ride_id == ride.id,
          RideRequest.passenger_id == current_user.id,
          RideRequest.status == "accepted",  # BUG: Status is "completed" on finished trips!
      )
  ).first() is not None
  ```
  When a trip finishes, `RideRequest.status` is set to `"completed"`. A legitimate passenger attempting to rate their completed ride is rejected with `HTTP 403 Forbidden: "You are not a participant in this ride."`.
- **Remediation:**
  Update query to:
  ```python
  RideRequest.status.in_(["accepted", "confirmed", "started", "completed"])
  ```
  Also verify that when the rider reviews a passenger, `rev_in.reviewee_id` matches an accepted/completed passenger on that ride.

---

### SEC-AUDIT-03: Missing Rate Limiting on Password Reset Endpoints
- **Severity:** **MEDIUM**
- **CWE:** CWE-307 (Improper Restriction of Excessive Authentication Attempts)
- **Affected Endpoint:** `POST /api/v1/auth/forgot-password`
- **Analysis:**
  The `forgot-password` endpoint generates a reset token and attempts to send an email. Although account enumeration is mitigated by returning a generic success message, an attacker could trigger an email flooding denial-of-service attack or exhaust SMTP quotas.
- **Remediation:** Implement IP-based and identifier-based rate limiting (e.g. `slowapi` or Redis bucket limiter: max 3 requests per email per hour).

---

### SEC-AUDIT-04: Permissive Default CORS Origins
- **Severity:** **LOW**
- **CWE:** CWE-942 (Permissive Cross-Domain Policy)
- **Affected File:** `backend/app/core/config.py`
- **Analysis:**
  `BACKEND_CORS_ORIGINS` defaults to `["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000", "http://127.0.0.1:8000"]`.
  In production, this must be explicitly overridden via `.env` to the authorized domain (e.g., `https://varsitychaka.com`).
- **Remediation:** Add runtime warning if CORS contains `localhost` when `ENVIRONMENT == "production"`.

---

### SEC-AUDIT-05: Secret Key Fallback in Configuration
- **Severity:** **LOW**
- **CWE:** CWE-798 (Use of Hard-coded Credentials)
- **Affected File:** `backend/app/core/config.py`
- **Analysis:**
  `SECRET_KEY` falls back to `"varsity_chaka_super_secret_jwt_key_2026_production_grade"` if the environment variable is not provided.
- **Remediation:** Enforce that in production (`ENVIRONMENT == "production"`), the application raises a fatal startup exception if `SECRET_KEY` matches the default string or is less than 64 characters long.

---

### SEC-AUDIT-06: Lack of Server-Side Geolocation Jittering for Observers
- **Severity:** **INFORMATIONAL**
- **CWE:** CWE-359 (Exposure of Private Personal Information)
- **Affected Endpoint:** `GET /api/v1/rides/{id}/location`
- **Analysis:**
  Telemetry streams raw coordinates (`latitude`, `longitude`, `accuracy_meters`). While access is strictly limited to confirmed participants and terminates upon trip completion, high-precision GPS tracking in student residential areas could expose exact student home addresses.
- **Remediation:** Optional privacy enhancement: apply 100m coordinate jittering until the rider approaches within 500m of the designated campus pickup hub.

---

## 4. Multi-Tenant Isolation Verification

Varsity Chaka's multi-tenant architecture was tested for cross-tenant IDOR vulnerabilities:
1. **Rider Verification Queue:** University Admins querying `/api/v1/admin/verification/riders/queue` receive only applications belonging to their university.
2. **Document Streaming:** University Admins attempting to access driving licenses from other universities receive `HTTP 403 Forbidden`.
3. **Ride Feeds:** Rides are isolated by institutional email domain matching.
4. **Conclusion:** **Multi-tenant isolation is robust and production-grade.**
