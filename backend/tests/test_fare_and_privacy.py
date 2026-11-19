"""
Varsity Chaka - Task 01C Automated Test Suite:
1. Dashboard & API Fare Correction (authoritative contribution_bdt & estimated_fare alignment)
2. Server-side Passenger Contact Privacy & Lifecycle-gated Disclosure
"""
import os
import sys
from datetime import datetime, timezone, timedelta
import pytest
from fastapi.testclient import TestClient

# Ensure backend root is on Python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.main import app
from app.db.session import SessionLocal
from app.models.university import University
from app.models.user import User, UserRole
from app.models.motorcycle import Motorcycle
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.core.security import get_password_hash, create_access_token
from app.api.v1.endpoints.ride_requests import mask_phone_number

client = TestClient(app)


@pytest.fixture(scope="module")
def setup_test_users():
    """Sets up isolated test rider, passenger, and non-participant users in DIU."""
    db = SessionLocal()
    diu = db.query(University).filter(University.slug == "diu").first()
    assert diu is not None, "DIU tenant must exist"

    # Clean up any leftover test records
    test_emails = [
        "task01c.rider@diu.edu.bd",
        "task01c.passenger@diu.edu.bd",
        "task01c.outsider@diu.edu.bd",
    ]
    existing = db.query(User).filter(User.email.in_(test_emails)).all()
    for u in existing:
        db.delete(u)
    db.commit()

    # Create Rider
    rider = User(
        university_id=diu.id,
        full_name="Task01C Rider",
        username="task01c_rider",
        email="task01c.rider@diu.edu.bd",
        password_hash=get_password_hash("RiderPass123!"),
        role=UserRole.STUDENT,
        is_rider=True,
        is_passenger=False,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="approved",
        phone="01799887766",
        student_id="DIU-RIDER-01C",
    )
    db.add(rider)
    db.flush()

    # Create Motorcycle for rider
    motorcycle = Motorcycle(
        user_id=rider.id,
        brand="Yamaha",
        model="FZ-X",
        license_plate="DHAKA-METRO-HA-1234",
        color="Matte Black",
        cc=150,
        registration_number="REG-FZ-01C",
        is_active=True,
        is_verified=True,
    )
    db.add(motorcycle)

    # Create Passenger with phone
    passenger = User(
        university_id=diu.id,
        full_name="Task01C Passenger",
        username="task01c_passenger",
        email="task01c.passenger@diu.edu.bd",
        password_hash=get_password_hash("Pass123!Safe"),
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        phone="01711223344",
        student_id="DIU-PASS-01C",
    )
    db.add(passenger)

    # Create Outsider (non-participant student)
    outsider = User(
        university_id=diu.id,
        full_name="Task01C Outsider",
        username="task01c_outsider",
        email="task01c.outsider@diu.edu.bd",
        password_hash=get_password_hash("OutsiderPass123!"),
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        phone="01855667788",
        student_id="DIU-OUT-01C",
    )
    db.add(outsider)
    db.commit()

    tokens = {
        "rider": create_access_token(rider.id),
        "passenger": create_access_token(passenger.id),
        "outsider": create_access_token(outsider.id),
        "rider_id": rider.id,
        "passenger_id": passenger.id,
        "outsider_id": outsider.id,
        "university_id": diu.id,
        "motorcycle_id": motorcycle.id,
    }
    db.close()
    return tokens


# =====================================================================
# 1. FARE SERIALIZATION & BUSINESS LOGIC TESTS
# =====================================================================

def test_mask_phone_number_utility():
    """Verifies the pure phone masking utility across various formats."""
    assert mask_phone_number("01711223344") == "017****3344"
    assert mask_phone_number("+8801711223344") == "+88017****3344"
    assert mask_phone_number("01812345678") == "018****5678"
    assert mask_phone_number(None) is None
    assert mask_phone_number("") is None
    assert mask_phone_number("12345") == "12****5"


