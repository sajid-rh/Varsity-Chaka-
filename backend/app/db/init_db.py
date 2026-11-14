import logging
from sqlalchemy.orm import Session
from sqlalchemy import select, or_
from app.db.base import Base
from app.db.session import engine, SessionLocal
from app.models.university import University
from app.models.user import User, UserRole
from app.models.motorcycle import Motorcycle
from app.models.ride import Ride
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
    }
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

    except Exception as e:
        logger.error("Error during database initialization: %s", e)
        db.rollback()
        raise
    finally:
        if close_session:
            db.close()


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    logger.info("Running manual database initialization and seeding...")
    init_db()
    logger.info("Initialization completed successfully.")

