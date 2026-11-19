from datetime import datetime
from typing import Optional, TYPE_CHECKING
from sqlalchemy import String, DateTime, Integer, ForeignKey, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.ride import Ride


class IncidentReport(Base):
    """
    Safety incident, harassment report, or ride dispute logged by commuters.
    """
    __tablename__ = "incident_reports"

    id: Mapped[int] = mapped_column(primary_key=True, index=True, autoincrement=True)
    reporter_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    reported_user_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )
    ride_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("rides.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )
    incident_type: Mapped[str] = mapped_column(String(50), nullable=False) # reckless_driving, harassment, no_show, fare_dispute, sos_alert, other
    severity: Mapped[str] = mapped_column(String(20), default="medium", nullable=False) # low, medium, high, critical
    description: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="open", nullable=False) # open, investigating, resolved, dismissed
    admin_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
    resolved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    reporter: Mapped["User"] = relationship("User", foreign_keys=[reporter_id])
    reported_user: Mapped[Optional["User"]] = relationship("User", foreign_keys=[reported_user_id])
    ride: Mapped[Optional["Ride"]] = relationship("Ride")

    def __repr__(self) -> str:
        return f"<IncidentReport(id={self.id}, type='{self.incident_type}', severity='{self.severity}', status='{self.status}')>"
