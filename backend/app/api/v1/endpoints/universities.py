from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.university import UniversityResponse
from app.services.university_service import UniversityService

router = APIRouter()


@router.get(
    "/",
    response_model=List[UniversityResponse],
    summary="List Supported Universities",
    description="Returns all active universities supported by the Varsity Chaka platform.",
)
def list_universities(
    active_only: bool = True,
    db: Session = Depends(get_db)
):
    """Retrieve supported university tenants."""
    return UniversityService.get_all(db, active_only=active_only)


@router.get(
    "/{slug}",
    response_model=UniversityResponse,
    summary="Get University by Slug",
    description="Returns details for a specific university tenant by its unique slug identifier.",
)
def get_university_by_slug(
    slug: str,
    db: Session = Depends(get_db)
):
    """Retrieve a specific university tenant by slug (e.g., 'diu')."""
    university = UniversityService.get_by_slug(db, slug=slug)
    if not university:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"University with slug '{slug}' not found"
        )
    return university

