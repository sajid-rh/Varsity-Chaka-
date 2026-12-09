import logging
from sqlalchemy.orm import Session
from sqlalchemy import select, or_, inspect, text, func
from app.db.base import Base
from app.db.session import engine, SessionLocal
from app.models.university import University
from app.models.university_billing import UniversityBilling
from app.models.user import User, UserRole
from app.models.motorcycle import Motorcycle
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.activity_log import ActivityLog
from datetime import datetime, timezone, timedelta
from app.core.config import settings
from app.core.security import get_password_hash, verify_password

logger = logging.getLogger(__name__)


INITIAL_UNIVERSITIES = [
    {
        "name": "Daffodil International University",
        "slug": "diu",
        "email_domain": "diu.edu.bd",
        "logo_url": "/assets/images/universities/diu-logo.svg",
        "primary_color": "#16a34a",
        "is_active": True,
    },
    {
        "name": "BRAC University",
        "slug": "bracu",
        "email_domain": "g.bracu.ac.bd",
        "logo_url": "/assets/images/universities/bracu-logo.svg",
        "primary_color": "#0284c7",
        "is_active": True,
    },
    {
        "name": "North South University",
        "slug": "nsu",
        "email_domain": "northsouth.edu",
        "logo_url": "/assets/images/universities/nsu-logo.svg",
        "primary_color": "#0d9488",
        "is_active": True,
    },
    {
        "name": "American International University-Bangladesh",
        "slug": "aiub",
        "email_domain": "aiub.edu",
        "logo_url": "/assets/images/universities/aiub-logo.svg",
        "primary_color": "#3b82f6",
        "is_active": True,
    },
    {
        "name": "Independent University, Bangladesh",
        "slug": "iub",
        "email_domain": "iub.edu.bd",
        "logo_url": "/assets/images/universities/iub-logo.svg",
        "primary_color": "#7c3aed",
        "is_active": True,
    },
    {
        "name": "University of Dhaka",
        "slug": "du",
        "email_domain": "du.ac.bd",
        "logo_url": "/assets/images/universities/du-logo.svg",
        "primary_color": "#dc2626",
        "is_active": True,
    },
]


def run_migrations() -> None:
    """
    Executes Alembic migrations programmatically to ensure the database
    schema is fully up-to-date with revision head.
    Eliminates drift and maintains MySQL/PostgreSQL portability.
    """
    import os
    from alembic import command
    from alembic.config import Config

    try:
        backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        alembic_ini_path = os.path.join(backend_dir, "alembic.ini")
        alembic_cfg = Config(alembic_ini_path)
        alembic_cfg.set_main_option("sqlalchemy.url", settings.DATABASE_URL)
        command.upgrade(alembic_cfg, "head")
        logger.info("Database schema synchronized to Alembic head revision.")
    except Exception as exc:
        logger.warning("Alembic programmatic migration notice: %s", exc)


