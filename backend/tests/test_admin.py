"""Integration tests for Varsity Chaka Phase 3 Admin Authentication & Dashboard."""
import os
import sys

# Ensure backend root is on Python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from app.main import app
from app.core.config import settings
from app.db.session import SessionLocal
from app.models.university import University
from app.models.user import User, UserRole
from app.db.init_db import init_db

client = TestClient(app)


def setup_module():
    """Ensure database is seeded with DIU and default Admin."""
    init_db()


def test_default_admin_seeded():
    db = SessionLocal()
    admin = db.query(User).filter(User.username == settings.ADMIN_USERNAME).first()
    assert admin is not None
    assert admin.username == "tarek"
    assert admin.role in (UserRole.ADMIN, UserRole.SUPER_ADMIN)
    assert admin.is_email_verified is True
    assert admin.password_hash != settings.ADMIN_PASSWORD
    assert admin.password_hash.startswith("$2b$")
    db.close()


def test_admin_login_success():
    # Login with username: tarek
    resp = client.post(
        "/api/v1/admin/login",
        json={"username_or_email": "tarek", "password": "tarek12345"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert "access_token" in data
    assert data["user"]["username"] == "tarek"
    assert data["user"]["role"] in ("admin", "super_admin")


def test_admin_login_with_email_success():
    # Login with email
    resp = client.post(
        "/api/v1/admin/login",
        json={"username_or_email": settings.ADMIN_EMAIL, "password": "tarek12345"},
    )
    assert resp.status_code == 200
    assert "access_token" in resp.json()


def test_admin_login_invalid_password():
    resp = client.post(
        "/api/v1/admin/login",
        json={"username_or_email": "tarek", "password": "wrong_password"},
    )
    assert resp.status_code == 401
    assert "Invalid administrator credentials" in resp.json()["error"]["message"]


def test_admin_login_non_admin_rejected():
    # Create a regular student user
    db = SessionLocal()
    diu = db.query(University).filter(University.slug == "diu").first()
    student_email = "student.tester@diu.edu.bd"
    student = db.query(User).filter(User.email == student_email).first()
    if not student:
        from app.core.security import get_password_hash
        student = User(
            university_id=diu.id,
            full_name="Regular Student",
            email=student_email,
            password_hash=get_password_hash("StudentPass123!"),
            role=UserRole.STUDENT,
            is_email_verified=True,
            is_active=True,
        )
        db.add(student)
        db.commit()
    else:
        from app.core.security import get_password_hash
        student.role = UserRole.STUDENT
        student.password_hash = get_password_hash("StudentPass123!")
        db.commit()
    db.close()

    # Attempt to log in through admin portal with student credentials
    resp = client.post(
        "/api/v1/admin/login",
        json={"username_or_email": student_email, "password": "StudentPass123!"},
    )
    assert resp.status_code == 403
    assert "Administrator privileges required" in resp.json()["error"]["message"]


def test_admin_endpoints_unauthenticated_rejected():
    resp_dash = client.get("/api/v1/admin/dashboard")
    assert resp_dash.status_code == 401

    resp_users = client.get("/api/v1/admin/users")
    assert resp_users.status_code == 401

    resp_unis = client.get("/api/v1/admin/universities")
    assert resp_unis.status_code == 401


def test_admin_endpoints_student_forbidden():
    # Student logs in through student auth endpoint
    login_resp = client.post(
        "/api/v1/auth/login",
        json={"email": "student.tester@diu.edu.bd", "password": "StudentPass123!", "role_intent": "passenger"},
    )
    assert login_resp.status_code == 200
    student_token = login_resp.json()["access_token"]

    # Student attempts to access admin dashboard
    dash_resp = client.get(
        "/api/v1/admin/dashboard",
        headers={"Authorization": f"Bearer {student_token}"},
    )
    assert dash_resp.status_code == 403
    assert "Administrator privileges required" in dash_resp.json()["error"]["message"]


def test_admin_dashboard_stats_and_overview():
    # Admin login
    admin_login = client.post(
        "/api/v1/admin/login",
        json={"username_or_email": "tarek", "password": "tarek12345"},
    )
    token = admin_login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Dashboard summary
    dash_resp = client.get("/api/v1/admin/dashboard", headers=headers)
    assert dash_resp.status_code == 200
    stats = dash_resp.json()
    assert stats["total_users"] >= 1
    assert stats["total_universities"] >= 1
    assert stats["verified_users"] >= 1

    # 2. Users list
    users_resp = client.get("/api/v1/admin/users", headers=headers, params={"search": "tarek"})
    assert users_resp.status_code == 200
    users = users_resp.json()
    assert isinstance(users, list)
    assert len(users) >= 1
    assert any(u["username"] == "tarek" for u in users)

    # 3. Universities list
    unis_resp = client.get("/api/v1/admin/universities", headers=headers)
    assert unis_resp.status_code == 200
    unis = unis_resp.json()
    assert isinstance(unis, list)
    assert any(u["slug"] == "diu" for u in unis)


def test_admin_user_mutations_and_security_guards():
    # Admin login
    admin_login = client.post(
        "/api/v1/admin/login",
        json={"username_or_email": "tarek", "password": "tarek12345"},
    )
    token = admin_login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Fetch tarek user detail
    tarek_resp = client.get("/api/v1/auth/me", headers=headers)
    assert tarek_resp.status_code == 200
    tarek_id = tarek_resp.json()["id"]

    # 1. Self-deactivation prevention
    deact_resp = client.patch(
        f"/api/v1/admin/users/{tarek_id}/status",
        json={"is_active": False},
        headers=headers,
    )
    assert deact_resp.status_code == 400
    assert "cannot deactivate your own" in deact_resp.json()["error"]["message"]

    # 2. Self-demotion prevention
    demote_resp = client.patch(
        f"/api/v1/admin/users/{tarek_id}/role",
        json={"role": "student"},
        headers=headers,
    )
    assert demote_resp.status_code == 400
    assert "cannot demote your own" in demote_resp.json()["error"]["message"]

    # 3. Create a test student user to safely test status and role mutations
    db = SessionLocal()
    diu = db.query(University).filter(University.slug == "diu").first()
    student = db.query(User).filter(User.email == "student.tester@diu.edu.bd").first()
    student_id = student.id
    db.close()

    # Toggle student status
    toggle_resp = client.patch(
        f"/api/v1/admin/users/{student_id}/status",
        json={"is_active": False},
        headers=headers,
    )
    assert toggle_resp.status_code == 200
    assert toggle_resp.json()["is_active"] is False

    # Restore active
    restore_resp = client.patch(
        f"/api/v1/admin/users/{student_id}/status",
        json={"is_active": True},
        headers=headers,
    )
    assert restore_resp.status_code == 200
    assert restore_resp.json()["is_active"] is True

    # Manual email verification endpoint test
    verify_resp = client.post(
        f"/api/v1/admin/users/{student_id}/verify-email",
        headers=headers,
    )
    assert verify_resp.status_code == 200
    assert verify_resp.json()["is_email_verified"] is True


def test_admin_university_details_and_verification_summary():
    admin_login = client.post(
        "/api/v1/admin/login",
        json={"username_or_email": "tarek", "password": "tarek12345"},
    )
    token = admin_login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 1. University details
    db = SessionLocal()
    diu = db.query(University).filter(University.slug == "diu").first()
    uni_id = diu.id
    db.close()

    uni_resp = client.get(f"/api/v1/admin/universities/{uni_id}", headers=headers)
    assert uni_resp.status_code == 200
    uni_data = uni_resp.json()
    assert uni_data["slug"] == "diu"
    assert uni_data["email_domain"] == "diu.edu.bd"
    assert "total_users" in uni_data

    # 2. Verification summary
    verif_resp = client.get("/api/v1/admin/verification/summary", headers=headers)
    assert verif_resp.status_code == 200
    verif_data = verif_resp.json()
    assert "total_users" in verif_data
    assert "verified_students" in verif_data
    assert "pending_email_verifications" in verif_data
    assert "recent_verifications" in verif_data



if __name__ == "__main__":
    setup_module()
    test_default_admin_seeded()
    test_admin_login_success()
    test_admin_login_with_email_success()
    test_admin_login_invalid_password()
    test_admin_login_non_admin_rejected()
    test_admin_endpoints_unauthenticated_rejected()
    test_admin_endpoints_student_forbidden()
    test_admin_dashboard_stats_and_overview()
    print("ALL PHASE 3 ADMIN BACKEND TESTS PASSED SUCCESSFULLY!")

