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
    AdminUniversityListItem,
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

