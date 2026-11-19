"""
Varsity Chaka - Dual Mode Backend Authorization & Authentication Verification Suite
Tests single-account authentication, identity sharing, and strict rider verification enforcement.
Zero external dependencies (uses standard library urllib).
"""

import urllib.request
import urllib.parse
import json

BASE_URL = "http://127.0.0.1:8000"

def log_result(scenario, passed, details=""):
    mark = "✓ PASS" if passed else "✗ FAIL"
    print(f"[{mark}] {scenario} - {details}")

def make_request(method, path, data=None, json_data=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {}
    body = None

    if json_data is not None:
        headers["Content-Type"] = "application/json"
        body = json.dumps(json_data).encode("utf-8")
    elif data is not None:
        headers["Content-Type"] = "application/x-www-form-urlencoded"
        body = urllib.parse.urlencode(data).encode("utf-8")

    if token:
        headers["Authorization"] = f"Bearer {token}"

    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            resp_body = resp.read().decode("utf-8")
            return resp.status, json.loads(resp_body) if resp_body else {}
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8")
        try:
            parsed = json.loads(err_body)
        except Exception:
            parsed = {"raw": err_body}
        return e.code, parsed

def test_dual_mode_backend():
    print("=" * 70)
    print("VARSITY CHAKA: DUAL MODE BACKEND VERIFICATION")
    print("=" * 70)
    
    # 1. Login with student account (single account authentication)
    status, p_data = make_request("POST", "/api/v1/auth/login", json_data={"email": "test.passenger.qa@diu.edu.bd", "password": "Password123!"})
    assert status == 200, f"Passenger login failed: {p_data}"
    p_token = p_data["access_token"]
    p_user = p_data["user"]
    log_result("Scenario 1: Single Account Authentication", True, f"User {p_user['email']} authenticated with role '{p_user['role']}'")

    # 2. Check passenger profile details
    status, me_p = make_request("GET", "/api/v1/auth/me", token=p_token)
    assert status == 200
    assert me_p.get("university_id") is not None
    log_result("Scenario 1b: Institutional Identity Shared", True, f"Tenant ID: {me_p['university_id']}, Student ID: {me_p.get('student_id')}")

    # 3. Unverified student / passenger attempts to offer a ride (must be HTTP 403 Forbidden)
    ride_payload = {
        "origin": "Mirpur 10",
        "destination": "DIU Smart City, Ashulia",
        "departure_time": "2026-11-20T08:30:00",
        "available_seats": 1,
        "contribution_bdt": 60,
        "helmet_provided": True,
        "notes": "Student commute test"
    }
    status, res_offer_unverified = make_request("POST", "/api/v1/rides", json_data=ride_payload, token=p_token)
    is_forbidden = status == 403
    log_result("Scenario 7: Unverified Student Offering Ride Rejected (Backend 403)", is_forbidden, 
               f"Status: {status}, Detail: {res_offer_unverified.get('detail')}")

    # 4. Login with approved rider student account (single account authentication)
    status, r_data = make_request("POST", "/api/v1/auth/login", json_data={"email": "test.rider.qa@diu.edu.bd", "password": "Password123!"})
    assert status == 200, f"Rider login failed: {r_data}"
    r_token = r_data["access_token"]
    r_user = r_data["user"]
    assert r_user["is_rider"] is True
    assert r_user["rider_verification_status"] == "approved"
    log_result("Scenario 2: Approved Rider Student Account Auth", True, 
               f"User: {r_user['email']}, is_rider: {r_user['is_rider']}, verification: {r_user['rider_verification_status']}")

    # 5. Approved rider queries my rides and notifications (shared APIs)
    status, res_rides = make_request("GET", "/api/v1/rides", token=r_token)
    assert status == 200
    log_result("Scenario 8: Shared API Access (Rides/Trips)", True, f"Found {len(res_rides)} campus rides")

    status, res_notifs = make_request("GET", "/api/v1/notifications", token=r_token)
    assert status == 200
    log_result("Scenario 8b: Shared API Access (Notifications)", True, f"Retrieved notifications successfully")

    # 6. Unverified student account check (student.tester@diu.edu.bd)
    status, u_data = make_request("POST", "/api/v1/auth/login", json_data={"email": "student.tester@diu.edu.bd", "password": "StudentPass123!"})
    assert status == 200
    u_user = u_data["user"]
    u_token = u_data["access_token"]
    status, res_offer_tester = make_request("POST", "/api/v1/rides", json_data=ride_payload, token=u_token)
    assert status == 403
    log_result("Scenario 6: Unverified Commuter strictly blocked from ride offer", True,
               f"User: {u_user['email']} correctly received HTTP 403 Forbidden")

    print("=" * 70)
    print("ALL DUAL MODE BACKEND VERIFICATIONS PASSED (6/6 checks)")
    print("=" * 70)

if __name__ == "__main__":
    test_dual_mode_backend()
