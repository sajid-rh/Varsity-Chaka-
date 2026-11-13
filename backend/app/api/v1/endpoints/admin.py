from typing import List
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_admin
from app.api.v1.endpoints.auth import build_user_response
from app.core.security import create_access_token
from app.db.session import get_db
from app.models.user import User
from app.schemas.admin import (
    AdminLogin,
    AdminDashboardStats,
    AdminUserListItem,
    AdminUserDetail,
    AdminUserStatusUpdate,
    AdminUserRoleUpdate,
    AdminUniversityListItem,
    AdminUniversityDetail,
    AdminVerificationSummary,
)
from app.schemas.user import TokenResponse
from app.services.admin_service import AdminService

router = APIRouter()


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Administrator Login",
    description="Authenticates an administrator using their username or email, returning a signed JWT access token.",
)
def admin_login(
    login_in: AdminLogin,
    db: Session = Depends(get_db)
):
    admin_user = AdminService.authenticate_admin(db, login_in)
    token = create_access_token(subject=admin_user.id)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=build_user_response(admin_user),
    )


@router.get(
    "/dashboard",
    response_model=AdminDashboardStats,
    summary="Admin Dashboard Overview Metrics",
    description="Returns aggregate system metrics (total users, universities, verified accounts, pending verifications).",
)
def get_dashboard_summary(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_dashboard_stats(db)


@router.get(
    "/users",
    response_model=List[AdminUserListItem],
    summary="List Registered Users",
    description="Returns an overview list of registered users with verification status and assigned universities.",
)
def get_users_list(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_users_overview(db, skip=skip, limit=limit)


@router.get(
    "/universities",
    response_model=List[AdminUniversityListItem],
    summary="List Configured Universities",
    description="Returns all university tenants with active user counts.",
)
def get_universities_list(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_universities_overview(db)


@router.get(
    "/users/{user_id}",
    response_model=AdminUserDetail,
    summary="Get User Details",
    description="Fetches full profile, university, and status details for a single user.",
)
def get_user_details(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_user_by_id(db, user_id=user_id)


@router.patch(
    "/users/{user_id}/status",
    response_model=AdminUserDetail,
    summary="Toggle User Active/Suspended Status",
    description="Suspends or reactivates a user account. Cannot deactivate current administrator.",
)
def update_user_status(
    user_id: int,
    status_in: AdminUserStatusUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.update_user_status(
        db,
        user_id=user_id,
        is_active=status_in.is_active,
        current_admin=current_admin
    )


@router.patch(
    "/users/{user_id}/role",
    response_model=AdminUserDetail,
    summary="Update User Role",
    description="Updates role between student, admin, etc. Cannot demote current administrator.",
)
def update_user_role(
    user_id: int,
    role_in: AdminUserRoleUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.update_user_role(
        db,
        user_id=user_id,
        new_role=role_in.role,
        current_admin=current_admin
    )


@router.post(
    "/users/{user_id}/verify-email",
    response_model=AdminUserDetail,
    summary="Manually Verify User Email",
    description="Manually sets email verified to true for an institutional user.",
)
def verify_user_email(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.verify_user_email(
        db,
        user_id=user_id,
        current_admin=current_admin
    )


@router.get(
    "/universities/{university_id}",
    response_model=AdminUniversityDetail,
    summary="Get University Tenant Details",
    description="Fetches comprehensive metadata and metrics for a specific university tenant.",
)
def get_university_details(
    university_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_university_detail(db, university_id=university_id)


@router.get(
    "/verification/summary",
    response_model=AdminVerificationSummary,
    summary="Verification Center Summary",
    description="Returns aggregate verification pipeline statistics and recent verifications.",
)
def get_verification_summary(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_verification_summary(db)


