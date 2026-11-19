import httpx
import sys

BASE_URL = "http://127.0.0.1:8000"

def test_diu_admin_reset():
    print("=== Testing DIU University Admin Reset ===")
    
    with httpx.Client(base_url=BASE_URL, timeout=10.0) as client:
        # 1. Login with username 'DIU' and password 'diu12345' on /api/v1/admin/login
        print("\n1. Testing admin login with username 'DIU':")
        res1 = client.post("/api/v1/admin/login", json={
            "username_or_email": "DIU",
            "password": "diu12345"
        })
        print(f"Status Code: {res1.status_code}")
        assert res1.status_code == 200, f"Expected 200, got {res1.status_code}: {res1.text}"
        data1 = res1.json()
        user1 = data1["user"]
        print(f"User ID: {user1['id']}")
        print(f"Full Name: {user1['full_name']}")
        print(f"Username: {user1['username']}")
        print(f"Email: {user1['email']}")
        print(f"Role: {user1['role']}")
        print(f"University ID: {user1['university_id']}")
        print(f"University Name: {user1.get('university_name')}")
        print(f"Must Change Password: {user1.get('must_change_password')}")
        
        assert user1["id"] == 373, f"Expected user ID 373, got {user1['id']}"
        assert user1["username"] == "DIU", f"Expected username 'DIU', got {user1['username']}"
        assert user1["email"] == "uniadmin.diu@diu.edu.bd", f"Expected email 'uniadmin.diu@diu.edu.bd', got {user1['email']}"
        assert user1["role"] == "university_admin", f"Expected role 'university_admin', got {user1['role']}"
        assert user1["university_id"] == 1, f"Expected university_id 1, got {user1['university_id']}"
        assert user1.get("must_change_password") is True, f"Expected must_change_password True, got {user1.get('must_change_password')}"
        token_diu = data1["access_token"]
        print("[PASS] DIU username login succeeded with expected tenant context and must_change_password flag.")

        # 2. Login with email 'uniadmin.diu@diu.edu.bd'
        print("\n2. Testing admin login with institutional email 'uniadmin.diu@diu.edu.bd':")
        res2 = client.post("/api/v1/admin/login", json={
            "username_or_email": "uniadmin.diu@diu.edu.bd",
            "password": "diu12345"
        })
        print(f"Status Code: {res2.status_code}")
        assert res2.status_code == 200, f"Expected 200, got {res2.status_code}: {res2.text}"
        print("[PASS] DIU email login succeeded.")

        # 3. Login via /api/v1/auth/login with username 'DIU'
        print("\n3. Testing unified auth login with username 'DIU':")
        res3 = client.post("/api/v1/auth/login", json={
            "username_or_email": "DIU",
            "password": "diu12345"
        })
        print(f"Status Code: {res3.status_code}")
        assert res3.status_code == 200, f"Expected 200, got {res3.status_code}: {res3.text}"
        data3 = res3.json()
        assert data3["user"]["must_change_password"] is True
        print("[PASS] Auth login endpoint succeeded.")

        # 4. Super Admin Login
        print("\n4. Testing Super Admin login (tarek / tarek12345):")
        res4 = client.post("/api/v1/admin/login", json={
            "username_or_email": "tarek",
            "password": "tarek12345"
        })
        print(f"Status Code: {res4.status_code}")
        assert res4.status_code == 200, f"Expected 200, got {res4.status_code}: {res4.text}"
        data4 = res4.json()
        assert data4["user"]["role"] in ("admin", "super_admin"), f"Expected super_admin, got {data4['user']['role']}"
        print("[PASS] Super Admin account remains intact and operational.")

        # 5. Multi-Tenant Scoping Checks
        print("\n5. Testing Multi-Tenant isolation:")
        headers_diu = {"Authorization": f"Bearer {token_diu}"}
        
        # DIU admin accessing commuters of own tenant (university_id=1)
        res_users_own = client.get("/api/v1/admin/users?university_id=1", headers=headers_diu)
        print(f"Access users of own tenant (1): status {res_users_own.status_code}")
        assert res_users_own.status_code == 200, f"Expected 200 accessing own tenant users, got {res_users_own.status_code}"

        # DIU admin attempting to access commuters of another university tenant (university_id=7)
        res_users_other = client.get("/api/v1/admin/users?university_id=7", headers=headers_diu)
        print(f"Access users of foreign tenant (7): status {res_users_other.status_code}")
        assert res_users_other.status_code == 403, f"Expected 403 Forbidden for foreign tenant, got {res_users_other.status_code}"
        print("[PASS] Multi-tenant isolation verified: DIU Admin is strictly blocked from foreign tenants.")

    print("\n=== ALL VERIFICATION TESTS PASSED SUCCESSFULLY! ===")

if __name__ == "__main__":
    test_diu_admin_reset()
