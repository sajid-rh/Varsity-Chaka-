"""Focused automated test suite for Authentication Security Hardening (Task 01A).

Verifies:
1. Verification code is never exposed in public responses.
2. Development endpoint is unavailable or safely restricted in production.
3. Valid verification works.
4. Invalid verification fails.
5. Expired verification fails.
6. Reused verification codes fail.
7. Unauthorized verification attempts fail.
"""
import os
import sys
import re
from datetime import datetime, timedelta, timezone

# Ensure backend root is on Python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from app.main import app
from app.core.config import settings
from app.db.session import SessionLocal
from app.models.university import University
from app.models.user import User

client = TestClient(app)


def get_test_university_id() -> int:
    db = SessionLocal()
    uni = db.query(University).filter(University.slug == "diu").first()
    uni_id = uni.id
    db.close()
    return uni_id


def cleanup_test_user(email: str):
    db = SessionLocal()
    user = db.query(User).filter(User.email == email).first()
    if user:
        db.delete(user)
        db.commit()
    db.close()


def test_verification_code_never_exposed_in_public_responses():
    """Security Test 1: Verification code is never exposed in public API responses."""
    uni_id = get_test_university_id()
    test_email = "sec.test.public@diu.edu.bd"
    cleanup_test_user(test_email)

    try:
        # 1. Public Registration Request
        reg_resp = client.post(
            "/api/v1/auth/register",
            json={
                "full_name": "Security Test User",
                "email": test_email,
                "password": "SecurePassword123!",
                "university_id": uni_id,
                "student_id": "SEC-001",
            },
        )
        assert reg_resp.status_code == 201
        reg_data = reg_resp.json()

        # Critical Assertions: No code disclosure in JSON
        assert reg_data.get("dev_verification_code") is None, "dev_verification_code must be None in public response"
        assert "verification_code" not in reg_data, "verification_code must not be in response root"
        assert "verification_code" not in reg_data.get("user", {}), "verification_code must not be in UserResponse"

        # 2. Public Resend Verification Request
        resend_resp = client.post(
            "/api/v1/auth/resend-verification",
            json={"email": test_email},
        )
        assert resend_resp.status_code == 200
        resend_data = resend_resp.json()
        assert "message" in resend_data
        # Ensure no code leaked in message string
        assert "Dev Mode Code" not in resend_data["message"], "Dev Mode Code must not be appended to public message"
        assert not re.search(r"\b\d{6}\b", resend_data["message"]), "6-digit code must not appear in public message"
    finally:
        cleanup_test_user(test_email)


def test_dev_endpoint_unavailable_in_production():
    """Security Test 2: Development endpoint is unavailable (HTTP 404) in production."""
    test_email = "sec.test.env@diu.edu.bd"
    uni_id = get_test_university_id()
    cleanup_test_user(test_email)

    try:
        # Create unverified user
        reg_resp = client.post(
            "/api/v1/auth/register",
            json={
                "full_name": "Env Test User",
                "email": test_email,
                "password": "SecurePassword123!",
                "university_id": uni_id,
            },
        )
        assert reg_resp.status_code == 201

        # Save original settings
        original_env = settings.ENVIRONMENT
        original_debug = settings.DEBUG

        try:
            # Simulate PRODUCTION environment
            settings.ENVIRONMENT = "production"
            prod_resp = client.get(f"/api/v1/auth/dev/code?email={test_email}")
            assert prod_resp.status_code == 404, "Dev endpoint must return HTTP 404 in production"
            assert "verification_code" not in prod_resp.text, "No code must be returned in production"

            # Simulate DEBUG = False in development
            settings.ENVIRONMENT = "development"
            settings.DEBUG = False
            debug_off_resp = client.get(f"/api/v1/auth/dev/code?email={test_email}")
            assert debug_off_resp.status_code == 404, "Dev endpoint must return HTTP 404 when DEBUG is False"
        finally:
            # Restore environment
            settings.ENVIRONMENT = original_env
            settings.DEBUG = original_debug

        # Verify it is available in development mode for legitimate testing
        dev_resp = client.get(f"/api/v1/auth/dev/code?email={test_email}")
        assert dev_resp.status_code == 200
        assert "verification_code" in dev_resp.json()
    finally:
        cleanup_test_user(test_email)


def test_valid_verification_works():
    """Security Test 3: Valid verification code successfully activates the account and clears the code."""
    test_email = "sec.test.valid@diu.edu.bd"
    uni_id = get_test_university_id()
    cleanup_test_user(test_email)

    try:
        reg_resp = client.post(
            "/api/v1/auth/register",
            json={
                "full_name": "Valid Test User",
                "email": test_email,
                "password": "SecurePassword123!",
                "university_id": uni_id,
            },
        )
        assert reg_resp.status_code == 201

        # Fetch active code via dev endpoint
        code_resp = client.get(f"/api/v1/auth/dev/code?email={test_email}")
        assert code_resp.status_code == 200
        valid_code = code_resp.json()["verification_code"]

        # Submit valid verification
        verif_resp = client.post(
            "/api/v1/auth/verify-email",
            json={"email": test_email, "code": valid_code},
        )
        assert verif_resp.status_code == 200
        assert verif_resp.json()["is_email_verified"] is True

        # Verify DB state: code must be cleared
        db = SessionLocal()
        user_db = db.query(User).filter(User.email == test_email).first()
        assert user_db.is_email_verified is True
        assert user_db.verification_code is None, "Verification code must be cleared from DB after verification"
        assert user_db.verification_code_expires_at is None, "Expiration timestamp must be cleared"
        db.close()
    finally:
        cleanup_test_user(test_email)


