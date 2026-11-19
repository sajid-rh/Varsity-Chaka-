import os
import sys
import secrets
import pytest
from datetime import datetime, timezone, timedelta

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from sqlalchemy import select, func

from app.main import app
from app.db.session import SessionLocal
from app.models.user import User, UserRole
from app.models.university import University
from app.models.admin_invitation import AdminInvitation, InvitationStatus
from app.core.security import create_access_token, get_password_hash

client = TestClient(app)


@pytest.fixture
def test_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def test_university_tenant_onboarding_and_initial_admin(test_db: Session):
    # Setup Super Admin
    super_admin = test_db.scalars(
        select(User).where(User.role.in_(["admin", "super_admin"]))
    ).first()
    assert super_admin is not None, "Super admin must exist"
    super_token = create_access_token(subject=super_admin.id)
    super_headers = {"Authorization": f"Bearer {super_token}"}

    test_slug = f"testuni{secrets.token_hex(4)}"
    test_domain = f"{test_slug}.edu.bd"

    # 1. Reject invalid email domain (admin email not matching university domain)
    bad_domain_payload = {
        "name": f"Test Uni {test_slug}",
        "slug": test_slug,
        "email_domain": test_domain,
        "primary_color": "#0d9488",
        "is_active": True,
        "initial_admin": {
            "admin_full_name": "Test Administrator",
            "admin_email": "admin@gmail.com",  # Doesn't match test_domain!
            "admin_phone": "+8801700000000",
            "activation_method": "dev_link"
        }
    }
    bad_res = client.post("/api/v1/admin/universities", headers=super_headers, json=bad_domain_payload)
    assert bad_res.status_code == 400
    assert "does not match institutional domain" in bad_res.json()["detail"]

    # 2. Successfully onboard university with valid initial admin matching institutional domain
    valid_admin_email = f"dean.registrar@{test_domain}"
    valid_payload = {
        "name": f"University of {test_slug.upper()}",
        "slug": test_slug,
        "email_domain": test_domain,
        "primary_color": "#16a34a",
        "is_active": True,
        "initial_admin": {
            "admin_full_name": "Dr. Sarah Dean",
            "admin_email": valid_admin_email,
            "admin_phone": "+8801711223344",
            "activation_method": "dev_link"
        }
    }
    create_res = client.post("/api/v1/admin/universities", headers=super_headers, json=valid_payload)
    assert create_res.status_code == 201, create_res.text
    created_data = create_res.json()
    assert created_data["name"] == valid_payload["name"]
    assert created_data["slug"] == test_slug
    assert created_data["initial_admin_name"] == "Dr. Sarah Dean"
    assert created_data["initial_admin_email"] == valid_admin_email
    assert created_data["initial_admin_status"] == "pending"
    assert created_data["invitation_token"] is not None
    assert "activate-account" in created_data["activation_url"]

    uni_id = created_data["id"]
    token = created_data["invitation_token"]

    # Verify user was created in pending state
    admin_user = test_db.scalars(
        select(User).where(func.lower(User.email) == valid_admin_email)
    ).first()
    assert admin_user is not None
    assert admin_user.role == UserRole.UNIVERSITY_ADMIN
    assert admin_user.is_active is False
    assert admin_user.is_email_verified is False
    assert admin_user.university_id == uni_id

    # 3. Reject duplicate university onboarding or duplicate admin email
    dup_res = client.post("/api/v1/admin/universities", headers=super_headers, json=valid_payload)
    assert dup_res.status_code == 400

    # 4. Public endpoint verifies invitation token
    verify_res = client.get(f"/api/v1/auth/invitations/{token}/verify")
    assert verify_res.status_code == 200
    verify_data = verify_res.json()
    assert verify_data["valid"] is True
    assert verify_data["email"] == valid_admin_email
    assert verify_data["full_name"] == "Dr. Sarah Dean"
    assert verify_data["university_id"] == uni_id

    # 5. Invalid token returns 404
    bad_verify = client.get("/api/v1/auth/invitations/invalid-non-existent-token/verify")
    assert bad_verify.status_code in (400, 404)

    # 6. Reject weak password during activation
    weak_res = client.post(
        f"/api/v1/auth/invitations/{token}/activate",
        json={"password": "short", "confirm_password": "short"}
    )
    assert weak_res.status_code in (400, 422)

    # 7. Reject mismatched passwords during activation
    mismatch_res = client.post(
        f"/api/v1/auth/invitations/{token}/activate",
        json={"password": "Password123!", "confirm_password": "DifferentPassword123!"}
    )
    assert mismatch_res.status_code == 400

    # 8. Successfully activate account with strong password
    activate_res = client.post(
        f"/api/v1/auth/invitations/{token}/activate",
        json={"password": "SuperSecurePass2026!", "confirm_password": "SuperSecurePass2026!"}
    )
    assert activate_res.status_code == 200
    assert "activated successfully" in activate_res.json()["message"]

    # Verify user is now active and email verified
    test_db.refresh(admin_user)
    assert admin_user.is_active is True
    assert admin_user.is_email_verified is True

    # Verify invitation is marked accepted
    inv_record = test_db.scalars(
        select(AdminInvitation).where(AdminInvitation.token == token)
    ).first()
    assert inv_record.status == InvitationStatus.ACCEPTED
    assert inv_record.accepted_at is not None

    # 9. Single-use check: attempting to reuse accepted token is rejected
    reuse_res = client.post(
        f"/api/v1/auth/invitations/{token}/activate",
        json={"password": "AnotherPass123!", "confirm_password": "AnotherPass123!"}
    )
    assert reuse_res.status_code == 400
    assert "already been accepted" in reuse_res.json()["detail"]

    # 10. Activated University Admin can log in through the admin portal
    login_res = client.post(
        "/api/v1/admin/login",
        json={"username_or_email": valid_admin_email, "password": "SuperSecurePass2026!"}
    )
    assert login_res.status_code == 200
    uni_admin_token = login_res.json()["access_token"]
    uni_admin_headers = {"Authorization": f"Bearer {uni_admin_token}"}

    # 11. Scoped access: University admin can view own controls, but blocked from others (403)
    own_ctrl = client.get(f"/api/v1/admin/tenants/{uni_id}/controls", headers=uni_admin_headers)
    assert own_ctrl.status_code == 200

    # Blocked from tenant 1 if different
    other_uni = test_db.scalars(select(University).where(University.id != uni_id)).first()
    if other_uni:
        cross_ctrl = client.get(f"/api/v1/admin/tenants/{other_uni.id}/controls", headers=uni_admin_headers)
        assert cross_ctrl.status_code == 403

    # 12. Accidental Removal Safeguard: Attempting to deactivate or revoke the sole active admin fails
    deact_res = client.patch(
        f"/api/v1/admin/users/{admin_user.id}/status",
        headers=super_headers,
        json={"is_active": False}
    )
    assert deact_res.status_code == 400
    assert "Cannot deactivate the sole active administrator" in deact_res.json()["detail"]

    revoke_admin_res = client.delete(
        f"/api/v1/admin/university-admins/{admin_user.id}",
        headers=super_headers
    )
    assert revoke_admin_res.status_code == 400
    assert "Cannot revoke the sole active administrator" in revoke_admin_res.json()["detail"]

    # 13. Resend invitation creates fresh token
    resend_res = client.post(
        f"/api/v1/admin/universities/{uni_id}/invitations/resend",
        headers=super_headers,
        json={"email": valid_admin_email}
    )
    assert resend_res.status_code == 200
    new_inv_data = resend_res.json()
    assert new_inv_data["token"] is not None
    assert new_inv_data["token"] != token
    assert new_inv_data["status"] == "pending"

    # 14. Revoke invitation
    revoke_inv_res = client.post(
        f"/api/v1/admin/universities/{uni_id}/invitations/{new_inv_data['id']}/revoke",
        headers=super_headers
    )
    assert revoke_inv_res.status_code == 200

    # Verify revoked token cannot be verified or activated
    revoked_verify = client.get(f"/api/v1/auth/invitations/{new_inv_data['token']}/verify")
    assert revoked_verify.status_code == 400
    assert "revoked" in revoked_verify.json()["detail"]
