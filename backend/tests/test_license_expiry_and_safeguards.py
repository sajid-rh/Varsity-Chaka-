import os
import io
import pytest
from datetime import datetime, timezone, timedelta, date
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.db.base import Base
from app.db.session import get_db
from app.core.security import get_password_hash, create_access_token
from app.core.storage import (
    save_document,
    ensure_storage_directories,
)
from app.models.university import University
from app.models.user import User, UserRole
from app.models.motorcycle import Motorcycle
from app.models.ride import Ride
from app.models.notification import Notification
from app.models.activity_log import ActivityLog

SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

test_engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

SAMPLE_JPEG = b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00\xff\xdb" + b"\x00" * 100


@pytest.fixture(scope="function")
def db_session():
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()
    ensure_storage_directories()

    # 1. Seed University
    uni = University(
        name="Daffodil International University",
        slug="diu",
        email_domain="diu.edu.bd",
        primary_color="#16a34a",
        is_active=True,
    )
    db.add(uni)
    db.commit()
    db.refresh(uni)

    # 2. Seed Super Admin
    admin = User(
        university_id=uni.id,
        full_name="Platform Admin",
        username="super_admin",
        email="admin@diu.edu.bd",
        password_hash=get_password_hash("AdminPass123!"),
        role=UserRole.SUPER_ADMIN,
        is_active=True,
        is_email_verified=True,
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)

    # Today's reference dates
    today = datetime.now(timezone.utc).date()
    yesterday_str = (today - timedelta(days=2)).strftime("%Y-%m-%d")
    in_5_days_str = (today + timedelta(days=5)).strftime("%Y-%m-%d")
    in_20_days_str = (today + timedelta(days=20)).strftime("%Y-%m-%d")
    in_100_days_str = (today + timedelta(days=100)).strftime("%Y-%m-%d")

    # 3. Seed Rider 1: Valid License
    rider_valid = User(
        university_id=uni.id,
        full_name="Valid Rider",
        username="rider_valid",
        email="valid.rider@diu.edu.bd",
        password_hash=get_password_hash("Pass123!"),
        role=UserRole.STUDENT,
        is_rider=True,
        is_passenger=True,
        is_active=True,
        is_email_verified=True,
        rider_verification_status="approved",
        driving_license_number="DL-VALID-01",
        driving_license_expiry=in_100_days_str,
        student_id_verified=True,
    )

    # 4. Seed Rider 2: Expiring in 5 days (< 7 days)
    rider_expiring_7d = User(
        university_id=uni.id,
        full_name="Expiring Soon Rider",
        username="rider_expiring_7d",
        email="exp7.rider@diu.edu.bd",
        password_hash=get_password_hash("Pass123!"),
        role=UserRole.STUDENT,
        is_rider=True,
        is_passenger=True,
        is_active=True,
        is_email_verified=True,
        rider_verification_status="approved",
        driving_license_number="DL-EXP-7D-02",
        driving_license_expiry=in_5_days_str,
        student_id_verified=True,
    )

    # 5. Seed Rider 3: Expiring in 20 days (< 30 days)
    rider_expiring_30d = User(
        university_id=uni.id,
        full_name="Month Expiry Rider",
        username="rider_expiring_30d",
        email="exp30.rider@diu.edu.bd",
        password_hash=get_password_hash("Pass123!"),
        role=UserRole.STUDENT,
        is_rider=True,
        is_passenger=True,
        is_active=True,
        is_email_verified=True,
        rider_verification_status="approved",
        driving_license_number="DL-EXP-30D-03",
        driving_license_expiry=in_20_days_str,
        student_id_verified=True,
    )

    # 6. Seed Rider 4: Already Expired
    rider_expired = User(
        university_id=uni.id,
        full_name="Expired Rider",
        username="rider_expired",
        email="expired.rider@diu.edu.bd",
        password_hash=get_password_hash("Pass123!"),
        role=UserRole.STUDENT,
        is_rider=True,
        is_passenger=True,
        is_active=True,
        is_email_verified=True,
        rider_verification_status="approved",
        driving_license_number="DL-EXPIRED-04",
        driving_license_expiry=yesterday_str,
        student_id_verified=True,
    )

    db.add_all([rider_valid, rider_expiring_7d, rider_expiring_30d, rider_expired])
    db.commit()

    for r in [rider_valid, rider_expiring_7d, rider_expiring_30d, rider_expired]:
        db.refresh(r)

    # Seed Motorcycles
    # Valid verified bike for valid rider
    bike_valid = Motorcycle(
        user_id=rider_valid.id,
        brand="Honda",
        model="CB Hornet 160R",
        license_plate="DHAKA-METRO-HA-11-2233",
        color="Striking Green",
        cc=160,
        is_active=True,
        is_verified=True,
    )
    # Unverified bike for valid rider
    bike_unverified = Motorcycle(
        user_id=rider_valid.id,
        brand="Yamaha",
        model="FZS V2",
        license_plate="DHAKA-METRO-LA-99-8877",
        color="Midnight Black",
        cc=150,
        is_active=True,
        is_verified=False,
    )
    # Verified bike for expired rider
    bike_expired_rider = Motorcycle(
        user_id=rider_expired.id,
        brand="Suzuki",
        model="Gixxer 155",
        license_plate="DHAKA-METRO-HA-44-5566",
        color="Metallic Blue",
        cc=155,
        is_active=True,
        is_verified=True,
    )
    db.add_all([bike_valid, bike_unverified, bike_expired_rider])
    db.commit()
    db.refresh(bike_valid)
    db.refresh(bike_unverified)
    db.refresh(bike_expired_rider)

    yield {
        "db": db,
        "uni": uni,
        "admin": admin,
        "rider_valid": rider_valid,
        "rider_expiring_7d": rider_expiring_7d,
        "rider_expiring_30d": rider_expiring_30d,
        "rider_expired": rider_expired,
        "bike_valid": bike_valid,
        "bike_unverified": bike_unverified,
        "bike_expired_rider": bike_expired_rider,
    }

    db.close()
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture(scope="function")
def client(db_session):
    def override_get_db():
        try:
            yield db_session["db"]
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def make_auth_header(user_id: int) -> dict:
    token = create_access_token(subject=user_id)
    return {"Authorization": f"Bearer {token}"}


