from app.api.v1.endpoints.health import router as health_router
from app.api.v1.endpoints.universities import router as universities_router
from app.api.v1.endpoints.auth import router as auth_router
from app.api.v1.endpoints.admin import router as admin_router
from app.api.v1.endpoints.users import router as users_router
from app.api.v1.endpoints.motorcycles import router as motorcycles_router
from app.api.v1.endpoints.rides import router as rides_router
from app.api.v1.endpoints.ride_requests import router as ride_requests_router
from app.api.v1.endpoints.notifications import router as notifications_router
from app.api.v1.endpoints.reviews import router as reviews_router

__all__ = [
    "health_router",
    "universities_router",
    "auth_router",
    "admin_router",
    "users_router",
    "motorcycles_router",
    "rides_router",
    "ride_requests_router",
    "notifications_router",
    "reviews_router",
]




