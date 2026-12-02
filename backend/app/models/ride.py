from datetime import datetime
from typing import Optional, List, TYPE_CHECKING
from sqlalchemy import String, Boolean, DateTime, Integer, ForeignKey, func, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.motorcycle import Motorcycle
    from app.models.university import University
    from app.models.ride_request import RideRequest


class Ride(Base):
    """
    Motorcycle Ride offer model.
    STRICT 1:1 motorcycle capacity (available_seats is strictly 1).
    Fuel fare-sharing contribution (BDT).
    """
    __tablename__ = "rides"

    id: Mapped[int] = mapped_column(primary_key=True, index=True, autoincrement=True)
    rider_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    motorcycle_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("motorcycles.id", ondelete="SET NULL"), nullable=True)
    university_id: Mapped[int] = mapped_column(Integer, ForeignKey("universities.id", ondelete="CASCADE"), nullable=False, index=True)

    # Route & Campus Corridor
    origin: Mapped[str] = mapped_column(String(150), nullable=False)
    destination: Mapped[str] = mapped_column(String(150), nullable=False)
    corridor: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    departure_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)

    # 1:1 Motorcycle Capacity & Fuel Fare Sharing Contribution
    available_seats: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    contribution_bdt: Mapped[int] = mapped_column(Integer, nullable=False)
    helmet_provided: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Status: 'active', 'booked', 'in_progress', 'completed', 'cancelled'
    status: Mapped[str] = mapped_column(String(30), default="active", nullable=False, index=True)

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

    rider: Mapped["User"] = relationship("User", foreign_keys=[rider_id])
    motorcycle: Mapped[Optional["Motorcycle"]] = relationship("Motorcycle")
    university: Mapped["University"] = relationship("University")
    requests: Mapped[List["RideRequest"]] = relationship("RideRequest", back_populates="ride", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Ride(id={self.id}, rider_id={self.rider_id}, corridor='{self.corridor}', status='{self.status}')>"

