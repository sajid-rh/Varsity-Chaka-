from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import settings
from app.core.security import create_access_token
from app.core.rate_limit import rate_limit
from app.db.session import get_db
from app.models.user import User, UserRole
from app.schemas.common import MessageResponse
from app.schemas.user import (
    UserRegister,
    UserLogin,
    VerifyEmailRequest,
    ResendVerificationRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    UserResponse,
    TokenResponse,
    RegisterResponse,
)
from app.services.user_service import UserService
from app.services.admin_service import AdminService
from app.schemas.admin import AdminInvitationVerifyResponse, AdminInvitationActivateRequest

router = APIRouter()


def build_user_response(user: User, message: Optional[str] = None) -> UserResponse:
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

    is_verified_val = bool(
        getattr(user, "is_email_verified", False) or
        getattr(user, "student_id_verified", False) or
        (getattr(user, "is_rider", False) and getattr(user, "rider_verification_status", None) == "approved") or
        getattr(user, "role", None) in ("admin", "super_admin", "superadmin", "university_admin")
    )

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
        license_front_url=getattr(user, "license_front_url", None),
        license_back_url=getattr(user, "license_back_url", None),
        student_id_card_url=getattr(user, "student_id_card_url", None),
        nid_card_url=getattr(user, "nid_card_url", None),
        rider_rejection_reason=getattr(user, "rider_rejection_reason", None),
        rider_applied_at=getattr(user, "rider_applied_at", None),
        rider_verified_at=getattr(user, "rider_verified_at", None),
        rider_verified_by_id=getattr(user, "rider_verified_by_id", None),
        rider_verified_by_name=(user.rider_verified_by.full_name if getattr(user, "rider_verified_by", None) else None),
        uni_admin_approved=bool(getattr(user, "uni_admin_approved", False)),
        super_admin_approved=bool(getattr(user, "super_admin_approved", False)),
        uni_admin_verified_at=getattr(user, "uni_admin_verified_at", None),
        super_admin_verified_at=getattr(user, "super_admin_verified_at", None),
        rating_avg=getattr(user, "rating_avg", 5.0),
        rating_count=getattr(user, "rating_count", 0),
        is_email_verified=user.is_email_verified,
        is_verified=is_verified_val,
        is_active=user.is_active,
        must_change_password=getattr(user, "must_change_password", False),
        message=message,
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
    user, _ = UserService.register_user(db, reg_in)
    return RegisterResponse(
        message="Registration successful! We have sent a verification link to your university email address. Please click the link to activate your account.",
        user=build_user_response(user),
        dev_verification_code=None,
    )


@router.post(
    "/verify-email",
    response_model=UserResponse,
    summary="Verify University Email",
    description="Verifies the user account using the single-click URL token or 6-digit verification code.",
    dependencies=[Depends(rate_limit(max_requests=25, window_seconds=60, key_prefix="verify_email"))],
)
def verify_email(
    verify_in: VerifyEmailRequest,
    db: Session = Depends(get_db)
):
    user = UserService.verify_email(
        db,
        email=verify_in.email,
        code=verify_in.code,
        token=verify_in.token
    )
    return build_user_response(user, message="Your email address has been verified successfully. You can now log in.")


@router.get(
    "/verify-email",
    response_model=UserResponse,
    summary="Verify University Email via URL Token",
    description="Validates the token from the Brevo email verification link.",
    dependencies=[Depends(rate_limit(max_requests=25, window_seconds=60, key_prefix="verify_email_get"))],
)
def verify_email_via_link(
    token: str = Query(..., min_length=16, description="Cryptographic token from verification link"),
    email: Optional[str] = Query(None, description="Optional university email address"),
    db: Session = Depends(get_db)
):
    user = UserService.verify_email(db, email=email, token=token)
    return build_user_response(user, message="Your email address has been verified successfully. You can now log in.")


