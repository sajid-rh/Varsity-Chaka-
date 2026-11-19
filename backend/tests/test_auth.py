"""Integration tests for Varsity Chaka Phase 2 Authentication."""
import os
import sys

# Ensure backend root is on Python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from app.main import app
from app.db.session import SessionLocal
from app.models.university import University
from app.models.user import User

client = TestClient(app)


def get_diu_university_id() -> int:
    db = SessionLocal()
    diu = db.query(University).filter(University.slug == "diu").first()
    uni_id = diu.id
    db.close()
    return uni_id


def test_auth_full_lifecycle():
    uni_id = get_diu_university_id()
    test_email = "student.lifecycle@diu.edu.bd"

    # Clean up test user if previously exists
    db = SessionLocal()
    existing = db.query(User).filter(User.email == test_email).first()
    if existing:
        db.delete(existing)
        db.commit()
    db.close()

    # 1. Registration fails with invalid domain (e.g. gmail.com)
    invalid_resp = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Test Outsider",
            "email": "outsider@gmail.com",
            "password": "SecurePassword123!",
            "university_id": uni_id,
        },
    )
    assert invalid_resp.status_code == 400
    assert "does not match the configured domain" in invalid_resp.json()["error"]["message"]

    # 2. Registration succeeds with valid institutional email
    reg_resp = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Rahim Ahmed",
            "email": test_email,
            "password": "SecurePassword123!",
            "university_id": uni_id,
            "student_id": "201-15-9999",
        },
    )
    assert reg_resp.status_code == 201
    reg_data = reg_resp.json()
    assert reg_data["user"]["email"] == test_email
    assert reg_data["user"]["is_email_verified"] is False
    assert reg_data["user"]["role"] == "student"
    assert reg_data["user"]["is_passenger"] is True
    assert reg_data["user"]["is_rider"] is False
    # Public registration response must NOT leak verification code
    assert reg_data.get("dev_verification_code") is None
    # Retrieve code via development helper endpoint
    dev_code_resp = client.get(f"/api/v1/auth/dev/code?email={test_email}")
    assert dev_code_resp.status_code == 200
    dev_code = dev_code_resp.json()["verification_code"]
    assert len(dev_code) == 6

    # 3. Duplicate registration is rejected
    dup_resp = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Rahim Ahmed Clone",
            "email": test_email,
            "password": "SecurePassword123!",
            "university_id": uni_id,
        },
    )
    assert dup_resp.status_code == 409

    # 4. Verify password is stored hashed in DB, never plaintext
    db = SessionLocal()
    user_db = db.query(User).filter(User.email == test_email).first()
    assert user_db.password_hash != "SecurePassword123!"
    assert user_db.password_hash.startswith("$2b$")
    db.close()

    # 5. Login fails before verification
    unverified_login = client.post(
        "/api/v1/auth/login",
        json={"email": test_email, "password": "SecurePassword123!"},
    )
    assert unverified_login.status_code == 403
    assert "email has not been verified" in unverified_login.json()["error"]["message"]

    # 6. Verify with incorrect code fails
    wrong_code_resp = client.post(
        "/api/v1/auth/verify-email",
        json={"email": test_email, "code": "000000"},
    )
    assert wrong_code_resp.status_code == 400

    # 7. Verify with correct code succeeds
    verify_resp = client.post(
        "/api/v1/auth/verify-email",
        json={"email": test_email, "code": dev_code},
    )
    assert verify_resp.status_code == 200
    assert verify_resp.json()["is_email_verified"] is True

    # 8. Login with wrong password fails
    wrong_pw_resp = client.post(
        "/api/v1/auth/login",
        json={"email": test_email, "password": "WrongPassword!"},
    )
    assert wrong_pw_resp.status_code == 401

    # 9. Login with correct password succeeds and returns JWT (Student requires mode selection)
    login_without_mode = client.post(
        "/api/v1/auth/login",
        json={"email": test_email, "password": "SecurePassword123!"},
    )
    assert login_without_mode.status_code == 400
    assert "Please select Passenger or Rider before logging in." in login_without_mode.json()["detail"]

    login_resp = client.post(
        "/api/v1/auth/login",
        json={"email": test_email, "password": "SecurePassword123!", "role_intent": "passenger"},
    )
    assert login_resp.status_code == 200
    login_data = login_resp.json()
    assert "access_token" in login_data
    token = login_data["access_token"]
    assert login_data["user"]["email"] == test_email

    # 10. Protected endpoint /api/v1/auth/me rejects missing or invalid token
    unauth_resp = client.get("/api/v1/auth/me")
    assert unauth_resp.status_code == 401

    bad_token_resp = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer invalid_token_xyz"},
    )
    assert bad_token_resp.status_code == 401

    # 11. Protected endpoint /api/v1/auth/me succeeds with valid token
    auth_resp = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert auth_resp.status_code == 200
    user_me = auth_resp.json()
    assert user_me["email"] == test_email
    assert user_me["full_name"] == "Rahim Ahmed"
    assert user_me["university_name"] == "Daffodil International University"
    assert "password" not in user_me
    assert "password_hash" not in user_me
    assert "verification_code" not in user_me

    # 12. Logout endpoint works
    logout_resp = client.post(
        "/api/v1/auth/logout",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert logout_resp.status_code == 200

    # 13. Resend verification for unverified account test
    unverified_email = "student.unverified@diu.edu.bd"
    db = SessionLocal()
    existing_unv = db.query(User).filter(User.email == unverified_email).first()
    if existing_unv:
        db.delete(existing_unv)
        db.commit()
    db.close()

    client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Unverified Student",
            "email": unverified_email,
            "password": "SecurePassword123!",
            "university_id": uni_id,
        },
    )

    resend_resp = client.post(
        "/api/v1/auth/resend-verification",
        json={"email": unverified_email},
    )
    assert resend_resp.status_code == 200
    assert "verification code has been issued" in resend_resp.json()["message"]
    assert "Dev Mode Code" not in resend_resp.json()["message"]

    # 14. Dev code retrieval endpoint
    dev_code_resp = client.get(f"/api/v1/auth/dev/code?email={unverified_email}")
    assert dev_code_resp.status_code == 200
    assert dev_code_resp.json()["email"] == unverified_email
    assert len(dev_code_resp.json()["verification_code"]) == 6


