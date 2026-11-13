from datetime import datetime
from typing import Optional, TYPE_CHECKING
from sqlalchemy import String, Boolean, DateTime, Integer, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

if TYPE_CHECKING:
    from app.models.university import University


class UserRole:
    """System role constants for role-based capabilities."""
    STUDENT = "student"
    ADMIN = "admin"
    UNIVERSITY_ADMIN = "university_admin"
    SUPER_ADMIN = "super_admin"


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

    # Role and capability foundation
    # Default: "student". Students are passenger-capable by default and can later become verified riders
    role: Mapped[str] = mapped_column(String(30), default=UserRole.STUDENT, nullable=False)
    is_rider: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_passenger: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Verification and status
    is_email_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    verification_code: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)
    verification_code_expires_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )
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

    # Relationship to University tenant
    university: Mapped["University"] = relationship("University", back_populates="users")

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email='{self.email}', university_id={self.university_id}, role='{self.role}')>"

