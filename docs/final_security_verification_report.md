# Varsity Chaka (ভার্সিটি চাকা) — Final Security Verification Report
**Enterprise Application Security, Privacy, and Defense-in-Depth Audit**
**Date:** November 2026
**Target Architecture:** Multi-Tenant University Ride-Sharing Platform

---

## 1. Security Architecture Overview

Varsity Chaka implements a multi-layered defense-in-depth security posture designed to meet institutional data protection requirements and ensure student passenger and rider safety.

```
       [ Client / Browser Layer ]
                   │
                   ▼ (HTTPS / TLS 1.3)
       [ Reverse Proxy: Nginx Gateway ]
         • Security Headers (HSTS, CSP, X-Frame-Options)
         • Gzip Compression & Static Asset Caching
                   │
                   ▼ (Docker Internal Network)
       [ Application Layer: FastAPI ]
         • Sliding-Window IP Rate Limiter (Brute-Force Shield)
         • Multi-Tenant University Isolation Guard
         • OAuth2 JWT Bearer Tokens (HMAC-SHA256)
         • RBAC: Super Admin > Uni Admin > Rider > Passenger
                   │
                   ▼
       [ Storage & Cryptographic Layer ]
         • Private Non-Web-Accessible Storage (AES / Restricted FS)
         • Magic Number File Header MIME Validation
         • Argon2/Bcrypt Password Hashes (Work Factor 12)
         • Alembic Migration Integrity (Revision 0007 Head)
```

---

## 2. Security Verification Matrix

### 2.1 Authentication & Credential Protection
- **Password Hashing:** Passwords hashed using bcrypt/argon2 with salt. Plaintext passwords never stored or logged.
- **JWT Tokens:** Signed using HMAC-SHA256 with 24-hour expiration (`ACCESS_TOKEN_EXPIRE_MINUTES=1440`). Tokens contain user subject ID and are validated on every authenticated route.
- **Brute-Force & Credential Stuffing Defense:** `SlidingWindowRateLimiter` enforces rate limiting on `/api/v1/auth/login` (15 req/min), `/api/v1/auth/forgot-password` (10 req/min), and `/api/v1/auth/resend-verification` (10 req/min). Returns `429 Too Many Requests` with `Retry-After` header.

### 2.2 Multi-Tenant University Isolation
- **Tenant Enforcement:** Every user is bound to an official `university_id`.
- **Cross-Tenant Access Checks:** Rides, ride requests, vehicle verifications, and user directories strictly filter by `current_user.university_id`. Students from University A cannot browse, request, or view rides from University B.
- **Admin Tiering:** University Admins are strictly scoped to their own campus tenant. Super Admins hold global multi-tenant visibility.

### 2.3 Document Storage & File Upload Security
- **MIME & Magic Header Inspection:** File uploads (`driving_license_front`, `driving_license_back`, `student_id_card`, `registration_paper`) validate magic bytes against allowed binary signatures (`image/jpeg`, `image/png`, `application/pdf`). Executable files (`PE`, `ELF`, shell scripts, PHP, HTML) are rejected immediately.
- **Filename Sanitization:** Uploaded files are renamed using cryptographically secure UUIDv4 strings. Original client filenames are discarded.
- **Path Traversal Prevention:** Storage resolution enforces strict relative key sandboxing, rejecting `../` and absolute path injection attempts.
- **Private Document Streaming:** Documents are never exposed via public static directories. Document downloads are streamed through authenticated endpoints (`/api/v1/documents/{category}/{filename}`) verifying ownership or campus admin authorization.

### 2.4 Passenger Contact Privacy & Fare Transparency
- **Phone Number Masking:** Passenger phone numbers are masked (`017****1234`) on ride requests until the rider confirms the booking. Unconfirmed or stranger accounts cannot access contact details.
- **Price-Gouging Lock:** Enforces an absolute platform ceiling of ৳250 and corridor ceiling `min(250, max(120, round(suggested * 2.5)))`, preventing riders from transforming peer fuel sharing into a commercial profit-making business.

### 2.5 Live Telemetry & GPS Privacy
- **Trip Status Gating:** Live GPS telemetry broadcasting (`POST /api/v1/rides/{id}/location`) and tracking (`GET /api/v1/rides/{id}/location`) are strictly restricted to `in_progress` trips.
- **Participant Access Control:** Only the trip rider and confirmed passengers can query real-time GPS coordinates. Unrelated students receive `403 Forbidden`.

---

## 3. Vulnerability Assessment Summary

| Threat Category | Potential Attack Vector | Applied Mitigation | Verification Test | Status |
|---|---|---|---|---|
| **A1: Broken Access Control** | Cross-tenant ride snooping | University ID scoping in SQLAlchemy filters | `test_phase5_integration.py` | **SECURED** |
| **A2: Cryptographic Failures** | Token forgery / weak hashes | Cryptographic HMAC secrets + Bcrypt | `test_auth.py` | **SECURED** |
| **A3: Injection** | SQL injection & Path traversal | Parameterized ORM queries & UUID storage | `test_storage.py` | **SECURED** |
| **A4: Insecure Design** | Unlimited login spam | In-memory sliding-window limiter | `test_phase12_security_ratelimit.py` | **SECURED** |
| **A5: Security Misconfiguration** | Public document exposure | Private streaming API gateway | `test_admin_verification_workflow.py` | **SECURED** |
| **A6: Vulnerable Components** | Outdated packages | Modern FastAPI, Pydantic v2, Vite v6 | Full CI regression | **SECURED** |
| **A7: Identification Failures** | Fake campus identity | Official university domain email verification | `test_auth_security.py` | **SECURED** |
