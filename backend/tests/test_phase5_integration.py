import pytest
from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.db.base import Base
from app.db.session import get_db
from app.core.security import get_password_hash, create_access_token
from app.models.university import University
from app.models.user import User, UserRole
from app.models.motorcycle import Motorcycle
from app.models.ride import Ride
from app.models.ride_request import RideRequest


SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()

    # Seed 2 Universities for tenant isolation testing
    uni1 = University(
        name="Daffodil International University",
        slug="diu",
        email_domain="diu.edu.bd",
        primary_color="#16a34a",
        is_active=True,
    )
    uni2 = University(
        name="BRAC University",
        slug="bracu",
        email_domain="g.bracu.ac.bd",
        primary_color="#0284c7",
        is_active=True,
    )
    db.add_all([uni1, uni2])
    db.commit()
    db.refresh(uni1)
    db.refresh(uni2)

    # Future date for license
    future_license = (datetime.now(timezone.utc) + timedelta(days=365)).strftime("%Y-%m-%d")

    # Seed verified rider at DIU
    rider_diu = User(
        university_id=uni1.id,
        full_name="Tanvir Verified Rider",
        username="tanvir_rider",
        email="tanvir.rider@diu.edu.bd",
        password_hash=get_password_hash("password123"),
        student_id="201-15-1111",
        role=UserRole.STUDENT,
        is_rider=True,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="approved",
        driving_license_number="DL-DIU-9900",
        driving_license_expiry=future_license,
    )

    # Seed unverified rider candidate at DIU
    rider_unverified = User(
        university_id=uni1.id,
        full_name="Pending Rider",
        username="pending_rider",
        email="pending.rider@diu.edu.bd",
        password_hash=get_password_hash("password123"),
        student_id="201-15-1112",
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="pending",
        driving_license_number="DL-DIU-PENDING",
        driving_license_expiry=future_license,
    )

    # Seed passenger at DIU
    passenger_diu = User(
        university_id=uni1.id,
        full_name="Nusrat Passenger DIU",
        username="nusrat_pass",
        email="nusrat.pass@diu.edu.bd",
        password_hash=get_password_hash("password123"),
        student_id="201-15-2222",
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
    )

    # Seed student at BRACU (different university tenant)
    student_bracu = User(
        university_id=uni2.id,
        full_name="Siam BRACU Student",
        username="siam_bracu",
        email="siam.bracu@g.bracu.ac.bd",
        password_hash=get_password_hash("password123"),
        student_id="211-01-3333",
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
    )

    db.add_all([rider_diu, rider_unverified, passenger_diu, student_bracu])
    db.commit()
    db.refresh(rider_diu)
    db.refresh(rider_unverified)
    db.refresh(passenger_diu)
    db.refresh(student_bracu)

    # Seed verified motorcycle for rider_diu
    bike_verified = Motorcycle(
        user_id=rider_diu.id,
        brand="Yamaha",
        model="FZS V3",
        license_plate="DHAKA-METRO-LA-55-1234",
        color="Dark Knight Black",
        cc=150,
        is_active=True,
        is_verified=True,
    )
    # Seed unverified motorcycle for rider_diu
    bike_unverified = Motorcycle(
        user_id=rider_diu.id,
        brand="Honda",
        model="XBlade",
        license_plate="DHAKA-METRO-LA-55-5678",
        color="Red",
        cc=160,
        is_active=True,
        is_verified=False,
    )
    db.add_all([bike_verified, bike_unverified])
    db.commit()
    db.refresh(bike_verified)
    db.refresh(bike_unverified)

    data = {
        "db": db,
        "uni1": uni1,
        "uni2": uni2,
        "rider_diu": rider_diu,
        "rider_unverified": rider_unverified,
        "passenger_diu": passenger_diu,
        "student_bracu": student_bracu,
        "bike_verified": bike_verified,
        "bike_unverified": bike_unverified,
    }
    try:
        yield data
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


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
# 1. RIDE OFFER CREATION & VERIFIED RIDER / MOTORCYCLE VALIDATION
# =============================================================================
def test_unverified_rider_cannot_offer_ride(client, db_session):
    unverified_rider = db_session["rider_unverified"]
    headers = make_auth_header(unverified_rider.id)

    dep_time = (datetime.now(timezone.utc) + timedelta(hours=2)).isoformat()
    res = client.post(
        "/api/v1/rides",
        json={
            "origin": "Mirpur 10",
            "destination": "DIU Ashulia",
            "corridor": "Mirpur - Ashulia",
            "departure_time": dep_time,
            "contribution_bdt": 70,
            "helmet_provided": True,
        },
        headers=headers,
    )
    assert res.status_code == 403
    assert "verified campus riders" in res.json()["detail"].lower()


