import logging
from typing import Optional, List
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Form, File, UploadFile
from sqlalchemy.orm import Session
from sqlalchemy import select, desc, func

from app.api.deps import get_current_user
from app.api.v1.endpoints.auth import build_user_response
from app.core.security import verify_password, get_password_hash
from app.core.storage import (
    read_and_validate_upload,
    save_document,
    delete_document,
    StorageValidationError,
    StorageError,
)
from app.db.session import get_db
from app.models.user import User, UserRole
from app.models.motorcycle import Motorcycle
from app.models.university import University
from app.models.notification import Notification
from app.models.activity_log import ActivityLog
from app.models.user_block import UserBlock
from app.models.saved_route import SavedRoute
from app.schemas.saved_route import SavedRouteCreate, SavedRouteResponse
from app.schemas.user import (
    UserResponse,
    UserProfileUpdate,
    RiderApplyRequest,
    PasswordChangeRequest,
    UserBlockCreate,
    UserBlockItem,
)
from app.schemas.common import MessageResponse
from app.services.user_service import UserService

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
    """Allows student or admin to update profile details including username and profile photo."""
    if profile_in.full_name is not None:
        current_user.full_name = profile_in.full_name.strip()
    if profile_in.username is not None and profile_in.username.strip():
        new_username = profile_in.username.strip().lower()
        if new_username != (current_user.username or "").lower():
            existing = db.scalars(
                select(User).where(func.lower(User.username) == new_username, User.id != current_user.id)
            ).first()
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Username '{new_username}' is already taken.",
                )
            current_user.username = new_username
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
    current_user.must_change_password = False
    db.commit()
    return MessageResponse(message="Password changed successfully.")