def test_ride_fare_contribution_and_estimated_fare_alignment(setup_test_users):
    """Verifies that API returns contribution_bdt as authoritative and estimated_fare as aligned alias."""
    tokens = setup_test_users
    headers = {"Authorization": f"Bearer {tokens['rider']}"}

    dep_time = (datetime.now(timezone.utc) + timedelta(hours=3)).isoformat()
    resp = client.post(
        "/api/v1/rides",
        headers=headers,
        json={
            "origin": "Mirpur 10 Roundabout",
            "destination": "DIU Knowledge Tower, Ashulia",
            "corridor": "Mirpur 10 - Ashulia",
            "departure_time": dep_time,
            "available_seats": 1,
            "contribution_bdt": 75,
            "helmet_provided": True,
            "notes": "Leaving on schedule.",
            "motorcycle_id": tokens["motorcycle_id"],
        },
    )
    assert resp.status_code == 201, resp.text
    data = resp.json()
    assert data["contribution_bdt"] == 75
    assert data["estimated_fare"] == 75
    ride_id = data["id"]

    # Verify public /rides query serialization
    get_resp = client.get(f"/api/v1/rides/{ride_id}", headers=headers)
    assert get_resp.status_code == 200
    ride_detail = get_resp.json()
    assert ride_detail["contribution_bdt"] == 75
    assert ride_detail["estimated_fare"] == 75


# =====================================================================
# 2. PASSENGER PHONE PRIVACY & LIFECYCLE DISCLOSURE TESTS
# =====================================================================

def test_passenger_phone_masked_before_confirmation(setup_test_users):
    """
    Ensures that when a passenger requests a seat:
    1. The rider sees only masked phone (017****3344) while pending.
    2. When rider accepts, phone is STILL masked (awaiting passenger confirmation).
    3. Non-participants are completely rejected.
    """
    tokens = setup_test_users
    rider_hdr = {"Authorization": f"Bearer {tokens['rider']}"}
    passenger_hdr = {"Authorization": f"Bearer {tokens['passenger']}"}
    outsider_hdr = {"Authorization": f"Bearer {tokens['outsider']}"}

    # 1. Rider creates ride
    dep_time = (datetime.now(timezone.utc) + timedelta(hours=4)).isoformat()
    ride_resp = client.post(
        "/api/v1/rides",
        headers=rider_hdr,
        json={
            "origin": "Uttara Sector 7",
            "destination": "DIU Ashulia Main Campus",
            "corridor": "Uttara - Ashulia",
            "departure_time": dep_time,
            "available_seats": 1,
            "contribution_bdt": 60,
            "helmet_provided": True,
            "notes": "Safety first.",
            "motorcycle_id": tokens["motorcycle_id"],
        },
    )
    assert ride_resp.status_code == 201
    ride_id = ride_resp.json()["id"]

    # 2. Passenger submits request
    req_resp = client.post(
        f"/api/v1/rides/{ride_id}/request",
        headers=passenger_hdr,
        json={
            "pickup_point": "Uttara House Building",
            "note": "Have small backpack.",
        },
    )
    assert req_resp.status_code == 201
    req_data = req_resp.json()
    request_id = req_data["id"]
    assert req_data["status"] == "pending"
    # Passenger viewing own response gets own unmasked phone
    assert req_data["passenger"]["phone"] == "01711223344"
    assert req_data["passenger"]["is_phone_masked"] is False

    # 3. Rider views incoming requests (PENDING state)
    list_resp = client.get(f"/api/v1/rides/{ride_id}/requests", headers=rider_hdr)
    assert list_resp.status_code == 200
    requests_list = list_resp.json()
    rider_view = next(r for r in requests_list if r["id"] == request_id)

    # CRITICAL PRIVACY ASSERTION: Rider MUST see masked phone before confirmation!
    assert rider_view["passenger"]["phone"] == "017****3344"
    assert rider_view["passenger"]["is_phone_masked"] is True
    assert "01711223344" not in str(rider_view["passenger"])

    # 4. Rider also checks single request details endpoint
    single_resp = client.get(f"/api/v1/ride-requests/{request_id}", headers=rider_hdr)
    assert single_resp.status_code == 200
    assert single_resp.json()["passenger"]["phone"] == "017****3344"
    assert single_resp.json()["passenger"]["is_phone_masked"] is True

    # 5. Non-participant (outsider) attempts access -> 403 Forbidden
    outsider_list = client.get(f"/api/v1/rides/{ride_id}/requests", headers=outsider_hdr)
    assert outsider_list.status_code == 403

    outsider_single = client.get(f"/api/v1/ride-requests/{request_id}", headers=outsider_hdr)
    assert outsider_single.status_code == 403

    # 6. Rider accepts request (ACCEPTED state)
    accept_resp = client.post(f"/api/v1/ride-requests/{request_id}/accept", headers=rider_hdr)
    assert accept_resp.status_code == 200
    accepted_data = accept_resp.json()
    assert accepted_data["status"] == "accepted"

    # CRITICAL PRIVACY ASSERTION: In ACCEPTED state (before passenger confirms), phone is STILL MASKED!
    assert accepted_data["passenger"]["phone"] == "017****3344"
    assert accepted_data["passenger"]["is_phone_masked"] is True


