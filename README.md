# Varsity Chaka (ভার্সিটি চাকা)

> Multi-university motorcycle ride-sharing and cost-sharing platform exclusively for verified university students.

---

## 1. Project Overview

Varsity Chaka is a university-exclusive mobility platform. A student rider who is already commuting to campus or home on a motorcycle can offer one available seat to a verified classmate traveling along the same corridor.

This is a **mobility optimization and cost-sharing** platform. It is **NOT** a commercial ride-hailing company.

- **Initial Launch Tenant:** Daffodil International University (DIU)
- **Commute Hubs:** Daffodil Smart City (Ashulia) & Dhanmondi Campus
- **Current Milestone:** Phase 3 (Admin Authentication & Admin Dashboard Foundation)

---

## 2. Technology Stack

### Backend:
- **Framework:** Python 3.13 / FastAPI
- **Security:** Salted `bcrypt` for password hashing, `pyjwt` for JWT bearer tokens, RBAC dependencies (`get_current_admin`)
- **ORM:** SQLAlchemy 2.0 (Declarative Base, portable typing)
- **Migrations:** Alembic
- **Validation:** Pydantic v2 & `email-validator`
- **Server:** Uvicorn (ASGI)

### Database:
- **Engine:** SQLite (for development & demo)
- **Portability:** 100% portable to MySQL / PostgreSQL with zero raw SQL.

### Frontend:
- **Architecture:** Modern responsive Web Application
- **Tooling:** Vite
- **Design System:** Custom CSS Design Tokens (Plus Jakarta Sans & Outfit, Tech Emerald & Amber palette)
- **Navigation:** Client-side hash routing with public, student-protected, and admin-protected routes
- **Layouts:** Public responsive shell + Dedicated isolated Admin Dashboard layout

---

## 3. Project Structure

```text
Varsity Chaka/
│
├── backend/
│   ├── alembic/                          # Alembic migration environment
│   │   ├── versions/                     # Migration scripts
│   │   │   ├── 2026_11_13_0001_initial_university.py
│   │   │   ├── 2026_11_13_0002_create_user_table.py
│   │   │   └── 2026_11_13_0003_add_username_column.py
│   │   ├── env.py
│   │   └── script.py.mako
│   ├── app/
│   │   ├── api/
│   │   │   ├── deps.py                   # Auth dependencies (get_current_user, get_current_admin)
│   │   │   └── v1/
│   │   │       ├── endpoints/
│   │   │       │   ├── admin.py          # Admin login, dashboard stats, users & universities lists
│   │   │       │   ├── auth.py           # Register, login, verify, me, logout
│   │   │       │   ├── health.py         # Health check endpoint
│   │   │       │   └── universities.py   # Universities tenant endpoints
│   │   │       └── api.py                # API router
│   │   ├── core/
│   │   │   ├── config.py                 # Settings (JWT secrets, admin credentials, DB, CORS)
│   │   │   └── security.py               # Bcrypt password hashing & JWT tokens
│   │   ├── db/
│   │   │   ├── base.py                   # Declarative Base
│   │   │   ├── init_db.py                # Idempotent DB seeder (DIU tenant & default admin)
│   │   │   └── session.py                # SQLAlchemy engine & session maker
│   │   ├── models/
│   │   │   ├── university.py             # University tenant model
│   │   │   └── user.py                   # User model, UserRole constants, username column
│   │   ├── schemas/
│   │   │   ├── admin.py                  # AdminLogin, AdminDashboardStats, AdminUserListItem
│   │   │   ├── common.py                 # Common response schemas
│   │   │   ├── university.py             # University validation schemas
│   │   │   └── user.py                   # Register, Login, Verify, Token, Profile schemas
│   │   ├── services/
│   │   │   ├── admin_service.py          # Admin authentication, platform metrics, user overviews
│   │   │   ├── university_service.py     # University operations
│   │   │   └── user_service.py           # Auth, domain validation, verification
│   │   └── main.py                       # FastAPI application & lifecycle
│   ├── tests/
│   │   ├── test_admin.py                 # Phase 3 Admin auth & dashboard tests
│   │   ├── test_api.py                   # Phase 1 public endpoints tests
│   │   └── test_auth.py                  # Phase 2 complete auth lifecycle tests
│   ├── alembic.ini                       # Alembic migration configuration
│   ├── requirements.txt                  # Python dependencies
│   ├── .env                              # Environment variables
│   └── .env.example                      # Environment variables template
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminLayout.js            # Dedicated Admin layout with sidebar & topbar
│   │   │   ├── Navbar.js                 # Responsive navigation with auth state
│   │   │   ├── Footer.js                 # Public footer with tenant details
│   │   │   └── Phase2Modal.js            # Early access info modal
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.js     # Admin metric overview & tenant health
│   │   │   │   ├── AdminLogin.js         # Dedicated Admin login page
│   │   │   │   ├── AdminPlaceholders.js  # Verification & Settings phase placeholders
│   │   │   │   ├── AdminUniversities.js  # University tenant overview & stats
│   │   │   │   └── AdminUsers.js         # User roster table & search filter
│   │   │   ├── Home.js                   # Landing page
│   │   │   ├── About.js                  # About view
│   │   │   ├── HowItWorks.js             # How It Works view
│   │   │   ├── Safety.js                 # Safety view
│   │   │   ├── Universities.js           # Supported Universities view
│   │   │   ├── FAQ.js                    # FAQ view
│   │   │   ├── Contact.js                # Contact view
│   │   │   ├── Register.js               # Registration with domain validation
│   │   │   ├── Login.js                  # Authentication view
│   │   │   ├── VerifyEmail.js            # 6-digit email verification view
│   │   │   └── Account.js                # Protected basic account page
│   │   ├── styles/
│   │   │   ├── variables.css             # Design tokens & color variables
│   │   │   ├── base.css                  # Base reset & typography
│   │   │   └── components.css            # Reusable UI component & admin dashboard styling
│   │   ├── utils/
│   │   │   └── auth.js                   # Token & session state management (isAdmin helper)
│   │   ├── router.js                     # Client-side router & role-based route protection
│   │   └── main.js                       # Frontend bootstrap entrypoint
│   ├── index.html                        # Application HTML shell
│   ├── package.json                      # Frontend scripts & Vite dependencies
│   └── vite.config.js                    # Vite configuration with API proxy
│
├── docs/
│   ├── architecture.md                   # System architecture & role foundation
│   ├── phase1-overview.md                # Phase 1 deliverables & verification
│   ├── phase2-overview.md                # Phase 2 deliverables & verification
│   └── phase3-overview.md                # Phase 3 deliverables & verification
│
├── README.md                             # Project documentation
└── .gitignore                            # Git exclusion rules
```

