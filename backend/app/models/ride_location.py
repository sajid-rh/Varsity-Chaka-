from datetime import datetime
from typing import Optional, TYPE_CHECKING
from sqlalchemy import Float, DateTime, Integer, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

if TYPE_CHECKING:
    from app.models.ride import Ride
    from app.models.user import User


class RideLocation(Base):
    """
    Live GPS telemetry log for rides currently in progress.
    Restricted to active trips only.
    """
    __tablename__ = "ride_locations"

    id: Mapped[int] = mapped_column(primary_key=True, index=True, autoincrement=True)
    ride_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("rides.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    rider_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    speed_kmh: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    heading_deg: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    recorded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        index=True
    )

    ride: Mapped["Ride"] = relationship("Ride")
    rider: Mapped["User"] = relationship("User")

    def __repr__(self) -> str:
        return f"<RideLocation(ride_id={self.ride_id}, lat={self.latitude}, lng={self.longitude}, at='{self.recorded_at}')>"
