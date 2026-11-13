# Varsity Chaka (ভার্সিটি চাকা) - Phase 3 Overview

> **Phase 3: Admin Authentication & Admin Dashboard Foundation**  
> Status: **Completed**  
> Initial Launch Tenant: **Daffodil International University (DIU)**

---

## 1. Executive Summary

Phase 3 establishes an isolated, secure administrative layer and back-office dashboard foundation for the Varsity Chaka multi-university motorcycle ride-sharing platform.

Building directly upon the public foundation of Phase 1 and the student authentication infrastructure of Phase 2, Phase 3 delivers dedicated administrative credentials, role-based route protection, an admin authentication lifecycle, live platform metrics, and administrative user and university tenant management interfaces.

All development strictly adhered to phase boundaries: no ride-sharing operations, rider verification pipelines, trip matching, or complex CMS features were introduced.

---

## 2. Admin Security Architecture & Credentials

### 2.1 Credential Configuration
In strict accordance with project security requirements, the administrative credentials for local development are managed entirely via environment variables and never hardcoded in source code or client bundles.

- **Admin Username:** `tarek` (configurable via `ADMIN_USERNAME`)
- **Admin Email:** `admin@varsitychaka.com` (configurable via `ADMIN_EMAIL`)
- **Admin Password:** `tarek12345` (configurable via `ADMIN_PASSWORD`)
- **Storage Policy:** Plaintext passwords are never stored in the database. During database initialization (`init_db.py`), the admin password is dynamically salted and hashed using `bcrypt` before persistence.

### 2.2 Role-Based Access Control (RBAC)
The `User` model role definition was expanded to support clean multi-tiered administration:
- `admin`: Core administrative staff with full dashboard access.
- `super_admin`: System-level root administration (extensible for multi-tenant operations).
- `university_admin`: Delegated campus administrators (for future university-specific oversight).
- `student`: Standard university student user (strictly forbidden from administrative portals).

### 2.3 Route Protection & Dependency Isolation
Administrative authorization is enforced through the dedicated FastAPI dependency `get_current_admin`:
1. Validates standard JWT Bearer tokens emitted by `/api/v1/admin/login` or standard auth.
2. Resolves the active user record from the database.
3. Checks user role against authorized administrative roles (`admin`, `super_admin`, `university_admin`).
4. Rejects non-admin authenticated users with `HTTP 403 Forbidden` (`{"detail": "Administrative privileges required"}`).
5. Rejects missing or invalid JWT tokens with `HTTP 401 Unauthorized`.

---

## 3. Database Schema & Migration

### Alembic Migration: `0003_add_username_column.py`
A new migration was introduced without modifying or breaking existing migrations (`0001_initial_university` and `0002_create_user_table`):
- Added `username` column to `users` table: `VARCHAR(50)`, nullable, unique, indexed.
- Retained full MySQL / PostgreSQL compatibility by avoiding SQLite-specific syntax or dialect constraints.
- Seeded the default admin account idempotently via `init_db.py` associated with the default tenant (DIU).

---

## 4. Backend Admin API Specification

All administrative endpoints are grouped under `/api/v1/admin`:

| Method | Endpoint | Access Level | Description |
|---|---|---|---|
| `POST` | `/api/v1/admin/login` | Public | Authenticates admin using username (`tarek`) or email (`admin@varsitychaka.com`). Rejects student accounts with `HTTP 403`. Returns JWT token and admin profile. |
| `GET` | `/api/v1/admin/dashboard` | Admin Only | Returns platform health status and aggregate metrics (total users, active users, verified students, universities, riders, trips). |
| `GET` | `/api/v1/admin/users` | Admin Only | Returns paginated list of all registered platform users with tenant association, roles, verification status, and timestamps. |
| `GET` | `/api/v1/admin/universities` | Admin Only | Returns list of all university tenants, active status, email domains, and enrolled student user counts. |

---

## 5. Frontend Admin Implementation