def init_db(db: Session = None) -> None:
    """
    Initializes database tables, seeds the first university tenant (DIU),
    and creates the default development administrator account.
    Safe to run repeatedly (idempotent).
    """
    # Authoritative schema migration using Alembic
    run_migrations()
    Base.metadata.create_all(bind=engine)

    # Ensure newly added nullable columns exist on pre-existing SQLite/DB tables
    try:
        inspector = inspect(engine)
        if inspector.has_table("universities"):
            uni_cols = {col["name"] for col in inspector.get_columns("universities")}
            if "initial_admin_password" not in uni_cols:
                with engine.begin() as conn:
                    conn.execute(text("ALTER TABLE universities ADD COLUMN initial_admin_password VARCHAR(100)"))
                logger.info("Added missing column universities.initial_admin_password.")

        if inspector.has_table("users"):
            user_cols = {col["name"] for col in inspector.get_columns("users")}
            added_dual_approval = False
            user_migrations = [
                ("nid_card_url", "VARCHAR(512)"),
                ("uni_admin_approved", "BOOLEAN NOT NULL DEFAULT 0"),
                ("super_admin_approved", "BOOLEAN NOT NULL DEFAULT 0"),
                ("uni_admin_verified_at", "DATETIME"),
                ("uni_admin_verified_by_id", "INTEGER"),
                ("super_admin_verified_at", "DATETIME"),
                ("super_admin_verified_by_id", "INTEGER"),
            ]
            with engine.begin() as conn:
                for col_name, col_def in user_migrations:
                    if col_name not in user_cols:
                        conn.execute(text(f"ALTER TABLE users ADD COLUMN {col_name} {col_def}"))
                        logger.info("Added missing column users.%s.", col_name)
                        if col_name in ("uni_admin_approved", "super_admin_approved"):
                            added_dual_approval = True

                # Preserve already-verified/existing accounts created before dual-admin approval existed
                conn.execute(
                    text(
                        "UPDATE users "
                        "SET uni_admin_approved = 1, "
                        "    super_admin_approved = 1, "
                        "    uni_admin_verified_at = COALESCE(uni_admin_verified_at, rider_verified_at, created_at), "
                        "    super_admin_verified_at = COALESCE(super_admin_verified_at, rider_verified_at, created_at) "
                        "WHERE (uni_admin_approved = 0 OR super_admin_approved = 0) "
                        "  AND ( "
                        "    student_id_verified = 1 "
                        "    OR rider_verification_status = 'approved' "
                        "    OR (is_email_verified = 1 AND rider_verification_status = 'unverified') "
                        "  )"
                    )
                )
                if added_dual_approval:
                    logger.info("Backfilled dual-approval flags for existing verified accounts.")
    except Exception as exc:
        logger.warning("Schema column verification notice: %s", exc)

    close_session = False
    if db is None:
        db = SessionLocal()
        close_session = True

    try:
        # 1. Seed Initial University Tenant (DIU)
        primary_uni = None
        for u_data in INITIAL_UNIVERSITIES:
            existing = db.scalars(
                select(University).where(University.slug == u_data["slug"])
            ).first()

            if not existing:
                logger.info("Seeding initial university: %s (%s)", u_data["name"], u_data["slug"])
                university = University(
                    name=u_data["name"],
                    slug=u_data["slug"],
                    email_domain=u_data["email_domain"],
                    logo_url=u_data["logo_url"],
                    primary_color=u_data["primary_color"],
                    is_active=u_data["is_active"],
                )
                db.add(university)
                db.commit()
                db.refresh(university)
                logger.info("Successfully seeded university: %s", u_data["slug"])
                primary_uni = university
            else:
                logger.info("University '%s' already exists in database.", u_data["slug"])
                primary_uni = existing

        # 2. Seed Default Development Admin Account (Part C)
        admin_username = settings.ADMIN_USERNAME.strip().lower()
        admin_email = settings.ADMIN_EMAIL.strip().lower()

        existing_admin = db.scalars(
            select(User).where(
                or_(
                    User.username == admin_username,
                    User.email == admin_email
                )
            )
        ).first()

        if not existing_admin:
            if not primary_uni:
                primary_uni = db.scalars(select(University)).first()

            logger.info("Seeding default development admin account: '%s'", admin_username)
            admin_user = User(
                university_id=primary_uni.id,
                full_name="Tarek Administrator",
                username=admin_username,
                email=admin_email,
                password_hash=get_password_hash(settings.ADMIN_PASSWORD),
                student_id="ADMIN-001",
                role=UserRole.SUPER_ADMIN,
                is_rider=False,
                is_passenger=True,
                is_email_verified=True,
                is_active=True,
            )
            db.add(admin_user)
            db.commit()
            logger.info("Successfully created default development admin account: %s", admin_username)
        else:
            changed_admin = False
            if not verify_password(settings.ADMIN_PASSWORD, existing_admin.password_hash):
                existing_admin.password_hash = get_password_hash(settings.ADMIN_PASSWORD)
                changed_admin = True
                logger.info("Synchronized password hash for admin user '%s'.", admin_username)
            if not existing_admin.is_active or not existing_admin.is_email_verified:
                existing_admin.is_active = True
                existing_admin.is_email_verified = True
                changed_admin = True
            if changed_admin:
                db.commit()
            else:
                logger.info("Admin user '%s' already exists in database.", admin_username)

        # 2b. Ensure every university tenant has a working University Admin login matching initial credentials
        _ensure_university_admins(db)

        # 3. Demo students, sample rides, and multi-university test ecosystem seeding disabled per user request.
        logger.info("Demo user and ride auto-seeding is disabled.")

    except Exception as e:
        logger.error("Error during database initialization: %s", e)
        db.rollback()
        raise
    finally:
        if close_session:
            db.close()


