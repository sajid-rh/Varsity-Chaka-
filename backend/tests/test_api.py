"""Integration tests for Varsity Chaka Phase 1 API."""
import os
import sys

# Ensure backend root is on Python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["app"] == "Varsity Chaka"
    assert data["status"] == "online"


def test_api_health_direct():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["database"] == "connected"
    assert "timestamp" in data


def test_api_v1_health():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["database"] == "connected"


def test_list_universities():
    response = client.get("/api/v1/universities/")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    slugs = [u["slug"] for u in data]
    assert "diu" in slugs


def test_get_university_by_slug():
    response = client.get("/api/v1/universities/diu")
    assert response.status_code == 200
    data = response.json()
    assert data["slug"] == "diu"
    assert data["name"] == "Daffodil International University"
    assert data["email_domain"] == "diu.edu.bd"
    assert data["is_active"] is True


def test_university_not_found():
    response = client.get("/api/v1/universities/unknown-uni")
    assert response.status_code == 404
    data = response.json()
    assert data["success"] is False
    assert "not found" in data["error"]["message"].lower()


if __name__ == "__main__":
    test_root()
    test_api_health_direct()
    test_api_v1_health()
    test_list_universities()
    test_get_university_by_slug()
    test_university_not_found()
    print("ALL INTEGRATION TESTS PASSED SUCCESSFULLY!")