@router.post("/apply-rider", response_model=UserResponse, summary="Apply for Rider Status")
async def apply_for_rider_status(
    driving_license_number: str = Form(..., description="Official BRTA Driving License Number"),
    driving_license_expiry: str = Form(..., description="Driving License Expiration Date (YYYY-MM-DD)"),
    motorcycle_brand: str = Form(..., description="Motorcycle manufacturer/brand (e.g. Honda, Yamaha)"),
    motorcycle_model: str = Form(..., description="Motorcycle model (e.g. CB Hornet, FZS V3)"),
    license_plate: str = Form(..., description="Official vehicle license plate (e.g. Dhaka Metro-La 12-3456)"),
    motorcycle_color: str = Form(..., description="Primary color of the motorcycle"),
    motorcycle_cc: Optional[int] = Form(None, description="Engine displacement in CC"),
    registration_number: Optional[str] = Form(None, description="BRTA vehicle registration number"),
    license_front: UploadFile = File(..., description="Scanned photo/image of driving license front side"),
    license_back: UploadFile = File(..., description="Scanned photo/image of driving license back side"),
    student_id_card: UploadFile = File(..., description="Institutional student ID card scan/photo"),
    registration_doc: Optional[UploadFile] = File(None, description="BRTA registration certificate / blue book (optional)"),
    motorcycle_photo: Optional[UploadFile] = File(None, description="Photo of the motorcycle (optional)"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Submits application for BRTA motorcycle rider vetting with genuine verification documents.
    Every new application enters 'pending' status and is strictly gated against automatic approval.
    """
    # 1. Tenant Verification
    if not current_user.university_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is not associated with any university tenant."
        )

    uni = db.get(University, current_user.university_id)
    if not uni or not uni.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User's university tenant is inactive or not found."
        )

    # 2. Prevent duplicate pending applications
    if current_user.rider_verification_status == "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You already have a pending rider verification application under review."
        )

    # 3. Prevent duplicate applications from active approved riders (unless expired and requires renewal)
    if current_user.is_rider and current_user.rider_verification_status == "approved":
        is_license_expired = False
        if current_user.driving_license_expiry:
            try:
                exp_date = datetime.strptime(current_user.driving_license_expiry, "%Y-%m-%d").date()
                if exp_date < datetime.now(timezone.utc).date():
                    is_license_expired = True
            except ValueError:
                pass
        if not is_license_expired:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You are already an approved campus rider. Duplicate applications are not permitted."
            )

    # 4. Form Field Validations
    dl_num = (driving_license_number or "").strip()
    if not dl_num or len(dl_num) < 4:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Driving license number must be at least 4 characters long."
        )

    dl_exp = (driving_license_expiry or "").strip()
    if not dl_exp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Driving license expiry date is required."
        )

    try:
        exp_date = datetime.strptime(dl_exp, "%Y-%m-%d").date()
        if exp_date < datetime.now(timezone.utc).date():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Driving license has expired. An active, unexpired license is required."
            )
    except ValueError:
        pass  # Non-ISO date formats permitted if legacy string, but date check is enforced when parsed

    m_brand = (motorcycle_brand or "").strip()
    if not m_brand or len(m_brand) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Motorcycle brand must be at least 2 characters long."
        )

    m_model = (motorcycle_model or "").strip()
    if not m_model or len(m_model) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Motorcycle model must be at least 2 characters long."
        )

    m_plate = (license_plate or "").strip().upper()
    if not m_plate or len(m_plate) < 3:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="License plate must be at least 3 characters long."
        )

    m_color = (motorcycle_color or "").strip()
    if not m_color or len(m_color) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Motorcycle color must be at least 2 characters long."
        )

    m_reg = (registration_number or "").strip() if registration_number else None

    # 5. Document Content and Signature Validation (Read and validate in memory before writing to disk)
    try:
        content_front, fname_front = await read_and_validate_upload(license_front, "Driving license front")
        content_back, fname_back = await read_and_validate_upload(license_back, "Driving license back")
        content_id, fname_id = await read_and_validate_upload(student_id_card, "Student ID card")

        content_reg = None
        fname_reg = None
        if registration_doc and registration_doc.filename and registration_doc.filename.strip():
            content_reg, fname_reg = await read_and_validate_upload(registration_doc, "Motorcycle registration document")

        content_photo = None
        fname_photo = None
        if motorcycle_photo and motorcycle_photo.filename and motorcycle_photo.filename.strip():
            content_photo, fname_photo = await read_and_validate_upload(motorcycle_photo, "Motorcycle photo")

    except StorageValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    # 6. Atomic File Persistence and Database Transaction Coordination
    saved_files: List[str] = []
    old_files: List[str] = [
        current_user.license_front_url,
        current_user.license_back_url,
        current_user.student_id_card_url,
    ]
    is_resubmission = (current_user.rider_verification_status == "rejected")

    try:
        # Save validated document files with random UUID names
        key_front = save_document(content_front, fname_front, "licenses")
        saved_files.append(key_front)

        key_back = save_document(content_back, fname_back, "licenses")
        saved_files.append(key_back)

        key_id = save_document(content_id, fname_id, "student_ids")
        saved_files.append(key_id)

        key_reg = None
        if content_reg and fname_reg:
            key_reg = save_document(content_reg, fname_reg, "motorcycle_registrations")
            saved_files.append(key_reg)

        key_photo = None
        if content_photo and fname_photo:
            key_photo = save_document(content_photo, fname_photo, "motorcycle_photos")
            saved_files.append(key_photo)

        # Update User Model
        current_user.driving_license_number = dl_num
        current_user.driving_license_expiry = dl_exp
        current_user.license_front_url = key_front
        current_user.license_back_url = key_back
        current_user.student_id_card_url = key_id
        current_user.rider_verification_status = "pending"
        current_user.is_rider = False
        current_user.uni_admin_approved = False
        current_user.super_admin_approved = False
        current_user.uni_admin_verified_at = None
        current_user.uni_admin_verified_by_id = None
        current_user.super_admin_verified_at = None
        current_user.super_admin_verified_by_id = None
        current_user.rider_applied_at = datetime.now(timezone.utc)
        current_user.rider_verified_at = None
        current_user.rider_verified_by_id = None
        current_user.rider_rejection_reason = None

        # Register Primary Motorcycle (Unverified by default)
        existing_bikes = db.scalars(
            select(Motorcycle).where(Motorcycle.user_id == current_user.id)
        ).all()
        for b in existing_bikes:
            b.is_active = False

        new_bike = Motorcycle(
            user_id=current_user.id,
            brand=m_brand,
            model=m_model,
            license_plate=m_plate,
            color=m_color,
            cc=motorcycle_cc or 150,
            registration_number=m_reg,
            registration_doc_url=key_reg,
            motorcycle_photo_url=key_photo,
            is_active=True,
            is_verified=False,  # Newly registered vehicle must remain unverified
        )
        db.add(new_bike)

        # Audit Logging in activity_logs
        event_type = "rider_application_resubmitted" if is_resubmission else "rider_application_submitted"
        log_title = f"Rider Application {'Resubmitted' if is_resubmission else 'Submitted'}: {current_user.full_name}"
        log_desc = (
            f"Student {current_user.full_name} ({current_user.student_id}) "
            f"{'resubmitted' if is_resubmission else 'submitted'} rider verification documents and motorcycle credentials for vetting."
        )
        log = ActivityLog(
            event_type=event_type,
            title=log_title,
            description=log_desc,
            severity="info",
            user_id=current_user.id,
            university_id=current_user.university_id,
        )
        db.add(log)

        # In-app Notification for applicant
        notification = Notification(
            user_id=current_user.id,
            title="Rider Application Submitted",
            message="Your rider verification application and documents have been received and are pending approval from both your University Admin and Super Admin.",
            type="verification",
            link="#/account",
        )
        db.add(notification)

        # Notify both University Admin and Super Admin
        UserService.notify_admins_of_pending_verification(
            db=db,
            user=current_user,
            is_rider=True,
            bike=new_bike,
            is_resubmission=is_resubmission,
            log_activity=False,
            commit=False,
        )

        db.commit()
        db.refresh(current_user)

        # Clean up old superseded files only after successful database commit
        for old_k in old_files:
            if old_k and old_k not in saved_files:
                delete_document(old_k)

    except HTTPException:
        db.rollback()
        for sf in saved_files:
            delete_document(sf)
        raise
    except Exception as exc:
        db.rollback()
        for sf in saved_files:
            delete_document(sf)
        logger.error("Failed to persist rider application: %s", exc, exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database transaction failed during application submission."
        ) from exc

    return build_user_response(
        current_user,
        message="Rider verification application submitted successfully and is pending administrative review."
    )


# =============================================================================
# USER BLOCKING & SAFETY CONTROLS (Phase 6)
# =============================================================================
@router.post("/blocks/{target_user_id}", response_model=UserBlockItem, status_code=status.HTTP_201_CREATED, summary="Block User")
def block_user(
    target_user_id: int,
    block_in: Optional[UserBlockCreate] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Blocks a user. Blocked users are mutually excluded from Smart Matching
    results and trip interactions.
    """
    if current_user.id == target_user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot block your own account."
        )

    target_user = db.get(User, target_user_id)
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Target user not found."
        )

    # Check if already blocked
    existing = db.scalars(
        select(UserBlock).where(
            UserBlock.blocker_id == current_user.id,
            UserBlock.blocked_id == target_user_id,
        )
    ).first()

    if existing:
        return UserBlockItem(
            id=existing.id,
            blocker_id=existing.blocker_id,
            blocked_id=existing.blocked_id,
            reason=existing.reason,
            created_at=existing.created_at,
            blocked_user_name=target_user.full_name,
            blocked_user_email=target_user.email,
        )

    reason_val = block_in.reason.strip() if block_in and block_in.reason else None
    block_obj = UserBlock(
        blocker_id=current_user.id,
        blocked_id=target_user_id,
        reason=reason_val,
    )
    db.add(block_obj)
    db.commit()
    db.refresh(block_obj)

    return UserBlockItem(
        id=block_obj.id,
        blocker_id=block_obj.blocker_id,
        blocked_id=block_obj.blocked_id,
        reason=block_obj.reason,
        created_at=block_obj.created_at,
        blocked_user_name=target_user.full_name,
        blocked_user_email=target_user.email,
    )


