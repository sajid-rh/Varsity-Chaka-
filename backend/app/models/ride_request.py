from datetime import datetime
from typing import Optional, TYPE_CHECKING
from sqlalchemy import String, DateTime, Integer, ForeignKey, func, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.ride import Ride


class RideRequest(Base):
    """
    Ride Request model from passenger to rider.
    Status transitions: pending -> accepted | declined | cancelled
    """
    __tablename__ = "ride_requests"

    id: Mapped[int] = mapped_column(primary_key=True, index=True, autoincrement=True)
    ride_id: Mapped[int] = mapped_column(Integer, ForeignKey("rides.id", ondelete="CASCADE"), nullable=False, index=True)
    passenger_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    pickup_point: Mapped[str] = mapped_column(String(150), nullable=False)
    note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Status: 'pending', 'accepted', 'confirmed', 'started', 'completed', 'declined', 'cancelled'
    status: Mapped[str] = mapped_column(String(30), default="pending", nullable=False, index=True)

    # Lifecycle Timestamps & Details (Phase 7)
    started_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    cancelled_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    cancellation_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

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

    ride: Mapped["Ride"] = relationship("Ride", back_populates="requests")
    passenger: Mapped["User"] = relationship("User", foreign_keys=[passenger_id])

    def __repr__(self) -> str:
        return f"<RideRequest(id={self.id}, ride_id={self.ride_id}, passenger_id={self.passenger_id}, status='{self.status}')>"