def test_unified_login_admin_and_student():
    """Validates that the unified /api/v1/auth/login endpoint authenticates both admin and student users."""
    # 1. Admin login via unified /api/v1/auth/login using username 'tarek'
    admin_resp = client.post(
        "/api/v1/auth/login",
        json={"username_or_email": "tarek", "password": "tarek12345"},
    )
    assert admin_resp.status_code == 200
    admin_data = admin_resp.json()
    assert "access_token" in admin_data
    assert admin_data["user"]["username"] == "tarek"
    assert admin_data["user"]["role"] in ("admin", "super_admin")

    # 2. Admin login via unified /api/v1/auth/login using email
    admin_email_resp = client.post(
        "/api/v1/auth/login",
        json={"username_or_email": "admin@varsitychaka.com", "password": "tarek12345"},
    )
    assert admin_email_resp.status_code == 200
    assert admin_email_resp.json()["user"]["role"] in ("admin", "super_admin")

    # 3. Unified login with invalid credentials fails with 401
    invalid_resp = client.post(
        "/api/v1/auth/login",
        json={"username_or_email": "tarek", "password": "wrong_password"},
    )
    assert invalid_resp.status_code == 401
    assert "Invalid username/email or password" in invalid_resp.json()["error"]["message"]

    # 4. Empty identifier fails with validation error (422)
    empty_resp = client.post(
        "/api/v1/auth/login",
        json={"password": "some_password"},
    )
    assert empty_resp.status_code == 422


def test_unified_student_dual_mode_login():
    """Validates that a single student account can dynamically log in using either Passenger or Rider mode."""
    # 1. Approved rider student logs in as Passenger mode
    resp_pass = client.post(
        "/api/v1/auth/login",
        json={
            "username_or_email": "student@diu.edu.bd",
            "password": "tarek12345",
            "role_intent": "passenger"
        },
    )
    assert resp_pass.status_code == 200
    data_pass = resp_pass.json()
    assert data_pass["active_mode"] == "passenger"
    assert "access_token" in data_pass

    # 2. Same student logs in as Rider mode
    resp_rider = client.post(
        "/api/v1/auth/login",
        json={
            "username_or_email": "student@diu.edu.bd",
            "password": "tarek12345",
            "role_intent": "rider"
        },
    )
    assert resp_rider.status_code == 200
    data_rider = resp_rider.json()
    assert data_rider["active_mode"] == "rider"
    assert "access_token" in data_rider

    # 3. Passenger-registered student logs in as Rider mode (no permanent role restriction)
    resp_sadia_rider = client.post(
        "/api/v1/auth/login",
        json={
            "username_or_email": "sadia.islam@g.bracu.ac.bd",
            "password": "varsity2026",
            "role_intent": "rider"
        },
    )
    assert resp_sadia_rider.status_code == 200
    assert resp_sadia_rider.json()["active_mode"] == "rider"

    # 4. Same passenger-registered student logs in as Passenger mode
    resp_sadia_pass = client.post(
        "/api/v1/auth/login",
        json={
            "username_or_email": "sadia.islam@g.bracu.ac.bd",
            "password": "varsity2026",
            "role_intent": "passenger"
        },
    )
    assert resp_sadia_pass.status_code == 200
    assert resp_sadia_pass.json()["active_mode"] == "passenger"


if __name__ == "__main__":
    test_auth_full_lifecycle()
    test_unified_login_admin_and_student()
    test_unified_student_dual_mode_login()
    print("ALL AUTHENTICATION INTEGRATION TESTS PASSED SUCCESSFULLY!")
