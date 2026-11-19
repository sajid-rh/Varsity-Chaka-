import uuid
from datetime import datetime, timezone, timedelta
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.main import app
from app.db.session import SessionLocal
from app.models.user import User, UserRole
from app.models.motorcycle import Motorcycle
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.university import University
from app.models.ride_location import RideLocation
from app.core.security import get_password_hash, create_access_token

client = TestClient(app)


def test_phase9_live_location_and_telemetry_flow():
    db = SessionLocal()
    diu = db.query(University).filter(University.slug == "diu").first()
    suffix = uuid.uuid4().hex[:6]

    # Create Rider
    rider = User(
        university_id=diu.id,
        full_name=f"GPS Rider {suffix}",
        email=f"rider.gps.{suffix}@diu.edu.bd",
        password_hash=get_password_hash("Pass123!"),
        role=UserRole.STUDENT,
        is_rider=True,
        rider_verification_status="approved",
        is_email_verified=True,
        is_active=True,
    )
    # Create Passenger
    passenger = User(
        university_id=diu.id,
        full_name=f"GPS Passenger {suffix}",
        email=f"passenger.gps.{suffix}@diu.edu.bd",
        password_hash=get_password_hash("Pass123!"),
        role=UserRole.STUDENT,
        is_email_verified=True,
        is_active=True,
    )
    # Create Unrelated Student
    stranger = User(
        university_id=diu.id,
        full_name=f"Stranger {suffix}",
        email=f"stranger.{suffix}@diu.edu.bd",
        password_hash=get_password_hash("Pass123!"),
        role=UserRole.STUDENT,
        is_email_verified=True,
        is_active=True,
    )
    db.add_all([rider, passenger, stranger])
    db.commit()

    bike = Motorcycle(
        user_id=rider.id,
        brand="Honda",
        model="CB Hornet 160R",
        license_plate=f"DHAKA-GPS-{suffix.upper()}",
        registration_number=f"DHAKA-GPS-{suffix.upper()}",
        color="Striking Red",
        is_verified=True,
        is_active=True,
    )
    db.add(bike)
    db.commit()

    ride = Ride(
        rider_id=rider.id,
        motorcycle_id=bike.id,
        university_id=diu.id,
        origin="Mirpur 10",
        destination="DIU Knowledge Tower, Ashulia",
        corridor="Mirpur 10 - Ashulia",
        departure_time=datetime.now(timezone.utc) + timedelta(minutes=15),
        available_seats=1,
        contribution_bdt=70,
        status="active",
    )
    db.add(ride)
    db.commit()

    req = RideRequest(
        ride_id=ride.id,
        passenger_id=passenger.id,
        pickup_point="Mirpur 10 Bus Stand",
        status="confirmed",
    )
    db.add(req)
    db.commit()

    rider_token = create_access_token(subject=rider.id)
    passenger_token = create_access_token(subject=passenger.id)
    stranger_token = create_access_token(subject=stranger.id)

    headers_rider = {"Authorization": f"Bearer {rider_token}"}
    headers_passenger = {"Authorization": f"Bearer {passenger_token}"}
    headers_stranger = {"Authorization": f"Bearer {stranger_token}"}

    # 1. Broadcaster attempt before ride is in_progress should fail with 400
    res_premature = client.post(
        f"/api/v1/rides/{ride.id}/location",
        headers=headers_rider,
        json={"latitude": 23.8071, "longitude": 90.3686, "speed_kmh": 25.5, "heading_deg": 180.0},
    )
    assert res_premature.status_code == 400
    assert "Live GPS tracking is inactive" in res_premature.json()["detail"]

    # 2. Non-rider attempt should fail with 403
    res_stranger_post = client.post(
        f"/api/v1/rides/{ride.id}/location",
        headers=headers_stranger,
        json={"latitude": 23.8071, "longitude": 90.3686, "speed_kmh": 25.5, "heading_deg": 180.0},
    )
    assert res_stranger_post.status_code == 403

    # 3. Rider starts trip (in_progress)
    start_res = client.put(f"/api/v1/rides/{ride.id}/start", headers=headers_rider)
    assert start_res.status_code == 200
    assert start_res.json()["status"] == "in_progress"

    # 4. Rider successfully broadcasts live location
    loc_payload = {"latitude": 23.8200, "longitude": 90.3600, "speed_kmh": 42.0, "heading_deg": 355.0}
    res_loc = client.post(
        f"/api/v1/rides/{ride.id}/location",
        headers=headers_rider,
        json=loc_payload,
    )
    assert res_loc.status_code == 200
    data = res_loc.json()
    assert data["status"] == "success"
    assert data["latitude"] == 23.8200
    assert data["longitude"] == 90.3600

    # 5. Stranger cannot query location (403)
    res_stranger_get = client.get(f"/api/v1/rides/{ride.id}/location", headers=headers_stranger)
    assert res_stranger_get.status_code == 403

    # 6. Passenger can query location (200)
    res_passenger_get = client.get(f"/api/v1/rides/{ride.id}/location", headers=headers_passenger)
    assert res_passenger_get.status_code == 200
    loc_data = res_passenger_get.json()
    assert loc_data["ride_id"] == ride.id
    assert loc_data["latitude"] == 23.8200
    assert loc_data["longitude"] == 90.3600
    assert loc_data["speed_kmh"] == 42.0
    assert loc_data["tracking_active"] is True
    assert loc_data["ride_status"] == "in_progress"

    db.close()