def test_passenger_phone_revealed_after_confirmation(setup_test_users):
    """
    Continues lifecycle:
    Once passenger confirms the accepted trip:
    1. Status becomes 'confirmed'.
    2. Rider is authorized to receive full unmasked phone number for coordination.
    3. Status transitions through started and completed retain authorized access.
    """
    tokens = setup_test_users
    rider_hdr = {"Authorization": f"Bearer {tokens['rider']}"}
    passenger_hdr = {"Authorization": f"Bearer {tokens['passenger']}"}

    # 1. Rider creates ride
    dep_time = (datetime.now(timezone.utc) + timedelta(hours=5)).isoformat()
    ride_resp = client.post(
        "/api/v1/rides",
        headers=rider_hdr,
        json={
            "origin": "Dhanmondi 27",
            "destination": "DIU Knowledge Tower",
            "corridor": "Dhanmondi - Ashulia",
            "departure_time": dep_time,
            "available_seats": 1,
            "contribution_bdt": 80,
            "helmet_provided": True,
            "motorcycle_id": tokens["motorcycle_id"],
        },
    )
    ride_id = ride_resp.json()["id"]

    # 2. Passenger requests seat
    req_resp = client.post(
        f"/api/v1/rides/{ride_id}/request",
        headers=passenger_hdr,
        json={"pickup_point": "Sobhanbag Bus Stop"},
    )
    request_id = req_resp.json()["id"]

    # 3. Rider accepts request
    client.post(f"/api/v1/ride-requests/{request_id}/accept", headers=rider_hdr)

    # 4. Passenger CONFIRMS the trip (CONFIRMED state)
    confirm_resp = client.post(f"/api/v1/ride-requests/{request_id}/confirm", headers=passenger_hdr)
    assert confirm_resp.status_code == 200
    assert confirm_resp.json()["status"] == "confirmed"

    # 5. Rider inspects requests now that trip is confirmed
    rider_check = client.get(f"/api/v1/ride-requests/{request_id}", headers=rider_hdr)
    assert rider_check.status_code == 200
    rider_data = rider_check.json()

    # CRITICAL AUTHORIZATION ASSERTION: Full unmasked phone number is now revealed!
    assert rider_data["passenger"]["phone"] == "01711223344"
    assert rider_data["passenger"]["is_phone_masked"] is False

    # 6. Verify in Rider's GET /api/v1/my-rides
    my_rides_resp = client.get("/api/v1/my-rides", headers=rider_hdr)
    assert my_rides_resp.status_code == 200
    my_rides_data = my_rides_resp.json()
    assert "booked_rides" in my_rides_data # alias verified

    # Check request inside offered_rides
    offered_ride = next(r for r in my_rides_data["offered_rides"] if r["id"] == ride_id)
    offered_req = next(rq for rq in offered_ride["requests"] if rq["id"] == request_id)
    assert offered_req["passenger"]["phone"] == "01711223344"
    assert offered_req["passenger"]["is_phone_masked"] is False

    # 7. Lifecycle transitions: start -> complete
    start_resp = client.post(f"/api/v1/ride-requests/{request_id}/start", headers=rider_hdr)
    assert start_resp.status_code == 200
    assert start_resp.json()["status"] == "started"
    assert start_resp.json()["passenger"]["phone"] == "01711223344"

    comp_resp = client.post(f"/api/v1/ride-requests/{request_id}/complete", headers=rider_hdr)
    assert comp_resp.status_code == 200
    assert comp_resp.json()["status"] == "completed"
    assert comp_resp.json()["passenger"]["phone"] == "01711223344"
