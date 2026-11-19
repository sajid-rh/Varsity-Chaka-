import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.api.deps import get_current_user
from app.core.storage import (
    read_and_validate_upload,
    save_document,
    delete_document,
    StorageValidationError,
    StorageError,
)
from app.db.session import get_db
from app.models.user import User
from app.models.motorcycle import Motorcycle
from app.models.activity_log import ActivityLog
from app.schemas.motorcycle import (
    MotorcycleCreate,
    MotorcycleUpdate,
    MotorcycleResponse,
)
from app.schemas.common import MessageResponse

logger = logging.getLogger("varsity_chaka.motorcycles_endpoint")
router = APIRouter()


@router.get("", response_model=List[MotorcycleResponse], summary="List User Motorcycles")
def list_motorcycles(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Retrieves all motorcycles registered under the authenticated user."""
    bikes = db.scalars(
        select(Motorcycle)
        .where(Motorcycle.user_id == current_user.id)
        .order_by(Motorcycle.is_active.desc(), Motorcycle.created_at.desc())
    ).all()
    return bikes


@router.post("", response_model=MotorcycleResponse, status_code=status.HTTP_201_CREATED, summary="Add Motorcycle")
def create_motorcycle(
    moto_in: MotorcycleCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Registers a new motorcycle for the user with is_verified defaulting to False."""
    if moto_in.is_active:
        # Deactivate existing active bikes
        existing_active = db.scalars(
            select(Motorcycle).where(
                Motorcycle.user_id == current_user.id,
                Motorcycle.is_active == True,
            )
        ).all()
        for b in existing_active:
            b.is_active = False

    bike = Motorcycle(
        user_id=current_user.id,
        brand=moto_in.brand.strip(),
        model=moto_in.model.strip(),
        license_plate=moto_in.license_plate.strip().upper(),
        color=moto_in.color.strip(),
        cc=moto_in.cc,
        registration_number=moto_in.registration_number.strip() if moto_in.registration_number else None,
        is_active=moto_in.is_active if moto_in.is_active is not None else True,
        is_verified=False,
    )
    db.add(bike)
    db.commit()
    db.refresh(bike)
    return bike


@router.put("/{moto_id}", response_model=MotorcycleResponse, summary="Update Motorcycle")
def update_motorcycle(
    moto_id: int,
    moto_in: MotorcycleUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Updates specifications or active status of a registered motorcycle."""
    bike = db.get(Motorcycle, moto_id)
    if not bike or bike.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Motorcycle not found.")

    if moto_in.brand is not None:
        bike.brand = moto_in.brand.strip()
    if moto_in.model is not None:
        bike.model = moto_in.model.strip()
    if moto_in.license_plate is not None:
        bike.license_plate = moto_in.license_plate.strip().upper()
    if moto_in.color is not None:
        bike.color = moto_in.color.strip()
    if moto_in.cc is not None:
        bike.cc = moto_in.cc
    if moto_in.registration_number is not None:
        bike.registration_number = moto_in.registration_number.strip()

    if moto_in.is_active is True:
        other_bikes = db.scalars(
            select(Motorcycle).where(
                Motorcycle.user_id == current_user.id,
                Motorcycle.id != bike.id,
            )
        ).all()
        for b in other_bikes:
            b.is_active = False
        bike.is_active = True
    elif moto_in.is_active is False:
        bike.is_active = False

    db.commit()
    db.refresh(bike)
    return bike


@router.post("/{moto_id}/activate", response_model=MotorcycleResponse, summary="Set Active Motorcycle")
def activate_motorcycle(
    moto_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Sets the chosen motorcycle as the user's primary/active motorcycle for ride offers."""
    bike = db.get(Motorcycle, moto_id)
    if not bike or bike.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Motorcycle not found.")

    all_bikes = db.scalars(
        select(Motorcycle).where(Motorcycle.user_id == current_user.id)
    ).all()
    for b in all_bikes:
        b.is_active = (b.id == bike.id)

    db.commit()
    db.refresh(bike)
    return bike


@router.delete("/{moto_id}", response_model=MessageResponse, summary="Delete Motorcycle")
def delete_motorcycle(
    moto_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Removes a motorcycle from user's account."""
    bike = db.get(Motorcycle, moto_id)
    if not bike or bike.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Motorcycle not found.")

    db.delete(bike)
    db.commit()
    return MessageResponse(message="Motorcycle deleted successfully.")


@router.post("/{moto_id}/documents", response_model=MotorcycleResponse, summary="Upload Motorcycle Registration Documents")
async def upload_motorcycle_documents(
    moto_id: int,
    registration_doc: UploadFile = File(..., description="BRTA vehicle registration paper / blue book / tax token scan"),
    motorcycle_photo: Optional[UploadFile] = File(None, description="Clear photo of the motorcycle showing plate"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Uploads official BRTA vehicle registration document and optional vehicle photo for rider verification.
    Sets/keeps is_verified = False until reviewed by an administrator.
    """
    bike = db.get(Motorcycle, moto_id)
    if not bike:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Motorcycle not found."
        )

    if bike.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to upload documents for this motorcycle."
        )

    # Validate uploads
    try:
        content_reg, fname_reg = await read_and_validate_upload(
            registration_doc, "Motorcycle registration document"
        )
        content_photo = None
        fname_photo = None
        if motorcycle_photo and motorcycle_photo.filename and motorcycle_photo.filename.strip():
            content_photo, fname_photo = await read_and_validate_upload(
                motorcycle_photo, "Motorcycle photo"
            )
    except StorageValidationError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc)
        )

    saved_files: List[str] = []
    old_files: List[str] = [bike.registration_doc_url, bike.motorcycle_photo_url]

    try:
        key_reg = save_document(content_reg, fname_reg, "motorcycle_registrations")
        saved_files.append(key_reg)

        key_photo = None
        if content_photo and fname_photo:
            key_photo = save_document(content_photo, fname_photo, "motorcycle_photos")
            saved_files.append(key_photo)

        bike.registration_doc_url = key_reg
        if key_photo:
            bike.motorcycle_photo_url = key_photo
        bike.is_verified = False  # Always require administrative review for new/updated documents
        bike.rejection_reason = None

        # Log audit entry
        log = ActivityLog(
            event_type="motorcycle_documents_uploaded",
            title=f"Motorcycle Documents Uploaded: {bike.brand} {bike.model}",
            description=f"Student {current_user.full_name} ({current_user.student_id}) uploaded registration documents for vehicle {bike.license_plate}.",
            severity="info",
            user_id=current_user.id,
            university_id=current_user.university_id,
        )
        db.add(log)

        db.commit()
        db.refresh(bike)

        # Cleanup old files if replacement was successful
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
        logger.error("Failed to persist motorcycle documents: %s", exc, exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database transaction failed during motorcycle document upload."
        ) from exc

    return bike


