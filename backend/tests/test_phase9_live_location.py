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


def test_live_location_tracking_lifecycle_and_privacy(test_db: Session):
    uni = test_db.query(University).filter(University.slug == "diu").first()
    assert uni is not None
    tag = uuid.uuid4().hex[:6]

    rider = User(
        university_id=uni.id,
        full_name=f"GPS Rider {tag}",
        email=f"gps_rider_{tag}@diu.edu.bd",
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
        brand="Yamaha",
        model="MT-15",
        color="Blue",
        license_plate=f"Dhaka-Metro-LA-{tag[:4]}",
        is_verified=True
    )
    test_db.add(moto)
    test_db.commit()
    test_db.refresh(moto)

    passenger = User(
        university_id=uni.id,
        full_name=f"GPS Passenger {tag}",
        email=f"gps_pass_{tag}@diu.edu.bd",
        password_hash=get_password_hash("Password123!"),
        role=UserRole.STUDENT,
        is_email_verified=True,
        is_active=True
    )
    test_db.add(passenger)
    test_db.commit()
    test_db.refresh(passenger)

    stranger = User(
        university_id=uni.id,
        full_name=f"Stranger Student {tag}",
        email=f"stranger_{tag}@diu.edu.bd",
        password_hash=get_password_hash("Password123!"),
        role=UserRole.STUDENT,
        is_email_verified=True,
        is_active=True
    )
    test_db.add(stranger)
    test_db.commit()
    test_db.refresh(stranger)

    rider_headers = {"Authorization": f"Bearer {create_access_token(subject=rider.id)}"}
    pass_headers = {"Authorization": f"Bearer {create_access_token(subject=passenger.id)}"}
    stranger_headers = {"Authorization": f"Bearer {create_access_token(subject=stranger.id)}"}

    # 1. Create ride (status: active/scheduled)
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
    ride_id = ride_res.json()["id"]

    # 2. Location update while NOT in_progress must be REJECTED
    pre_loc_res = client.post(f"/api/v1/rides/{ride_id}/location", headers=rider_headers, json={
        "latitude": 23.8070,
        "longitude": 90.3685,
        "speed_kmh": 25.0,
        "heading_deg": 45.0
    })
    assert pre_loc_res.status_code == 400
    assert "only permitted when trip is 'in_progress'" in pre_loc_res.json()["detail"].lower()

    # 3. Passenger requests, Rider accepts, Passenger confirms, Rider starts trip
    req_res = client.post(f"/api/v1/rides/{ride_id}/request", headers=pass_headers, json={
        "pickup_point": "Mirpur 10",
        "note": "Ready"
    })
    req_id = req_res.json()["id"]
    client.post(f"/api/v1/ride-requests/{req_id}/accept", headers=rider_headers)
    client.post(f"/api/v1/ride-requests/{req_id}/confirm", headers=pass_headers)
    start_res = client.post(f"/api/v1/ride-requests/{req_id}/start", headers=rider_headers)
    assert start_res.status_code == 200

    # 4. Now trip is in_progress -> Rider posts GPS ping successfully
    loc_res = client.post(f"/api/v1/rides/{ride_id}/location", headers=rider_headers, json={
        "latitude": 23.8150,
        "longitude": 90.3700,
        "speed_kmh": 28.5,
        "heading_deg": 90.0
    })
    assert loc_res.status_code == 200
    assert loc_res.json()["status"] == "success"

    # 5. Confirmed passenger can fetch live GPS telemetry
    get_loc_pass = client.get(f"/api/v1/rides/{ride_id}/location", headers=pass_headers)
    assert get_loc_pass.status_code == 200
    assert get_loc_pass.json()["tracking_active"] is True
    assert get_loc_pass.json()["latitude"] == 23.8150

    # 6. Unrelated commuter is blocked from viewing live coordinates (HTTP 403)
    get_loc_stranger = client.get(f"/api/v1/rides/{ride_id}/location", headers=stranger_headers)
    assert get_loc_stranger.status_code == 403

    # 7. Complete trip -> tracking terminates
    client.post(f"/api/v1/ride-requests/{req_id}/complete", headers=rider_headers)

    post_complete_res = client.post(f"/api/v1/rides/{ride_id}/location", headers=rider_headers, json={
        "latitude": 23.9188,
        "longitude": 90.3204
    })
    assert post_complete_res.status_code == 400

    get_post_complete = client.get(f"/api/v1/rides/{ride_id}/location", headers=pass_headers)
    assert get_post_complete.status_code == 200
    assert get_post_complete.json()["tracking_active"] is False
