from app.schemas.common import HealthResponse, MessageResponse
from app.schemas.university import UniversityBase, UniversityCreate, UniversityResponse
from app.schemas.user import (
    UserBase,
    UserRegister,
    UserLogin,
    VerifyEmailRequest,
    ResendVerificationRequest,
    UserResponse,
    TokenResponse,
    RegisterResponse,
)
from app.schemas.admin import (
    AdminLogin,
    AdminDashboardStats,
    AdminUserListItem,
    AdminUniversityListItem,
)

__all__ = [
    "HealthResponse",
    "MessageResponse",
    "UniversityBase",
    "UniversityCreate",
    "UniversityResponse",
    "UserBase",
    "UserRegister",
    "UserLogin",
    "VerifyEmailRequest",
    "ResendVerificationRequest",
    "UserResponse",
    "TokenResponse",
    "RegisterResponse",
    "AdminLogin",
    "AdminDashboardStats",
    "AdminUserListItem",
    "AdminUniversityListItem",
]



