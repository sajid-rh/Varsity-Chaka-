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


def test_university_archive_and_restore_full_lifecycle(client: TestClient, db_session: Session):
    """
    Tests complete lifecycle of university removal:
    - Super Admin authentication
    - Dependency inspection endpoint
    - Blocking active university
    - Blocking when active rides exist
    - Successful archival with exact name confirmation
    - Blocking new user registrations and rides on archived tenant
    - Preserving historical users and rides
    - Successful restoration
    - Audit log verification
    - Role-based authorization (non-super-admin receives 403)
    """
    ts = int(datetime.now(timezone.utc).timestamp())

    # 1. Setup Universities
    uni_eligible = University(
        name=f"Archive Test Uni {ts}",
        slug=f"atu_{ts}",
        email_domain=f"atu{ts}.edu.bd",
        is_active=False, # Inactive, eligible
        is_archived=False,
    )
    uni_active = University(
        name=f"Active Uni {ts}",
        slug=f"active_{ts}",
        email_domain=f"active{ts}.edu.bd",
        is_active=True,
        is_archived=False,
    )
    db_session.add_all([uni_eligible, uni_active])
    db_session.commit()
    db_session.refresh(uni_eligible)
    db_session.refresh(uni_active)

    # 2. Setup Super Admin, University Admin, and Student
    super_admin = User(
        university_id=uni_active.id,
        full_name="Super Admin User",
        username=f"super_admin_{ts}",
        email=f"superadmin_{ts}@active{ts}.edu.bd",
        password_hash=get_password_hash("AdminPass123!"),
        role=UserRole.SUPER_ADMIN,
        is_active=True,
        is_email_verified=True,
    )
    uni_admin = User(
        university_id=uni_active.id,
        full_name="Uni Admin User",
        username=f"uni_admin_{ts}",
        email=f"uniadmin_{ts}@active{ts}.edu.bd",
        password_hash=get_password_hash("AdminPass123!"),
        role=UserRole.UNIVERSITY_ADMIN,
        is_active=True,
        is_email_verified=True,
    )
    student = User(
        university_id=uni_eligible.id,
        full_name="Student User",
        username=f"student_{ts}",
        email=f"student_{ts}@atu{ts}.edu.bd",
        password_hash=get_password_hash("StudentPass123!"),
        role=UserRole.STUDENT,
        is_rider=True,
        rider_verification_status="approved",
        is_active=True,
        is_email_verified=True,
    )
    db_session.add_all([super_admin, uni_admin, student])
    db_session.commit()
    db_session.refresh(super_admin)
    db_session.refresh(uni_admin)
    db_session.refresh(student)

    super_token = create_token_for(super_admin)
    uni_admin_token = create_token_for(uni_admin)
    student_token = create_token_for(student)

    super_headers = {"Authorization": f"Bearer {super_token}"}
    uni_admin_headers = {"Authorization": f"Bearer {uni_admin_token}"}
    student_headers = {"Authorization": f"Bearer {student_token}"}

    # 3. Test Dependency Check Endpoint
    res_deps = client.get(
        f"/api/v1/admin/universities/{uni_eligible.id}/dependencies",
        headers=super_headers
    )
    assert res_deps.status_code == 200
    dep_data = res_deps.json()
    assert dep_data["university_id"] == uni_eligible.id
    assert dep_data["students_count"] == 1
    assert dep_data["riders_count"] == 1
    assert dep_data["active_rides_count"] == 0
    assert dep_data["can_archive"] is True
    assert len(dep_data["blocking_reasons"]) == 0

    # 4. Check Blocking Reason for Active University
    res_deps_active = client.get(
        f"/api/v1/admin/universities/{uni_active.id}/dependencies",
        headers=super_headers
    )
    assert res_deps_active.status_code == 200
    dep_active_data = res_deps_active.json()
    assert dep_active_data["can_archive"] is False
    assert any("deactivated" in r.lower() for r in dep_active_data["blocking_reasons"])

    # 5. Non-Super-Admin Forbidden (HTTP 403)
    res_arch_forbidden = client.post(
        f"/api/v1/admin/universities/{uni_eligible.id}/archive",
        json={"confirmation_name": uni_eligible.name, "reason": "Unauthorized test"},
        headers=uni_admin_headers
    )
    assert res_arch_forbidden.status_code == 403

    res_arch_student = client.post(
        f"/api/v1/admin/universities/{uni_eligible.id}/archive",
        json={"confirmation_name": uni_eligible.name, "reason": "Unauthorized test"},
        headers=student_headers
    )
    assert res_arch_student.status_code == 403

    # 6. Block Archival if Active Rides Exist
    active_ride = Ride(
        rider_id=student.id,
        university_id=uni_eligible.id,
        origin="Dhanmondi",
        destination="Campus",
        corridor="Mirpur - DSC",
        departure_time=datetime.now(timezone.utc),
        available_seats=1,
        contribution_bdt=50,
        status="active"
    )
    db_session.add(active_ride)
    db_session.commit()
    db_session.refresh(active_ride)

    res_arch_blocked_ride = client.post(
        f"/api/v1/admin/universities/{uni_eligible.id}/archive",
        json={"confirmation_name": uni_eligible.name, "reason": "Active ride block test"},
        headers=super_headers
    )
    assert res_arch_blocked_ride.status_code == 400
    assert "Active rides safeguard" in res_arch_blocked_ride.json()["detail"]

    # Cancel the ride to unblock
    active_ride.status = "completed"
    db_session.commit()

    # 7. Block Archival if Confirmation Name Mismatches
    res_arch_mismatch = client.post(
        f"/api/v1/admin/universities/{uni_eligible.id}/archive",
        json={"confirmation_name": "Wrong Name", "reason": "Mismatch test"},
        headers=super_headers
    )
    assert res_arch_mismatch.status_code == 400
    assert "Confirmation mismatch" in res_arch_mismatch.json()["detail"]

    # 8. Successful Archival with Exact Name
    res_arch_ok = client.post(
        f"/api/v1/admin/universities/{uni_eligible.id}/archive",
        json={"confirmation_name": uni_eligible.name, "reason": "Decommissioned campus partnership"},
        headers=super_headers
    )
    assert res_arch_ok.status_code == 200
    arch_data = res_arch_ok.json()
    assert arch_data["is_archived"] is True
    assert arch_data["is_active"] is False
    assert arch_data["archival_reason"] == "Decommissioned campus partnership"

    # 9. Verify Historical Records Remain Accessible
    res_uni_detail = client.get(
        f"/api/v1/admin/universities/{uni_eligible.id}",
        headers=super_headers
    )
    assert res_uni_detail.status_code == 200
    detail_data = res_uni_detail.json()
    assert detail_data["is_archived"] is True
    assert detail_data["total_users"] >= 1
    # Check student record in database is intact (NO cascade deletion!)
    saved_student = db_session.get(User, student.id)
    assert saved_student is not None
    assert saved_student.university_id == uni_eligible.id

    # 10. Verify Archived Tenant Cannot Accept New Registrations
    res_reg_blocked = client.post(
        "/api/v1/auth/register",
        json={
            "university_id": uni_eligible.id,
            "full_name": "New Blocked Student",
            "email": f"new_student_{ts}@atu{ts}.edu.bd",
            "password": "Password123!",
            "student_id": f"S{ts}",
            "role": "student"
        }
    )
    assert res_reg_blocked.status_code == 400
    assert "inactive, or has been archived" in res_reg_blocked.json()["detail"]

    # 11. Verify Archived Tenant Cannot Accept New Rides
    res_ride_blocked = client.post(
        "/api/v1/rides",
        json={
            "origin": "Dhanmondi",
            "destination": "Ashulia Campus",
            "departure_time": datetime.now(timezone.utc).isoformat(),
            "available_seats": 1,
            "contribution_bdt": 50,
            "corridor": "Mirpur - Ashulia"
        },
        headers=student_headers
    )
    assert res_ride_blocked.status_code == 400
    assert "inactive or archived" in res_ride_blocked.json()["detail"]

    # 12. Verify Audit Logs Recorded
    audit_log = db_session.scalars(
        select(ActivityLog).where(
            ActivityLog.university_id == uni_eligible.id,
            ActivityLog.event_type == "university_archived"
        )
    ).first()
    assert audit_log is not None
    assert "safely archived" in audit_log.description

    # 13. Restore Archived University
    res_restore_forbidden = client.post(
        f"/api/v1/admin/universities/{uni_eligible.id}/restore",
        headers=uni_admin_headers
    )
    assert res_restore_forbidden.status_code == 403

    res_restore_ok = client.post(
        f"/api/v1/admin/universities/{uni_eligible.id}/restore",
        json={"reason": "Re-established academic mobility partnership"},
        headers=super_headers
    )
    assert res_restore_ok.status_code == 200
    restored_data = res_restore_ok.json()
    assert restored_data["is_archived"] is False
    assert restored_data["is_active"] is False # Restored to standby

    # Verify Restore Audit Log
    restore_log = db_session.scalars(
        select(ActivityLog).where(
            ActivityLog.university_id == uni_eligible.id,
            ActivityLog.event_type == "university_restored"
        )
    ).first()
    assert restore_log is not None
    assert "restored" in restore_log.description

    # 14. Permanent Deletion Check
    # Verify that permanent deletion purges the tenant and unlinks activity logs
    saved_uni_id = uni_eligible.id
    client.post(
        f"/api/v1/admin/universities/{saved_uni_id}/archive",
        json={"confirmation_name": uni_eligible.name, "reason": "Re-archive for delete test"},
        headers=super_headers
    )
    res_perm_del = client.request(
        "DELETE",
        f"/api/v1/admin/universities/{saved_uni_id}/permanent",
        json={
            "confirmation_text": "DELETE PERMANENTLY",
            "confirmation_name": uni_eligible.name,
            "reason": "Test tenant permanent purge"
        },
        headers=super_headers
    )
    assert res_perm_del.status_code == 200
    assert res_perm_del.json()["success"] is True
    db_session.expunge_all()
    deleted_uni = db_session.execute(select(University).where(University.id == saved_uni_id)).scalar_one_or_none()
    assert deleted_uni is None
