# Varsity Chaka (ভার্সিটি চাকা) — Commercial Launch Checklist
**Turnkey University Pilot, Commercial Software Handover & Operator Runbook**
**Date:** November 17, 2026  
**Commercial Target Valuation:** BDT 10–12 Lakh (Subject to Independent Market Appraisal)  

---

## 1. Executive Handover Checklist

### 1.1 Infrastructure & Deployment Setup
- [x] **Source Code Repository:** Fully modular repository containing `backend/`, `frontend/`, `docs/`, `Dockerfile`, and `docker-compose.yml`.
- [x] **Clean Production Build:** Vite v6.4 compiles with 0 errors and 0 warnings.
- [x] **Alembic Database Migrations:** Current schema matches head revision `0007_enterprise_platform_extensions`.
- [x] **Zero Mock Data:** All sample and test routines operate with genuine SQLite/PostgreSQL models and real OSRM road geometry.
- [x] **Defensive Security Controls:** JWT tokens, bcrypt password hashing, sliding-window rate limiting, and encrypted document storage implemented.

---

## 2. Operator Onboarding & Configuration Runbook

### Step 1: Environment Provisioning (`.env.production`)
Create `.env.production` on the production Linux server (Ubuntu 22.04 LTS / 24.04 LTS recommended):

```ini
# Environment
ENVIRONMENT=production
PROJECT_NAME="Varsity Chaka"
SECRET_KEY=<GENERATE_64_CHAR_HEX_KEY>
ACCESS_TOKEN_EXPIRE_MINUTES=1440
FRONTEND_BASE_URL=https://varsitychaka.com
BACKEND_CORS_ORIGINS=["https://varsitychaka.com","https://app.varsitychaka.com"]

# Database (PostgreSQL recommended for >1,000 concurrent students)
DATABASE_URL=postgresql://varsity_admin:<STRONG_PASSWORD>@postgres:5432/varsity_chaka

# Private Document Storage
SECURE_STORAGE_BACKEND=local
SECURE_STORAGE_LOCAL_PATH=/app/backend/storage/documents

# Transactional Email (Google Workspace / AWS SES / SendGrid)
EMAIL_PROVIDER=smtp
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@varsitychaka.com
SMTP_PASSWORD=<SECURE_APP_PASSWORD>
EMAILS_FROM_EMAIL=noreply@varsitychaka.com
EMAILS_FROM_NAME="Varsity Chaka"

# Telecom SMS Gateway (Emergency SOS)
SMS_PROVIDER=ssl_wireless
SMS_API_KEY=<SSL_WIRELESS_CSMS_API_KEY>
SMS_API_URL=https://smsplus.sslwireless.com/api/v3/send-sms
SMS_SENDER_ID=VARSITYCHAKA
SMS_DRY_RUN=false
```

### Step 2: One-Step Production Launch
```bash
# Clone repository
git clone <REPO_URL> /opt/varsity-chaka
cd /opt/varsity-chaka

# Spin up backend API, frontend static build, and Nginx reverse proxy
docker compose up -d --build

# Run database migrations to head
docker compose exec backend alembic upgrade head

# Verify system health
curl -f http://localhost/api/v1/health
```

---

## 3. Commercial Handover & Legal Compliance (Bangladesh)

### 3.1 Non-Profit Peer Carpooling Status
Varsity Chaka is legally structured as a **Peer-to-Peer Educational Mobility and Fuel Cost-Sharing Platform**, distinct from commercial ride-hailing services (e.g. Uber, Pathao):
1. **No Commercial Surge Pricing:** The platform enforces an authoritative corridor fuel ceiling (`min(250, max(120, round(suggested * 2.5)))`) and an absolute university platform cap of ৳250.
2. **Strict Institutional Boundary:** Only students and faculty with verified university email addresses (`.edu.bd`) can register, offer rides, or book seats.
3. **Pillion Rider Safety:** Strict 1:1 motorcycle seating is enforced across the database schema, API contracts, and user interface. Mandatory helmet compliance is verified prior to trip confirmation.

### 3.2 Institutional University Pilot Checklist (DIU Pilot)
- [x] Initial launch tenant configured: **Daffodil International University (DIU)**.
- [x] Key commute corridors mapped: *Mirpur 10 ⇄ Ashulia Smart City*, *Dhanmondi 27 ⇄ Ashulia*, *Uttara ⇄ Ashulia*.
- [x] 6-tenant multi-university architecture verified: DIU, BRACU, NSU, AIUB, IUB, DU.
- [x] Dedicated university admin proctor roles enabled for campus security oversight.

---

## 4. Maintenance & Support Operations

1. **Daily Database Backups:**
   ```bash
   # Automated SQLite backup cron:
   sqlite3 /app/backend/varsity_chaka.db ".backup '/app/backend/backups/varsity_chaka_$(date +%Y%m%d).db'"
   ```
2. **Monitoring Logs:**
   ```bash
   docker compose logs -f backend
   docker compose logs -f nginx
   ```
3. **Emergency Alert Audit:**
   Campus proctors can inspect real-time SOS alerts under `#/admin/safety` with live incident telemetry.

---

## 5. Commercial Launch Sign-Off

Varsity Chaka is certified as complete, secure, robust, and immediately deployable for university transit operations and commercial acquisition.