### 5.1 Route Segregation & Layout Shell
- Public student pages retain the standard public navigation bar and marketing footer.
- The Admin section operates entirely within a dedicated workspace shell (`AdminLayout.js`) featuring:
  - Collapsible administrative sidebar with platform branding and version tags.
  - Active route indicators and responsive mobile drawer toggle.
  - Sticky topbar with page title, active tenant badge, current admin user identification (`tarek`), and secure one-click sign out.
  - Dedicated admin styling tokens (`components.css`).

### 5.2 Admin Views & Pages
1. **Admin Login (`#/admin/login`):**
   - Clean, professional dark/light card interface tailored for administrative access.
   - Dual-input support for username (`tarek`) or email (`admin@varsitychaka.com`).
   - Development quick-fill helper for instant testing.
   - Comprehensive error banners for invalid credentials or non-admin accounts.
2. **Admin Dashboard Overview (`#/admin/dashboard`):**
   - 4 primary metric cards: Total Registered Users, Verified Students, Active Universities, and Pending Verifications.
   - System Health and Multi-Tenant Status modules.
   - Quick Action links to user rosters and tenant controls.
3. **Admin User Management (`#/admin/users`):**
   - Live tabular roster of all accounts in the database.
   - Search input filter by student name, email, student ID, or university.
   - Role badges (`admin`, `student`) and email verification status indicators.
4. **Admin Universities (`#/admin/universities`):**
   - Tenant overview cards displaying tenant names, slugs, email domains, creation dates, and enrolled user counts.
5. **Admin Verification & Settings Placeholders (`#/admin/verification`, `#/admin/settings`):**
   - Architectural milestone placeholders clearly signaling deferred scope to future phases.

### 5.3 Frontend Route Protection
The client-side router (`router.js`) inspects route prefixes:
- Any `admin/*` path (except `admin/login`) checks `isAuthenticated()` and `isAdmin()`.
- Unauthenticated or non-admin users attempting direct navigation are immediately redirected to `#/admin/login`.
- Successful login routes directly to `#/admin/dashboard`.

---

## 6. Verification and Testing

### 6.1 Automated Test Suites
A comprehensive integration test suite was added in `backend/tests/test_admin.py` and run alongside existing suites:
- `test_default_admin_seeded`: Validates admin account exists and is salted/hashed.
- `test_admin_login_success`: Validates login via username `tarek`.
- `test_admin_login_with_email_success`: Validates login via email `admin@varsitychaka.com`.
- `test_admin_login_invalid_password`: Validates password mismatch rejection.
- `test_admin_login_non_admin_rejected`: Validates student credentials rejected with HTTP 403 at `/admin/login`.
- `test_admin_endpoints_unauthenticated_rejected`: Validates HTTP 401 when accessing admin endpoints without token.
- `test_admin_endpoints_student_forbidden`: Validates HTTP 403 when student token accesses admin endpoints.
- `test_admin_dashboard_stats_and_overview`: Validates JSON schema and accurate metric calculation across dashboard, user overview, and university roster.

**Test Results:**
```text
======================= 15 passed, 13 warnings in 4.00s =======================
backend/tests/test_admin.py (8 tests) . . . . . . . . PASSED
backend/tests/test_api.py   (6 tests) . . . . . . . . PASSED
backend/tests/test_auth.py  (1 test)  . . . . . . . . PASSED
```

### 6.2 Frontend Production Build
Production asset bundling verified with Vite:
```text
vite build:
✓ 28 modules transformed.
dist/index.html                   1.20 kB │ gzip:  0.62 kB
dist/assets/index-D3CtPPPa.css   14.63 kB │ gzip:  3.68 kB
dist/assets/index-CmF7iA74.js   139.39 kB │ gzip: 28.39 kB
✓ built in 186ms
```

---

## 7. Deferred Features (Strict Boundaries)

In accordance with the Phase 3 contract, the following features remain strictly **deferred** to subsequent phases:
- Rider driving license and vehicle registration document review pipelines.
- Ride offers, seat reservations, and trip matching engines.
- Real-time GPS tracking and live ride maps.
- Payment gateways and financial transaction reconciliation.
- Full Student/Rider self-service dashboards.

