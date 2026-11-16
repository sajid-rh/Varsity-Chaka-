from datetime import datetime
from typing import Optional, TYPE_CHECKING
from sqlalchemy import String, DateTime, Integer, ForeignKey, func, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.university import University


class ActivityLog(Base):
    """
    Enterprise Platform Activity & Audit Log model.
    Tracks real administrative, mobility, and user events across institutions.
    """
    __tablename__ = "activity_logs"

    id: Mapped[int] = mapped_column(primary_key=True, index=True, autoincrement=True)
    event_type: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    severity: Mapped[str] = mapped_column(String(20), default="info", nullable=False) # info, success, warning, alert
    
    user_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    university_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("universities.id", ondelete="SET NULL"), nullable=True, index=True)
    
    metadata_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        index=True
    )

    user: Mapped[Optional["User"]] = relationship("User")
    university: Mapped[Optional["University"]] = relationship("University")

    def __repr__(self) -> str:
        return f"<ActivityLog(id={self.id}, type='{self.event_type}', title='{self.title}')>"
