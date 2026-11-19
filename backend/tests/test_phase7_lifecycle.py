import pytest
import uuid
from datetime import datetime, date, timedelta, timezone
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.main import app
from app.db.session import SessionLocal
from app.models.user import User, UserRole
from app.models.university import University
from app.models.motorcycle import Motorcycle
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.core.security import create_access_token, get_password_hash

client = TestClient(app)


@pytest.fixture
def test_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def test_full_trip_lifecycle_and_privacy_and_dispute(test_db: Session):
    uni = test_db.query(University).filter(University.slug == "diu").first()
    assert uni is not None
    tag = uuid.uuid4().hex[:6]

    # Create verified rider
    rider = User(
        university_id=uni.id,
        full_name=f"Lifecycle Rider {tag}",
        email=f"rider_{tag}@diu.edu.bd",
        password_hash=get_password_hash("Password123!"),
        role=UserRole.STUDENT,
        is_rider=True,
        is_passenger=True,
        is_email_verified=True,
        rider_verification_status="approved",
        driving_license_expiry=(date.today() + timedelta(days=200)).isoformat(),
        phone="01711223344",
        is_active=True
    )
    test_db.add(rider)
    test_db.commit()
    test_db.refresh(rider)

    moto = Motorcycle(
        user_id=rider.id,
        brand="Yamaha",
        model="FZS V3",
        color="Black",
        license_plate=f"Dhaka-Metro-LA-{tag[:4]}",
        is_verified=True
    )
    test_db.add(moto)
    test_db.commit()
    test_db.refresh(moto)

    # Create passenger
    passenger = User(
        university_id=uni.id,
        full_name=f"Lifecycle Passenger {tag}",
        email=f"passenger_{tag}@diu.edu.bd",
        password_hash=get_password_hash("Password123!"),
        role=UserRole.STUDENT,
        is_email_verified=True,
        phone="01899887766",
        is_active=True
    )
    test_db.add(passenger)
    test_db.commit()
    test_db.refresh(passenger)

    rider_token = create_access_token(subject=rider.id)
    rider_headers = {"Authorization": f"Bearer {rider_token}"}
    pass_token = create_access_token(subject=passenger.id)
    pass_headers = {"Authorization": f"Bearer {pass_token}"}

    # 1. Rider creates ride offer
    dep_time = (datetime.now(timezone.utc) + timedelta(hours=2)).isoformat()
    ride_res = client.post("/api/v1/rides", headers=rider_headers, json={
        "origin": "Mirpur 10",
        "destination": "Daffodil Smart City",
        "corridor": "Mirpur - Ashulia Corridor",
        "departure_time": dep_time,
        "available_seats": 1,
        "contribution_bdt": 60,
        "motorcycle_id": moto.id
    })
    assert ride_res.status_code == 201
    ride_id = ride_res.json()["id"]

    # 2. Passenger submits ride request
    req_res = client.post(f"/api/v1/rides/{ride_id}/request", headers=pass_headers, json={
        "pickup_point": "Mirpur 10 Roundabout",
        "note": "Will have my own helmet."
    })
    assert req_res.status_code == 201
    request_id = req_res.json()["id"]

    # Verify phone masking while pending
    get_req_pending = client.get(f"/api/v1/ride-requests/{request_id}", headers=rider_headers)
    assert get_req_pending.status_code == 200
    passenger_data = get_req_pending.json()["passenger"]
    assert passenger_data is not None
    assert "018****" in passenger_data["phone"] or "****" in passenger_data["phone"]

    # 3. Rider accepts request (seats decrement from 1 to 0)
    accept_res = client.post(f"/api/v1/ride-requests/{request_id}/accept", headers=rider_headers)
    assert accept_res.status_code == 200
    assert accept_res.json()["status"] == "accepted"

    ride_db = test_db.get(Ride, ride_id)
    assert ride_db.available_seats == 0

    # 4. Passenger confirms ride
    confirm_res = client.post(f"/api/v1/ride-requests/{request_id}/confirm", headers=pass_headers)
    assert confirm_res.status_code == 200
    assert confirm_res.json()["status"] == "confirmed"

    # Verify phone is now unmasked for rider
    get_req_confirmed = client.get(f"/api/v1/ride-requests/{request_id}", headers=rider_headers)
    assert get_req_confirmed.status_code == 200
    assert get_req_confirmed.json()["passenger"]["phone"] == "01899887766"

    # 5. Rider starts trip
    start_res = client.post(f"/api/v1/ride-requests/{request_id}/start", headers=rider_headers)
    assert start_res.status_code == 200
    assert start_res.json()["status"] == "started"

    # 6. Rider completes trip
    complete_res = client.post(f"/api/v1/ride-requests/{request_id}/complete", headers=rider_headers)
    assert complete_res.status_code == 200
    assert complete_res.json()["status"] == "completed"

    # 7. Passenger logs a dispute on completed trip
    dispute_res = client.post(f"/api/v1/rides/{ride_id}/dispute", headers=pass_headers, json={
        "reason": "Driver arrived 20 minutes late without notification.",
        "category": "schedule_dispute"
    })
    assert dispute_res.status_code == 200
    assert dispute_res.json()["status"] == "open"


