import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from app.main import app
from app.db.session import SessionLocal
from app.models.user import User, UserRole
from app.models.university import University
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.core.security import create_access_token

client = TestClient(app)


@pytest.fixture
def super_admin_token():
    db = SessionLocal()
    admin = db.query(User).filter(User.role == UserRole.SUPER_ADMIN).first()
    if not admin:
        uni = db.query(University).filter(University.id == 1).first()
        admin = User(
            full_name="Phase B Super Admin",
            email="phaseb_admin@diu.edu.bd",
            password_hash="testhash",
            role=UserRole.SUPER_ADMIN,
            is_active=True,
            is_email_verified=True,
            university_id=uni.id if uni else 1,
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)
    token = create_access_token(str(admin.id))
    db.close()
    return token


def test_phase_b_module_1_rides_api(super_admin_token):
    headers = {"Authorization": f"Bearer {super_admin_token}"}

    # 1. List rides
    resp = client.get("/api/v1/admin/rides", headers=headers)
    assert resp.status_code == 200
    data = resp.json()
    assert "rides" in data
    assert "total" in data
    assert isinstance(data["rides"], list)

    # 2. Matching overview
    resp_match = client.get("/api/v1/admin/matching/overview", headers=headers)
    assert resp_match.status_code == 200
    m_data = resp_match.json()
    assert "total_active_rides" in m_data
    assert "match_success_rate" in m_data
    assert "top_corridors" in m_data

    # 3. Matching requests
    resp_reqs = client.get("/api/v1/admin/matching/requests", headers=headers)
    assert resp_reqs.status_code == 200
    r_data = resp_reqs.json()
    assert "requests" in r_data

    # 4. Ride Detail
    ride_id = data["rides"][0]["id"]
    resp_detail = client.get(f"/api/v1/admin/rides/{ride_id}", headers=headers)
    assert resp_detail.status_code == 200
    d_data = resp_detail.json()
    assert d_data["id"] == ride_id
    assert "rider" in d_data

    # 5. Administrative Ride Cancel on an isolated test ride
    db = SessionLocal()
    test_ride = Ride(
        rider_id=708,
        motorcycle_id=202,
        university_id=1,
        origin="Test Origin",
        destination="Test Dest",
        corridor="Test Corridor",
        departure_time=datetime.now(timezone.utc),
        available_seats=1,
        contribution_bdt=50.0,
        status="in_progress",
    )
    db.add(test_ride)
    db.commit()
    db.refresh(test_ride)
    t_id = test_ride.id
    db.close()

    cancel_resp = client.post(
        f"/api/v1/admin/rides/{t_id}/cancel",
        headers=headers,
        json={"reason": "Automated Test Cancellation", "notify_users": False}
    )
    assert cancel_resp.status_code == 200
    c_data = cancel_resp.json()
    assert c_data["status"] == "cancelled"

    # Cleanup test ride
    db = SessionLocal()
    r_cleanup = db.get(Ride, t_id)
    if r_cleanup:
        db.delete(r_cleanup)
        db.commit()
    db.close()


def test_phase_b_module_2_communication_api(super_admin_token):
    headers = {"Authorization": f"Bearer {super_admin_token}"}

    # 1. List notifications
    resp = client.get("/api/v1/admin/notifications", headers=headers)
    assert resp.status_code == 200
    data = resp.json()
    assert "notifications" in data

    # 2. Broadcast notification
    broadcast_payload = {
        "title": "Phase B Verification Alert",
        "message": "Automated system test notification for commuter safety audit.",
        "notification_type": "safety",
        "target_audience": "students",
        "university_id": 1,
    }
    b_resp = client.post("/api/v1/admin/notifications/broadcast", headers=headers, json=broadcast_payload)
    assert b_resp.status_code == 200
    b_data = b_resp.json()
    assert b_data["delivered_count"] > 0
    assert "Successfully queued and delivered" in b_data["message"]

    # 3. Create announcement
    ann_payload = {
        "title": "Phase B Corridor Policy Update",
        "content": "Ashulia corridor peer rides operate under 100% verified fuel cost sharing.",
        "category": "policy",
        "university_id": 1,
    }
    ann_resp = client.post("/api/v1/admin/announcements", headers=headers, json=ann_payload)
    assert ann_resp.status_code == 201
    ann_data = ann_resp.json()
    assert ann_data["title"] == ann_payload["title"]
    ann_id = ann_data["id"]

    # 4. List announcements
    list_ann = client.get("/api/v1/admin/announcements", headers=headers)
    assert list_ann.status_code == 200
    assert any(a["id"] == ann_id for a in list_ann.json())

    # 5. Delete announcement
    del_resp = client.delete(f"/api/v1/admin/announcements/{ann_id}", headers=headers)
    assert del_resp.status_code == 200


def test_phase_b_module_3_finance_promotions_api(super_admin_token):
    headers = {"Authorization": f"Bearer {super_admin_token}"}

    # 1. Finance overview
    resp = client.get("/api/v1/admin/finance/overview", headers=headers)
    assert resp.status_code == 200
    data = resp.json()
    assert "total_fuel_contributions_bdt" in data
    assert "mfs_gateways" in data
    assert data["platform_fee_retained_bdt"] == 0.0

    # 2. Finance transactions
    resp_tx = client.get("/api/v1/admin/finance/transactions", headers=headers)
    assert resp_tx.status_code == 200
    tx_data = resp_tx.json()
    assert "transactions" in tx_data

    # 3. Promotions list
    resp_promo = client.get("/api/v1/admin/promotions", headers=headers)
    assert resp_promo.status_code == 200
    promos = resp_promo.json()
    assert isinstance(promos, list)

    # 4. Create promotion
    code = f"TESTB{int(datetime.now().timestamp())}"[:15]
    create_p = {
        "code": code,
        "description": "Automated Phase B Discount Test",
        "discount_bdt": 25.0,
        "valid_until": "Dec 31, 2026",
        "max_uses": 50,
    }
    cp_resp = client.post("/api/v1/admin/promotions", headers=headers, json=create_p)
    assert cp_resp.status_code == 201

    # 5. Toggle promotion status
    t_resp = client.patch(f"/api/v1/admin/promotions/{code}/status?is_active=false", headers=headers)
    assert t_resp.status_code == 200

    # 6. Delete promotion
    d_resp = client.delete(f"/api/v1/admin/promotions/{code}", headers=headers)
    assert d_resp.status_code == 200


def test_phase_b_module_4_analytics_reports_api(super_admin_token):
    headers = {"Authorization": f"Bearer {super_admin_token}"}

    # 1. Analytics overview with date range
    for r in ["7d", "30d", "90d", "all"]:
        resp = client.get(f"/api/v1/admin/analytics/overview?range={r}", headers=headers)
        assert resp.status_code == 200
        data = resp.json()
        assert "total_users" in data
        assert "user_growth" in data
        assert "completion_rate" in data

    # 2. University analytics
    u_resp = client.get("/api/v1/admin/analytics/universities", headers=headers)
    assert u_resp.status_code == 200
    u_data = u_resp.json()
    assert isinstance(u_data, list)
    assert len(u_data) > 0

    # 3. CSV Export
    for r_type in ["rides", "users", "universities", "finance"]:
        csv_resp = client.get(f"/api/v1/admin/analytics/export?report_type={r_type}&range=all", headers=headers)
        assert csv_resp.status_code == 200
        assert "text/csv" in csv_resp.headers["Content-Type"]
        content = csv_resp.text
        assert len(content) > 50  # Must contain real header & rows
