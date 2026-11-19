# VARSITY CHAKA (ভার্সিটি চাকা) — PRODUCTION DEPLOYMENT GUIDE
## Step-by-Step Operations Runbook for `varsitychaka.com`

**Target Environment:** Linux Cloud Host (Ubuntu 22.04 / 24.04 LTS)  
**Target Domain:** `varsitychaka.com` & `www.varsitychaka.com`  
**Container Engine:** Docker Engine 26+ & Docker Compose v2.20+  

---

### 1. SERVER PREREQUISITES & OS HARDENING

#### 1.1 Provision Cloud Virtual Private Server
Recommended specifications for production deployment:
- **Compute:** 2 vCPU, 4 GB RAM, 50 GB SSD storage.
- **Providers:** DigitalOcean Droplet, AWS EC2 (t4g.medium), Hetzner Cloud (CPX21), or Hostinger VPS.

#### 1.2 Firewall & Network Security (UFW)
```bash
sudo apt-get update && sudo apt-get upgrade -y
sudo apt-get install -y ufw curl git sqlite3

# Allow SSH, HTTP, and HTTPS ports
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

#### 1.3 Install Docker Engine & Compose
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
# Log out and log back in for docker group to take effect
```

---

### 2. DOMAIN & DNS CONFIGURATION

At your DNS provider (Cloudflare, Namecheap, GoDaddy, or Hostinger DNS), create the following DNS records pointing to your server's public IPv4 address:

| Type | Host / Name | Target / Value | TTL | Proxy Status |
| :---: | :---: | :---: | :---: | :---: |
| **A** | `@` (or `varsitychaka.com`) | `YOUR_SERVER_PUBLIC_IP` | Auto (or 300) | DNS Only (Initial SSL) |
| **A** | `www` | `YOUR_SERVER_PUBLIC_IP` | Auto (or 300) | DNS Only (Initial SSL) |
| **A** | `app` | `YOUR_SERVER_PUBLIC_IP` | Auto (or 300) | DNS Only (Initial SSL) |

Verify DNS propagation before requesting SSL certificates:
```bash
dig +short varsitychaka.com
```

---

### 3. REPOSITORY DEPLOYMENT & SECRETS CONFIGURATION

#### 3.1 Clone Project Repository
```bash
git clone https://github.com/your-org/varsity-chaka.git /opt/varsity-chaka
cd /opt/varsity-chaka
```

#### 3.2 Generate Cryptographically Secure Tokens
Run the following commands to generate production secrets:
```bash
# Generate 64-character hex secret key
openssl rand -hex 32

# Generate secure admin password
openssl rand -base64 24
```

#### 3.3 Create Production Environment Configuration
```bash
cp .env.production.example .env.production
nano .env.production
```

Configure the following mandatory values in `.env.production`:
```ini
ENVIRONMENT=production
DEBUG=false
PROJECT_NAME="Varsity Chaka"
VERSION=1.0.0
API_V1_STR=/api/v1

# Paste generated 64-character token
SECRET_KEY=f8a7e4b9c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Super Admin Initial Credentials
ADMIN_USERNAME=superadmin
ADMIN_PASSWORD=YourStrongUniqueAdminPassword2026!
ADMIN_EMAIL=admin@varsitychaka.com

# Domain & CORS
FRONTEND_BASE_URL=https://varsitychaka.com
BACKEND_CORS_ORIGINS=["https://varsitychaka.com","https://www.varsitychaka.com"]

# Database URL
DATABASE_URL=sqlite:////app/backend/varsity_chaka.db

# Live Email Delivery (SMTP)
EMAIL_PROVIDER=smtp
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@varsitychaka.com
SMTP_PASSWORD=your_app_specific_password_here
EMAILS_FROM_EMAIL=noreply@varsitychaka.com
EMAILS_FROM_NAME="Varsity Chaka"

# Live SMS Gateway (SSL Wireless / Greenweb)
SMS_PROVIDER=ssl_wireless
SMS_API_KEY=your_ssl_wireless_token_here
SMS_API_URL=https://smsplus.sslwireless.com/api/v3/send-sms
SMS_SENDER_ID=VARSITY
SMS_DRY_RUN=false
```

Secure file permissions:
```bash
chmod 600 .env.production
```

---

### 4. SSL CERTIFICATE PROVISIONING (LET'S ENCRYPT)

