from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import settings
from app.core.security import create_access_token
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import MessageResponse
from app.schemas.user import (
    UserRegister,
    UserLogin,
    VerifyEmailRequest,
    ResendVerificationRequest,
    UserResponse,
    TokenResponse,
    RegisterResponse,
)
from app.services.user_service import UserService

router = APIRouter()


def build_user_response(user: User) -> UserResponse:
    """Helper to assemble a clean, safe UserResponse populated with university details and profile completion."""
    uni_name = user.university.name if user.university else None
    uni_slug = user.university.slug if user.university else None

    score = 0
    if getattr(user, "is_email_verified", False):
        score += 20
    if getattr(user, "phone", None):
        score += 20
    if getattr(user, "student_id", None):
        score += 20
    if getattr(user, "emergency_contact_name", None) and getattr(user, "emergency_contact_phone", None):
        score += 20
    if getattr(user, "profile_photo", None) or getattr(user, "bio", None):
        score += 20
    pct = max(20, min(100, score))

    return UserResponse(
        id=user.id,
        university_id=user.university_id,
        university_name=uni_name,
        university_slug=uni_slug,
        full_name=user.full_name,
        username=user.username,
        email=user.email,
        student_id=user.student_id,
        phone=getattr(user, "phone", None),
        department=getattr(user, "department", None),
        batch=getattr(user, "batch", None),
        bio=getattr(user, "bio", None),
        profile_photo=getattr(user, "profile_photo", None),
        emergency_contact_name=getattr(user, "emergency_contact_name", None),
        emergency_contact_phone=getattr(user, "emergency_contact_phone", None),
        gender=getattr(user, "gender", None),
        role=user.role,
        is_rider=user.is_rider,
        is_passenger=user.is_passenger,
        rider_verification_status=getattr(user, "rider_verification_status", "unverified"),
        driving_license_number=getattr(user, "driving_license_number", None),
        driving_license_expiry=getattr(user, "driving_license_expiry", None),
        student_id_verified=getattr(user, "student_id_verified", False),
        rating_avg=getattr(user, "rating_avg", 5.0),
        rating_count=getattr(user, "rating_count", 0),
        is_email_verified=user.is_email_verified,
        is_active=user.is_active,
        profile_completion_percentage=pct,
        created_at=user.created_at,
        updated_at=user.updated_at,
    )


@router.post(
    "/register",
    response_model=RegisterResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register New Student Account",
    description="Registers a student with their institution's email. Validates the email domain against the university's database configuration.",
)
def register(
    reg_in: UserRegister,
    db: Session = Depends(get_db)
):
    user, dev_code = UserService.register_user(db, reg_in)
    return RegisterResponse(
        message="Registration successful! Please verify your university email using the verification code.",
        user=build_user_response(user),
        dev_verification_code=dev_code,
    )


@router.post(
    "/verify-email",
    response_model=UserResponse,
    summary="Verify University Email",
    description="Verifies the user account using the 6-digit verification code.",
)
def verify_email(
    verify_in: VerifyEmailRequest,
    db: Session = Depends(get_db)
):
    user = UserService.verify_email(db, email=verify_in.email, code=verify_in.code)
    return build_user_response(user)


@router.post(
    "/resend-verification",
    response_model=MessageResponse,
    summary="Resend Email Verification Code",
    description="Generates and logs a new verification code for an unverified account.",
)
def resend_verification(
    resend_in: ResendVerificationRequest,
    db: Session = Depends(get_db)
):
    dev_code = UserService.resend_verification(db, email=resend_in.email)
    msg = "A new verification code has been issued."
    if dev_code:
        msg += f" [Dev Mode Code: {dev_code}]"
    return MessageResponse(message=msg)


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Authenticate User & Issue Token",
    description="Logs in a verified user with email and password, issuing a signed JWT bearer token.",
)
def login(
    login_in: UserLogin,
    db: Session = Depends(get_db)
):
    user = UserService.authenticate_user(db, login_in)
    token = create_access_token(subject=user.id)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=build_user_response(user),
    )


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get Current Authenticated User",
    description="Returns the authenticated user's profile and verification status.",
)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return build_user_response(current_user)


@router.post(
    "/logout",
    response_model=MessageResponse,
    summary="Logout User",
    description="Notifies client to invalidate local token.",
)
def logout(
    current_user: User = Depends(get_current_user)
):
    return MessageResponse(
        message=f"Goodbye {current_user.full_name}, you have been successfully logged out."
    )


# Controlled development verification helper
@router.get(
    "/dev/code",
    summary="[Development Only] Get Verification Code",
    description="Development helper endpoint to retrieve the active verification code for testing.",
    include_in_schema=settings.ENVIRONMENT == "development",
)
def get_dev_verification_code(
    email: str = Query(..., description="University email address to inspect"),
    db: Session = Depends(get_db)
):
    if settings.ENVIRONMENT != "development":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Development helper endpoints are disabled in non-development environments."
        )

    user = UserService.get_by_email(db, email)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    return {
        "email": user.email,
        "is_verified": user.is_email_verified,
        "verification_code": user.verification_code,
        "expires_at": user.verification_code_expires_at,
        "environment": "development"
    }

