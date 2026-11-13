# Varsity Chaka - System Architecture & Engineering Guide

## 1. System Vision & Domain Model
**Varsity Chaka** is a specialized, multi-university motorcycle ride-sharing and cost-sharing platform engineered exclusively for verified university students, faculty, and campus staff. 

The core mission is **mobility optimization and cost-sharing**, connecting motorcycle owners who have an empty seat on their existing daily commute with campus peers traveling the same corridor. It is strictly **non-commercial** and operates on a peer-to-peer fuel reimbursement model.

---

## 2. Multi-Tenant Architectural Foundation
A fundamental principle of the platform is **university multi-tenancy with strict peer verification**. 
- The initial launch tenant is **Daffodil International University (DIU)**.
- Each university tenant has an institutional email domain (e.g., `diu.edu.bd`), campus hubs (Ashulia Daffodil Smart City, Dhanmondi campus), and tenant-isolated data scopes.
- Future phases will add additional university tenants (e.g. BRACU, NSU, AIUB, UIU) without architectural redesign.

---

## 3. Database Layer & Database Portability (SQLite to MySQL)
Phase 1, Phase 2, and Phase 3 utilize **SQLite** for rapid development, testing, and portable demonstration. 

To ensure **100% seamless migration to MySQL** in future phases:
1. **Standard SQLAlchemy 2.0 ORM**: No vendor-specific raw SQL or database-exclusive dialect features (avoiding SQLite JSON extensions, non-standard triggers).
2. **Explicit Portable Data Types**:
   - `String(150)`, `String(100)`, `String(50)`, `String(255)` with explicit lengths.
   - Standard `DateTime(timezone=True)` with server-default timestamps.
   - Native `Boolean` mappings.
   - Standard foreign keys with cascading options.
3. **Environment-Driven Connection**:
   - All connection logic reads `DATABASE_URL` from `.env`.
   - SQLite development default: `sqlite:///./varsity_chaka.db`
   - Future production MySQL URL: `mysql+pymysql://<user>:<password>@<host>:3306/<dbname>?charset=utf8mb4`
4. **Alembic Versioned Migrations**:
   - `0001_initial_university`: Base universities table.
   - `0002_create_user_table`: Users table, foreign keys, and role capability flags.
   - `0003_add_username_column`: Username column and unique index for administrative identification.

---

## 4. Current Database Schemas

### Table: `universities`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | Integer | Primary Key, Autoincrement | Unique tenant ID |
| `name` | String(150) | Unique, Not Null, Indexed | Full institutional name |
| `slug` | String(50) | Unique, Not Null, Indexed | Unique URL/tenant slug (`diu`) |
| `email_domain` | String(100) | Unique, Not Null, Indexed | Mandatory domain (`diu.edu.bd`) |
| `logo_url` | String(255) | Nullable | Path to university badge/logo |
| `primary_color` | String(20) | Nullable, Default `#16a34a` | Institutional brand color |
| `is_active` | Boolean | Not Null, Default `True` | Tenant active state |
| `created_at` | DateTime | Not Null, UTC default | Record creation timestamp |
| `updated_at` | DateTime | Not Null, UTC default/update | Record last modification |

### Table: `users`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | Integer | Primary Key, Autoincrement | Unique user ID |
| `university_id` | Integer | ForeignKey(`universities.id`), Indexed | University tenant partition |
| `full_name` | String(100) | Not Null | User's full name |
| `username` | String(50) | Unique, Nullable, Indexed | Handle for platform administration |
| `email` | String(150) | Unique, Not Null, Indexed | Institutional email address |
| `password_hash` | String(255) | Not Null | Salted bcrypt password hash |
| `student_id` | String(50) | Nullable, Indexed | Student / Faculty ID card number |
| `role` | String(30) | Not Null, Default `student` | User role (`student`, `admin`, `university_admin`, `super_admin`) |
| `is_rider` | Boolean | Not Null, Default `False` | Rider capability flag |
| `is_passenger` | Boolean | Not Null, Default `True` | Default passenger capability flag |
| `is_email_verified`| Boolean | Not Null, Default `False` | Institutional email verification flag |
| `verification_code`| String(10) | Nullable | 6-digit active verification code |
| `verification_code_expires_at` | DateTime | Nullable | Expiration timestamp (24h default) |
| `is_active` | Boolean | Not Null, Default `True` | Account operational status |
| `created_at` | DateTime | Not Null, UTC default | Record creation timestamp |
| `updated_at` | DateTime | Not Null, UTC default/update | Record last modification |