def test_seat_restoration_on_passenger_cancellation(test_db: Session):
    uni = test_db.query(University).filter(University.slug == "diu").first()
    tag = uuid.uuid4().hex[:6]

    rider = User(
        university_id=uni.id,
        full_name=f"Cancel Test Rider {tag}",
        email=f"cancel_rider_{tag}@diu.edu.bd",
        password_hash=get_password_hash("Password123!"),
        role=UserRole.STUDENT,
        is_rider=True,
        is_email_verified=True,
        rider_verification_status="approved",
        driving_license_expiry=(date.today() + timedelta(days=200)).isoformat(),
        is_active=True
    )
    test_db.add(rider)
    test_db.commit()
    test_db.refresh(rider)

    moto = Motorcycle(
        user_id=rider.id,
        brand="Honda",
        model="CB Hornet",
        color="Red",
        license_plate=f"Dhaka-Metro-HA-{tag[:4]}",
        is_verified=True
    )
    test_db.add(moto)
    test_db.commit()
    test_db.refresh(moto)

    passenger = User(
        university_id=uni.id,
        full_name=f"Cancel Test Passenger {tag}",
        email=f"cancel_pass_{tag}@diu.edu.bd",
        password_hash=get_password_hash("Password123!"),
        role=UserRole.STUDENT,
        is_email_verified=True,
        is_active=True
    )
    test_db.add(passenger)
    test_db.commit()
    test_db.refresh(passenger)

    rider_headers = {"Authorization": f"Bearer {create_access_token(subject=rider.id)}"}
    pass_headers = {"Authorization": f"Bearer {create_access_token(subject=passenger.id)}"}

    # Create ride with 1 seat
    dep_time = (datetime.now(timezone.utc) + timedelta(hours=3)).isoformat()
    ride_res = client.post("/api/v1/rides", headers=rider_headers, json={
        "origin": "Uttara",
        "destination": "Daffodil Smart City",
        "corridor": "Uttara - Ashulia Corridor",
        "departure_time": dep_time,
        "available_seats": 1,
        "contribution_bdt": 75,
        "motorcycle_id": moto.id
    })
    ride_id = ride_res.json()["id"]

    # Request and Accept
    req_res = client.post(f"/api/v1/rides/{ride_id}/request", headers=pass_headers, json={
        "pickup_point": "Uttara Sector 3",
        "note": "Ready to ride."
    })
    req_id = req_res.json()["id"]
    client.post(f"/api/v1/ride-requests/{req_id}/accept", headers=rider_headers)

    # Available seats should now be 0
    ride_after_accept = test_db.get(Ride, ride_id)
    assert ride_after_accept.available_seats == 0

    # Passenger cancels accepted request
    cancel_res = client.post(f"/api/v1/ride-requests/{req_id}/cancel", headers=pass_headers, json={
        "reason": "Class cancelled."
    })
    assert cancel_res.status_code == 200
    assert cancel_res.json()["status"] == "cancelled"

    # Seat should be restored back to 1
    test_db.refresh(ride_after_accept)
    assert ride_after_accept.available_seats == 1
