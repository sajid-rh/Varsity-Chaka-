import os
import sys
import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.main import app
from app.db.session import SessionLocal
from app.models.user import User, UserRole
from app.models.university import University
from app.core.security import create_access_token, get_password_hash

client = TestClient(app)


@pytest.fixture
def test_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def test_multi_tenant_university_admin_lifecycle_and_isolation(test_db: Session):
    # Setup Universities
    u1 = test_db.query(University).filter(University.slug == "diu").first()
    u2 = test_db.query(University).filter(University.slug == "bracu").first()
    assert u1 and u2, "DIU and BRACU universities must exist in test db"

    # Setup Super Admin
    super_admin = test_db.query(User).filter(User.role.in_(["admin", "super_admin"])).first()
    assert super_admin is not None
    super_token = create_access_token(subject=super_admin.id)
    super_headers = {"Authorization": f"Bearer {super_token}"}

    # Create a test student in DIU to promote
    diu_student = test_db.query(User).filter(User.university_id == u1.id, User.role == UserRole.STUDENT).first()
    if not diu_student:
        diu_student = User(
            university_id=u1.id,
            full_name="DIU Candidate Staff",
            email="candidate.staff@diu.edu.bd",
            password_hash=get_password_hash("Password123!"),
            role=UserRole.STUDENT,
            is_email_verified=True,
            is_active=True
        )
        test_db.add(diu_student)
        test_db.commit()
        test_db.refresh(diu_student)

    # 1. Super Admin assigns DIU Student as DIU University Admin
    assign_res = client.post(
        "/api/v1/admin/university-admins",
        headers=super_headers,
        json={"user_id": diu_student.id, "university_id": u1.id}
    )
    assert assign_res.status_code == 201
    assert assign_res.json()["role"] == UserRole.UNIVERSITY_ADMIN
    assert assign_res.json()["university_id"] == u1.id

    # Create token for DIU University Admin
    diu_admin_token = create_access_token(subject=diu_student.id)
    diu_admin_headers = {"Authorization": f"Bearer {diu_admin_token}"}

    # 2. DIU Admin can list DIU admins
    list_own = client.get("/api/v1/admin/university-admins", headers=diu_admin_headers)
    assert list_own.status_code == 200
    assert all(a["university_id"] == u1.id for a in list_own.json())

    # 3. DIU Admin CANNOT assign admin to BRACU (cross-tenant block)
    bracu_student = test_db.query(User).filter(User.university_id == u2.id).first()
    if bracu_student:
        cross_assign = client.post(
            "/api/v1/admin/university-admins",
            headers=diu_admin_headers,
            json={"user_id": bracu_student.id, "university_id": u2.id}
        )
        assert cross_assign.status_code == 403

    # 4. DIU Admin can read and update DIU tenant operational controls
    ctrl_res = client.get(f"/api/v1/admin/tenants/{u1.id}/controls", headers=diu_admin_headers)
    assert ctrl_res.status_code == 200
    assert ctrl_res.json()["university_id"] == u1.id

    update_res = client.put(
        f"/api/v1/admin/tenants/{u1.id}/controls",
        headers=diu_admin_headers,
        json={
            "max_pillion_seats": 1,
            "helmet_required": True,
            "operating_start_time": "06:30",
            "operating_end_time": "21:30"
        }
    )
    assert update_res.status_code == 200
    assert update_res.json()["operating_start_time"] == "06:30"
    assert update_res.json()["operating_end_time"] == "21:30"

    # 5. DIU Admin CANNOT access or update BRACU tenant controls (cross-tenant block)
    cross_ctrl = client.get(f"/api/v1/admin/tenants/{u2.id}/controls", headers=diu_admin_headers)
    assert cross_ctrl.status_code == 403

    cross_update = client.put(
        f"/api/v1/admin/tenants/{u2.id}/controls",
        headers=diu_admin_headers,
        json={"helmet_required": False}
    )
    assert cross_update.status_code == 403

    # 6. Super Admin revokes DIU Admin back to Student
    revoke_res = client.delete(f"/api/v1/admin/university-admins/{diu_student.id}", headers=super_headers)
    assert revoke_res.status_code == 200

    # Verify user is back to student
    test_db.refresh(diu_student)
    assert diu_student.role == UserRole.STUDENT
