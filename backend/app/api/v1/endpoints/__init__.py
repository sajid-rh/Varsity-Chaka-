from app.api.v1.endpoints.health import router as health_router
from app.api.v1.endpoints.universities import router as universities_router
from app.api.v1.endpoints.auth import router as auth_router
from app.api.v1.endpoints.admin import router as admin_router

__all__ = ["health_router", "universities_router", "auth_router", "admin_router"]



