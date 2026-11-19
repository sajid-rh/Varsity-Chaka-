import pytest
from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.main import app
from app.db.session import SessionLocal
from app.models.user import User
from app.core.security import get_password_hash
from app.core.mail import TEST_OUTBOX

client = TestClient(app)


@pytest.fixture
def test_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def test_forgot_password_and_reset_workflow(test_db: Session):
    TEST_OUTBOX.clear()
    
    # Target existing verified user in test database
    user = test_db.query(User).filter(User.is_email_verified == True).first()
    assert user is not None, "At least one verified user must exist in test db"
    target_email = user.email

    # 1. Request password reset
    res = client.post("/api/v1/auth/forgot-password", json={"email": target_email})
    assert res.status_code == 200
    assert "dispatched" in res.json()["message"].lower()

    # Verify mail outbox received reset notification
    assert any(m["to"] == target_email and "reset" in m["subject"].lower() for m in TEST_OUTBOX)

    # 2. Retrieve token via dev endpoint
    dev_res = client.get(f"/api/v1/auth/dev/reset-token?email={target_email}")
    assert dev_res.status_code == 200
    token = dev_res.json()["reset_token"]
    assert token is not None

    # 3. Test invalid token rejection
    bad_res = client.post("/api/v1/auth/reset-password", json={
        "token": "completely_invalid_token_1234567890",
        "new_password": "BrandNewSecurePassword123!"
    })
    assert bad_res.status_code == 400

    # 4. Successfully reset password with valid token
    new_pw = "BrandNewSecurePassword123!"
    reset_res = client.post("/api/v1/auth/reset-password", json={
        "token": token,
        "new_password": new_pw
    })
    assert reset_res.status_code == 200
    assert "successfully reset" in reset_res.json()["message"].lower()

    # 5. Token single-use check: Attempting to reset again with same token must fail
    reuse_res = client.post("/api/v1/auth/reset-password", json={
        "token": token,
        "new_password": "AnotherPassword123!"
    })
    assert reuse_res.status_code == 400

    # 6. Verify login with new password works
    login_res = client.post("/api/v1/auth/login", json={
        "email": target_email,
        "password": new_pw
    })
    assert login_res.status_code == 200
    assert "access_token" in login_res.json()


def test_forgot_password_enumeration_defense():
    """Requesting reset for a non-existent email should return 200 without exposing account non-existence."""
    res = client.post("/api/v1/auth/forgot-password", json={"email": "nonexistent_student_999@diu.edu.bd"})
    assert res.status_code == 200
    assert "dispatched" in res.json()["message"].lower()
