import logging
from typing import List, Optional
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select, func, or_

from app.core.security import verify_password
from app.models.university import University
from app.models.user import User, UserRole
from app.schemas.admin import (
    AdminLogin,
    AdminDashboardStats,
    AdminUserListItem,
    AdminUniversityListItem,
)

logger = logging.getLogger("varsity_chaka.admin_service")


class AdminService:
    @staticmethod
    def authenticate_admin(db: Session, login_in: AdminLogin) -> User:
        """
        Authenticates an administrator using username or email and password.
        Rejects invalid credentials, inactive accounts, and non-admin users.
        """
        identifier = login_in.username_or_email.strip().lower()

        # Look up by username or email
        query = select(User).where(
            or_(
                func.lower(User.username) == identifier,
                func.lower(User.email) == identifier
            )
        )
        user = db.scalars(query).first()

        if not user or not verify_password(login_in.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid administrator credentials.",
                headers={"WWW-Authenticate": "Bearer"},
            )

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This administrator account has been deactivated."
            )

        # Ensure user has administrative privileges
        allowed_roles = (UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.UNIVERSITY_ADMIN)
        if user.role not in allowed_roles:
            logger.warning("Non-admin user '%s' attempted to access admin portal.", user.email)
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Administrator privileges required."
            )

        return user

    @staticmethod
    def get_dashboard_stats(db: Session) -> AdminDashboardStats:
        """
        Aggregates real overview metrics from the database for the Admin Dashboard.
        """
        total_users = db.scalar(select(func.count(User.id))) or 0
        total_universities = db.scalar(select(func.count(University.id))) or 0
        verified_users = db.scalar(
            select(func.count(User.id)).where(User.is_email_verified.is_(True))
        ) or 0
        pending_verifications = db.scalar(
            select(func.count(User.id)).where(User.is_email_verified.is_(False))
        ) or 0
        total_riders = db.scalar(
            select(func.count(User.id)).where(User.is_rider.is_(True))
        ) or 0
        active_tenants = db.scalar(
            select(func.count(University.id)).where(University.is_active.is_(True))
        ) or 0

        return AdminDashboardStats(
            total_users=total_users,
            total_universities=total_universities,
            verified_users=verified_users,
            pending_verifications=pending_verifications,
            total_riders=total_riders,
            active_tenants=active_tenants,
        )

    @staticmethod
    def get_users_overview(
        db: Session,
        skip: int = 0,
        limit: int = 100
    ) -> List[AdminUserListItem]:
        """
        Retrieves a list of registered users with university details for the admin table.
        """
        query = (
            select(User)
            .order_by(User.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        users = db.scalars(query).all()

        results = []
        for u in users:
            results.append(
                AdminUserListItem(
                    id=u.id,
                    full_name=u.full_name,
                    username=u.username,
                    email=u.email,
                    student_id=u.student_id,
                    university_id=u.university_id,
                    university_name=u.university.name if u.university else None,
                    university_slug=u.university.slug if u.university else None,
                    role=u.role,
                    is_rider=u.is_rider,
                    is_email_verified=u.is_email_verified,
                    is_active=u.is_active,
                    created_at=u.created_at,
                )
            )
        return results

    @staticmethod
    def get_universities_overview(db: Session) -> List[AdminUniversityListItem]:
        """
        Retrieves universities with live registered user counts.
        """
        universities = db.scalars(
            select(University).order_by(University.name.asc())
        ).all()

        results = []
        for uni in universities:
            user_count = db.scalar(
                select(func.count(User.id)).where(User.university_id == uni.id)
            ) or 0

            results.append(
                AdminUniversityListItem(
                    id=uni.id,
                    name=uni.name,
                    slug=uni.slug,
                    email_domain=uni.email_domain,
                    logo_url=uni.logo_url,
                    primary_color=uni.primary_color,
                    is_active=uni.is_active,
                    user_count=user_count,
                    created_at=uni.created_at,
                )
            )
        return results

