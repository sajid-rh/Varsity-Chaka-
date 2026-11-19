from datetime import datetime
from typing import Optional, TYPE_CHECKING
from sqlalchemy import String, Boolean, DateTime, Integer, ForeignKey, func, text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

if TYPE_CHECKING:
    from app.models.user import User


class Motorcycle(Base):
    """
    Motorcycle Model registered by student riders.
    Ensures safe university vehicle logging and 1:1 ride capacity.
    """
    __tablename__ = "motorcycles"

    id: Mapped[int] = mapped_column(primary_key=True, index=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    brand: Mapped[str] = mapped_column(String(50), nullable=False)
    model: Mapped[str] = mapped_column(String(50), nullable=False)
    license_plate: Mapped[str] = mapped_column(String(50), nullable=False)
    color: Mapped[str] = mapped_column(String(30), nullable=False)
    cc: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    registration_number: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, server_default=text("0"), nullable=False)

    # Document Verification & Audit Columns (Phase 4 — Task 01D-1)
    registration_doc_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    motorcycle_photo_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    rejection_reason: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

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

    user: Mapped["User"] = relationship("User", back_populates="motorcycles")

    def __repr__(self) -> str:
        return f"<Motorcycle(id={self.id}, user_id={self.user_id}, brand='{self.brand}', model='{self.model}')>"

