from datetime import datetime
from typing import Optional, TYPE_CHECKING
from sqlalchemy import String, Integer, DateTime, ForeignKey, Text, Float, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.ride import Ride


class PaymentTransaction(Base):
    """
    Payment transaction model supporting:
    - bKash Mobile Financial Services (MFS)
    - Banking / Card Payments (VISA, Mastercard, DBBL Nexus, etc.)
    """
    __tablename__ = "payment_transactions"

    id: Mapped[int] = mapped_column(primary_key=True, index=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    ride_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("rides.id", ondelete="SET NULL"), nullable=True, index=True)

    # Financial details
    amount_bdt: Mapped[int] = mapped_column(Integer, nullable=False)
    currency: Mapped[str] = mapped_column(String(10), default="BDT", nullable=False)
    
    # Method: 'bkash', 'bank_card', 'nagad', 'rocket'
    payment_method: Mapped[str] = mapped_column(String(30), nullable=False, index=True)
    
    # Masked account or card info (e.g. 0171***5678 or 4242-****-****-4242)
    account_mask: Mapped[str] = mapped_column(String(50), nullable=False)
    
    # Brand: 'bKash', 'VISA', 'Mastercard', 'NEXUS', 'AMEX'
    card_brand: Mapped[str] = mapped_column(String(30), nullable=False)
    
    # Gateway reference / TRX ID (e.g. TRX-BK-9A7F12 or BANK-AUTH-88C19)
    trx_id: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    
    # Status: 'completed', 'pending', 'failed', 'refunded'
    status: Mapped[str] = mapped_column(String(30), default="completed", nullable=False, index=True)
    
    payer_name: Mapped[str] = mapped_column(String(100), nullable=False)
    merchant: Mapped[str] = mapped_column(String(100), default="Varsity Chaka Mobility", nullable=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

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

    user: Mapped["User"] = relationship("User", foreign_keys=[user_id])
    ride: Mapped[Optional["Ride"]] = relationship("Ride", foreign_keys=[ride_id])

    def __repr__(self) -> str:
        return f"<PaymentTransaction(id={self.id}, trx='{self.trx_id}', method='{self.payment_method}', amount=৳{self.amount_bdt}, status='{self.status}')>"
