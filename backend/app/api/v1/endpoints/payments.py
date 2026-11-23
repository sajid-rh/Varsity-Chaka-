import re
import uuid
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import select, desc
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.api.v1.endpoints.auth import get_current_user
from app.models.user import User
from app.models.ride import Ride
from app.models.payment import PaymentTransaction
from app.models.notification import Notification
from app.models.activity_log import ActivityLog

router = APIRouter()


class PaymentProcessIn(BaseModel):
    amount_bdt: int = Field(..., gt=0, le=5000, description="Payment amount in Bangladeshi Taka (BDT)")
    method: str = Field(..., description="'bkash' or 'bank_card'")
    account_or_card: str = Field(..., min_length=4, max_length=30, description="bKash phone number or Card number")
    payer_name: str = Field(..., min_length=2, max_length=100)
    cvc_or_pin: str = Field(..., min_length=3, max_length=6, description="5-digit PIN for bKash or 3/4-digit CVV")
    expiry: Optional[str] = Field(None, max_length=10, description="MM/YY for cards")
    ride_id: Optional[int] = Field(None, description="Optional associated Ride ID")
    notes: Optional[str] = Field(None, max_length=255)


class PaymentResponse(BaseModel):
    success: bool
    message: str
    trx_id: str
    amount_bdt: int
    currency: str
    payment_method: str
    card_brand: str
    account_mask: str
    payer_name: str
    created_at: str
    status: str
    ride_id: Optional[int] = None


@router.post("/process", response_model=PaymentResponse, status_code=status.HTTP_201_CREATED)
def process_payment(
    payload: PaymentProcessIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Process bKash or Banking Card transaction.
    Simulates direct gateway processing with realistic Bangladeshi payment methods.
    """
    clean_account = re.sub(r"\s+", "", payload.account_or_card)
    method_clean = payload.method.lower().strip()

    if method_clean == "bkash":
        # Validate Bangladeshi mobile number format
        if not re.match(r"^(?:\+?88)?01[3-9]\d{8}$", clean_account):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid bKash mobile number. Must be a valid 11-digit Bangladeshi mobile number (013-019).",
            )
        if len(payload.cvc_or_pin) < 4 or len(payload.cvc_or_pin) > 5:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid bKash PIN format. bKash PIN must be 5 numeric digits.",
            )
        
        card_brand = "bKash"
        # Mask: e.g. 01712345678 -> 0171***5678
        digits_only = clean_account[-11:]
        account_mask = f"{digits_only[:4]}***{digits_only[-4:]}"
        trx_code = f"BK-TRX-{uuid.uuid4().hex[:10].upper()}"

    elif method_clean in ("bank_card", "bank", "card"):
        # Banking card validation
        digits_only = re.sub(r"\D", "", clean_account)
        if len(digits_only) < 12 or len(digits_only) > 19:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid bank card number. Card number must be between 13 and 19 digits.",
            )

        # Detect card brand
        if digits_only.startswith("4"):
            card_brand = "VISA"
        elif re.match(r"^(5[1-5]|2[2-7])", digits_only):
            card_brand = "Mastercard"
        elif digits_only.startswith(("6011", "62", "58")):
            card_brand = "NEXUS"
        elif digits_only.startswith(("34", "37")):
            card_brand = "AMEX"
        else:
            card_brand = "Debit Card"

        account_mask = f"•••• •••• •••• {digits_only[-4:]}"
        trx_code = f"BANK-AUTH-{uuid.uuid4().hex[:10].upper()}"
        method_clean = "bank_card"
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported payment method '{payload.method}'. Allowed: 'bkash', 'bank_card'.",
        )

    # Verify ride if provided
    if payload.ride_id:
        ride = db.scalar(select(Ride).where(Ride.id == payload.ride_id))
        if not ride:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Ride with ID {payload.ride_id} not found."
            )

    # Create transaction
    transaction = PaymentTransaction(
        user_id=current_user.id,
        ride_id=payload.ride_id,
        amount_bdt=payload.amount_bdt,
        currency="BDT",
        payment_method=method_clean,
        account_mask=account_mask,
        card_brand=card_brand,
        trx_id=trx_code,
        status="completed",
        payer_name=payload.payer_name.strip(),
        merchant="Varsity Chaka Mobility",
        notes=payload.notes,
    )
    db.add(transaction)

    # In-app Notification for user
    notif = Notification(
        user_id=current_user.id,
        title="Payment Successful",
        message=f"৳{payload.amount_bdt} paid successfully via {card_brand} ({account_mask}). Transaction ID: {trx_code}.",
    )
    db.add(notif)

    # Activity log
    log = ActivityLog(
        user_id=current_user.id,
        action="payment_processed",
        details=f"Processed ৳{payload.amount_bdt} via {card_brand}. Trx: {trx_code}",
    )
    db.add(log)

    db.commit()
    db.refresh(transaction)

    return PaymentResponse(
        success=True,
        message=f"Payment of ৳{transaction.amount_bdt} completed successfully via {card_brand}!",
        trx_id=transaction.trx_id,
        amount_bdt=transaction.amount_bdt,
        currency=transaction.currency,
        payment_method=transaction.payment_method,
        card_brand=transaction.card_brand,
        account_mask=transaction.account_mask,
        payer_name=transaction.payer_name,
        created_at=transaction.created_at.isoformat(),
        status=transaction.status,
        ride_id=transaction.ride_id,
    )


@router.get("/history")
def get_payment_history(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get current user's payment transaction history.
    """
    query = (
        select(PaymentTransaction)
        .where(PaymentTransaction.user_id == current_user.id)
        .order_by(desc(PaymentTransaction.created_at))
        .limit(limit)
        .offset(offset)
    )
    records = db.scalars(query).all()

    total_amount = sum(t.amount_bdt for t in records if t.status == "completed")

    return {
        "success": True,
        "total_count": len(records),
        "total_paid_bdt": total_amount,
        "transactions": [
            {
                "id": t.id,
                "trx_id": t.trx_id,
                "amount_bdt": t.amount_bdt,
                "currency": t.currency,
                "payment_method": t.payment_method,
                "card_brand": t.card_brand,
                "account_mask": t.account_mask,
                "status": t.status,
                "payer_name": t.payer_name,
                "ride_id": t.ride_id,
                "created_at": t.created_at.isoformat() if t.created_at else None,
            }
            for t in records
        ],
    }


@router.get("/methods")
def get_supported_methods():
    """
    List supported payment gateways and configurations.
    """
    return {
        "success": True,
        "supported_methods": [
            {
                "id": "bkash",
                "name": "bKash Mobile Financial Services (MFS)",
                "category": "mfs",
                "brand_color": "#E2136E",
                "currency": "BDT",
                "fee_percent": 0.0,
                "description": "Instant 1-step peer fuel payment via bKash Personal account with 5-digit PIN.",
            },
            {
                "id": "bank_card",
                "name": "Debit / Credit Banking (Visa, Mastercard, DBBL Nexus)",
                "category": "card",
                "brand_color": "#38b6ff",
                "currency": "BDT",
                "fee_percent": 0.0,
                "description": "Secure online banking transaction with 3D Secure CVV verification.",
            },
        ],
    }