---

## 4. Default Development Admin Account

For local development and testing, a default administrative account is pre-configured via environment variables:

- **Username:** `tarek`
- **Email:** `admin@varsitychaka.com`
- **Password:** `tarek12345`
- **Role:** `admin`

> [!IMPORTANT]
> The plain password is **NEVER** stored in source code or the database. It is loaded strictly via environment variables (`ADMIN_PASSWORD`), salted, and hashed using `bcrypt` during `init_db.py`.

---

## 5. Setup and Running Instructions

### Prerequisites:
- Python 3.10+ (tested with Python 3.13)
- Node.js 18+ (tested with Node v26)

---

### Step 1: Backend Setup & Running

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Activate the virtual environment:**
   - **Windows (PowerShell):**
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux:**
     ```bash
     source venv/bin/activate
     ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Apply database migrations & seed initial tenant & admin:**
   ```bash
   alembic upgrade head
   python -m app.db.init_db
   ```

5. **Start the FastAPI backend server:**
   ```bash
   uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
   ```

6. **Interactive API Documentation:**
   - Swagger UI: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
   - ReDoc: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

7. **Run backend integration test suites:**
   ```bash
   pytest tests -v
   ```

---

### Step 2: Frontend Setup & Running

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies (if not already installed):**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Access the application in your browser:**
   - Public Website: [http://localhost:5173](http://localhost:5173)
   - Student Registration: [http://localhost:5173/#/register](http://localhost:5173/#/register)
   - Student Login: [http://localhost:5173/#/login](http://localhost:5173/#/login)
   - **Admin Login:** [http://localhost:5173/#/admin/login](http://localhost:5173/#/admin/login)
   - **Admin Dashboard:** [http://localhost:5173/#/admin/dashboard](http://localhost:5173/#/admin/dashboard)

---

## 6. Admin Authentication & Route Protection

1. **Admin Login (`#/admin/login`):**
   - Accessible to administrators using username (`tarek`) or email (`admin@varsitychaka.com`).
   - Rejects student credentials with an unauthorized error banner.
2. **Admin Route Guard:**
   - Direct navigation to any `admin/*` path checks both authentication status and the `admin` role.
   - Non-administrators or unauthenticated users are redirected to `#/admin/login`.
3. **Backend Authorization:**
   - Enforced by FastAPI's `get_current_admin` dependency.
   - Rejects unauthenticated calls with `HTTP 401 Unauthorized`.
   - Rejects student tokens with `HTTP 403 Forbidden` (`{"detail": "Administrative privileges required"}`).

---

## 7. Features Intentionally Deferred to Future Phases

To maintain strict adherence to Phase 3 boundaries, the following features remain intentionally **deferred**:
- Rider driving license and motorcycle registration document upload & review pipeline.
- Route creation, schedule posting, and seat booking workflows.
- Live ride matching and search filters.
- Real-time GPS location tracking and emergency alerts (SOS).
- In-app digital payments (bKash/Nagad) and transaction escrow.
- Full student and rider self-service dashboards.