def test_invalid_verification_fails():
    """Security Test 4: Submitting an invalid verification code fails with HTTP 400."""
    test_email = "sec.test.invalid@diu.edu.bd"
    uni_id = get_test_university_id()
    cleanup_test_user(test_email)

    try:
        client.post(
            "/api/v1/auth/register",
            json={
                "full_name": "Invalid Code User",
                "email": test_email,
                "password": "SecurePassword123!",
                "university_id": uni_id,
            },
        )

        # Attempt verification with wrong code
        fail_resp = client.post(
            "/api/v1/auth/verify-email",
            json={"email": test_email, "code": "999999"},
        )
        assert fail_resp.status_code == 400
        assert "Invalid verification code" in fail_resp.json()["error"]["message"]

        # Ensure account is still unverified
        db = SessionLocal()
        user_db = db.query(User).filter(User.email == test_email).first()
        assert user_db.is_email_verified is False
        db.close()
    finally:
        cleanup_test_user(test_email)


def test_expired_verification_fails():
    """Security Test 5: Submitting an expired verification code fails with HTTP 400."""
    test_email = "sec.test.expired@diu.edu.bd"
    uni_id = get_test_university_id()
    cleanup_test_user(test_email)

    try:
        client.post(
            "/api/v1/auth/register",
            json={
                "full_name": "Expired Code User",
                "email": test_email,
                "password": "SecurePassword123!",
                "university_id": uni_id,
            },
        )

        # Manually expire the code in the DB (set to 2 hours ago)
        db = SessionLocal()
        user_db = db.query(User).filter(User.email == test_email).first()
        active_code = user_db.verification_code
        user_db.verification_code_expires_at = datetime.now(timezone.utc) - timedelta(hours=2)
        db.commit()
        db.close()

        # Attempt verification with expired code
        expired_resp = client.post(
            "/api/v1/auth/verify-email",
            json={"email": test_email, "code": active_code},
        )
        assert expired_resp.status_code == 400
        assert "expired" in expired_resp.json()["error"]["message"].lower()

        # Ensure account remains unverified
        db = SessionLocal()
        user_db = db.query(User).filter(User.email == test_email).first()
        assert user_db.is_email_verified is False
        db.close()
    finally:
        cleanup_test_user(test_email)


def test_reused_verification_codes_fail():
    """Security Test 6: Reusing an already-used code on a verified account fails with HTTP 400."""
    test_email = "sec.test.reuse@diu.edu.bd"
    uni_id = get_test_university_id()
    cleanup_test_user(test_email)

    try:
        client.post(
            "/api/v1/auth/register",
            json={
                "full_name": "Reused Code User",
                "email": test_email,
                "password": "SecurePassword123!",
                "university_id": uni_id,
            },
        )

        # Get code and verify
        code_resp = client.get(f"/api/v1/auth/dev/code?email={test_email}")
        original_code = code_resp.json()["verification_code"]

        first_verif = client.post(
            "/api/v1/auth/verify-email",
            json={"email": test_email, "code": original_code},
        )
        assert first_verif.status_code == 200

        # Attempt to reuse the same code again
        second_verif = client.post(
            "/api/v1/auth/verify-email",
            json={"email": test_email, "code": original_code},
        )
        assert second_verif.status_code == 400, "Reusing a verification code must be rejected with HTTP 400"
        assert "already been verified" in second_verif.json()["error"]["message"].lower()
    finally:
        cleanup_test_user(test_email)


def test_unauthorized_verification_attempts_fail():
    """Security Test 7: Verification attempts for non-existent or invalid accounts fail cleanly."""
    ghost_email = "ghost.unauthorized@diu.edu.bd"

    # 1. Non-existent email verification attempt
    ghost_verif = client.post(
        "/api/v1/auth/verify-email",
        json={"email": ghost_email, "code": "123456"},
    )
    assert ghost_verif.status_code == 404
    assert "not found" in ghost_verif.json()["error"]["message"].lower()

    # 2. Non-existent email dev code lookup
    ghost_dev = client.get(f"/api/v1/auth/dev/code?email={ghost_email}")
    assert ghost_dev.status_code == 404

    # 3. Already verified account dev code lookup is rejected
    test_email = "sec.test.verified.lookup@diu.edu.bd"
    uni_id = get_test_university_id()
    cleanup_test_user(test_email)
    try:
        client.post(
            "/api/v1/auth/register",
            json={
                "full_name": "Lookup Test User",
                "email": test_email,
                "password": "SecurePassword123!",
                "university_id": uni_id,
            },
        )
        code_resp = client.get(f"/api/v1/auth/dev/code?email={test_email}")
        code = code_resp.json()["verification_code"]
        client.post("/api/v1/auth/verify-email", json={"email": test_email, "code": code})

        # Now that account is verified, dev code lookup must be rejected
        verified_lookup = client.get(f"/api/v1/auth/dev/code?email={test_email}")
        assert verified_lookup.status_code == 400
        assert "already verified" in verified_lookup.json()["error"]["message"].lower()
    finally:
        cleanup_test_user(test_email)