def test_verified_rider_cannot_use_unverified_motorcycle(client, db_session):
    rider = db_session["rider_diu"]
    unverified_bike = db_session["bike_unverified"]
    headers = make_auth_header(rider.id)

    dep_time = (datetime.now(timezone.utc) + timedelta(hours=2)).isoformat()
    res = client.post(
        "/api/v1/rides",
        json={
            "origin": "Mirpur 10",
            "destination": "DIU Ashulia",
            "corridor": "Mirpur - Ashulia",
            "departure_time": dep_time,
            "contribution_bdt": 70,
            "helmet_provided": True,
            "motorcycle_id": unverified_bike.id,
        },
        headers=headers,
    )
    assert res.status_code == 400
    assert "not yet been verified" in res.json()["detail"].lower()


def test_verified_rider_successful_ride_offer(client, db_session):
    rider = db_session["rider_diu"]
    verified_bike = db_session["bike_verified"]
    headers = make_auth_header(rider.id)

    dep_time = (datetime.now(timezone.utc) + timedelta(hours=2)).isoformat()
    res = client.post(
        "/api/v1/rides",
        json={
            "origin": "Mirpur 10 Roundabout",
            "destination": "DIU Smart City Ashulia",
            "corridor": "Mirpur - Ashulia",
            "departure_time": dep_time,
            "contribution_bdt": 75,
            "helmet_provided": True,
            "motorcycle_id": verified_bike.id,
            "notes": "Punctual departure, helmet provided.",
        },
        headers=headers,
    )
    assert res.status_code == 201
    ride = res.json()
    assert ride["origin"] == "Mirpur 10 Roundabout"
    assert ride["destination"] == "DIU Smart City Ashulia"
    assert ride["available_seats"] == 1
    assert ride["status"] == "active"
    assert ride["university_id"] == rider.university_id


# =============================================================================
# 2. RIDE SEARCH & SAME-UNIVERSITY VALIDATION
# =============================================================================
def test_same_university_search_filtering(client, db_session):
    rider = db_session["rider_diu"]
    passenger_diu = db_session["passenger_diu"]
    student_bracu = db_session["student_bracu"]
    verified_bike = db_session["bike_verified"]

    # Create ride for DIU
    dep_time = (datetime.now(timezone.utc) + timedelta(hours=3)).isoformat()
    res = client.post(
        "/api/v1/rides",
        json={
            "origin": "Dhanmondi 27",
            "destination": "DIU Knowledge Tower Ashulia",
            "corridor": "Dhanmondi - Ashulia",
            "departure_time": dep_time,
            "contribution_bdt": 90,
            "helmet_provided": True,
            "motorcycle_id": verified_bike.id,
        },
        headers=make_auth_header(rider.id),
    )
    assert res.status_code == 201
    ride_id = res.json()["id"]

    # DIU passenger searches rides -> finds the ride
    res_diu = client.get("/api/v1/rides?corridor=Dhanmondi", headers=make_auth_header(passenger_diu.id))
    assert res_diu.status_code == 200
    rides_diu = res_diu.json()
    assert len(rides_diu) >= 1
    assert any(r["id"] == ride_id for r in rides_diu)

    # BRACU student searches rides -> DIU ride is filtered out (multi-tenant isolation)
    res_bracu = client.get("/api/v1/rides?corridor=Dhanmondi", headers=make_auth_header(student_bracu.id))
    assert res_bracu.status_code == 200
    rides_bracu = res_bracu.json()
    assert not any(r["id"] == ride_id for r in rides_bracu)


def test_cross_tenant_ride_details_blocked(client, db_session):
    rider = db_session["rider_diu"]
    student_bracu = db_session["student_bracu"]
    verified_bike = db_session["bike_verified"]

    dep_time = (datetime.now(timezone.utc) + timedelta(hours=3)).isoformat()
    res = client.post(
        "/api/v1/rides",
        json={
            "origin": "Uttara Sector 7",
            "destination": "DIU Ashulia Main Gate",
            "corridor": "Uttara - Ashulia",
            "departure_time": dep_time,
            "contribution_bdt": 80,
            "helmet_provided": True,
            "motorcycle_id": verified_bike.id,
        },
        headers=make_auth_header(rider.id),
    )
    assert res.status_code == 201
    ride_id = res.json()["id"]

    # Cross-tenant direct view blocked with 403
    res_cross = client.get(f"/api/v1/rides/{ride_id}", headers=make_auth_header(student_bracu.id))
    assert res_cross.status_code == 403
    assert "university community" in res_cross.json()["detail"].lower()


# =============================================================================
# 3. RIDE REQUEST SUBMISSION, DUPLICATE PREVENTION & LIFECYCLE
# =============================================================================
def test_cross_tenant_ride_request_blocked(client, db_session):
    rider = db_session["rider_diu"]
    student_bracu = db_session["student_bracu"]
    verified_bike = db_session["bike_verified"]

    dep_time = (datetime.now(timezone.utc) + timedelta(hours=3)).isoformat()
    res = client.post(
        "/api/v1/rides",
        json={
            "origin": "Mirpur 10",
            "destination": "DIU Ashulia",
            "corridor": "Mirpur - Ashulia",
            "departure_time": dep_time,
            "contribution_bdt": 70,
            "helmet_provided": True,
            "motorcycle_id": verified_bike.id,
        },
        headers=make_auth_header(rider.id),
    )
    ride_id = res.json()["id"]

    # BRACU student attempts to request DIU ride -> blocked
    req_res = client.post(
        f"/api/v1/rides/{ride_id}/request",
        json={"pickup_point": "Mirpur 10 Bus Stand"},
        headers=make_auth_header(student_bracu.id),
    )
    assert req_res.status_code == 403
    assert "university community" in req_res.json()["detail"].lower()


