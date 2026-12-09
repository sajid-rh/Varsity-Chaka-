# Varsity Chaka (ভার্সিটি চাকা)

> Multi-university motorcycle ride-sharing and cost-sharing platform exclusively for verified university students.

---

## 1. Project Overview

Varsity Chaka is a university-exclusive mobility platform. A student rider who is already commuting to campus or home on a motorcycle can offer one available seat to a verified classmate traveling along the same corridor.

This is a **mobility optimization and cost-sharing** platform. It is **NOT** a commercial ride-hailing company.

- **Initial Launch Tenant:** Daffodil International University (DIU)
- **Commute Hubs:** Daffodil Smart City (Ashulia) & Dhanmondi Campus
- **Current Milestone:** All 12 Phases 100% Completed — Production Ready for Commercial Sale
- **Student Dual Mode System:** 100% Verified (Single Account Auth, Passenger Mode, Approved Rider Mode, Persistent Mode Switching)
- **Database Migration Head:** Alembic Revision `0007_enterprise_platform_extensions`
- **Backend Test Suite:** 137/137 Tests Passing (100% Pass Rate)
- **Frontend Build Status:** Vite Production Build (Exit Code 0, Zero Warnings, <500 kB Chunk Code-Splitting)
- **Deployment Artifacts:** Multi-stage `Dockerfile`, `docker-compose.yml`, `nginx.conf`, `.env.production.example`
- **Detailed Audit Documentation:** [`docs/final_dual_mode_implementation_report.md`](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/docs/final_dual_mode_implementation_report.md) | [`docs/dual_mode_test_report.md`](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/docs/dual_mode_test_report.md) | [`docs/final_12_phase_completion_report.md`](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/docs/final_12_phase_completion_report.md) | [`docs/production_readiness_final_report.md`](file:///c:/Users/DFIT/Desktop/Varsity%20Chaka/docs/production_readiness_final_report.md)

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
