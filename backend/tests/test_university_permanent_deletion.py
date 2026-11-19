import json
import pytest
from datetime import datetime, timezone
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.main import app
from app.db.session import get_db
from app.models.university import University
from app.models.user import User, UserRole
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.motorcycle import Motorcycle
from app.models.admin_invitation import AdminInvitation
from app.models.activity_log import ActivityLog
from app.core.security import get_password_hash, create_access_token


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def db_session():
    db_gen = get_db()
    session: Session = next(db_gen)
    try:
        yield session
    finally:
        session.close()


def create_token_for(user: User) -> str:
    return create_access_token(subject=str(user.id))


def test_university_permanent_delete_unauthorized_forbidden(client: TestClient, db_session: Session):
    """
    Ensures non-super-admins cannot permanently delete universities.
    Only SUPER_ADMIN is authorized.
    """
    ts = int(datetime.now(timezone.utc).timestamp())
    uni = University(
        name=f"Auth Test Uni {ts}",
        slug=f"atu_auth_{ts}",
        email_domain=f"atuauth{ts}.edu.bd",
        is_active=False,
        is_archived=False,
    )
    db_session.add(uni)
    db_session.commit()
    db_session.refresh(uni)

    student = User(
        university_id=uni.id,
        full_name="Unauthorized Student",
        username=f"student_auth_{ts}",
        email=f"student_auth_{ts}@atuauth{ts}.edu.bd",
        password_hash=get_password_hash("StudentPass123!"),
        role=UserRole.STUDENT,
        is_active=True,
        is_email_verified=True,
    )
    uni_admin = User(
        university_id=uni.id,
        full_name="Unauthorized Uni Admin",
        username=f"uniadmin_auth_{ts}",
        email=f"uniadmin_auth_{ts}@atuauth{ts}.edu.bd",
        password_hash=get_password_hash("AdminPass123!"),
        role=UserRole.UNIVERSITY_ADMIN,
        is_active=True,
        is_email_verified=True,
    )
    db_session.add_all([student, uni_admin])
    db_session.commit()
    db_session.refresh(student)
    db_session.refresh(uni_admin)

    student_token = create_token_for(student)
    uni_admin_token = create_token_for(uni_admin)

    payload = {
        "confirmation_name": uni.name,
        "confirmation_text": "DELETE PERMANENTLY",
        "reason": "Unauthorized test"
    }

    # Student -> 403
    res_student = client.request(
        "DELETE",
        f"/api/v1/admin/universities/{uni.id}/permanent",
        json=payload,
        headers={"Authorization": f"Bearer {student_token}"}
    )
    assert res_student.status_code == 403

    # Uni Admin -> 403
    res_admin = client.request(
        "DELETE",
        f"/api/v1/admin/universities/{uni.id}/permanent",
        json=payload,
        headers={"Authorization": f"Bearer {uni_admin_token}"}
    )
    assert res_admin.status_code == 403

    # Unauthenticated -> 401
    res_unauth = client.request(
        "DELETE",
        f"/api/v1/admin/universities/{uni.id}/permanent",
        json=payload
    )
    assert res_unauth.status_code == 401


