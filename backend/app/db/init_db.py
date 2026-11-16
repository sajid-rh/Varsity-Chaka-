import logging
from sqlalchemy.orm import Session
from sqlalchemy import select, or_
from app.db.base import Base
from app.db.session import engine, SessionLocal
from app.models.university import University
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


def _migrate_columns():
    """Idempotently add new Phase 4 columns to existing tables if needed."""
    from sqlalchemy import inspect, text
    inspector = inspect(engine)
    if "users" in inspector.get_table_names():
        existing_cols = {col["name"] for col in inspector.get_columns("users")}
        columns_to_add = [
            ("phone", "VARCHAR(20)"),
            ("department", "VARCHAR(100)"),
            ("batch", "VARCHAR(50)"),
            ("bio", "VARCHAR(255)"),
            ("profile_photo", "TEXT"),
            ("emergency_contact_name", "VARCHAR(100)"),
            ("emergency_contact_phone", "VARCHAR(20)"),
            ("gender", "VARCHAR(20)"),
            ("rider_verification_status", "VARCHAR(20) DEFAULT 'unverified'"),
            ("driving_license_number", "VARCHAR(100)"),
            ("driving_license_expiry", "VARCHAR(50)"),
            ("student_id_verified", "BOOLEAN DEFAULT 0"),
            ("rating_avg", "FLOAT DEFAULT 5.0"),
            ("rating_count", "INTEGER DEFAULT 0"),
        ]
        with engine.begin() as conn:
            for col_name, col_type in columns_to_add:
                if col_name not in existing_cols:
                    try:
                        conn.execute(text(f"ALTER TABLE users ADD COLUMN {col_name} {col_type}"))
                        logger.info("Migrated users table: added column %s", col_name)
                    except Exception as err:
                        logger.warning("Could not add column %s to users table: %s", col_name, err)

    if "ride_requests" in inspector.get_table_names():
        req_cols = {col["name"] for col in inspector.get_columns("ride_requests")}
        req_cols_to_add = [
            ("started_at", "DATETIME"),
            ("completed_at", "DATETIME"),
            ("cancelled_at", "DATETIME"),
            ("cancellation_reason", "TEXT"),
        ]
        with engine.begin() as conn:
            for col_name, col_type in req_cols_to_add:
                if col_name not in req_cols:
                    try:
                        conn.execute(text(f"ALTER TABLE ride_requests ADD COLUMN {col_name} {col_type}"))
                        logger.info("Migrated ride_requests table: added column %s", col_name)
                    except Exception as err:
                        logger.warning("Could not add column %s to ride_requests table: %s", col_name, err)


