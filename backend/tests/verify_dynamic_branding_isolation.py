import os
import sys
from fastapi.testclient import TestClient

# Add project root to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.main import app
from app.core.security import create_access_token
from app.db.session import SessionLocal
from app.models.user import User

client = TestClient(app)

def test_branding_system():
    print("=== Testing Dynamic Platform Branding System ===")
    
    # 1. Public GET platform branding
    res = client.get("/api/v1/platform/branding")
    assert res.status_code == 200, f"Expected 200, got {res.status_code}: {res.text}"
    data = res.json()
    print(f"[PASS] Public Branding: {data}")
    assert "platform_name" in data
    assert "platform_logo_url" in data

    # 2. Unauthorized PUT platform branding
    res_unauth = client.put("/api/v1/platform/branding", json={"platform_logo_url": "/test.svg"})
    assert res_unauth.status_code in (401, 403), f"Expected 401/403, got {res_unauth.status_code}"
    print("[PASS] Unauthorized users blocked from updating platform branding")

    # 3. Find Super Admin and University Admin in DB
    db = SessionLocal()
    admin_user = db.query(User).filter(User.role.in_(["super_admin", "admin"])).first()
    uni_admin_user = db.query(User).filter(User.role == "university_admin").first()
    student_user = db.query(User).filter(User.role == "student").first()
    db.close()

    assert admin_user is not None, "Admin user must exist"
    admin_token = create_access_token(subject=admin_user.id)
    headers_admin = {"Authorization": f"Bearer {admin_token}"}
    
    res_admin_put = client.put(
        "/api/v1/platform/branding",
        headers=headers_admin,
        json={
            "platform_name": "Varsity Chaka",
            "platform_logo_url": "/images/varsity-chaka-logo.svg",
            "primary_color": "#0c66e4"
        }
    )
    assert res_admin_put.status_code == 200, f"Expected 200, got {res_admin_put.status_code}: {res_admin_put.text}"
    print(f"[PASS] Super Admin successfully updated platform branding: {res_admin_put.json()}")

    # 4. University Admin token (Tenant Isolation)
    if uni_admin_user:
        uni_admin_token = create_access_token(subject=uni_admin_user.id)
        headers_uni = {"Authorization": f"Bearer {uni_admin_token}"}

        # University admin cannot alter global platform branding
        res_uni_blocked = client.put(
            "/api/v1/platform/branding",
            headers=headers_uni,
            json={"platform_logo_url": "/evil.svg"}
        )
        assert res_uni_blocked.status_code == 403, f"Expected 403 Forbidden for uni admin on platform branding, got {res_uni_blocked.status_code}"
        print("[PASS] Multi-tenant isolation verified: University Admin cannot alter global platform branding")

        # University admin CAN update campus profile (their own institution)
        res_campus_patch = client.patch(
            "/api/v1/uni-admin/campus/profile",
            headers=headers_uni,
            json={"logo_url": "/assets/images/universities/diu-logo.svg"}
        )
        assert res_campus_patch.status_code == 200, f"Expected 200, got {res_campus_patch.status_code}: {res_campus_patch.text}"
        print(f"[PASS] University Admin campus profile updated: {res_campus_patch.json()}")

    # 5. Student cannot alter platform branding
    if student_user:
        student_token = create_access_token(subject=student_user.id)
        headers_student = {"Authorization": f"Bearer {student_token}"}
        res_student_blocked = client.put(
            "/api/v1/platform/branding",
            headers=headers_student,
            json={"platform_logo_url": "/hacked.svg"}
        )
        assert res_student_blocked.status_code == 403, f"Expected 403 for student, got {res_student_blocked.status_code}"
        print("[PASS] Student blocked from platform branding")

    # 6. Confirm global platform branding was NOT altered
    res_check = client.get("/api/v1/platform/branding")
    assert res_check.json()["platform_logo_url"] == "/images/varsity-chaka-logo.svg"
    print("[PASS] Global platform branding remains strictly preserved!")
    print("\nALL DYNAMIC BRANDING & TENANT ISOLATION TESTS PASSED 100%!")

if __name__ == "__main__":
    test_branding_system()
