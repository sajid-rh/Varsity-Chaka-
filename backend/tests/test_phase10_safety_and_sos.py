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


def test_emergency_contacts_crud_and_validation(test_db: Session):
    uni = test_db.query(University).filter(University.slug == "diu").first()
    tag = uuid.uuid4().hex[:6]

    user = User(
        university_id=uni.id,
        full_name=f"Safety User {tag}",
        email=f"safety_{tag}@diu.edu.bd",
        password_hash=get_password_hash("Password123!"),
        role=UserRole.STUDENT,
        is_email_verified=True,
        is_active=True
    )
    test_db.add(user)
    test_db.commit()
    test_db.refresh(user)

    headers = {"Authorization": f"Bearer {create_access_token(subject=user.id)}"}

    # 1. Invalid phone rejected
    bad_phone = client.post("/api/v1/safety/contacts", headers=headers, json={
        "name": "Father",
        "relationship_type": "parent",
        "phone": "123456" # invalid length
    })
    assert bad_phone.status_code == 422 or bad_phone.status_code == 400

    # 2. Add primary emergency contact
    c1_res = client.post("/api/v1/safety/contacts", headers=headers, json={
        "name": "Father",
        "relationship_type": "parent",
        "phone": "01711002233",
        "is_primary": True
    })
    assert c1_res.status_code == 201
    c1_id = c1_res.json()["id"]
    assert c1_res.json()["is_primary"] is True

    # 3. List contacts
    list_res = client.get("/api/v1/safety/contacts", headers=headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1

    # 4. Delete contact
    del_res = client.delete(f"/api/v1/safety/contacts/{c1_id}", headers=headers)
    assert del_res.status_code == 200

    list_after = client.get("/api/v1/safety/contacts", headers=headers)
    assert len(list_after.json()) == 0


def test_in_trip_sos_trigger_and_admin_incident_resolution(test_db: Session):
    uni = test_db.query(University).filter(University.slug == "diu").first()
    tag = uuid.uuid4().hex[:6]

    rider = User(
        university_id=uni.id,
        full_name=f"SOS Rider {tag}",
        email=f"sos_rider_{tag}@diu.edu.bd",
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
        model="Livo",
        color="Red",
        license_plate=f"Dhaka-Metro-HA-{tag[:4]}",
        is_verified=True
    )
    test_db.add(moto)
    test_db.commit()
    test_db.refresh(moto)

    passenger = User(
        university_id=uni.id,
        full_name=f"SOS Passenger {tag}",
        email=f"sos_pass_{tag}@diu.edu.bd",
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

    # Add emergency contact for passenger
    client.post("/api/v1/safety/contacts", headers=pass_headers, json={
        "name": "Mother",
        "relationship_type": "parent",
        "phone": "01819123456",
        "is_primary": True
    })

    # Create & Confirm ride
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

    req_res = client.post(f"/api/v1/rides/{ride_id}/request", headers=pass_headers, json={
        "pickup_point": "Mirpur 10",
        "note": "Ready"
    })
    req_id = req_res.json()["id"]
    client.post(f"/api/v1/ride-requests/{req_id}/accept", headers=rider_headers)
    client.post(f"/api/v1/ride-requests/{req_id}/confirm", headers=pass_headers)

    # Trigger SOS from passenger
    sos_res = client.post(f"/api/v1/safety/rides/{ride_id}/sos", headers=pass_headers, json={
        "note": "Rider taking unknown dark bypass road",
        "current_lat": 23.8500,
        "current_lng": 90.3500
    })
    assert sos_res.status_code == 200
    data = sos_res.json()
    assert data["status"] == "open"
    assert data["contacts_notified"] == 1
    incident_id = data["incident_id"]

    # Admin resolves incident
    admin = test_db.query(User).filter(User.role.in_(["admin", "super_admin"])).first()
    admin_headers = {"Authorization": f"Bearer {create_access_token(subject=admin.id)}"}

    incidents_list = client.get("/api/v1/safety/admin/incidents", headers=admin_headers)
    assert incidents_list.status_code == 200
    assert any(i["id"] == incident_id for i in incidents_list.json())

    resolve_res = client.put(
        f"/api/v1/safety/admin/incidents/{incident_id}/resolve",
        headers=admin_headers,
        json={
            "status": "resolved",
            "admin_notes": "Campus security contacted rider; commuter confirmed safe arrival."
        }
    )
    assert resolve_res.status_code == 200
    assert resolve_res.json()["status"] == "resolved"
    assert resolve_res.json()["resolved_at"] is not None
