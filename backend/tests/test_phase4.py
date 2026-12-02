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

# In-memory SQLite for testing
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

    # Seed university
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

    # Seed student 1 (rider)
    rider = User(
        university_id=uni.id,
        full_name="Tanvir Rider",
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
    )
    # Seed student 2 (passenger)
    passenger = User(
        university_id=uni.id,
        full_name="Nusrat Passenger",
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
    db.add_all([rider, passenger])
    db.commit()
    db.refresh(rider)
    db.refresh(passenger)

    # Seed bike for rider
    bike = Motorcycle(
        user_id=rider.id,
        brand="Yamaha",
        model="FZS V3",
        license_plate="DHAKA-METRO-LA-55-1234",
        color="Dark Knight Black",
        cc=150,
        is_active=True,
        is_verified=True,
    )
    db.add(bike)
    db.commit()
    db.refresh(bike)

    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def auth_header(user: User) -> dict:
    token = create_access_token(user.id)
    return {"Authorization": f"Bearer {token}"}



def test_profile_and_motorcycles(client, db_session):
    rider = db_session.query(User).filter_by(username="tanvir_rider").first()
    headers = auth_header(rider)

    # 1. Get profile
    res = client.get("/api/v1/users/profile", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert data["full_name"] == "Tanvir Rider"
    assert data["profile_completion_percentage"] >= 40

    # 2. Update profile
    res = client.put(
        "/api/v1/users/profile",
        json={
            "phone": "01711223344",
            "department": "Computer Science & Engineering",
            "batch": "58th",
            "emergency_contact_name": "Father",
            "emergency_contact_phone": "01811223344",
        },
        headers=headers,
    )
    assert res.status_code == 200
    updated = res.json()
    assert updated["phone"] == "01711223344"
    assert updated["department"] == "Computer Science & Engineering"
    assert updated["profile_completion_percentage"] >= 80

    # 3. List motorcycles
    res = client.get("/api/v1/motorcycles", headers=headers)
    assert res.status_code == 200
    bikes = res.json()
    assert len(bikes) == 1
    assert bikes[0]["brand"] == "Yamaha"

    # 4. Add second motorcycle
    res = client.post(
        "/api/v1/motorcycles",
        json={
            "brand": "Honda",
            "model": "CB Hornet 160R",
            "license_plate": "DHAKA-METRO-HA-11-2233",
            "color": "Striking Green",
            "cc": 160,
            "is_active": True,
        },
        headers=headers,
    )
    assert res.status_code == 201
    new_bike = res.json()
    assert new_bike["brand"] == "Honda"
    assert new_bike["is_active"] is True


def test_ride_lifecycle_and_requests(client, db_session):
    rider = db_session.query(User).filter_by(username="tanvir_rider").first()
    passenger = db_session.query(User).filter_by(username="nusrat_pass").first()
    rider_headers = auth_header(rider)
    passenger_headers = auth_header(passenger)

    # 1. Rider offers ride
    dep_time = (datetime.now(timezone.utc) + timedelta(hours=3)).isoformat()
    res = client.post(
        "/api/v1/rides",
        json={
            "origin": "Mirpur 10 Roundabout",
            "destination": "DIU Knowledge Tower Ashulia",
            "corridor": "Mirpur 10 - Ashulia",
            "departure_time": dep_time,
            "contribution_bdt": 80,
            "helmet_provided": True,
            "notes": "Leaving on time, wear your mask and helmet.",
        },
        headers=rider_headers,
    )
    assert res.status_code == 201
    ride = res.json()
    ride_id = ride["id"]
    assert ride["available_seats"] == 1
    assert ride["contribution_bdt"] == 80
    assert ride["rider"]["full_name"] == "Tanvir Rider"

    # 2. Search rides
    res = client.get("/api/v1/rides?corridor=Mirpur", headers=passenger_headers)
    assert res.status_code == 200
    rides = res.json()
    assert len(rides) >= 1
    assert rides[0]["id"] == ride_id

    # 3. Rider cannot request own ride
    res = client.post(
        f"/api/v1/rides/{ride_id}/request",
        json={"pickup_point": "Mirpur 10"},
        headers=rider_headers,
    )
    assert res.status_code == 400

    # 4. Passenger requests ride
    res = client.post(
        f"/api/v1/rides/{ride_id}/request",
        json={"pickup_point": "Mirpur 10 Bus Stand", "note": "I have my own helmet."},
        headers=passenger_headers,
    )
    assert res.status_code == 201
    req = res.json()
    req_id = req["id"]
    assert req["status"] == "pending"

    # Duplicate request blocked
    res = client.post(
        f"/api/v1/rides/{ride_id}/request",
        json={"pickup_point": "Mirpur 10 Bus Stand"},
        headers=passenger_headers,
    )
    assert res.status_code == 409

    # 5. Rider accepts request
    res = client.post(f"/api/v1/ride-requests/{req_id}/accept", headers=rider_headers)
    assert res.status_code == 200
    accepted_req = res.json()
    assert accepted_req["status"] == "accepted"

    # Check ride is now booked / 0 seats
    res = client.get(f"/api/v1/rides/{ride_id}")
    assert res.status_code == 200
    assert res.json()["status"] == "booked"
    assert res.json()["available_seats"] == 0

    # 6. Check notifications
    res = client.get("/api/v1/notifications", headers=passenger_headers)
    assert res.status_code == 200
    notifs = res.json()
    assert len(notifs) >= 1
    assert "Accepted" in notifs[0]["title"]

    # 7. Complete ride and confirm payment before submitting review
    res = client.put(f"/api/v1/rides/{ride_id}/complete", headers=rider_headers)
    assert res.status_code == 200
    assert res.json()["status"] == "completed"

    db = SessionLocal()
    r_req = db.query(RideRequest).filter(RideRequest.id == req_id).first()
    if r_req:
        r_req.payment_status = "paid"
        db.commit()
    db.close()

    res = client.post(
        "/api/v1/reviews",
        json={
            "ride_id": ride_id,
            "reviewee_id": rider.id,
            "rating": 5,
            "comment": "Very safe driving and on time!",
        },
        headers=passenger_headers,
    )
    assert res.status_code == 201
    rev = res.json()
    assert rev["rating"] == 5

    # 8. Check my-rides
    res = client.get("/api/v1/my-rides", headers=rider_headers)
    assert res.status_code == 200
    my_rides = res.json()
    assert len(my_rides["offered_rides"]) >= 1
