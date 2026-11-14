import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.api.deps import get_current_user
from app.api.v1.endpoints.auth import build_user_response
from app.core.security import verify_password, get_password_hash
from app.db.session import get_db
from app.models.user import User, UserRole
from app.models.motorcycle import Motorcycle
from app.models.notification import Notification
from app.schemas.user import (
    UserResponse,
    UserProfileUpdate,
    RiderApplyRequest,
    PasswordChangeRequest,
)
from app.schemas.common import MessageResponse

logger = logging.getLogger("varsity_chaka.users_endpoint")
router = APIRouter()


@router.get("/profile", response_model=UserResponse, summary="Get Current User Profile")
def get_user_profile(
    current_user: User = Depends(get_current_user),
):
    """Returns the full profile of the authenticated student/admin user."""
    return build_user_response(current_user)


@router.put("/profile", response_model=UserResponse, summary="Update User Profile")
def update_user_profile(
    profile_in: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allows student to update non-credential profile details."""
    if profile_in.full_name is not None:
        current_user.full_name = profile_in.full_name.strip()
    if profile_in.phone is not None:
        current_user.phone = profile_in.phone.strip()
    if profile_in.department is not None:
        current_user.department = profile_in.department.strip()
    if profile_in.batch is not None:
        current_user.batch = profile_in.batch.strip()
    if profile_in.bio is not None:
        current_user.bio = profile_in.bio.strip()
    if profile_in.emergency_contact_name is not None:
        current_user.emergency_contact_name = profile_in.emergency_contact_name.strip()
    if profile_in.emergency_contact_phone is not None:
        current_user.emergency_contact_phone = profile_in.emergency_contact_phone.strip()
    if profile_in.gender is not None:
        current_user.gender = profile_in.gender.strip()
    if profile_in.profile_photo is not None:
        current_user.profile_photo = profile_in.profile_photo

    db.commit()
    db.refresh(current_user)
    return build_user_response(current_user)


@router.post("/change-password", response_model=MessageResponse, summary="Change Password")
def change_password(
    pwd_in: PasswordChangeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allows user to change their account password securely."""
    if not verify_password(pwd_in.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password does not match.",
        )
    if len(pwd_in.new_password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be at least 8 characters long.",
        )

    current_user.password_hash = get_password_hash(pwd_in.new_password)
    db.commit()
    return MessageResponse(message="Password changed successfully.")


@router.post("/apply-rider", response_model=UserResponse, summary="Apply for Rider Status")
def apply_for_rider_status(
    app_in: RiderApplyRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Submits application for BRTA motorcycle rider vetting.
    Automatically provisions motorcycle record and sets status to 'approved' for demo/pilot.
    """
    current_user.driving_license_number = app_in.driving_license_number.strip()
    current_user.driving_license_expiry = app_in.driving_license_expiry.strip()
    current_user.rider_verification_status = "approved"
    current_user.is_rider = True

    # Register motorcycle
    # If user has an existing active motorcycle, unmark it
    existing_bikes = db.scalars(select(Motorcycle).where(Motorcycle.user_id == current_user.id)).all()
    for b in existing_bikes:
        b.is_active = False

    new_bike = Motorcycle(
        user_id=current_user.id,
        brand=app_in.motorcycle_brand.strip(),
        model=app_in.motorcycle_model.strip(),
        license_plate=app_in.license_plate.strip().upper(),
        color=app_in.motorcycle_color.strip(),
        cc=app_in.motorcycle_cc or 150,
        is_active=True,
        is_verified=True,
    )
    db.add(new_bike)

    # In-app notification
    notification = Notification(
        user_id=current_user.id,
        title="Rider Application Approved",
        message=f"Congratulations {current_user.full_name}! Your rider verification for {app_in.motorcycle_brand} {app_in.motorcycle_model} has been approved. You can now offer rides on campus corridors.",
        type="verification",
        link="#/offer-ride",
    )
    db.add(notification)

    db.commit()
    db.refresh(current_user)
    return build_user_response(current_user)