def _ensure_university_admins(db: Session) -> None:
    """
    Ensures every active non-archived university tenant has a verified, active
    university_admin account whose credentials match its initial_admin_password
    (defaulting to '<slug>12345' when initial_admin_password has not yet been recorded).
    """
    universities = db.scalars(
        select(University).where(University.is_archived == False)
    ).all()

    dirty = False
    for uni in universities:
        slug = (uni.slug or f"uni{uni.id}").strip().lower()
        default_pw = f"{slug}12345"

        uni_admin = db.scalars(
            select(User)
            .where(User.university_id == uni.id, User.role == UserRole.UNIVERSITY_ADMIN)
            .order_by(User.created_at.desc())
        ).first()

        if uni_admin:
            if not uni_admin.is_active or not uni_admin.is_email_verified:
                uni_admin.is_active = True
                uni_admin.is_email_verified = True
                dirty = True

            if not uni.initial_admin_password:
                if not verify_password(default_pw, uni_admin.password_hash):
                    uni_admin.password_hash = get_password_hash(default_pw)
                    uni_admin.must_change_password = False
                    logger.info("Synchronized university admin password for '%s' (%s).", uni_admin.username, slug)
                uni.initial_admin_password = default_pw
                dirty = True
            elif verify_password(uni.initial_admin_password, uni_admin.password_hash) is False and uni_admin.must_change_password:
                uni_admin.password_hash = get_password_hash(uni.initial_admin_password)
                dirty = True
        else:
            target_pw = uni.initial_admin_password or default_pw
            target_username = f"{slug}admin"
            if db.scalars(select(User).where(func.lower(User.username) == target_username)).first():
                target_username = f"uniadmin.{slug}"

            target_email = f"admin@{uni.email_domain}"
            if db.scalars(select(User).where(func.lower(User.email) == target_email.lower())).first():
                target_email = f"{target_username}@{uni.email_domain}"

            new_uni_admin = User(
                university_id=uni.id,
                full_name=f"{uni.name} Administrator",
                username=target_username,
                email=target_email,
                password_hash=get_password_hash(target_pw),
                role=UserRole.UNIVERSITY_ADMIN,
                is_rider=False,
                is_passenger=True,
                is_email_verified=True,
                is_active=True,
                must_change_password=False,
            )
            db.add(new_uni_admin)
            if not uni.initial_admin_password:
                uni.initial_admin_password = target_pw
            dirty = True
            logger.info("Seeded university admin '%s' for tenant '%s'.", target_username, slug)

    if dirty:
        db.commit()