# =============================================================================
# 1. RIDE CREATION SAFEGUARDS: EXPIRED LICENSE BLOCKED
# =============================================================================
def test_ride_creation_fails_if_driving_license_expired(client, db_session):
    rider_expired = db_session["rider_expired"]
    bike = db_session["bike_expired_rider"]
    headers = make_auth_header(rider_expired.id)

    dep_time = (datetime.now(timezone.utc) + timedelta(hours=2)).isoformat()
    res = client.post(
        "/api/v1/rides",
        headers=headers,
        json={
            "origin": "Mirpur 10",
            "destination": "DIU Ashulia Main Campus",
            "corridor": "Mirpur 10 - Ashulia",
            "departure_time": dep_time,
            "contribution_bdt": 75,
            "helmet_provided": True,
            "motorcycle_id": bike.id,
            "available_seats": 1,
        },
    )
    assert res.status_code == 400
    assert "expired" in res.json()["detail"].lower()


# =============================================================================
# 2. RIDE CREATION SUCCEEDS WITH VALID UNEXPIRED LICENSE
# =============================================================================
def test_ride_creation_succeeds_if_driving_license_valid(client, db_session):
    rider_valid = db_session["rider_valid"]
    bike = db_session["bike_valid"]
    headers = make_auth_header(rider_valid.id)

    dep_time = (datetime.now(timezone.utc) + timedelta(hours=2)).isoformat()
    res = client.post(
        "/api/v1/rides",
        headers=headers,
        json={
            "origin": "Mirpur 10",
            "destination": "DIU Ashulia Main Campus",
            "corridor": "Mirpur 10 - Ashulia",
            "departure_time": dep_time,
            "contribution_bdt": 75,
            "helmet_provided": True,
            "motorcycle_id": bike.id,
            "available_seats": 1,
        },
    )
    assert res.status_code == 201
    assert res.json()["status"] == "active"


# =============================================================================
# 3. RIDE CREATION FAILS IF MOTORCYCLE IS UNVERIFIED
# =============================================================================
def test_ride_creation_fails_if_motorcycle_not_verified(client, db_session):
    rider_valid = db_session["rider_valid"]
    unverified_bike = db_session["bike_unverified"]
    headers = make_auth_header(rider_valid.id)

    dep_time = (datetime.now(timezone.utc) + timedelta(hours=2)).isoformat()
    res = client.post(
        "/api/v1/rides",
        headers=headers,
        json={
            "origin": "Uttara Sector 7",
            "destination": "DIU Knowledge Tower",
            "corridor": "Uttara - Ashulia",
            "departure_time": dep_time,
            "contribution_bdt": 70,
            "helmet_provided": True,
            "motorcycle_id": unverified_bike.id,
            "available_seats": 1,
        },
    )
    assert res.status_code == 400
    assert "verified" in res.json()["detail"].lower()


# =============================================================================
# 4. LICENSE EXPIRY STATS CALCULATION
# =============================================================================
def test_license_expiry_stats_calculation(client, db_session):
    admin = db_session["admin"]
    headers = make_auth_header(admin.id)

    res = client.get("/api/v1/admin/verification/expiry-stats", headers=headers)
    assert res.status_code == 200
    stats = res.json()

    assert stats["total_riders"] == 4
    assert stats["valid"] == 1        # rider_valid (100 days)
    assert stats["expiring_30d"] == 2 # rider_expiring_7d (5d) + rider_expiring_30d (20d)
    assert stats["expiring_7d"] == 1  # rider_expiring_7d (5d)
    assert stats["expired"] == 1      # rider_expired (-2d)


