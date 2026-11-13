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
    AdminUserDetail,
    AdminUniversityListItem,
    AdminUniversityDetail,
    AdminVerificationSummary,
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

    @staticmethod
    def get_user_by_id(db: Session, user_id: int) -> AdminUserDetail:
        """
        Retrieves detailed profile information for a specific user.
        """
        user = db.get(User, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with ID {user_id} was not found."
            )
        return AdminUserDetail(
            id=user.id,
            full_name=user.full_name,
            username=user.username,
            email=user.email,
            student_id=user.student_id,
            university_id=user.university_id,
            university_name=user.university.name if user.university else None,
            university_slug=user.university.slug if user.university else None,
            role=user.role,
            is_rider=user.is_rider,
            is_passenger=user.is_passenger,
            is_email_verified=user.is_email_verified,
            is_active=user.is_active,
            created_at=user.created_at,
            updated_at=user.updated_at,
        )

    @staticmethod
    def update_user_status(
        db: Session,
        user_id: int,
        is_active: bool,
        current_admin: User
    ) -> AdminUserDetail:
        """
        Activates or suspends a user account.
        Prevents an administrator from deactivating their own active account.
        """
        user = db.get(User, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with ID {user_id} was not found."
            )

        if user.id == current_admin.id and not is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Security protection: You cannot deactivate your own administrative account."
            )

        user.is_active = is_active
        db.add(user)
        db.commit()
        db.refresh(user)

        logger.info(
            "Admin %s updated status of User ID %s to is_active=%s",
            current_admin.email, user_id, is_active
        )
        return AdminService.get_user_by_id(db, user_id)

    @staticmethod
    def update_user_role(
        db: Session,
        user_id: int,
        new_role: str,
        current_admin: User
    ) -> AdminUserDetail:
        """
        Updates a user's role (e.g. student -> admin, admin -> student).
        Prevents an administrator from demoting their own account.
        """
        valid_roles = {
            UserRole.STUDENT,
            UserRole.ADMIN,
            UserRole.UNIVERSITY_ADMIN,
            UserRole.SUPER_ADMIN,
        }
        clean_role = new_role.strip().lower()
        if clean_role not in valid_roles:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid role '{new_role}'. Valid roles are: {', '.join(sorted(valid_roles))}."
            )

        user = db.get(User, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with ID {user_id} was not found."
            )

        if user.id == current_admin.id and clean_role == UserRole.STUDENT:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Security protection: You cannot demote your own administrative account."
            )

        user.role = clean_role
        db.add(user)
        db.commit()
        db.refresh(user)

        logger.info(
            "Admin %s changed role of User ID %s to %s",
            current_admin.email, user_id, clean_role
        )
        return AdminService.get_user_by_id(db, user_id)

    @staticmethod
    def verify_user_email(
        db: Session,
        user_id: int,
        current_admin: User
    ) -> AdminUserDetail:
        """
        Manually verifies a user's institutional email by administrative action.
        """
        user = db.get(User, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with ID {user_id} was not found."
            )

        user.is_email_verified = True
        user.verification_code = None
        user.verification_code_expires_at = None
        db.add(user)
        db.commit()
        db.refresh(user)

        logger.info(
            "Admin %s manually verified email for User ID %s",
            current_admin.email, user_id
        )
        return AdminService.get_user_by_id(db, user_id)

    @staticmethod
    def get_university_detail(db: Session, university_id: int) -> AdminUniversityDetail:
        """
        Retrieves detailed statistics and metadata for a specific university tenant.
        """
        uni = db.get(University, university_id)
        if not uni:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"University with ID {university_id} was not found."
            )

        total_users = db.scalar(
            select(func.count(User.id)).where(User.university_id == uni.id)
        ) or 0
        total_students = db.scalar(
            select(func.count(User.id)).where(
                User.university_id == uni.id,
                User.role == UserRole.STUDENT
            )
        ) or 0
        total_riders = db.scalar(
            select(func.count(User.id)).where(
                User.university_id == uni.id,
                User.is_rider.is_(True)
            )
        ) or 0
        total_verified = db.scalar(
            select(func.count(User.id)).where(
                User.university_id == uni.id,
                User.is_email_verified.is_(True)
            )
        ) or 0

        return AdminUniversityDetail(
            id=uni.id,
            name=uni.name,
            slug=uni.slug,
            email_domain=uni.email_domain,
            logo_url=uni.logo_url,
            primary_color=uni.primary_color,
            is_active=uni.is_active,
            total_users=total_users,
            total_students=total_students,
            total_riders=total_riders,
            total_verified=total_verified,
            created_at=uni.created_at,
        )

    @staticmethod
    def get_verification_summary(db: Session) -> AdminVerificationSummary:
        """
        Aggregates verification lifecycle metrics for the Verification Center.
        """
        total_users = db.scalar(select(func.count(User.id))) or 0
        verified_students = db.scalar(
            select(func.count(User.id)).where(
                User.is_email_verified.is_(True),
                User.role == UserRole.STUDENT
            )
        ) or 0
        pending_email_verifications = db.scalar(
            select(func.count(User.id)).where(User.is_email_verified.is_(False))
        ) or 0
        registered_riders = db.scalar(
            select(func.count(User.id)).where(User.is_rider.is_(True))
        ) or 0

        recent_verified = db.scalars(
            select(User)
            .where(User.is_email_verified.is_(True))
            .order_by(User.created_at.desc())
            .limit(10)
        ).all()

        recent_items = [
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
                is_passenger=u.is_passenger,
                is_email_verified=u.is_email_verified,
                is_active=u.is_active,
                created_at=u.created_at,
            )
            for u in recent_verified
        ]

        return AdminVerificationSummary(
            total_users=total_users,
            verified_students=verified_students,
            pending_email_verifications=pending_email_verifications,
            registered_riders=registered_riders,
            pending_rider_documents=0,
            verified_riders=0,
            recent_verifications=recent_items,
        )


