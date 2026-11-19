"""
Pytest Test Suite Configuration & Database Isolation
Ensures automated test runs operate in a strictly isolated test database,
preventing any mutations, test users, or test universities from polluting
the active development/production database (varsity_chaka.db).
"""
import os
import shutil
from pathlib import Path
import pytest

_TESTS_DIR = Path(__file__).resolve().parent
_BACKEND_DIR = _TESTS_DIR.parent
_ORIGINAL_DB = _BACKEND_DIR / "varsity_chaka.db"
_TEST_ISOLATED_DB = _BACKEND_DIR / "varsity_chaka_test_isolated.db"

# 1. Before any app or settings modules are imported, configure test environment variables
# Copy existing development database into an isolated sandbox test database
if _ORIGINAL_DB.exists():
    shutil.copy2(_ORIGINAL_DB, _TEST_ISOLATED_DB)

os.environ["DATABASE_URL"] = f"sqlite:///{_TEST_ISOLATED_DB.as_posix()}"
os.environ["ENVIRONMENT"] = "development"
os.environ["DEBUG"] = "true"
os.environ["SMS_DRY_RUN"] = "true"


@pytest.fixture(scope="session", autouse=True)
def isolated_test_session():
    """
    Session-level fixture that manages the isolated test database lifecycle.
    """
    yield
    # Cleanup test database copy on session termination
    if _TEST_ISOLATED_DB.exists():
        try:
            _TEST_ISOLATED_DB.unlink()
        except Exception:
            pass