@router.delete("/blocks/{target_user_id}", response_model=MessageResponse, summary="Unblock User")
def unblock_user(
    target_user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Unblocks a previously blocked user."""
    block_obj = db.scalars(
        select(UserBlock).where(
            UserBlock.blocker_id == current_user.id,
            UserBlock.blocked_id == target_user_id,
        )
    ).first()

    if not block_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User block record not found."
        )

    db.delete(block_obj)
    db.commit()
    return MessageResponse(message="User has been unblocked successfully.")


@router.get("/blocks", response_model=List[UserBlockItem], summary="List Blocked Users")
def list_blocked_users(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Lists all users blocked by the authenticated user."""
    blocks = db.scalars(
        select(UserBlock).where(UserBlock.blocker_id == current_user.id)
    ).all()

    result = []
    for b in blocks:
        t_user = db.get(User, b.blocked_id)
        result.append(
            UserBlockItem(
                id=b.id,
                blocker_id=b.blocker_id,
                blocked_id=b.blocked_id,
                reason=b.reason,
                created_at=b.created_at,
                blocked_user_name=t_user.full_name if t_user else None,
                blocked_user_email=t_user.email if t_user else None,
            )
        )
    return result


# -------------------------------------------------------------
# SAVED ROUTES (COMMUTER SHORTCUTS)
# -------------------------------------------------------------
@router.get("/saved-routes", response_model=List[SavedRouteResponse], summary="List User Saved Routes")
def list_saved_routes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Returns all saved commute shortcuts for authenticated commuter."""
    routes = db.scalars(
        select(SavedRoute)
        .where(SavedRoute.user_id == current_user.id)
        .order_by(desc(SavedRoute.created_at))
    ).all()
    return routes


@router.post("/saved-routes", response_model=SavedRouteResponse, status_code=status.HTTP_201_CREATED, summary="Add Saved Route")
def create_saved_route(
    req: SavedRouteCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Saves a frequent university commuter corridor shortcut."""
    # Limit to maximum 10 saved routes
    count = db.scalars(
        select(SavedRoute).where(SavedRoute.user_id == current_user.id)
    ).all()
    if len(count) >= 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You can save up to 10 routes. Please remove an existing route first."
        )

    corridor = req.corridor
    if not corridor:
        corridor = f"{req.origin.strip()} - {req.destination.strip()}"

    route = SavedRoute(
        user_id=current_user.id,
        name=req.name.strip(),
        origin=req.origin.strip(),
        destination=req.destination.strip(),
        corridor=corridor,
    )
    db.add(route)
    db.commit()
    db.refresh(route)
    return route


@router.delete("/saved-routes/{route_id}", summary="Delete Saved Route")
def delete_saved_route(
    route_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Removes a saved route shortcut."""
    route = db.get(SavedRoute, route_id)
    if not route or route.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Saved route not found.")

    db.delete(route)
    db.commit()
    return MessageResponse(message="Saved route deleted successfully.")




