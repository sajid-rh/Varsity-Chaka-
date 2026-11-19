# Varsity Chaka (ভার্সিটি চাকা) — Commercial Handover Documentation
**Enterprise Software Product Asset Valuation & Intellectual Property Dossier**
**Commercial Valuation Range:** BDT 10–12 Lakh (Subject to independent audit & buyer validation)
**Software Category:** University-Focused Shared Mobility Platform (SaaS / Private Institutional License)

---

## 1. Product Valuation & Market Opportunity

### Target Market in Bangladesh
- **Target Universities:** 165+ Universities in Bangladesh (55+ Public, 110+ Private).
- **Core Corridor Congestion:** Ashulia Campus Belt (DIU, Gono Bishwabidyalay, City University), Savar/Baipayl, Dhanmondi, Uttara, Bashundhara (NSU, IUB, AIUB), Merul Badda (BRACU).
- **Urban Commuting Inefficiencies:** Public bus services (e.g. Raida, Bikash, Alif) are overcrowded, slow, and unsafe. Commercial ride-hailing services (Pathao, Uber) charge commercial surge fares (৳250–৳450 per trip) that place heavy financial strain on university students.
- **Value Proposition:** Varsity Chaka connects motorcycle-owning students with peers traveling the exact same corridor. It formalizes non-profit fuel splitting (৳50–৳100 per commute) while providing 100% identity verification, vehicle inspection, and live safety telemetry.

---

## 2. Platform Capability & Feature Roster

1. **Multi-Tenant University Federation:** One platform securely partitions student directories, ride offers, and moderation queues across independent university domains.
2. **BRTA Document & License Vetting Pipeline:** Multi-step wizard, MIME-sniffing file validator, license expiration tracking, and multi-tenant admin review dashboard.
3. **Smart Matching Engine:** Haversine distance, corridor orientation, departure schedule proximity, and safety trust rating (0–100 match score).
4. **OpenStreetMap Leaflet Real-Time Telemetry:** Live route polyline rendering, rider GPS broadcasting via HTML5 Geolocation API, and passenger live tracking poller.
5. **Campus Safety & Emergency SOS:** Direct SMS/Email emergency dispatch, reciprocal verified peer rating system, and dispute resolution.
6. **Progressive Web App (PWA):** Offline service worker shell, installable on Android and iOS devices without app store commissions.
7. **Bilingual Localization:** 100% full Bengali (বাংলা) and English (EN) translation matrix covering every user-facing surface.

---

## 3. Technology Stack & Architecture

- **Backend:** Python 3.12/3.13, FastAPI (Asynchronous high-throughput ASGI framework).
- **ORM & Data Layer:** SQLAlchemy 2.0 with Alembic database migrations. Compatible with SQLite (development/small footprint) and PostgreSQL (high-concurrency production).
- **Frontend:** Vanilla modern ES6+ JavaScript, Vite v6.4, CSS3 Custom Properties (zero bloated heavyweight UI frameworks).
- **Mapping:** Leaflet.js with OpenStreetMap standard tiles (zero Google Maps API billing overhead).
- **Security:** Argon2/Bcrypt, OAuth2 JWT bearer tokens, sliding-window rate limiters, private document storage.

---

## 4. IP Handover Inventory

| Asset Item | File Location | Description |
|---|---|---|
| **Backend Source Code** | `backend/app/` | 15 API routers, 12 database models, services, GIS engine |
| **Frontend Source Code** | `frontend/src/` | 18 page views, interactive components, responsive CSS |
| **Database Migrations** | `backend/alembic/versions/` | 7 sequential Alembic revisions up to head `0007` |
| **Automated Test Suite** | `backend/tests/` | 132 passing unit, integration, and security tests |
| **Deployment Assets** | `Dockerfile`, `docker-compose.yml`, `nginx.conf` | Complete production containerization configurations |
| **Documentation Dossier** | `docs/` | 26 architectural, audit, and operational reports |

---

## 5. Monetization & Business Models for Buyer

1. **Institutional SaaS Subscription:** Charge universities BDT 30,000–50,000 / month for a branded campus mobility tenant with security portal access.
2. **Platform Micro-Transaction Fee:** Collect a transparent BDT 5–10 campus technology maintenance fee per confirmed ride.
3. **Campus Brand Partnerships:** Offer targeted student brand promotions (helmets, motorcycle gear, university accessories) inside the verified student app.