def _seed_multi_university_ecosystem(db: Session) -> None:
    """
    Populates multi-university tenants with real student accounts, verified and pending riders,
    motorcycles, active & completed rides across campus corridors, and system activity logs.
    """
    from sqlalchemy import func
    now_utc = datetime.now(timezone.utc)
    pw_hash = get_password_hash("varsity2026")

    uni_data = [
        {
            "slug": "bracu",
            "users": [
                {
                    "full_name": "Tanvir Ahmed",
                    "username": "tanvir.bracu",
                    "email": "tanvir.ahmed@g.bracu.ac.bd",
                    "student_id": "21101234",
                    "department": "Computer Science & Engineering",
                    "batch": "21st",
                    "phone": "+8801711122334",
                    "is_rider": True,
                    "is_passenger": True,
                    "rider_verification_status": "approved",
                    "student_id_verified": True,
                    "is_email_verified": True,
                    "driving_license_number": "DL-DH-984210",
                    "driving_license_expiry": "2028-12-31",
                    "bike": {
                        "brand": "Honda",
                        "model": "X-Blade 160",
                        "license_plate": "DHAKA METRO-LA 44-1122",
                        "color": "Matte Marvel Blue",
                        "cc": 160,
                    },
                    "rides": [
                        {
                            "origin": "Mohakhali Wireless Gate",
                            "destination": "BRAC University Merul Badda",
                            "corridor": "Mohakhali - Merul Badda",
                            "departure_offset_hours": 14,
                            "contribution_bdt": 45,
                            "status": "active",
                            "notes": "Leaving 8:15 AM from Wireless Gate. Helmet available.",
                        },
                        {
                            "origin": "Rampura Bridge",
                            "destination": "BRAC University Merul Badda",
                            "corridor": "Rampura - Merul Badda",
                            "departure_offset_hours": -20,
                            "contribution_bdt": 35,
                            "status": "completed",
                            "notes": "Completed morning commute.",
                        }
                    ]
                },
                {
                    "full_name": "Sadia Islam",
                    "username": "sadia.bracu",
                    "email": "sadia.islam@g.bracu.ac.bd",
                    "student_id": "22105678",
                    "department": "Economics & Social Sciences",
                    "batch": "22nd",
                    "phone": "+8801722233445",
                    "is_rider": False,
                    "is_passenger": True,
                    "rider_verification_status": "unverified",
                    "student_id_verified": True,
                    "is_email_verified": True,
                }
            ]
        },
        {
            "slug": "nsu",
            "users": [
                {
                    "full_name": "Sakib Hasan",
                    "username": "sakib.nsu",
                    "email": "sakib.hasan@northsouth.edu",
                    "student_id": "2011234042",
                    "department": "Electrical & Computer Engineering",
                    "batch": "20th",
                    "phone": "+8801733344556",
                    "is_rider": True,
                    "is_passenger": True,
                    "rider_verification_status": "pending",
                    "student_id_verified": False,
                    "is_email_verified": True,
                    "driving_license_number": "DL-DH-771190",
                    "driving_license_expiry": "2027-09-15",
                    "bike": {
                        "brand": "Yamaha",
                        "model": "FZ-S FI V3",
                        "license_plate": "DHAKA METRO-HA 77-8899",
                        "color": "Dark Knight",
                        "cc": 149,
                    },
                    "rides": [
                        {
                            "origin": "Uttara Sector 11",
                            "destination": "NSU Gate 8, Bashundhara",
                            "corridor": "Uttara - Bashundhara",
                            "departure_offset_hours": 15,
                            "contribution_bdt": 85,
                            "status": "active",
                            "notes": "Direct via 300 Feet expressway. Student card required.",
                        }
                    ]
                },
                {
                    "full_name": "Fariha Rahman",
                    "username": "fariha.nsu",
                    "email": "fariha.rahman@northsouth.edu",
                    "student_id": "2112345042",
                    "department": "School of Business & Economics",
                    "batch": "21st",
                    "phone": "+8801744455667",
                    "is_rider": False,
                    "is_passenger": True,
                    "rider_verification_status": "unverified",
                    "student_id_verified": True,
                    "is_email_verified": True,
                }
            ]
        },
        {
            "slug": "aiub",
            "users": [
                {
                    "full_name": "Arif Hossain",
                    "username": "arif.aiub",
                    "email": "arif.hossain@aiub.edu",
                    "student_id": "20-43210-2",
                    "department": "Computer Science",
                    "batch": "20th",
                    "phone": "+8801755566778",
                    "is_rider": True,
                    "is_passenger": True,
                    "rider_verification_status": "approved",
                    "student_id_verified": True,
                    "is_email_verified": True,
                    "driving_license_number": "DL-DH-554433",
                    "driving_license_expiry": "2029-04-10",
                    "bike": {
                        "brand": "Suzuki",
                        "model": "Gixxer 155",
                        "license_plate": "DHAKA METRO-LA 33-5566",
                        "color": "Sonic Silver",
                        "cc": 155,
                    },
                    "rides": [
                        {
                            "origin": "Mirpur 1 Bus Stand",
                            "destination": "AIUB Campus Kuril",
                            "corridor": "Mirpur - Kuril",
                            "departure_offset_hours": 16,
                            "contribution_bdt": 75,
                            "status": "active",
                            "notes": "Leaving 8:40 AM from Mirpur 1. Smooth ride via flyover.",
                        },
                        {
                            "origin": "Banani Kemal Ataturk",
                            "destination": "AIUB Campus Kuril",
                            "corridor": "Banani - Kuril",
                            "departure_offset_hours": -12,
                            "contribution_bdt": 40,
                            "status": "completed",
                            "notes": "Evening return ride.",
                        }
                    ]
                },
                {
                    "full_name": "Nusrat Jahan",
                    "username": "nusrat.aiub",
                    "email": "nusrat.jahan@aiub.edu",
                    "student_id": "22-45678-1",
                    "department": "Electrical & Electronic Engineering",
                    "batch": "22nd",
                    "phone": "+8801766677889",
                    "is_rider": False,
                    "is_passenger": True,
                    "rider_verification_status": "unverified",
                    "student_id_verified": False,
                    "is_email_verified": False,
                }
            ]
        },
        {
            "slug": "iub",
            "users": [
                {
                    "full_name": "Mehedi Hasan",
                    "username": "mehedi.iub",
                    "email": "mehedi.hasan@iub.edu.bd",
                    "student_id": "2120345",
                    "department": "Computer Science & Engineering",
                    "batch": "21st",
                    "phone": "+8801777788990",
                    "is_rider": True,
                    "is_passenger": True,
                    "rider_verification_status": "approved",
                    "student_id_verified": True,
                    "is_email_verified": True,
                    "driving_license_number": "DL-DH-661144",
                    "driving_license_expiry": "2028-06-20",
                    "bike": {
                        "brand": "TVS",
                        "model": "Apache RTR 160 4V",
                        "license_plate": "DHAKA METRO-LA 88-9900",
                        "color": "Racing Red",
                        "cc": 160,
                    },
                    "rides": [
                        {
                            "origin": "Dhanmondi 32",
                            "destination": "IUB Campus Gate 1, Bashundhara",
                            "corridor": "Dhanmondi - Bashundhara",
                            "departure_offset_hours": 14,
                            "contribution_bdt": 110,
                            "status": "active",
                            "notes": "Via Tejgaon link road and Kuril.",
                        }
                    ]
                },
                {
                    "full_name": "Anika Tabassum",
                    "username": "anika.iub",
                    "email": "anika.tabassum@iub.edu.bd",
                    "student_id": "2230456",
                    "department": "Environmental Science",
                    "batch": "22nd",
                    "phone": "+8801788899001",
                    "is_rider": False,
                    "is_passenger": True,
                    "rider_verification_status": "unverified",
                    "student_id_verified": True,
                    "is_email_verified": True,
                }
            ]
        },
        {
            "slug": "du",
            "users": [
                {
                    "full_name": "Fahim Shahriar",
                    "username": "fahim.du",
                    "email": "fahim.du@du.ac.bd",
                    "student_id": "2019-312-456",
                    "department": "Applied Chemistry & Chemical Engineering",
                    "batch": "2019",
                    "phone": "+8801799900112",
                    "is_rider": True,
                    "is_passenger": True,
                    "rider_verification_status": "pending",
                    "student_id_verified": False,
                    "is_email_verified": True,
                    "driving_license_number": "DL-DH-889922",
                    "driving_license_expiry": "2027-11-05",
                    "bike": {
                        "brand": "Bajaj",
                        "model": "Pulsar 150",
                        "license_plate": "DHAKA METRO-HA 11-2233",
                        "color": "Laser Black",
                        "cc": 150,
                    },
                    "rides": [
                        {
                            "origin": "Farmgate Ananda Cinema",
                            "destination": "DU TSC (Teacher-Student Centre)",
                            "corridor": "Farmgate - TSC",
                            "departure_offset_hours": 15,
                            "contribution_bdt": 35,
                            "status": "active",
                            "notes": "Prompt departure from Farmgate foot overbridge.",
                        },
                        {
                            "origin": "Nilkhet Mor",
                            "destination": "Curzon Hall, University of Dhaka",
                            "corridor": "Nilkhet - Curzon Hall",
                            "departure_offset_hours": -8,
                            "contribution_bdt": 30,
                            "status": "completed",
                            "notes": "Direct campus commute.",
                        }
                    ]
                },
                {
                    "full_name": "Tasnim Akter",
                    "username": "tasnim.du",
                    "email": "tasnim.du@du.ac.bd",
                    "student_id": "2020-514-789",
                    "department": "English",
                    "batch": "2020",
                    "phone": "+8801700011223",
                    "is_rider": False,
                    "is_passenger": True,
                    "rider_verification_status": "unverified",
                    "student_id_verified": True,
                    "is_email_verified": True,
                }
            ]
        }
    ]

    for item in uni_data:
        uni = db.scalars(select(University).where(University.slug == item["slug"])).first()
        if not uni:
            continue

        for u_spec in item["users"]:
            existing_u = db.scalars(select(User).where(User.email == u_spec["email"])).first()
            if not existing_u:
                user = User(
                    university_id=uni.id,
                    full_name=u_spec["full_name"],
                    username=u_spec["username"],
                    email=u_spec["email"],
                    password_hash=pw_hash,
                    student_id=u_spec["student_id"],
                    department=u_spec["department"],
                    batch=u_spec["batch"],
                    phone=u_spec["phone"],
                    role=UserRole.STUDENT,
                    is_rider=u_spec["is_rider"],
                    is_passenger=u_spec["is_passenger"],
                    rider_verification_status=u_spec["rider_verification_status"],
                    student_id_verified=u_spec["student_id_verified"],
                    driving_license_number=u_spec.get("driving_license_number"),
                    driving_license_expiry=u_spec.get("driving_license_expiry"),
                    is_email_verified=u_spec["is_email_verified"],
                    is_active=True,
                )
                db.add(user)
                db.commit()
                db.refresh(user)

                bike_spec = u_spec.get("bike")
                bike = None
                if bike_spec:
                    bike = Motorcycle(
                        user_id=user.id,
                        brand=bike_spec["brand"],
                        model=bike_spec["model"],
                        license_plate=bike_spec["license_plate"],
                        color=bike_spec["color"],
                        cc=bike_spec["cc"],
                        registration_number=f"REG-{user.id}-{uni.slug.upper()}",
                        is_active=True,
                        is_verified=u_spec["rider_verification_status"] == "approved",
                    )
                    db.add(bike)
                    db.commit()
                    db.refresh(bike)

                for r_spec in u_spec.get("rides", []):
                    dep_time = now_utc + timedelta(hours=r_spec["departure_offset_hours"])
                    ride = Ride(
                        rider_id=user.id,
                        motorcycle_id=bike.id if bike else None,
                        university_id=uni.id,
                        origin=r_spec["origin"],
                        destination=r_spec["destination"],
                        corridor=r_spec["corridor"],
                        departure_time=dep_time,
                        available_seats=1,
                        contribution_bdt=r_spec["contribution_bdt"],
                        helmet_provided=True,
                        notes=r_spec.get("notes"),
                        status=r_spec["status"],
                    )
                    db.add(ride)
                    db.commit()

    log_count = db.scalar(select(func.count(ActivityLog.id))) or 0
    if log_count == 0:
        initial_logs = [
            ActivityLog(
                event_type="university_added",
                title="Multi-University Network Expanded",
                description="BRAC University, North South University, AIUB, IUB, and Dhaka University onboarded.",
                severity="success",
            ),
            ActivityLog(
                event_type="verification_pending",
                title="Rider License Pending Review",
                description="Sakib Hasan (North South University) submitted driving license credentials for audit.",
                severity="warning",
            ),
            ActivityLog(
                event_type="ride_completed",
                title="Campus Peer Commute Completed",
                description="Peer ride completed on Mirpur 10 - Ashulia corridor with 5.0 star safety rating.",
                severity="success",
            ),
            ActivityLog(
                event_type="system_health",
                title="Automated Safety & Health Check",
                description="All 6 institutional tenant partitions and live telemetry endpoints operational.",
                severity="info",
            ),
        ]
        db.add_all(initial_logs)
        db.commit()


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    logger.info("Running manual database initialization and seeding...")
    init_db()
    logger.info("Initialization completed successfully.")

