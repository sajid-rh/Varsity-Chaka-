from datetime import datetime
from typing import Optional, TYPE_CHECKING
from sqlalchemy import String, DateTime, Integer, Float, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

if TYPE_CHECKING:
    from app.models.university import University


class UniversityBilling(Base):
    """
    University SaaS Subscription & Invoice Ledger.
    Tracks platform licensing fees, monthly/yearly plans, and payments from universities.
    """
    __tablename__ = "university_billings"

    id: Mapped[int] = mapped_column(primary_key=True, index=True, autoincrement=True)
    university_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("universities.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    invoice_no: Mapped[str] = mapped_column(String(50), unique=True, nullable=False, index=True)
    plan_name: Mapped[str] = mapped_column(String(50), nullable=False, default="Standard")
    billing_cycle: Mapped[str] = mapped_column(String(20), nullable=False, default="Monthly")
    amount_bdt: Mapped[float] = mapped_column(Float, nullable=False, default=15000.0)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="Pending", index=True)
    payment_method: Mapped[Optional[str]] = mapped_column(String(50), nullable=True, default="Bank Transfer")
    due_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    paid_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    university: Mapped["University"] = relationship("University", foreign_keys=[university_id])
