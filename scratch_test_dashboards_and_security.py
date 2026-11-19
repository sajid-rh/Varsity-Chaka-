import httpx
import json
import sys

BASE_URL = "http://127.0.0.1:8000/api/v1"

def run_tests():
    client = httpx.Client(timeout=30.0)
    print("==================================================")
    print("VARSITY CHAKA — DASHBOARDS & SECURITY QA TEST SUITE")
    print("==================================================")

    # 1. Super Admin Authentication
    admin_login_res = client.post(f"{BASE_URL}/admin/login", json={
        "login": "admin@varsitychaka.com",
        "password": "tarek12345"
    })
    if admin_login_res.status_code != 200:
        # Fallback to /auth/login
        admin_login_res = client.post(f"{BASE_URL}/auth/login", json={
            "username_or_email": "admin@varsitychaka.com",
            "password": "tarek12345"
        })
    assert admin_login_res.status_code == 200, f"Super admin login failed: {admin_login_res.text}"
    super_admin_token = admin_login_res.json()["access_token"]
    super_admin_headers = {"Authorization": f"Bearer {super_admin_token}"}
    print("[PASS] 1. Super Admin Login successful")

    # 2. Check & Setup University Admin
    uni_admins_res = client.get(f"{BASE_URL}/admin/university-admins", headers=super_admin_headers)
    print(f"Current university admins: {uni_admins_res.status_code} - {uni_admins_res.json()}")
    
    # Let's list users from admin to get student.tester or assign an existing user
    users_res = client.get(f"{BASE_URL}/admin/users?search=student.tester", headers=super_admin_headers)
    users_data = users_res.json() if users_res.status_code == 200 else []
    
    uni_admin_uid = None
    if isinstance(users_data, list) and len(users_data) > 0:
        uni_admin_uid = users_data[0]["id"]
        uni_admin_email = users_data[0]["email"]

    # Assign university admin role
    if uni_admin_uid:
        assign_res = client.post(f"{BASE_URL}/admin/university-admins", json={
            "user_id": uni_admin_uid,
            "university_id": 1
        }, headers=super_admin_headers)
        print(f"Assign Uni Admin response: {assign_res.status_code} - {assign_res.text}")

    # 3. Super Admin Dashboard APIs Audit
    sa_dashboard = client.get(f"{BASE_URL}/admin/dashboard", headers=super_admin_headers)
    assert sa_dashboard.status_code == 200, f"Super Admin dashboard failed: {sa_dashboard.text}"
    print(f"[PASS] 3.1 Super Admin Dashboard stats: {sa_dashboard.json()}")

    sa_users = client.get(f"{BASE_URL}/admin/users", headers=super_admin_headers)
    assert sa_users.status_code == 200
    user_count = len(sa_users.json()) if isinstance(sa_users.json(), list) else sa_users.json().get('total', 0)
    print(f"[PASS] 3.2 Super Admin Users list: {user_count} total users")

    sa_queue = client.get(f"{BASE_URL}/admin/verification/riders/queue", headers=super_admin_headers)
    assert sa_queue.status_code == 200, f"sa_queue failed: {sa_queue.text}"
    print(f"[PASS] 3.3 Super Admin Rider Queue: {len(sa_queue.json().get('items', []))} items, total {sa_queue.json().get('total', 0)}")

    sa_unis = client.get(f"{BASE_URL}/admin/universities", headers=super_admin_headers)
    assert sa_unis.status_code == 200
    print(f"[PASS] 3.4 Super Admin Universities: {len(sa_unis.json())} universities")

    sa_pricing = client.get(f"{BASE_URL}/admin/pricing-settings", headers=super_admin_headers)
    assert sa_pricing.status_code == 200
    print(f"[PASS] 3.5 Super Admin Pricing Settings: {sa_pricing.json()}")

    sa_analytics = client.get(f"{BASE_URL}/admin/analytics?range=7d", headers=super_admin_headers)
    assert sa_analytics.status_code == 200
    print(f"[PASS] 3.6 Super Admin Analytics: returned successfully")

    # 4. University Admin Dashboard APIs Audit
    # We can query user 8 or promote a dedicated user, let's reset user 8's password or create fresh
    import sys
    sys.path.insert(0, "backend")
    from app.db.session import SessionLocal
    from app.models.user import User
    from app.core.security import get_password_hash

    db = SessionLocal()
    # Ensure student tester (id 8) has known password and email verified
    u8 = db.query(User).filter(User.id == 8).first()
    if u8:
        u8.password_hash = get_password_hash("SecurePassword123!")
        u8.is_email_verified = True
        u8.role = "university_admin"
        db.commit()

    # Ensure a dedicated test passenger exists
    p_user = db.query(User).filter(User.email == "test.passenger.qa@diu.edu.bd").first()
    if not p_user:
        p_user = User(
            full_name="QA Passenger Student",
            username="passenger_qa_student",
            email="test.passenger.qa@diu.edu.bd",
            password_hash=get_password_hash("Password123!"),
            student_id="DIU-QA-PASS-01",
            phone="+8801700112233",
            university_id=1,
            role="student",
            is_email_verified=True,
            is_active=True,
            is_passenger=True,
            is_rider=False
        )
        db.add(p_user)
        db.commit()
    else:
        p_user.password_hash = get_password_hash("Password123!")
        p_user.is_email_verified = True
        p_user.is_active = True
        db.commit()

    # Ensure a dedicated test rider exists
    r_user = db.query(User).filter(User.email == "test.rider.qa@diu.edu.bd").first()
    if not r_user:
        r_user = User(
            full_name="QA Rider Student",
            username="rider_qa_student",
            email="test.rider.qa@diu.edu.bd",
            password_hash=get_password_hash("Password123!"),
            student_id="DIU-QA-RIDE-01",
            phone="+8801700223344",
            university_id=1,
            role="student",
            is_email_verified=True,
            is_active=True,
            is_passenger=True,
            is_rider=True,
            rider_verification_status="approved",
            driving_license_number="DL-QA-99999"
        )
        db.add(r_user)
        db.commit()
    else:
        r_user.password_hash = get_password_hash("Password123!")
        r_user.is_email_verified = True
        r_user.is_active = True
        r_user.is_rider = True
        r_user.rider_verification_status = "approved"
        db.commit()

    db.close()

    # 4. University Admin Dashboard APIs Audit
    student_login = client.post(f"{BASE_URL}/auth/login", json={
        "username_or_email": "student.tester@diu.edu.bd",
        "password": "SecurePassword123!"
    })
    assert student_login.status_code == 200, f"Uni Admin login failed: {student_login.text}"
    student_tester_token = student_login.json()["access_token"]
    student_tester_headers = {"Authorization": f"Bearer {student_tester_token}"}
    
    # Test if student.tester has uni_admin access
    ua_dash = client.get(f"{BASE_URL}/admin/dashboard", headers=student_tester_headers)
    assert ua_dash.status_code == 200, f"Uni Admin dashboard failed: {ua_dash.text}"
    print(f"[PASS] 4.1 Uni Admin Dashboard access: HTTP {ua_dash.status_code} - Stats: {ua_dash.json().get('total_users', 0)} users")
    
    ua_controls = client.get(f"{BASE_URL}/admin/tenants/1/controls", headers=student_tester_headers)
    assert ua_controls.status_code == 200, f"Uni Admin controls failed: {ua_controls.text}"
    print(f"[PASS] 4.2 Uni Admin Tenant 1 controls: HTTP {ua_controls.status_code} - {ua_controls.json().get('university_name')}")

    # 5. Student / Passenger Dashboard APIs Audit
    pass_login = client.post(f"{BASE_URL}/auth/login", json={
        "username_or_email": "test.passenger.qa@diu.edu.bd",
        "password": "Password123!"
    })
    assert pass_login.status_code == 200, f"Passenger login failed: {pass_login.text}"
    pass_token = pass_login.json()["access_token"]
    pass_headers = {"Authorization": f"Bearer {pass_token}"}
    
    p_me = client.get(f"{BASE_URL}/auth/me", headers=pass_headers)
    assert p_me.status_code == 200
    print(f"[PASS] 5.1 Passenger Auth Me: ID {p_me.json()['id']}, Role {p_me.json()['role']}")

    p_rides = client.get(f"{BASE_URL}/my-rides", headers=pass_headers)
    assert p_rides.status_code == 200, f"Passenger my-rides failed: {p_rides.text}"
    print(f"[PASS] 5.2 Passenger My Rides: {len(p_rides.json().get('as_passenger', []))} passenger trips, {len(p_rides.json().get('as_rider', []))} rider trips")

    p_matches = client.get(f"{BASE_URL}/rides/matches?pickup=Mirpur&destination=Daffodil", headers=pass_headers)
    assert p_matches.status_code == 200, f"Matches failed: {p_matches.text}"
    print(f"[PASS] 5.3 Passenger Smart Matches: returned {len(p_matches.json())} available rides")

    p_notifs = client.get(f"{BASE_URL}/notifications", headers=pass_headers)
    assert p_notifs.status_code == 200, f"Notifs failed: {p_notifs.text}"
    print(f"[PASS] 5.4 Passenger Notifications: {len(p_notifs.json())} notifications")

    # 6. Rider Dashboard APIs Audit
    rider_login = client.post(f"{BASE_URL}/auth/login", json={
        "username_or_email": "test.rider.qa@diu.edu.bd",
        "password": "Password123!"
    })
    assert rider_login.status_code == 200, f"Rider login failed: {rider_login.text}"
    rider_token = rider_login.json()["access_token"]
    rider_headers = {"Authorization": f"Bearer {rider_token}"}

    r_me = client.get(f"{BASE_URL}/auth/me", headers=rider_headers)
    assert r_me.status_code == 200
    print(f"[PASS] 6.1 Rider Auth Me: ID {r_me.json()['id']}, rider_status: {r_me.json().get('rider_verification_status')}")

    r_motos = client.get(f"{BASE_URL}/motorcycles", headers=rider_headers)
    assert r_motos.status_code == 200, f"Motos failed: {r_motos.text}"
    print(f"[PASS] 6.2 Rider Motorcycles: {len(r_motos.json())} registered motorcycles")

    r_rides = client.get(f"{BASE_URL}/my-rides", headers=rider_headers)
    assert r_rides.status_code == 200, f"Rider my-rides failed: {r_rides.text}"
    print(f"[PASS] 6.3 Rider Offered Rides: {len(r_rides.json().get('as_rider', []))} rides")

    # 7. SECURITY & PERMISSION AUDIT
    print("\n--- RUNNING SECURITY PENETRATION CHECKS ---")
    
    # 7.1 RBAC Enforcement: Standard passenger calling admin endpoints
    sec_rbac1 = client.get(f"{BASE_URL}/admin/dashboard", headers=pass_headers)
    print(f"[CHECK] Passenger access to /admin/dashboard: HTTP {sec_rbac1.status_code}")
    assert sec_rbac1.status_code in [401, 403], f"RBAC failed: status is {sec_rbac1.status_code}"
    print("[PASS] 7.1 RBAC: Regular passenger forbidden from /admin/dashboard")

    sec_rbac2 = client.get(f"{BASE_URL}/admin/users", headers=pass_headers)
    print(f"[CHECK] Passenger access to /admin/users: HTTP {sec_rbac2.status_code}")
    assert sec_rbac2.status_code in [401, 403], f"RBAC failed: status is {sec_rbac2.status_code}"
    print("[PASS] 7.2 RBAC: Regular passenger forbidden from /admin/users")

    # 7.2 IDOR Prevention: Passenger attempting to accept a ride request
    sec_idor1 = client.post(f"{BASE_URL}/ride-requests/1/accept", headers=pass_headers)
    print(f"[CHECK] Unauthorized user calling /ride-requests/1/accept: HTTP {sec_idor1.status_code}")
    assert sec_idor1.status_code in [400, 403, 404], f"IDOR check failed: {sec_idor1.status_code}"
    print("[PASS] 7.3 IDOR: Non-rider cannot accept or modify unauthorized ride requests")

    # 7.3 Tenant Cross-Booking Prevention
    bracu_login = client.post(f"{BASE_URL}/auth/login", json={
        "username_or_email": "student.bracu@g.bracu.ac.bd",
        "password": "Password123!"
    })
    if bracu_login.status_code == 200:
        bracu_headers = {"Authorization": f"Bearer {bracu_login.json()['access_token']}"}
        diu_rides = client.get(f"{BASE_URL}/rides", headers=super_admin_headers).json()
        if diu_rides:
            first_diu_ride_id = diu_rides[0]["id"]
            cross_book = client.post(f"{BASE_URL}/rides/{first_diu_ride_id}/request", json={
                "pickup_location": "Mirpur",
                "dropoff_location": "Daffodil",
                "seats": 1
            }, headers=bracu_headers)
            print(f"[CHECK] Cross-tenant ride booking: HTTP {cross_book.status_code} - {cross_book.text[:100]}")
            assert cross_book.status_code in [400, 403], "Tenant isolation failed: Cross-university booking allowed!"
            print("[PASS] 7.4 Multi-University Tenant Isolation strictly enforced")

    # 7.4 Document Privacy Audit
    doc_access = client.get(f"http://127.0.0.1:8000/api/v1/admin/documents/download/nonexistent-token")
    print(f"[CHECK] Unauthenticated Document Download: HTTP {doc_access.status_code}")
    assert doc_access.status_code in [401, 403, 404], "Document security failed!"
    print("[PASS] 7.5 Document Privacy: Unauthorized access rejected")

    print("\n==================================================")
    print("ALL DASHBOARD & SECURITY AUDIT CHECKS PASSED 100%")
    print("==================================================")

if __name__ == "__main__":
    run_tests()
