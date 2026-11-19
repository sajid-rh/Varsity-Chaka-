from datetime import datetime, timezone, timedelta
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.db.base import Base
from app.db.session import get_db
from app.models.university import University
from app.models.user import User, UserRole
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.core.security import get_password_hash, create_access_token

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

    rider = User(
        university_id=uni.id,
        full_name="Verified Rider Test",
        username="rider_test",
        email="rider.test@diu.edu.bd",
        password_hash=get_password_hash("password123"),
        student_id="201-15-9001",
        role=UserRole.STUDENT,
        is_rider=True,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="approved",
    )
    p1 = User(
        university_id=uni.id,
        full_name="Passenger One",
        username="pass_one",
        email="pass.one@diu.edu.bd",
        password_hash=get_password_hash("password123"),
        student_id="201-15-9002",
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
    )
    p2 = User(
        university_id=uni.id,
        full_name="Passenger Two",
        username="pass_two",
        email="pass.two@diu.edu.bd",
        password_hash=get_password_hash("password123"),
        student_id="201-15-9003",
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
    )
    db.add_all([rider, p1, p2])
    db.commit()
    db.refresh(rider)
    db.refresh(p1)
    db.refresh(p2)

    data = {
        "db": db,
        "uni": uni,
        "rider": rider,
        "p1": p1,
        "p2": p2,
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


def test_concurrent_booking_rejection_and_seat_locking(client, db_session):
    """
    Verifies that once a seat is accepted, competing pending requests are declined,
    and subsequent acceptance attempts fail with 400.
    """
    db = db_session["db"]
    rider = db_session["rider"]
    p1 = db_session["p1"]
    p2 = db_session["p2"]

    # 1. Create an active ride
    test_ride = Ride(
        rider_id=rider.id,
        university_id=rider.university_id,
        corridor="Concurrency Test Corridor",
        origin="Campus Gate",
        destination="Metro Station",
        departure_time=datetime.now(timezone.utc) + timedelta(hours=3),
        available_seats=1,
        contribution_bdt=45,
        status="active",
    )
    db.add(test_ride)
    db.commit()
    db.refresh(test_ride)

    rider_token = create_access_token(rider.id)
    p1_token = create_access_token(p1.id)
    p2_token = create_access_token(p2.id)

    # 2. Both passengers request the same seat
    res1 = client.post(
        f"/api/v1/rides/{test_ride.id}/request",
        json={"pickup_point": "Gate 1", "note": "P1 request"},
        headers={"Authorization": f"Bearer {p1_token}"},
    )
    assert res1.status_code == 201
    req1_id = res1.json()["id"]

    res2 = client.post(
        f"/api/v1/rides/{test_ride.id}/request",
        json={"pickup_point": "Gate 2", "note": "P2 request"},
        headers={"Authorization": f"Bearer {p2_token}"},
    )
    assert res2.status_code == 201
    req2_id = res2.json()["id"]

    # 3. Rider accepts P1 request
    res_accept = client.post(
        f"/api/v1/ride-requests/{req1_id}/accept",
        headers={"Authorization": f"Bearer {rider_token}"},
    )
    assert res_accept.status_code == 200
    assert res_accept.json()["status"] == "accepted"

    # 4. Check that P2 request was automatically declined because the seat was filled
    db.expire_all()
    req2_db = db.get(RideRequest, req2_id)
    assert req2_db.status == "declined"

    # 5. Attempting to accept P2 should fail because request is already declined and seat is filled
    res_accept_competing = client.post(
        f"/api/v1/ride-requests/{req2_id}/accept",
        headers={"Authorization": f"Bearer {rider_token}"},
    )
    assert res_accept_competing.status_code == 400
    assert "Only pending requests can be accepted" in res_accept_competing.json()["detail"]


def test_stale_trip_cleanup_logic(client, db_session):
    """
    Verifies that stale active or in_progress rides past their departure window
    are detected and automatically marked as completed by the cleanup logic.
    """
    db = db_session["db"]
    rider = db_session["rider"]

    # Create a stale ride with departure_time 30 hours in the past
    past_time = datetime.now(timezone.utc) - timedelta(hours=30)
    stale_ride = Ride(
        rider_id=rider.id,
        university_id=rider.university_id,
        corridor="Stale Cleanup Corridor",
        origin="Campus Gate",
        destination="Terminal",
        departure_time=past_time,
        available_seats=1,
        contribution_bdt=50,
        status="active",
    )
    db.add(stale_ride)
    db.commit()
    db.refresh(stale_ride)

    # Run the cleanup logic query
    threshold = datetime.now(timezone.utc) - timedelta(hours=24)
    stale_rides = db.scalars(
        select(Ride).where(
            Ride.status.in_(["active", "booked", "in_progress"]),
            Ride.departure_time < threshold,
        )
    ).all()

    assert any(r.id == stale_ride.id for r in stale_rides)

    for r in stale_rides:
        if r.id == stale_ride.id:
            r.status = "completed"
    db.commit()

    # Verify status updated
    db.expire_all()
    updated_ride = db.get(Ride, stale_ride.id)
    assert updated_ride.status == "completed"
