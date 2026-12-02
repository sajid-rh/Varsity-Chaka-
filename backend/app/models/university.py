from datetime import datetime
from typing import Optional, List, TYPE_CHECKING
from sqlalchemy import String, Boolean, DateTime, Integer, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.admin_invitation import AdminInvitation


class University(Base):
    """
    University / Tenant Model.
    Represents an institution participating in Varsity Chaka.
    Multi-tenant partitioning is keyed by university for verified student isolation.
    """
    __tablename__ = "universities"

    id: Mapped[int] = mapped_column(primary_key=True, index=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(150), unique=True, nullable=False, index=True)
    slug: Mapped[str] = mapped_column(String(50), unique=True, nullable=False, index=True)
    email_domain: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    logo_url: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    primary_color: Mapped[Optional[str]] = mapped_column(String(20), nullable=True, default="#16a34a")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    initial_admin_password: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    
    # Soft Delete / Archival fields
    is_archived: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    archived_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    archived_by_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL", use_alter=True, name="fk_universities_archived_by_id"),
        nullable=True
    )
    archival_reason: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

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

    # Relationships (No cascading deletions: historical users and audit trails are preserved)
    users: Mapped[List["User"]] = relationship("User", back_populates="university", foreign_keys="[User.university_id]")
    admin_invitations: Mapped[List["AdminInvitation"]] = relationship(
        "AdminInvitation", back_populates="university"
    )
    archived_by: Mapped[Optional["User"]] = relationship("User", foreign_keys=[archived_by_id])

    def __repr__(self) -> str:
        return f"<University(id={self.id}, name='{self.name}', slug='{self.slug}', is_archived={self.is_archived})>"

