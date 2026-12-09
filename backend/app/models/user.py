from datetime import datetime
from typing import Optional, List, TYPE_CHECKING
from sqlalchemy import String, Boolean, DateTime, Integer, Float, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

if TYPE_CHECKING:
    from app.models.university import University
    from app.models.motorcycle import Motorcycle


class UserRole:
    """System role constants for role-based capabilities."""
    STUDENT = "student"
    ADMIN = "admin"
    UNIVERSITY_ADMIN = "university_admin"
    SUPER_ADMIN = "super_admin"
    ENTERPRISE_ADMIN = "enterprise_admin"


class User(Base):
    """
    User Model for multi-university students and staff.
    Supports single account acting as both passenger and rider.
    Multi-tenant partitioning is linked through university_id.
    """
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True, autoincrement=True)
    university_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("universities.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    full_name: Mapped[str] = mapped_column(String(100), nullable=False)
    username: Mapped[Optional[str]] = mapped_column(String(50), unique=True, nullable=True, index=True)
    email: Mapped[str] = mapped_column(String(150), unique=True, nullable=False, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    student_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True, index=True)

    # Extended Profile Information (Phase 4)
    phone: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    department: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    batch: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    bio: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    profile_photo: Mapped[Optional[str]] = mapped_column(String(2048), nullable=True)
    emergency_contact_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    emergency_contact_phone: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    gender: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)

    # Role and capability foundation
    # Default: "student". Students are passenger-capable by default and can later become verified riders
    role: Mapped[str] = mapped_column(String(30), default=UserRole.STUDENT, nullable=False)
    is_rider: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_passenger: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Rider Verification and Credentials
    rider_verification_status: Mapped[str] = mapped_column(String(20), default="unverified", nullable=False)
    driving_license_number: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    driving_license_expiry: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    student_id_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Document Verification & Audit Columns (Phase 4 — Task 01D-1)
    license_front_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    license_back_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    student_id_card_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    nid_card_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    rider_rejection_reason: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    rider_applied_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    rider_verified_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    rider_verified_by_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL", use_alter=True, name="fk_users_rider_verified_by_id"),
        nullable=True
    )
    uni_admin_approved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    super_admin_approved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    uni_admin_verified_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    uni_admin_verified_by_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL", use_alter=True, name="fk_users_uni_admin_verified_by_id"),
        nullable=True
    )
    super_admin_verified_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    super_admin_verified_by_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL", use_alter=True, name="fk_users_super_admin_verified_by_id"),
        nullable=True
    )

    # Community Ratings & Reviews stats
    rating_avg: Mapped[float] = mapped_column(Float, default=5.0, nullable=False)
    rating_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # Verification and status
    is_email_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    email_verified_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    verification_code: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)
    verification_code_expires_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )
    verification_token_hash: Mapped[Optional[str]] = mapped_column(String(128), nullable=True, index=True)
    verification_token_expires_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )
    # Password Reset (Phase 2)
    reset_password_token: Mapped[Optional[str]] = mapped_column(String(255), nullable=True, index=True)
    reset_password_expires_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )
    must_change_password: Mapped[bool] = mapped_column(Boolean, default=False, server_default="0", nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )

    # Relationships
    university: Mapped["University"] = relationship("University", back_populates="users", foreign_keys=[university_id])
    motorcycles: Mapped[List["Motorcycle"]] = relationship("Motorcycle", back_populates="user", cascade="all, delete-orphan")
    rider_verified_by: Mapped[Optional["User"]] = relationship("User", foreign_keys=[rider_verified_by_id], remote_side="User.id", post_update=True)

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email='{self.email}', university_id={self.university_id}, role='{self.role}')>"


