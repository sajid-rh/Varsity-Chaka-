from app.schemas.common import HealthResponse, MessageResponse
from app.schemas.university import UniversityBase, UniversityCreate, UniversityResponse
from app.schemas.user import (
    UserBase,
    UserRegister,
    UserLogin,
    VerifyEmailRequest,
    ResendVerificationRequest,
    UserProfileUpdate,
    RiderApplyRequest,
    PasswordChangeRequest,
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
from app.schemas.motorcycle import (
    MotorcycleBase,
    MotorcycleCreate,
    MotorcycleUpdate,
    MotorcycleResponse,
)
from app.schemas.ride import (
    RideBase,
    RideCreate,
    RideUpdate,
    RideResponse,
    PublicRiderInfo,
)
from app.schemas.ride_request import (
    RideRequestCreate,
    RideRequestResponse,
    PublicPassengerInfo,
)
from app.schemas.notification import NotificationResponse
from app.schemas.review import ReviewCreate, ReviewResponse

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
    "UserProfileUpdate",
    "RiderApplyRequest",
    "PasswordChangeRequest",
    "UserResponse",
    "TokenResponse",
    "RegisterResponse",
    "AdminLogin",
    "AdminDashboardStats",
    "AdminUserListItem",
    "AdminUniversityListItem",
    "MotorcycleBase",
    "MotorcycleCreate",
    "MotorcycleUpdate",
    "MotorcycleResponse",
    "RideBase",
    "RideCreate",
    "RideUpdate",
    "RideResponse",
    "PublicRiderInfo",
    "RideRequestCreate",
    "RideRequestResponse",
    "PublicPassengerInfo",
    "NotificationResponse",
    "ReviewCreate",
    "ReviewResponse",
]




