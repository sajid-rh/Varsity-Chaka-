import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.db.session import SessionLocal
from app.models.user import User

client = TestClient(app)

def test_diu_uni_admin_workflow():
    # 1. Login with reset DIU admin credentials
    login_res = client.post("/api/v1/auth/login", json={"username_or_email": "DIU", "password": "diu12345"})
    assert login_res.status_code == 200, f"Login failed: {login_res.text}"
    token_data = login_res.json()
    token = token_data["access_token"]
    user_info = token_data["user"]
    assert user_info["role"] == "university_admin"
    assert user_info["university_id"] == 1
    
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Scoped Dashboard Telemetry
    dash_res = client.get("/api/v1/uni-admin/dashboard", headers=headers)
    assert dash_res.status_code == 200, f"Dashboard failed: {dash_res.text}"
    dash_data = dash_res.json()
    assert dash_data["university"]["id"] == 1
    assert "Daffodil" in dash_data["university"]["name"]
    assert dash_data["kpi_cards"]["total_students"] > 0
    assert dash_data["kpi_cards"]["total_riders"] > 0
    assert "active_rides" in dash_data["kpi_cards"]

    # 3. Cross-Tenant Forbidden Enforcement
    cross_res = client.get("/api/v1/uni-admin/dashboard?university_id=99", headers=headers)
    assert cross_res.status_code == 403, f"Expected 403, got {cross_res.status_code}"

    # 4. Scoped Users List
    users_res = client.get("/api/v1/uni-admin/users", headers=headers)
    assert users_res.status_code == 200
    users_data = users_res.json()
    items = users_data if isinstance(users_data, list) else users_data.get("items", [])
    assert len(items) > 0
    for u in items:
        assert u["university_id"] == 1

    # 5. Scoped Riders List
    riders_res = client.get("/api/v1/uni-admin/riders", headers=headers)
    assert riders_res.status_code == 200
    riders_data = riders_res.json()
    r_items = riders_data if isinstance(riders_data, list) else riders_data.get("items", [])
    assert len(r_items) > 0

    # 6. Scoped Rides List
    rides_res = client.get("/api/v1/uni-admin/rides", headers=headers)
    assert rides_res.status_code == 200

    # 7. Campus Profile
    campus_res = client.get("/api/v1/uni-admin/campus", headers=headers)
    assert campus_res.status_code == 200
    campus_data = campus_res.json()
    assert "Daffodil" in campus_data["university_name"]
    assert campus_data["university_slug"].lower() == "diu"

    # 8. Broadcast Announcement
    announce_res = client.post(
        "/api/v1/uni-admin/announcements",
        headers=headers,
        json={
            "title": "Automated Test Notice",
            "content": "Helmet check mandatory at Gate 1.",
            "target_audience": "all"
        }
    )
    assert announce_res.status_code in (200, 201)

    # 9. Campus Settings
    settings_res = client.put(
        "/api/v1/uni-admin/settings",
        headers=headers,
        json={
            "operating_hours_start": "07:00",
            "operating_hours_end": "21:30",
            "max_fare_cap": 80,
            "helmet_mandatory": True
        }
    )
    assert settings_res.status_code == 200
