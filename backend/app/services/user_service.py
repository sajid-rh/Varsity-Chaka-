import logging
from datetime import datetime, timedelta, timezone
from typing import Optional, Tuple
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select, or_, func

from app.core.config import settings
from app.core.security import (
    get_password_hash,
    verify_password,
    generate_verification_code,
)
from app.models.university import University
from app.models.user import User, UserRole
from app.schemas.user import UserRegister, UserLogin

logger = logging.getLogger("varsity_chaka.user_service")


class UserService:
    @staticmethod
    def get_by_id(db: Session, user_id: int) -> Optional[User]:
        return db.get(User, user_id)

    @staticmethod
    def get_by_email(db: Session, email: str) -> Optional[User]:
        query = select(User).where(User.email == email.lower().strip())
        return db.scalars(query).first()

    @staticmethod
    def validate_university_email_domain(email: str, university: University) -> bool:
        """
        Validates that the email domain matches the university's configured email_domain.
        Supports exact domain matches (e.g., student@diu.edu.bd) and subdomains (e.g., student@s.diu.edu.bd).
        Uses dynamic database configuration (NOT hardcoded).
        """
        if not university or not university.email_domain:
            return False
        
        email_clean = email.lower().strip()
        if "@" not in email_clean:
            return False
        
        domain = email_clean.split("@")[-1]
        allowed_domain = university.email_domain.lower().strip()

        return domain == allowed_domain or domain.endswith("." + allowed_domain)

    @staticmethod
    def register_user(db: Session, reg_in: UserRegister) -> Tuple[User, Optional[str]]:
        """
        Registers a new student user.
        1. Checks university existence and active status.
        2. Validates that the email domain matches the university's configured domain.
        3. Checks for duplicate email.
        4. Hashes password securely using bcrypt.
        5. Generates development-mode verification code.
        """
        email_clean = reg_in.email.lower().strip()

        # 1. Fetch university
        university = db.get(University, reg_in.university_id)
        if not university or not university.is_active:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Selected university was not found or is currently inactive."
            )

        # 2. Dynamic University Domain Validation
        if not UserService.validate_university_email_domain(email_clean, university):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"The email '{email_clean}' does not match the configured domain for "
                    f"{university.name} (@{university.email_domain}). "
                    f"Please provide your authorized institutional email."
                )
            )

        # 3. Duplicate email and username checks
        existing_user = UserService.get_by_email(db, email_clean)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"An account with email '{email_clean}' already exists."
            )

        clean_username = None
        if reg_in.username:
            clean_username = reg_in.username.strip().lower()
            existing_user_by_name = db.scalars(
                select(User).where(func.lower(User.username) == clean_username)
            ).first()
            if existing_user_by_name:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"The username '{clean_username}' is already taken."
                )

        # 4. Hash password securely
        hashed_password = get_password_hash(reg_in.password)

        # 5. Generate 6-digit email verification code
        v_code = generate_verification_code()
        expires_at = datetime.now(timezone.utc) + timedelta(
            hours=settings.VERIFICATION_CODE_EXPIRE_HOURS
        )

        user = User(
            university_id=university.id,
            full_name=reg_in.full_name.strip(),
            username=clean_username,
            email=email_clean,
            password_hash=hashed_password,
            student_id=reg_in.student_id.strip() if reg_in.student_id else None,
            role=UserRole.STUDENT,
            is_rider=False,
            is_passenger=True,
            is_email_verified=False,
            verification_code=v_code,
            verification_code_expires_at=expires_at,
            is_active=True,
        )

        db.add(user)
        db.commit()
        db.refresh(user)

        # Log verification code in dev logs
        logger.info(
            "[DEV VERIFICATION CODE] Account: %s | Code: %s | Expires: %s",
            user.email,
            v_code,
            expires_at.isoformat()
        )

        dev_code = v_code if settings.ENVIRONMENT == "development" else None
        return user, dev_code

    @staticmethod
    def verify_email(db: Session, email: str, code: str) -> User:
        """
        Validates the verification code and marks the account as verified.
        """
        email_clean = email.lower().strip()
        user = UserService.get_by_email(db, email_clean)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User account not found."
            )

        if user.is_email_verified:
            return user

        if not user.verification_code or user.verification_code != code.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid verification code. Please check your code and try again."
            )

        now = datetime.now(timezone.utc)
        if user.verification_code_expires_at:
            exp = user.verification_code_expires_at
            if exp.tzinfo is None:
                exp = exp.replace(tzinfo=timezone.utc)
            if now > exp:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Verification code has expired. Please request a new code."
                )

        user.is_email_verified = True
        user.verification_code = None
        user.verification_code_expires_at = None
        db.commit()
        db.refresh(user)

        logger.info("User email verified successfully: %s", user.email)
        return user

    @staticmethod
    def resend_verification(db: Session, email: str) -> Optional[str]:
        """
        Generates a new verification code for unverified accounts.
        """
        email_clean = email.lower().strip()
        user = UserService.get_by_email(db, email_clean)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User account not found."
            )

        if user.is_email_verified:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This account has already been verified."
            )

        v_code = generate_verification_code()
        expires_at = datetime.now(timezone.utc) + timedelta(
            hours=settings.VERIFICATION_CODE_EXPIRE_HOURS
        )

        user.verification_code = v_code
        user.verification_code_expires_at = expires_at
        db.commit()

        logger.info(
            "[DEV RESENT VERIFICATION CODE] Account: %s | Code: %s",
            user.email,
            v_code
        )
        return v_code if settings.ENVIRONMENT == "development" else None

    @staticmethod
    def authenticate_user(db: Session, login_in: UserLogin) -> User:
        """
        Authenticates any platform user (student, rider, passenger, admin)
        with username or email and password.
        Rejects invalid credentials, inactive accounts, and unverified student emails.
        """
        identifier = (login_in.username_or_email or login_in.email or "").strip().lower()
        if not identifier:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username or email is required."
            )

        # Look up by username or email (case-insensitive)
        query = select(User).where(
            or_(
                func.lower(User.email) == identifier,
                func.lower(User.username) == identifier
            )
        )
        user = db.scalars(query).first()

        if not user or not verify_password(login_in.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid username/email or password.",
                headers={"WWW-Authenticate": "Bearer"},
            )

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This user account has been deactivated. Please contact campus support."
            )

        if not user.is_email_verified:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Your university email has not been verified yet. Please complete verification before logging in."
            )

        return user

