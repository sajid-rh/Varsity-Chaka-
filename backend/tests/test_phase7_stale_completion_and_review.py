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
from app.core.security import get_password_hash, create_access_token
from app.services.trip_lifecycle_service import TripLifecycleService

client = TestClient(app)


def test_stale_trip_auto_completion_worker():
    db = SessionLocal()
    diu = db.query(University).filter(University.slug == "diu").first()
    suffix = uuid.uuid4().hex[:6]

    rider = User(
        university_id=diu.id,
        full_name=f"Stale Rider {suffix}",
        email=f"rider.stale.{suffix}@diu.edu.bd",
        password_hash=get_password_hash("Pass123!"),
        role=UserRole.STUDENT,
        is_rider=True,
        rider_verification_status="approved",
        is_email_verified=True,
        is_active=True,
    )
    passenger = User(
        university_id=diu.id,
        full_name=f"Stale Passenger {suffix}",
        email=f"passenger.stale.{suffix}@diu.edu.bd",
        password_hash=get_password_hash("Pass123!"),
        role=UserRole.STUDENT,
        is_email_verified=True,
        is_active=True,
    )
    db.add_all([rider, passenger])
    db.commit()

    bike = Motorcycle(
        user_id=rider.id,
        brand="Yamaha",
        model="FZ-S V3",
        license_plate=f"DHAKA-METRO-{suffix.upper()}",
        registration_number=f"DHAKA-METRO-{suffix.upper()}",
        color="Matte Blue",
        is_verified=True,
        is_active=True,
    )
    db.add(bike)
    db.commit()

    # Create a ride in_progress that started 3 hours ago
    past_dep = datetime.now(timezone.utc) - timedelta(hours=3)
    ride = Ride(
        rider_id=rider.id,
        motorcycle_id=bike.id,
        university_id=diu.id,
        origin="Mirpur 10",
        destination="Daffodil Smart City (Ashulia)",
        corridor="Mirpur - Ashulia Corridor",
        departure_time=past_dep,
        available_seats=0,
        contribution_bdt=85,
        status="in_progress",
    )
    db.add(ride)
    db.commit()

    req = RideRequest(
        ride_id=ride.id,
        passenger_id=passenger.id,
        pickup_point="Mirpur 10 Roundabout",
        status="started",
        started_at=past_dep,
    )
    db.add(req)
    db.commit()

    # Execute auto-completion sweep with grace period 2.0 hours
    res = TripLifecycleService.auto_complete_stale_trips(db=db, grace_hours=2.0)
    assert res["completed_rides"] >= 1
    assert res["completed_requests"] >= 1

    db.refresh(ride)
    db.refresh(req)
    assert ride.status == "completed"
    assert req.status == "completed"
    assert req.completed_at is not None

    db.close()


def test_completed_trip_passenger_and_rider_review_reciprocity():
    db = SessionLocal()
    diu = db.query(University).filter(University.slug == "diu").first()
    suffix = uuid.uuid4().hex[:6]

    rider = User(
        university_id=diu.id,
        full_name=f"Rev Rider {suffix}",
        email=f"rider.rev.{suffix}@diu.edu.bd",
        password_hash=get_password_hash("Pass123!"),
        role=UserRole.STUDENT,
        is_rider=True,
        rider_verification_status="approved",
        is_email_verified=True,
        is_active=True,
    )
    passenger = User(
        university_id=diu.id,
        full_name=f"Rev Passenger {suffix}",
        email=f"passenger.rev.{suffix}@diu.edu.bd",
        password_hash=get_password_hash("Pass123!"),
        role=UserRole.STUDENT,
        is_email_verified=True,
        is_active=True,
    )
    outsider = User(
        university_id=diu.id,
        full_name=f"Rev Outsider {suffix}",
        email=f"outsider.rev.{suffix}@diu.edu.bd",
        password_hash=get_password_hash("Pass123!"),
        role=UserRole.STUDENT,
        is_email_verified=True,
        is_active=True,
    )
    db.add_all([rider, passenger, outsider])
    db.commit()

    bike = Motorcycle(
        user_id=rider.id,
        brand="Honda",
        model="CB Hornet 160R",
        license_plate=f"DHAKA-REV-{suffix.upper()}",
        registration_number=f"DHAKA-REV-{suffix.upper()}",
        color="Striking Green",
        is_verified=True,
        is_active=True,
    )
    db.add(bike)
    db.commit()

    ride = Ride(
        rider_id=rider.id,
        motorcycle_id=bike.id,
        university_id=diu.id,
        origin="Uttara Sector 7",
        destination="Daffodil Smart City (Ashulia)",
        corridor="Uttara - Ashulia Corridor",
        departure_time=datetime.now(timezone.utc) - timedelta(minutes=45),
        available_seats=0,
        contribution_bdt=80,
        status="completed",
    )
    db.add(ride)
    db.commit()

    req = RideRequest(
        ride_id=ride.id,
        passenger_id=passenger.id,
        pickup_point="Uttara House Building",
        status="completed",
        payment_status="unpaid",
        started_at=datetime.now(timezone.utc) - timedelta(minutes=40),
        completed_at=datetime.now(timezone.utc) - timedelta(minutes=5),
    )
    db.add(req)
    db.commit()

    passenger_token = create_access_token(subject=passenger.id)
    rider_token = create_access_token(subject=rider.id)
    outsider_token = create_access_token(subject=outsider.id)

    rev_payload = {
        "ride_id": ride.id,
        "reviewee_id": rider.id,
        "rating": 5,
        "comment": "Smooth, punctual and safe campus commute!",
    }

    # 1. Review before rider payment confirmation MUST BE REJECTED with 400
    pre_pay_resp = client.post(
        "/api/v1/reviews",
        json=rev_payload,
        headers={"Authorization": f"Bearer {passenger_token}"},
    )
    assert pre_pay_resp.status_code == 400
    assert "payment confirmation" in pre_pay_resp.json()["detail"].lower()

    # Now rider confirms payment
    req.payment_status = "paid"
    db.commit()

    # 2. Passenger reviews Rider on completed paid trip (MUST SUCCEED)
    resp = client.post(
        "/api/v1/reviews",
        json=rev_payload,
        headers={"Authorization": f"Bearer {passenger_token}"},
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["rating"] == 5
    assert data["reviewee_id"] == rider.id

    # 3. Duplicate review by passenger rejected with 409
    dup_resp = client.post(
        "/api/v1/reviews",
        json=rev_payload,
        headers={"Authorization": f"Bearer {passenger_token}"},
    )
    assert dup_resp.status_code == 409

    # 4. Rider attempting to review Passenger (MUST BE REJECTED 403: only passengers can review)
    rider_rev = {
        "ride_id": ride.id,
        "reviewee_id": passenger.id,
        "rating": 5,
        "comment": "Polite classmate, arrived right on time.",
    }
    r_resp = client.post(
        "/api/v1/reviews",
        json=rider_rev,
        headers={"Authorization": f"Bearer {rider_token}"},
    )
    assert r_resp.status_code == 403

    # 4. Outsider not on trip attempted review (MUST BE REJECTED 403)
    out_payload = {
        "ride_id": ride.id,
        "reviewee_id": rider.id,
        "rating": 1,
        "comment": "I wasn't on this ride.",
    }
    out_resp = client.post(
        "/api/v1/reviews",
        json=out_payload,
        headers={"Authorization": f"Bearer {outsider_token}"},
    )
    assert out_resp.status_code == 403

    db.close()
