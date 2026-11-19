import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.main import app
from app.db.session import SessionLocal
from app.models.user import User
from app.core.security import create_access_token

client = TestClient(app)


@pytest.fixture
def test_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def test_cost_sharing_estimation_and_eta(test_db: Session):
    res = client.get("/api/v1/rides/estimate-cost?origin=Mirpur 10&destination=Daffodil Smart City")
    assert res.status_code == 200
    data = res.json()

    assert data["distance_km"] > 5.0, "Road distance from Mirpur 10 to DIU DSC must be > 5 km"
    assert data["fuel_octane_price_bdt"] > 0
    assert data["mileage_km_per_liter"] > 0
    assert data["fuel_liters_needed"] > 0
    assert data["total_fuel_cost_bdt"] > 0
    assert data["suggested_contribution_bdt"] >= 25
    assert data["commercial_alternative_bdt"] > data["suggested_contribution_bdt"]
    assert data["student_savings_bdt"] > 0
    assert data["eta_minutes"] >= 10
    assert data["currency"] == "BDT"
    assert data["traffic_condition"] in ["Heavy Peak Traffic", "Moderate Campus Traffic", "Fluid Freeflow"]


def test_admin_pricing_configuration_and_dynamic_update(test_db: Session):
    admin = test_db.query(User).filter(User.role.in_(["admin", "super_admin"])).first()
    assert admin is not None
    admin_headers = {"Authorization": f"Bearer {create_access_token(subject=admin.id)}"}

    # 1. Fetch current pricing settings
    get_res = client.get("/api/v1/admin/pricing-settings", headers=admin_headers)
    assert get_res.status_code == 200
    orig_price = get_res.json()["fuel_octane_price_per_liter"]
    assert orig_price > 0

    # 2. Update fuel price to 140.0 BDT
    put_res = client.put(
        "/api/v1/admin/pricing-settings",
        headers=admin_headers,
        json={"fuel_octane_price_per_liter": 140.0, "base_platform_service_fee": 6.0}
    )
    assert put_res.status_code == 200
    assert put_res.json()["fuel_octane_price_per_liter"] == 140.0
    assert put_res.json()["base_platform_service_fee"] == 6.0

    # 3. Verify estimate-cost reflects updated 140.0 price
    est_res = client.get("/api/v1/rides/estimate-cost?origin=Uttara Sector 3&destination=Daffodil Smart City")
    assert est_res.status_code == 200
    assert est_res.json()["fuel_octane_price_bdt"] == 140.0
    assert est_res.json()["platform_maintenance_fee_bdt"] == 6.0

    # Revert back to original price
    client.put(
        "/api/v1/admin/pricing-settings",
        headers=admin_headers,
        json={"fuel_octane_price_per_liter": orig_price, "base_platform_service_fee": 5.0}
    )
