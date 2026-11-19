from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, Query, status, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_admin
from app.db.session import get_db
from app.models.user import User
from app.schemas.uni_admin import (
    UniDashboardResponse,
    UniUserCreate,
    UniUserItem,
    UniRiderItem,
    UniRideItem,
    UniCampusOverview,
    UniCampusUpdate,
    UniAnnouncementCreate,
    UniAnnouncementItem,
    UniSafetyIncidentItem,
    UniSafetyResolveRequest,
    UniSettingsData,
    UniSettingsUpdate,
)
from app.services.uni_admin_service import UniAdminService

router = APIRouter()


@router.get(
    "/dashboard",
    response_model=UniDashboardResponse,
    summary="University Command Center Overview Metrics",
    description="Returns aggregate real-time metrics strictly scoped to the authenticated administrator's university tenant.",
)
def get_uni_dashboard(
    current_admin: User = Depends(get_current_admin),
    university_id: Optional[int] = Query(None, description="Optional tenant ID (Super Admins only)"),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_dashboard(db, current_admin, uni_id_param=university_id)


@router.get(
    "/users",
    response_model=List[UniUserItem],
    summary="List University Users & Students",
    description="Returns users belonging strictly to the administrator's university tenant.",
)
def list_uni_users(
    role: Optional[str] = Query(None, description="Filter by role: student, rider, passenger"),
    search: Optional[str] = Query(None, description="Search by name, email, student ID"),
    status: Optional[str] = Query(None, description="Filter by status: active, suspended, verified, pending"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    university_id: Optional[int] = Query(None),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_users(
        db,
        current_admin=current_admin,
        role=role,
        search=search,
        status_filter=status,
        skip=skip,
        limit=limit,
        uni_id_param=university_id,
    )


@router.post(
    "/users",
    response_model=UniUserItem,
    status_code=status.HTTP_201_CREATED,
    summary="Provision New University User",
    description="Creates a new student or commuter record strictly partitioned to the administrator's university.",
)
def create_uni_user(
    user_in: UniUserCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.create_user(db, current_admin=current_admin, user_in=user_in)


@router.patch(
    "/users/{user_id}/status",
    response_model=UniUserItem,
    summary="Activate / Suspend University User",
    description="Toggles the active state of a user within the administrator's tenant.",
)
def update_uni_user_status(
    user_id: int,
    is_active: bool = Query(..., description="Target active status"),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.update_user_status(db, current_admin=current_admin, user_id=user_id, is_active=is_active)


@router.get(
    "/riders",
    response_model=List[UniRiderItem],
    summary="List University Riders & Applications",
    description="Lists campus riders and their verification status for the administrator's tenant.",
)
def list_uni_riders(
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None, description="unverified, pending, approved, rejected"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_riders(
        db,
        current_admin=current_admin,
        search=search,
        status_filter=status,
        skip=skip,
        limit=limit,
    )


@router.post(
    "/riders/{user_id}/verify",
    summary="Approve Campus Rider Application",
    description="Approves a rider's verification and their registered motorcycles.",
)
def verify_rider(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.verify_rider(db, current_admin=current_admin, user_id=user_id)


@router.post(
    "/riders/{user_id}/reject",
    summary="Reject Campus Rider Application",
    description="Rejects a rider's application with a required reason.",
)
def reject_rider(
    user_id: int,
    reason: str = Query("License document unreadable or mismatched credentials", min_length=3),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.reject_rider(db, current_admin=current_admin, user_id=user_id, reason=reason)


@router.get(
    "/rides",
    response_model=List[UniRideItem],
    summary="List University Rides",
    description="Returns live, upcoming, completed, or cancelled rides belonging to the university tenant.",
)
def list_uni_rides(
    status: Optional[str] = Query(None, description="active, booked, in_progress, completed, cancelled"),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_rides(
        db,
        current_admin=current_admin,
        status_filter=status,
        search=search,
        skip=skip,
        limit=limit,
    )


@router.get(
    "/campus",
    response_model=UniCampusOverview,
    summary="Campus Locations & Corridors",
    description="Returns campus locations, academic corridors, and operational routes for this university.",
)
def get_campus_overview(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_campus_overview(db, current_admin=current_admin)


@router.patch(
    "/campus/profile",
    summary="Update University Campus Branding",
    description="Allows University Administrator to customize branding colors and logo.",
)
def update_campus_profile(
    update_in: UniCampusUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.update_campus_profile(db, current_admin=current_admin, update_in=update_in)


@router.get(
    "/safety",
    response_model=List[UniSafetyIncidentItem],
    summary="University Safety & Incident Reports",
    description="Returns incident reports and safety disputes concerning commuters of this university.",
)
def list_safety_incidents(
    status: Optional[str] = Query(None, description="open, investigating, resolved, dismissed"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_safety_incidents(
        db,
        current_admin=current_admin,
        status_filter=status,
        skip=skip,
        limit=limit,
    )


@router.post(
    "/safety/{incident_id}/resolve",
    summary="Resolve University Safety Incident",
    description="Marks a safety report as resolved with administrator resolution notes.",
)
def resolve_safety_incident(
    incident_id: int,
    resolve_in: UniSafetyResolveRequest,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.resolve_incident(
        db,
        current_admin=current_admin,
        incident_id=incident_id,
        admin_notes=resolve_in.admin_notes,
    )


@router.get(
    "/announcements",
    response_model=List[UniAnnouncementItem],
    summary="List University Announcements",
    description="Returns active campus broadcasts and shuttle announcements for this university.",
)
def list_announcements(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_announcements(db, current_admin=current_admin)


@router.post(
    "/announcements",
    response_model=UniAnnouncementItem,
    status_code=status.HTTP_201_CREATED,
    summary="Broadcast University Announcement",
    description="Publishes a new campus-wide bulletin or safety notice.",
)
def create_announcement(
    ann_in: UniAnnouncementCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.create_announcement(db, current_admin=current_admin, data=ann_in)


@router.get(
    "/settings",
    response_model=UniSettingsData,
    summary="Get University Tenant Settings",
    description="Retrieves university-specific operational parameters, ride boundaries, and security rules.",
)
def get_uni_settings(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_settings(db, current_admin=current_admin)


@router.put(
    "/settings",
    response_model=UniSettingsData,
    summary="Update University Tenant Settings",
    description="Updates permitted university operational settings.",
)
def update_uni_settings(
    settings_in: UniSettingsUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.update_settings(db, current_admin=current_admin, update_in=settings_in)