@router.post(
    "/resend-verification",
    response_model=MessageResponse,
    summary="Resend Email Verification Link",
    description="Generates and dispatches a new verification link via Brevo SMTP.",
    dependencies=[Depends(rate_limit(max_requests=5, window_seconds=60, key_prefix="resend"))],
)
def resend_verification(
    resend_in: ResendVerificationRequest,
    db: Session = Depends(get_db)
):
    UserService.resend_verification(db, email=resend_in.email)
    return MessageResponse(
        message="A new verification email has been dispatched. Please check your university inbox and spam folder."
    )


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Authenticate User & Issue Token",
    description="Logs in a verified user with email and password, issuing a signed JWT bearer token.",
    dependencies=[Depends(rate_limit(max_requests=15, window_seconds=60, key_prefix="login"))],
)
def login(
    login_in: UserLogin,
    db: Session = Depends(get_db)
):
    user = UserService.authenticate_user(db, login_in)

    active_mode = None
    if user.role == UserRole.STUDENT:
        if not login_in.role_intent:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please select Passenger or Rider before logging in.",
            )
        active_mode = str(login_in.role_intent).lower().strip()
        if active_mode not in ("passenger", "rider"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid role selected. Allowed: 'passenger' or 'rider'.",
            )
        if active_mode == "rider" and not user.is_rider:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This account is registered as a Passenger. You cannot log in as a Rider. If you want to use the Rider dashboard, please register as a Rider.",
            )
        uni_ok = bool(getattr(user, "uni_admin_approved", False))
        sup_ok = bool(getattr(user, "super_admin_approved", False))

        def _dual_pending_detail(account_label: str) -> str:
            if uni_ok and not sup_ok:
                return f"Your {account_label} account is approved by your University Admin and awaiting Super Admin approval."
            if sup_ok and not uni_ok:
                return f"Your {account_label} account is approved by Super Admin and awaiting University Admin approval."
            return f"Your {account_label} account is pending verification and approval by both your University Admin and Super Admin. You will get access once both approve."

        if active_mode == "rider" and (
            user.rider_verification_status != "approved"
            or not user.student_id_verified
            or not uni_ok
            or not sup_ok
        ):
            if user.rider_verification_status == "rejected":
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=user.rider_rejection_reason or "Your Rider verification was rejected by an administrator.",
                )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=_dual_pending_detail("Rider"),
            )
        if active_mode == "passenger" and not user.is_passenger:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This account is registered as a Rider. You cannot log in as a Passenger. If you want to use the Passenger dashboard, please register as a Passenger.",
            )
        has_docs = bool(getattr(user, "student_id_card_url", None) or getattr(user, "nid_card_url", None))
        if active_mode == "passenger" and (
            user.rider_verification_status in ("pending", "rejected")
            or (
                not user.student_id_verified
                and (has_docs or not uni_ok or not sup_ok)
            )
        ):
            if user.rider_verification_status == "rejected":
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=user.rider_rejection_reason or "Your Passenger verification was rejected by an administrator.",
                )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=_dual_pending_detail("Passenger"),
            )

    extra_claims = {"mode": active_mode} if active_mode else None
    token = create_access_token(subject=user.id, extra_claims=extra_claims)

    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=build_user_response(user),
        active_mode=active_mode or "passenger",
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


@router.post(
    "/forgot-password",
    response_model=MessageResponse,
    summary="Request Password Reset Link",
    description="Generates a single-use password reset token and dispatches reset instructions to university email.",
    dependencies=[Depends(rate_limit(max_requests=10, window_seconds=60, key_prefix="forgot_pw"))],
)
def forgot_password(
    req: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):
    UserService.request_password_reset(db, req.email)
    return MessageResponse(
        message="If an account is associated with this email, a password reset link has been dispatched."
    )


@router.post(
    "/reset-password",
    response_model=MessageResponse,
    summary="Complete Password Reset",
    description="Validates single-use reset token and sets new password.",
)
def reset_password(
    req: ResetPasswordRequest,
    db: Session = Depends(get_db)
):
    UserService.complete_password_reset(db, req.token, req.new_password)
    return MessageResponse(
        message="Your password has been successfully reset. You may now log in with your new credentials."
    )


# Controlled development verification helper
@router.get(
    "/dev/reset-token",
    summary="[Development Only] Get Password Reset Token",
    description="Development helper endpoint to retrieve active password reset token for testing.",
    include_in_schema=settings.ENVIRONMENT == "development",
)
def get_dev_reset_token(
    email: str = Query(..., description="University email address to inspect"),
    db: Session = Depends(get_db)
):
    if settings.ENVIRONMENT != "development" or not settings.DEBUG:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Endpoint not found."
        )

    user = UserService.get_by_email(db, email)
    if not user or not user.reset_password_token:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No active reset token found.")

    return {
        "email": user.email,
        "reset_token": user.reset_password_token,
        "expires_at": user.reset_password_expires_at,
        "environment": "development"
    }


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
    if settings.ENVIRONMENT != "development" or not settings.DEBUG:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Endpoint not found."
        )

    user = UserService.get_by_email(db, email)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User account not found.")

    if user.is_email_verified:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account is already verified."
        )

    now = datetime.now(timezone.utc)
    exp = user.verification_code_expires_at
    if exp:
        if exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)
        if now > exp:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Verification code has expired."
            )

    if not user.verification_code:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No active verification code found for this account."
        )

    return {
        "email": user.email,
        "is_verified": user.is_email_verified,
        "verification_code": user.verification_code,
        "expires_at": user.verification_code_expires_at,
        "environment": "development"
    }


@router.get(
    "/invitations/{token}/verify",
    response_model=AdminInvitationVerifyResponse,
    summary="Verify Invitation Token",
    description="Validates single-use administrative invitation token.",
)
def verify_invitation_token(
    token: str,
    db: Session = Depends(get_db)
):
    return AdminService.verify_invitation_token(db, token=token)


@router.post(
    "/invitations/{token}/activate",
    summary="Activate Administrator Account",
    description="Sets administrator password and activates account using invitation token.",
)
def activate_invitation_account(
    token: str,
    req: AdminInvitationActivateRequest,
    db: Session = Depends(get_db)
):
    return AdminService.activate_invitation(db, token=token, req=req)


