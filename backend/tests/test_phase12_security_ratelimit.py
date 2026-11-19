import os
from fastapi.testclient import TestClient
from app.main import app
from app.core.rate_limit import limiter

client = TestClient(app)


def test_auth_rate_limiting_enforcement():
    os.environ["ENABLE_TEST_RATE_LIMIT"] = "1"
    try:
        limiter.reset()

        # 1. Hit /api/v1/auth/forgot-password up to the limit (10 allowed)
        for i in range(10):
            res = client.post(
                "/api/v1/auth/forgot-password",
                json={"email": f"test.spam.{i}@diu.edu.bd"},
            )
            assert res.status_code == 200

        # 2. 11th request MUST be rejected with HTTP 429
        res_blocked = client.post(
            "/api/v1/auth/forgot-password",
            json={"email": "test.spam.overflow@diu.edu.bd"},
        )
        assert res_blocked.status_code == 429
        assert "Too many requests" in res_blocked.json()["detail"]
        assert "retry-after" in res_blocked.headers

        # 3. Clean reset restores access
        limiter.reset()
        res_restored = client.post(
            "/api/v1/auth/forgot-password",
            json={"email": "test.spam.restored@diu.edu.bd"},
        )
        assert res_restored.status_code == 200
    finally:
        os.environ.pop("ENABLE_TEST_RATE_LIMIT", None)

