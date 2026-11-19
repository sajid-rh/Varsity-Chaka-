# Varsity Chaka (ভার্সিটি চাকা) — Production Deployment Guide
**Enterprise Operations, Infrastructure Setup, and Production Runbook**
**Stack:** FastAPI, React + Vite, SQLAlchemy, Alembic, SQLite/PostgreSQL, Nginx, Docker

---

## 1. System Requirements

### Hardware Specifications
- **Minimum:** 2 vCPU, 4 GB RAM, 40 GB NVMe SSD (Supports ~5,000 active campus commuters).
- **Recommended Enterprise:** 4 vCPU, 8 GB RAM, 100 GB NVMe SSD (Supports ~25,000 active campus commuters across 10 universities).

### Software Environment
- **Operating System:** Ubuntu 22.04 LTS / Debian 12 / RHEL 9 (or Windows Server 2022).
- **Runtimes:** Python 3.12+ (or 3.13), Node.js 20+ LTS, Docker & Docker Compose v2.20+.
- **Reverse Proxy:** Nginx 1.24+ with SSL/TLS (Certbot / Let's Encrypt).

---

## 2. Quick-Start Deployment (Docker Compose)

The fastest, standard way to deploy Varsity Chaka in an enterprise cloud environment is via Docker Compose.

### Step 1: Clone Repository & Configure Environment
```bash
git clone https://github.com/varsitychaka/platform.git /opt/varsity-chaka
cd /opt/varsity-chaka

# Copy production environment template
cp .env.production.example .env.production

# Generate secure cryptographic key
openssl rand -hex 32
# Insert generated key into SECRET_KEY in .env.production
```

### Step 2: Build & Launch Containers
```bash
docker compose up -d --build
```

### Step 3: Verify Container Health
```bash
docker compose ps
docker compose logs -f backend
```
Access `http://<SERVER_IP>/api/v1/health` to confirm:
```json
{
  "status": "ok",
  "project_name": "Varsity Chaka",
  "version": "1.0.0",
  "database": "connected"
}
```

---

## 3. Manual Native Deployment (Linux Host)

### 3.1 Backend Deployment
```bash
cd /opt/varsity-chaka/backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install production dependencies
pip install --upgrade pip
pip install -r requirements.txt

# Run database migrations to head revision
alembic upgrade head

# Seed initial university tenant and super admin (if fresh setup)
python -c "from app.db.init_db import init_db; init_db()"
```

#### Systemd Service Configuration (`/etc/systemd/system/varsity-chaka-backend.service`)
```ini
[Unit]
Description=Varsity Chaka FastAPI Backend Application
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/opt/varsity-chaka/backend
EnvironmentFile=/opt/varsity-chaka/.env.production
ExecStart=/opt/varsity-chaka/backend/venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 4
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```
Enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now varsity-chaka-backend
```

### 3.2 Frontend Build & Static Serving
```bash
cd /opt/varsity-chaka/frontend

# Install dependencies
npm ci

# Compile production bundle
npm run build
# Output files are placed in /opt/varsity-chaka/frontend/dist
```

### 3.3 Nginx Reverse Proxy & SSL Setup
Copy `nginx.conf` into `/etc/nginx/sites-available/varsitychaka` and point root to `/opt/varsity-chaka/frontend/dist`:
```bash
sudo ln -s /etc/nginx/sites-available/varsitychaka /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Issue Let's Encrypt Free SSL Certificate
sudo certbot --nginx -d varsitychaka.com -d www.varsitychaka.com
```

---

## 4. Maintenance & Operational Procedures

### Running Database Migrations
```bash
cd /opt/varsity-chaka/backend
source venv/bin/activate
alembic upgrade head
```

### Backup Procedures
- **Database Backup:**
  ```bash
  sqlite3 /opt/varsity-chaka/backend/varsity_chaka.db ".backup '/opt/backups/varsity_chaka_$(date +%F_%T).db'"
  ```
- **Document Storage Backup:**
  ```bash
  rsync -avz /opt/varsity-chaka/backend/storage/documents/ /opt/backups/documents/
  ```

### Automated Stale Trip Maintenance Sweep
Schedule a daily cron job to trigger the lifecycle sweep endpoint:
```bash
0 2 * * * curl -X POST -H "Authorization: Bearer <ADMIN_TOKEN>" http://127.0.0.1:8000/api/v1/rides/auto-complete-stale
```