---

## 5. Role & Capability Architecture (Part B & Part G)
The system adopts an extensible, dual-capability architecture:
1. **Primary Role (`role`)**:
   - `student`: Standard university student or campus member.
   - `admin`: Platform operator and system administrator.
   - `university_admin`: Campus student affairs / proctorial administrator.
   - `super_admin`: Platform owner.
2. **Dual Passenger / Rider Capability**:
   - Every registered student starts with `is_passenger = True`.
   - When a student completes rider application and vehicle document verification in future phases, `is_rider = True` is granted without creating a duplicate account or forcing separate logins.
   - This keeps the database normalized and student records unified under one institutional identity.
3. **Role-Based Authorization Dependency (`get_current_admin`)**:
   - Rejects non-admin users (`role == "student"`) with `HTTP 403 Forbidden`.
   - Restricts sensitive admin dashboard endpoints and user directories to authorized personnel.

---

## 6. Authentication & Security Architecture
- **Password Security**: Salted `bcrypt` hashing with auto-generated salts. Plaintext passwords are never persisted or logged.
- **Admin Development Credentials**: Configured via environment variables (`ADMIN_USERNAME="tarek"`, `ADMIN_PASSWORD="tarek12345"`). Plain password is never hardcoded in source.
- **Separation of Concerns**: Student login (`#/login`) and Admin login (`#/admin/login`) are kept logically separate. Public navigation never exposes admin links.
- **University Email Domain Enforcement**: Validated dynamically against the selected university's `email_domain` in the database. Out-of-domain emails (e.g., `@gmail.com`) are rejected with `HTTP 400`.
- **JWT Authorization**: Signed using `HS256` with environment-configured `SECRET_KEY`.
- **Protected Dependencies**: `get_current_user` and `get_current_admin` validate bearer tokens, ensure accounts are active, and query the user record.
- **Safe API Serialization**: User responses exclude `password_hash` and `verification_code`.

---

## 7. API Endpoints

### Core & Health
- `GET /`: API metadata and status summary.
- `GET /api/health`: Direct health check confirming running status and database connection.
- `GET /api/v1/health`: Versioned health endpoint.

### Universities
- `GET /api/v1/universities/`: List all supported active university tenants.
- `GET /api/v1/universities/{slug}`: Retrieve specific university details by slug.

### Student Authentication (Phase 2)
- `POST /api/v1/auth/register`: Register new student account with university domain check.
- `POST /api/v1/auth/verify-email`: Verify account using 6-digit verification code.
- `POST /api/v1/auth/resend-verification`: Issue a new verification code.
- `POST /api/v1/auth/login`: Authenticate verified student and issue JWT token.
- `GET /api/v1/auth/me`: Protected endpoint retrieving current user profile.
- `POST /api/v1/auth/logout`: Clears session / confirms client logout.
- `GET /api/v1/auth/dev/code`: Development helper endpoint returning active verification code for local testing.

### Administrator Portal (Phase 3)
- `POST /api/v1/admin/login`: Authenticate administrator using username or email and issue JWT token. Rejects non-admin users with `HTTP 403`.
- `GET /api/v1/admin/dashboard`: Protected overview endpoint returning total users, verified users, pending verifications, and campus tenant stats.
- `GET /api/v1/admin/users`: Protected endpoint listing registered student and admin accounts with verification states.
- `GET /api/v1/admin/universities`: Protected endpoint listing university tenants with student counts.