# =============================================================================
# 5. QUEUE FILTERING BY EXPIRY STATUS
# =============================================================================
def test_queue_filtering_by_expiry_status(client, db_session):
    admin = db_session["admin"]
    headers = make_auth_header(admin.id)

    # 1. Filter: expired
    res_exp = client.get(
        "/api/v1/admin/verification/riders/queue?status=all&expiry_status=expired",
        headers=headers
    )
    assert res_exp.status_code == 200
    exp_items = res_exp.json()["items"]
    assert len(exp_items) == 1
    assert exp_items[0]["driving_license_number"] == "DL-EXPIRED-04"

    # 2. Filter: expiring_soon (< 30 days)
    res_soon = client.get(
        "/api/v1/admin/verification/riders/queue?status=all&expiry_status=expiring_soon",
        headers=headers
    )
    assert res_soon.status_code == 200
    soon_items = res_soon.json()["items"]
    assert len(soon_items) == 2

    # 3. Filter: valid (> 30 days)
    res_val = client.get(
        "/api/v1/admin/verification/riders/queue?status=all&expiry_status=valid",
        headers=headers
    )
    assert res_val.status_code == 200
    val_items = res_val.json()["items"]
    assert len(val_items) == 1
    assert val_items[0]["driving_license_number"] == "DL-VALID-01"


# =============================================================================
# 6. SCAN EXPIRIES & DISPATCH NOTIFICATIONS
# =============================================================================
def test_scan_license_expiries_and_dispatch_notifications(client, db_session):
    admin = db_session["admin"]
    headers = make_auth_header(admin.id)
    db = db_session["db"]

    res = client.post("/api/v1/admin/verification/scan-expiries", headers=headers)
    assert res.status_code == 200
    data = res.json()

    assert data["scanned"] == 4
    assert data["expired_count"] == 1
    assert data["expiring_7d_count"] == 1
    assert data["expiring_30d_count"] == 2
    # 3 notifications dispatched: 1 for expired, 1 for <7d, 1 for <30d
    assert data["notifications_sent"] == 3

    # Check notification in database for expired rider
    rider_expired = db_session["rider_expired"]
    notif = db.query(Notification).filter(Notification.user_id == rider_expired.id).first()
    assert notif is not None
    assert notif.type == "license_expiry"
    assert "expired" in notif.title.lower()


# =============================================================================
# 7. SCAN EXPIRIES: ANTI-DUPLICATE SPAM PREVENTION
# =============================================================================
def test_scan_license_expiries_anti_duplicate_prevention(client, db_session):
    admin = db_session["admin"]
    headers = make_auth_header(admin.id)

    # First run
    res1 = client.post("/api/v1/admin/verification/scan-expiries", headers=headers)
    assert res1.status_code == 200
    assert res1.json()["notifications_sent"] == 3

    # Second immediate run: anti-duplicate must suppress sending notifications again!
    res2 = client.post("/api/v1/admin/verification/scan-expiries", headers=headers)
    assert res2.status_code == 200
    assert res2.json()["notifications_sent"] == 0  # 0 duplicates sent!


# =============================================================================
# 8. EXPIRED RIDER RESUBMISSION / REVERIFICATION ALLOWED
# =============================================================================
def test_expired_rider_resubmission_allowed(client, db_session):
    rider_expired = db_session["rider_expired"]
    headers = make_auth_header(rider_expired.id)

    future_exp = (datetime.now(timezone.utc).date() + timedelta(days=365)).strftime("%Y-%m-%d")

    form_data = {
        "driving_license_number": "DL-RENEWED-2027",
        "driving_license_expiry": future_exp,
        "motorcycle_brand": "Yamaha",
        "motorcycle_model": "FZS V3",
        "license_plate": "DHAKA-METRO-LA-77-8899",
        "motorcycle_color": "Glossy Blue",
        "motorcycle_cc": "155",
    }
    files = {
        "license_front": ("license_front.jpg", io.BytesIO(SAMPLE_JPEG), "image/jpeg"),
        "license_back": ("license_back.jpg", io.BytesIO(SAMPLE_JPEG), "image/jpeg"),
        "student_id_card": ("student_id.jpg", io.BytesIO(SAMPLE_JPEG), "image/jpeg"),
    }

    # Expired rider submits renewed license
    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files, headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert data["rider_verification_status"] == "pending"
    assert data["driving_license_number"] == "DL-RENEWED-2027"
    assert data["driving_license_expiry"] == future_exp