def init_db(db: Session = None) -> None:
    """
    Initializes database tables, seeds the first university tenant (DIU),
    and creates the default development administrator account.
    Safe to run repeatedly (idempotent).
    """
    # Ensure tables are created if running directly without alembic in dev
    Base.metadata.create_all(bind=engine)
    _migrate_columns()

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
                role=UserRole.ADMIN,
                is_rider=False,
                is_passenger=True,
                is_email_verified=True,
                is_active=True,
            )
            db.add(admin_user)
            db.commit()
            logger.info("Successfully created default development admin account: %s", admin_username)
        else:
            if not verify_password(settings.ADMIN_PASSWORD, existing_admin.password_hash):
                existing_admin.password_hash = get_password_hash(settings.ADMIN_PASSWORD)
                db.commit()
                logger.info("Synchronized password hash for admin user '%s'.", admin_username)
            else:
                logger.info("Admin user '%s' already exists in database.", admin_username)

        # 3. Seed Default Development Student Account (Part C)
        if not primary_uni:
            primary_uni = db.scalars(select(University)).first()

        student_email = "student@diu.edu.bd"
        existing_student = db.scalars(
            select(User).where(
                or_(
                    User.username == "student.diu",
                    User.email == student_email
                )
            )
        ).first()

        if not existing_student:
            logger.info("Seeding default development student account: '%s'", student_email)
            student_user = User(
                university_id=primary_uni.id,
                full_name="Tarek Rahaman",
                username="student.diu",
                email=student_email,
                password_hash=get_password_hash("tarek12345"),
                student_id="0242220005101001",
                role=UserRole.STUDENT,
                department="Computer Science & Engineering",
                batch="58th",
                phone="+8801700000000",
                is_rider=True,
                is_passenger=True,
                rider_verification_status="approved",
                student_id_verified=True,
                is_email_verified=True,
                is_active=True,
            )
            db.add(student_user)
            db.commit()
            logger.info("Successfully created default development student account: %s", student_email)
        else:
            if not verify_password("tarek12345", existing_student.password_hash):
                existing_student.password_hash = get_password_hash("tarek12345")
                existing_student.is_email_verified = True
                existing_student.is_active = True
                db.commit()
                logger.info("Synchronized password hash for student account: %s", student_email)

        # 4. Synchronize user tarek12345 / rahaman2305341333@diu.edu.bd if present
        tarek_student = db.scalars(
            select(User).where(
                or_(
                    User.username == "tarek12345",
                    User.email == "rahaman2305341333@diu.edu.bd"
                )
            )
        ).first()
        if tarek_student:
            if not verify_password("tarek12345", tarek_student.password_hash):
                tarek_student.password_hash = get_password_hash("tarek12345")
                tarek_student.is_email_verified = True
                tarek_student.is_active = True
                db.commit()
                logger.info("Synchronized password for registered student account: %s", tarek_student.username)
        else:
            # Seed tarek12345 student account as well
            tarek_student = User(
                university_id=primary_uni.id,
                full_name="Tarek Rahaman",
                username="tarek12345",
                email="rahaman2305341333@diu.edu.bd",
                password_hash=get_password_hash("tarek12345"),
                student_id="0242220005101001",
                role=UserRole.STUDENT,
                department="Computer Science & Engineering",
                batch="58th",
                phone="+8801700000000",
                is_rider=True,
                is_passenger=True,
                rider_verification_status="approved",
                student_id_verified=True,
                is_email_verified=True,
                is_active=True,
            )
            db.add(tarek_student)
            db.commit()
            db.refresh(tarek_student)
            logger.info("Seeded tarek12345 student account.")

        # 5. Ensure Verified Riders have at least one registered active Motorcycle
        riders_to_check = [existing_student, tarek_student]
        for rider in riders_to_check:
            if not rider:
                continue
            has_bike = db.scalars(
                select(Motorcycle).where(Motorcycle.user_id == rider.id)
            ).first()
            if not has_bike:
                brand = "Honda" if rider.username == "student.diu" else "Yamaha"
                model = "CB Hornet 160R" if rider.username == "student.diu" else "FZ-S FI V3"
                plate = "DHAKA METRO-LA 12-3456" if rider.username == "student.diu" else "DHAKA METRO-HA 56-7890"
                bike = Motorcycle(
                    user_id=rider.id,
                    brand=brand,
                    model=model,
                    license_plate=plate,
                    color="Red & Black",
                    cc=160 if brand == "Honda" else 150,
                    registration_number=f"REG-{rider.id}-2026",
                    is_active=True,
                    is_verified=True,
                )
                db.add(bike)
                db.commit()
                logger.info("Registered initial active motorcycle for rider '%s': %s %s", rider.username, brand, model)

        # 6. Seed Initial Active Campus Rides if table is empty
        active_rides_count = db.scalars(select(Ride)).first()
        if not active_rides_count and existing_student:
            rider_bike = db.scalars(select(Motorcycle).where(Motorcycle.user_id == existing_student.id)).first()
            now_utc = datetime.now(timezone.utc)
            tomorrow_morning = (now_utc + timedelta(days=1)).replace(hour=2, minute=30, second=0, microsecond=0) # 8:30 AM BST is 2:30 AM UTC
            sample_ride_1 = Ride(
                rider_id=existing_student.id,
                motorcycle_id=rider_bike.id if rider_bike else None,
                university_id=primary_uni.id,
                origin="Mirpur 10 Roundabout",
                destination="DIU Knowledge Tower, Ashulia",
                corridor="Mirpur 10 - Ashulia",
                departure_time=tomorrow_morning,
                available_seats=1,
                contribution_bdt=70,
                helmet_provided=True,
                notes="Leaving sharp at 8:30 AM from Mirpur 10 roundabout. Please carry student ID card.",
                status="active",
            )
            sample_ride_2 = Ride(
                rider_id=existing_student.id,
                motorcycle_id=rider_bike.id if rider_bike else None,
                university_id=primary_uni.id,
                origin="Dhanmondi 27 (Sobhanbag)",
                destination="DIU Smart City Gate 1, Ashulia",
                corridor="Dhanmondi - Ashulia",
                departure_time=tomorrow_morning + timedelta(hours=2),
                available_seats=1,
                contribution_bdt=100,
                helmet_provided=True,
                notes="Direct ride via Gabtoli embankment. Punctual co-student preferred.",
                status="active",
            )
            db.add_all([sample_ride_1, sample_ride_2])
            db.commit()
            logger.info("Seeded 2 initial active campus rides for DIU.")

        # 7. Seed Multi-University Ecosystem (Phase 11 Real Data Foundation)
        _seed_multi_university_ecosystem(db)

    except Exception as e:
        logger.error("Error during database initialization: %s", e)
        db.rollback()
        raise
    finally:
        if close_session:
            db.close()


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