#### 4.1 Obtain SSL Certificates using Certbot
```bash
sudo apt-get install -y certbot

# Run Certbot standalone to obtain certificates
sudo certbot certonly --standalone -d varsitychaka.com -d www.varsitychaka.com --agree-tos -m admin@varsitychaka.com --non-interactive
```

#### 4.2 Copy Certificates to Docker Volume Mount
```bash
sudo mkdir -p /var/lib/docker/volumes/varsity-chaka_certs_data/_data
sudo cp /etc/letsencrypt/live/varsitychaka.com/fullchain.pem /var/lib/docker/volumes/varsity-chaka_certs_data/_data/
sudo cp /etc/letsencrypt/live/varsitychaka.com/privkey.pem /var/lib/docker/volumes/varsity-chaka_certs_data/_data/
sudo chmod 644 /var/lib/docker/volumes/varsity-chaka_certs_data/_data/fullchain.pem
sudo chmod 600 /var/lib/docker/volumes/varsity-chaka_certs_data/_data/privkey.pem
```

#### 4.3 Automated Certificate Renewal Cron Job
Add to root crontab (`sudo crontab -e`):
```cron
0 3 1 * * certbot renew --quiet && cp /etc/letsencrypt/live/varsitychaka.com/*.pem /var/lib/docker/volumes/varsity-chaka_certs_data/_data/ && docker compose -f /opt/varsity-chaka/docker-compose.yml exec nginx nginx -s reload
```

---

### 5. LAUNCHING THE APPLICATION

#### 5.1 Build and Start Containers
```bash
cd /opt/varsity-chaka

# Build production images and start services
docker compose --env-file .env.production up -d --build
```

#### 5.2 Verify Service Health
```bash
# Check running containers
docker compose ps

# Check API health endpoint
curl -f http://localhost:8000/api/v1/health

# Tail real-time production logs
docker compose logs -f --tail=100 backend
```

---

### 6. DATABASE BACKUP & RECOVERY PROCEDURES

#### 6.1 Automated Daily Backup Script
Create `/opt/varsity-chaka/scripts/backup_db.sh`:
```bash
#!/bin/bash
BACKUP_DIR="/opt/varsity-chaka/backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
mkdir -p "$BACKUP_DIR"

# Safe hot-backup using SQLite online backup API
docker compose exec -T backend python -c "
import sqlite3
src = sqlite3.connect('/app/backend/varsity_chaka.db')
dst = sqlite3.connect('/app/backend/backup_tmp.db')
src.backup(dst)
dst.close()
src.close()
"

docker compose cp backend:/app/backend/backup_tmp.db "$BACKUP_DIR/varsity_chaka_$TIMESTAMP.db"
docker compose exec -T backend rm /app/backend/backup_tmp.db

# Keep last 30 daily backups
find "$BACKUP_DIR" -type f -name "varsity_chaka_*.db" -mtime +30 -delete
echo "[BACKUP SUCCESS] $BACKUP_DIR/varsity_chaka_$TIMESTAMP.db"
```

Make executable and schedule in cron (`crontab -e`):
```cron
0 2 * * * /opt/varsity-chaka/scripts/backup_db.sh >> /var/log/varsity_backup.log 2>&1
```

#### 6.2 Disaster Recovery / Restoration Procedure
```bash
# 1. Stop backend service
docker compose stop backend

# 2. Restore database file from desired snapshot
cp /opt/varsity-chaka/backups/varsity_chaka_TARGET_DATE.db /var/lib/docker/volumes/varsity-chaka_db_data/_data/varsity_chaka.db

# 3. Verify SQLite integrity
sqlite3 /var/lib/docker/volumes/varsity-chaka_db_data/_data/varsity_chaka.db "PRAGMA integrity_check;"
sqlite3 /var/lib/docker/volumes/varsity-chaka_db_data/_data/varsity_chaka.db "PRAGMA foreign_key_check;"

# 4. Restart backend
docker compose start backend
```

---

### 7. ZERO-DOWNTIME ROLLING UPDATE PROCEDURE

When deploying a new code release:
```bash
cd /opt/varsity-chaka
git pull origin main

# Build new containers with zero downtime
docker compose --env-file .env.production build
docker compose --env-file .env.production up -d --no-deps backend
docker compose --env-file .env.production up -d --no-deps nginx

# Verify health check
curl -f https://varsitychaka.com/api/v1/health
```