def test_rider_cannot_request_own_ride(client, db_session):
    rider = db_session["rider_diu"]
    verified_bike = db_session["bike_verified"]

    dep_time = (datetime.now(timezone.utc) + timedelta(hours=3)).isoformat()
    res = client.post(
        "/api/v1/rides",
        json={
            "origin": "Mirpur 10",
            "destination": "DIU Ashulia",
            "corridor": "Mirpur - Ashulia",
            "departure_time": dep_time,
            "contribution_bdt": 70,
            "helmet_provided": True,
            "motorcycle_id": verified_bike.id,
        },
        headers=make_auth_header(rider.id),
    )
    ride_id = res.json()["id"]

    # Rider books own ride -> 400
    req_res = client.post(
        f"/api/v1/rides/{ride_id}/request",
        json={"pickup_point": "Mirpur 10"},
        headers=make_auth_header(rider.id),
    )
    assert req_res.status_code == 400
    assert "own ride" in req_res.json()["detail"].lower()


def test_duplicate_ride_request_prevented(client, db_session):
    rider = db_session["rider_diu"]
    passenger = db_session["passenger_diu"]
    verified_bike = db_session["bike_verified"]

    dep_time = (datetime.now(timezone.utc) + timedelta(hours=3)).isoformat()
    res = client.post(
        "/api/v1/rides",
        json={
            "origin": "Mirpur 10",
            "destination": "DIU Ashulia",
            "corridor": "Mirpur - Ashulia",
            "departure_time": dep_time,
            "contribution_bdt": 70,
            "helmet_provided": True,
            "motorcycle_id": verified_bike.id,
        },
        headers=make_auth_header(rider.id),
    )
    ride_id = res.json()["id"]

    # First request -> 201 Created
    req1 = client.post(
        f"/api/v1/rides/{ride_id}/request",
        json={"pickup_point": "Mirpur 10 Bus Stand"},
        headers=make_auth_header(passenger.id),
    )
    assert req1.status_code == 201

    # Second active request -> 409 Conflict
    req2 = client.post(
        f"/api/v1/rides/{ride_id}/request",
        json={"pickup_point": "Mirpur 10 Metro Gate"},
        headers=make_auth_header(passenger.id),
    )
    assert req2.status_code == 409
    assert "already have an active request" in req2.json()["detail"].lower()


def test_seat_availability_decrement_and_booking_lock(client, db_session):
    rider = db_session["rider_diu"]
    passenger = db_session["passenger_diu"]
    verified_bike = db_session["bike_verified"]

    dep_time = (datetime.now(timezone.utc) + timedelta(hours=3)).isoformat()
    res = client.post(
        "/api/v1/rides",
        json={
            "origin": "Mirpur 10",
            "destination": "DIU Ashulia",
            "corridor": "Mirpur - Ashulia",
            "departure_time": dep_time,
            "contribution_bdt": 70,
            "helmet_provided": True,
            "motorcycle_id": verified_bike.id,
        },
        headers=make_auth_header(rider.id),
    )
    ride_id = res.json()["id"]

    req_res = client.post(
        f"/api/v1/rides/{ride_id}/request",
        json={"pickup_point": "Mirpur 10"},
        headers=make_auth_header(passenger.id),
    )
    req_id = req_res.json()["id"]

    # Rider accepts -> ride becomes booked, available_seats = 0
    accept_res = client.post(f"/api/v1/ride-requests/{req_id}/accept", headers=make_auth_header(rider.id))
    assert accept_res.status_code == 200

    # Verify ride status
    ride_check = client.get(f"/api/v1/rides/{ride_id}", headers=make_auth_header(passenger.id))
    assert ride_check.status_code == 200
    assert ride_check.json()["status"] == "booked"
    assert ride_check.json()["available_seats"] == 0

    # Another student trying to request full ride -> 400 Full
    # Create another passenger in same uni
    db = db_session["db"]
    p2 = User(
        university_id=db_session["uni1"].id,
        full_name="Passenger 2",
        username="pass2",
        email="pass2@diu.edu.bd",
        password_hash=get_password_hash("pass123"),
        student_id="201-15-9999",
        role=UserRole.STUDENT,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
    )
    db.add(p2)
    db.commit()
    db.refresh(p2)

    req_full = client.post(
        f"/api/v1/rides/{ride_id}/request",
        json={"pickup_point": "Mirpur 10"},
        headers=make_auth_header(p2.id),
    )
    assert req_full.status_code == 400
    assert "full or no longer available" in req_full.json()["detail"].lower()