def test_university_permanent_delete_lifecycle_and_safeguards(client: TestClient, db_session: Session):
    """
    Tests complete lifecycle of permanent deletion:
    1. Dependency inspection endpoint returns can_permanently_delete and reasons
    2. Active university is blocked from permanent deletion
    3. Active rides block permanent deletion
    4. Active ride requests block permanent deletion
    5. Mismatched confirmation name blocks deletion
    6. Mismatched confirmation phrase blocks deletion
    7. Successful permanent deletion removes university, unlinks audit logs, and purges child records
    """
    ts = int(datetime.now(timezone.utc).timestamp())

    # Create active university
    uni = University(
        name=f"Permanent Delete Uni {ts}",
        slug=f"pdu_{ts}",
        email_domain=f"pdu{ts}.edu.bd",
        is_active=True,  # Initially active!
        is_archived=False,
    )
    super_uni = University(
        name=f"Master Uni {ts}",
        slug=f"master_{ts}",
        email_domain=f"master{ts}.edu.bd",
        is_active=True,
        is_archived=False,
    )
    db_session.add_all([uni, super_uni])
    db_session.commit()
    db_session.refresh(uni)
    db_session.refresh(super_uni)

    super_admin = User(
        university_id=super_uni.id,
        full_name="Super Admin Deletion Tester",
        username=f"super_del_{ts}",
        email=f"super_del_{ts}@master{ts}.edu.bd",
        password_hash=get_password_hash("AdminPass123!"),
        role=UserRole.SUPER_ADMIN,
        is_active=True,
        is_email_verified=True,
    )
    db_session.add(super_admin)
    db_session.commit()
    db_session.refresh(super_admin)

    super_headers = {"Authorization": f"Bearer {create_token_for(super_admin)}"}

    # 1. Check dependencies while active
    res_dep = client.get(f"/api/v1/admin/universities/{uni.id}/dependencies", headers=super_headers)
    assert res_dep.status_code == 200
    dep_data = res_dep.json()
    assert dep_data["can_permanently_delete"] is False
    assert any("disabled" in r.lower() or "deactivated" in r.lower() for r in dep_data["permanent_delete_blocking_reasons"])

    # 2. Attempt permanent deletion on active university -> 400
    res_del_active = client.request(
        "DELETE",
        f"/api/v1/admin/universities/{uni.id}/permanent",
        json={"confirmation_name": uni.name, "confirmation_text": "DELETE PERMANENTLY", "reason": "Test active block"},
        headers=super_headers
    )
    assert res_del_active.status_code == 400
    assert "deactivated" in res_del_active.json()["detail"].lower() or "disabled" in res_del_active.json()["detail"].lower()

    # Deactivate university
    uni.is_active = False
    db_session.commit()

    # Add rider, student, motorcycle, and completed/active rides
    rider = User(
        university_id=uni.id,
        full_name="Rider User",
        username=f"rider_{ts}",
        email=f"rider_{ts}@pdu{ts}.edu.bd",
        password_hash=get_password_hash("Pass123!"),
        role=UserRole.STUDENT,
        is_rider=True,
        rider_verification_status="approved",
        is_active=True,
        is_email_verified=True,
    )
    student = User(
        university_id=uni.id,
        full_name="Student Passenger",
        username=f"student_{ts}",
        email=f"student_{ts}@pdu{ts}.edu.bd",
        password_hash=get_password_hash("Pass123!"),
        role=UserRole.STUDENT,
        is_rider=False,
        is_active=True,
        is_email_verified=True,
    )
    db_session.add_all([rider, student])
    db_session.commit()
    db_session.refresh(rider)
    db_session.refresh(student)

    bike = Motorcycle(
        user_id=rider.id,
        license_plate=f"DHAKA-HA-{ts%10000:04d}",
        registration_number=f"REG-{ts%10000:04d}",
        brand="Yamaha",
        model="FZ-X",
        color="Matte Black",
        cc=150,
        is_verified=True,
    )
    db_session.add(bike)
    db_session.commit()

    # 3. Add active ride -> Block permanent deletion
    active_ride = Ride(
        rider_id=rider.id,
        university_id=uni.id,
        origin="Mirpur 10",
        destination="Campus Gate 1",
        corridor="Mirpur - Ashulia",
        departure_time=datetime.now(timezone.utc),
        available_seats=1,
        contribution_bdt=60,
        status="active"
    )
    db_session.add(active_ride)
    db_session.commit()
    db_session.refresh(active_ride)

    res_del_active_ride = client.request(
        "DELETE",
        f"/api/v1/admin/universities/{uni.id}/permanent",
        json={"confirmation_name": uni.name, "confirmation_text": "DELETE PERMANENTLY", "reason": "Test active ride block"},
        headers=super_headers
    )
    assert res_del_active_ride.status_code == 400
    assert "Active rides safeguard" in res_del_active_ride.json()["detail"]

    # Complete the ride, but add an active ride request -> Block permanent deletion
    active_ride.status = "completed"
    db_session.commit()

    req = RideRequest(
        ride_id=active_ride.id,
        passenger_id=student.id,
        pickup_point="Mirpur 10",
        note="Test ride request",
        status="pending"
    )
    db_session.add(req)
    db_session.commit()
    db_session.refresh(req)

    res_del_active_req = client.request(
        "DELETE",
        f"/api/v1/admin/universities/{uni.id}/permanent",
        json={"confirmation_name": uni.name, "confirmation_text": "DELETE PERMANENTLY", "reason": "Test active req block"},
        headers=super_headers
    )
    assert res_del_active_req.status_code == 400
    assert "Active bookings safeguard" in res_del_active_req.json()["detail"]

    # Resolve the ride request
    req.status = "completed"
    db_session.commit()

    # Add an activity log attached to this university
    act_log = ActivityLog(
        user_id=super_admin.id,
        university_id=uni.id,
        event_type="tenant_settings_update",
        title="Settings Update",
        description="Pre-deletion activity test",
        severity="info"
    )
    db_session.add(act_log)
    db_session.commit()
    db_session.refresh(act_log)

    # 4. Confirmation validation checks
    # Wrong name
    res_wrong_name = client.request(
        "DELETE",
        f"/api/v1/admin/universities/{uni.id}/permanent",
        json={"confirmation_name": "Wrong University Name", "confirmation_text": "DELETE PERMANENTLY", "reason": "Test"},
        headers=super_headers
    )
    assert res_wrong_name.status_code == 400
    assert "Confirmation mismatch" in res_wrong_name.json()["detail"]

    # Wrong confirmation phrase
    res_wrong_phrase = client.request(
        "DELETE",
        f"/api/v1/admin/universities/{uni.id}/permanent",
        json={"confirmation_name": uni.name, "confirmation_text": "DELETE", "reason": "Test"},
        headers=super_headers
    )
    assert res_wrong_phrase.status_code == 400
    assert "DELETE PERMANENTLY" in res_wrong_phrase.json()["detail"]

    # 5. Successful Permanent Deletion!
    uni_id_to_delete = uni.id
    res_success = client.request(
        "DELETE",
        f"/api/v1/admin/universities/{uni_id_to_delete}/permanent",
        json={
            "confirmation_name": uni.name,
            "confirmation_text": "DELETE PERMANENTLY",
            "reason": "Test decommissioning of inactive tenant"
        },
        headers=super_headers
    )
    assert res_success.status_code == 200
    succ_data = res_success.json()
    assert succ_data["success"] is True
    assert succ_data["action"] == "permanent_delete"
    assert succ_data["university_id"] == uni_id_to_delete

    # 6. Verify in Database
    saved_act_log_id = act_log.id
    saved_super_admin_id = super_admin.id
    db_session.expunge_all()
    # University is gone
    deleted_uni = db_session.execute(select(University).where(University.id == uni_id_to_delete)).scalar_one_or_none()
    assert deleted_uni is None

    # Child records (users, rides) belonging to uni are gone
    remaining_users = db_session.execute(select(User).where(User.university_id == uni_id_to_delete)).scalars().all()
    assert len(remaining_users) == 0

    # ActivityLog was NOT deleted, but unlinked (university_id == None)
    reloaded_act_log = db_session.execute(select(ActivityLog).where(ActivityLog.id == saved_act_log_id)).scalar_one_or_none()
    assert reloaded_act_log is not None
    assert reloaded_act_log.university_id is None
    assert reloaded_act_log.event_type == "tenant_settings_update"

    # Verify a permanent deletion audit log was generated
    del_audit = db_session.execute(
        select(ActivityLog).where(
            ActivityLog.event_type == "university_permanently_deleted",
            ActivityLog.user_id == saved_super_admin_id
        )
    ).scalars().first()
    assert del_audit is not None
    assert str(uni_id_to_delete) in del_audit.description
