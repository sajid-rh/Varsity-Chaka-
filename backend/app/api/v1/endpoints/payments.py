import re
import uuid
from datetime import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import select, desc, or_
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.api.v1.endpoints.auth import get_current_user
from app.models.user import User
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.payment import PaymentTransaction
from app.models.notification import Notification
from app.models.activity_log import ActivityLog

router = APIRouter()


class PaymentProcessIn(BaseModel):
    amount_bdt: int = Field(..., gt=0, description="Payment amount in Bangladeshi Taka (BDT)")
    method: str = Field(..., description="'bkash' or 'bank_card'")
    account_or_card: str = Field(..., min_length=4, max_length=30, description="bKash phone number or Card number")
    payer_name: str = Field(..., min_length=2, max_length=100)
    cvc_or_pin: str = Field(..., min_length=3, max_length=6, description="5-digit PIN for bKash or 3/4-digit CVV")
    expiry: Optional[str] = Field(None, max_length=10, description="MM/YY for cards")
    ride_id: Optional[int] = Field(None, description="Optional associated Ride ID")
    booking_id: Optional[int] = Field(None, description="Optional associated Ride Request / Booking ID")
    notes: Optional[str] = Field(None, max_length=255)


class PaymentResponse(BaseModel):
    success: bool
    message: str
    trx_id: str
    amount_bdt: int
    platform_fee_bdt: float = 0.0
    rider_earnings_bdt: float = 0.0
    currency: str
    payment_method: str
    card_brand: str
    account_mask: str
    payer_name: str
    created_at: str
    status: str
    ride_id: Optional[int] = None
    booking_id: Optional[int] = None


def compute_commission_split(amount_bdt: int) -> tuple[float, float]:
    """System owner retains 5% of trip fare; remaining 95% goes to the rider."""
    platform_fee = round(float(amount_bdt) * 0.05, 2)
    rider_earnings = round(float(amount_bdt) - platform_fee, 2)
    return platform_fee, rider_earnings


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

    # Verify booking if provided
    ride_id_val = payload.ride_id
    if payload.booking_id:
        req = db.get(RideRequest, payload.booking_id)
        if not req:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Booking / Ride request with ID {payload.booking_id} not found."
            )
        if req.passenger_id != current_user.id and current_user.role not in ("admin", "super_admin"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to pay for this booking."
            )
        # Update booking payment state
        req.payment_status = "paid"
        req.payment_method = method_clean
        req.payment_amount = payload.amount_bdt
        if not ride_id_val:
            ride_id_val = req.ride_id

    # Verify ride if provided
    if ride_id_val:
        ride = db.scalar(select(Ride).where(Ride.id == ride_id_val))
        if not ride:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Ride with ID {ride_id_val} not found."
            )

    platform_fee, rider_earnings = compute_commission_split(payload.amount_bdt)

    # Create transaction
    transaction = PaymentTransaction(
        user_id=current_user.id,
        ride_id=ride_id_val,
        booking_id=payload.booking_id,
        amount_bdt=payload.amount_bdt,
        platform_fee_bdt=platform_fee,
        rider_earnings_bdt=rider_earnings,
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

    # In-app Notification for payer (passenger)
    notif = Notification(
        user_id=current_user.id,
        title="Payment Successful",
        message=f"৳{payload.amount_bdt} paid successfully via {card_brand} ({account_mask}). Transaction ID: {trx_code}.",
        type="payment",
        link="#/my-bookings",
    )
    db.add(notif)

    # In-app Notification for assigned rider
    if ride and ride.rider_id and ride.rider_id != current_user.id:
        rider_notif = Notification(
            user_id=ride.rider_id,
            title="Passenger Paid Fuel Fare",
            message=f"{current_user.full_name} paid ৳{payload.amount_bdt} via {card_brand} for {ride.origin} -> {ride.destination}. Please complete the trip.",
            type="payment",
            link="#/active-trips",
        )
        db.add(rider_notif)

    # Activity log
    log = ActivityLog(
        event_type="payment_processed",
        title="Digital Payment Processed",
        description=f"Processed ৳{payload.amount_bdt} via {card_brand} (Rider: ৳{rider_earnings}, Platform 5%: ৳{platform_fee}). Trx: {trx_code}",
        severity="success",
        user_id=current_user.id,
    )
    db.add(log)

    db.commit()
    db.refresh(transaction)

    return PaymentResponse(
        success=True,
        message=f"Payment of ৳{transaction.amount_bdt} completed successfully via {card_brand}!",
        trx_id=transaction.trx_id,
        amount_bdt=transaction.amount_bdt,
        platform_fee_bdt=platform_fee,
        rider_earnings_bdt=rider_earnings,
        currency=transaction.currency,
        payment_method=transaction.payment_method,
        card_brand=transaction.card_brand,
        account_mask=transaction.account_mask,
        payer_name=transaction.payer_name,
        created_at=transaction.created_at.isoformat(),
        status=transaction.status,
        ride_id=transaction.ride_id,
        booking_id=transaction.booking_id,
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
                "platform_fee_bdt": getattr(t, "platform_fee_bdt", None) if getattr(t, "platform_fee_bdt", None) is not None else round(float(t.amount_bdt) * 0.05, 2),
                "rider_earnings_bdt": getattr(t, "rider_earnings_bdt", None) if getattr(t, "rider_earnings_bdt", None) is not None else round(float(t.amount_bdt) * 0.95, 2),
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
                "id": "cash",
                "name": "Direct Cash on Commute",
                "category": "cash",
                "brand_color": "#16A36A",
                "currency": "BDT",
                "fee_percent": 0.0,
                "description": "Hand exact fuel contribution in cash directly to your verified rider upon arrival at campus destination.",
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


@router.get("/rider-collected", summary="Rider Payment Collected Summary and Transactions")
def get_rider_collected_payments(
    method: Optional[str] = Query(None, description="Filter: 'all', 'bkash', 'bank_card', 'cash'"),
    status_filter: Optional[str] = Query(None, alias="status", description="Filter: 'all', 'completed', 'pending', 'refunded'"),
    start_date: Optional[str] = Query(None, description="Start date ISO or YYYY-MM-DD"),
    end_date: Optional[str] = Query(None, description="End date ISO or YYYY-MM-DD"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Dedicated endpoint for Rider Dashboard: Payment Collected feature.
    Returns:
    - 4 real-time KPI aggregates: total_received, bkash_received, bank_received, cash_received
      (Strictly counting completed, confirmed receipts for the authenticated rider's rides)
    - Paginated transaction history with passenger, route, method, amount, status, timestamps
    """
    is_rider_authorized = (
        bool(current_user.is_rider) or 
        current_user.role in ("rider", "student", "admin", "super_admin")
    )
    if not is_rider_authorized:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access restricted to campus riders."
        )

    # 1. Base query for transactions belonging to rides offered by current_user
    #    OR where cash was received by current_user
    rider_ride_ids_subquery = select(Ride.id).where(Ride.rider_id == current_user.id)
    
    base_filter = or_(
        PaymentTransaction.ride_id.in_(rider_ride_ids_subquery),
        PaymentTransaction.cash_received_by_id == current_user.id
    )

    all_rider_txs = db.scalars(select(PaymentTransaction).where(base_filter)).all()

    # Calculate 4 KPI aggregates (ONLY confirmed completed receipts contribute)
    total_received = 0
    bkash_received = 0
    bank_received = 0
    cash_received = 0

    for t in all_rider_txs:
        if t.status == "completed":
            total_received += t.amount_bdt
            m = (t.payment_method or "").lower()
            if m == "bkash":
                bkash_received += t.amount_bdt
            elif m in ("bank_card", "bank", "card"):
                bank_received += t.amount_bdt
            elif m == "cash":
                cash_received += t.amount_bdt

    # 2. Filtered query for the transaction table
    query = select(PaymentTransaction).where(base_filter)

    if method and method.lower() != "all":
        m_lower = method.lower()
        if m_lower in ("bank", "bank_card", "card"):
            query = query.where(PaymentTransaction.payment_method.in_(["bank_card", "bank", "card"]))
        else:
            query = query.where(PaymentTransaction.payment_method == m_lower)

    if status_filter and status_filter.lower() != "all":
        s_lower = status_filter.lower()
        if s_lower in ("received", "completed"):
            query = query.where(PaymentTransaction.status == "completed")
        elif s_lower in ("pending", "pending_confirmation", "awaiting_cash_confirmation"):
            query = query.where(PaymentTransaction.status.in_(["pending", "awaiting_cash_confirmation"]))
        else:
            query = query.where(PaymentTransaction.status == s_lower)

    if start_date:
        try:
            s_dt = datetime.fromisoformat(start_date)
            query = query.where(PaymentTransaction.created_at >= s_dt)
        except Exception:
            pass

    if end_date:
        try:
            e_dt = datetime.fromisoformat(end_date)
            query = query.where(PaymentTransaction.created_at <= e_dt)
        except Exception:
            pass

    query = query.order_by(desc(PaymentTransaction.created_at))
    
    filtered_all = db.scalars(query).all()
    filtered_count = len(filtered_all)

    paginated_txs = filtered_all[offset: offset + limit]

    transactions_list = []
    for t in paginated_txs:
        passenger_name = t.payer_name
        passenger_phone = None
        if t.user:
            passenger_name = t.user.full_name or t.user.username or passenger_name
            passenger_phone = t.user.phone

        route_str = "Campus Corridor"
        corridor_str = None
        if t.ride:
            route_str = f"{t.ride.origin} → {t.ride.destination}"
            corridor_str = t.ride.corridor

        can_confirm_cash = False
        if t.payment_method == "cash" and t.status != "completed":
            if t.booking and t.booking.status != "cancelled":
                can_confirm_cash = True

        platform_fee_val = getattr(t, "platform_fee_bdt", None)
        if platform_fee_val is None:
            platform_fee_val = round(float(t.amount_bdt or 0) * 0.05, 2)
        rider_earn_val = getattr(t, "rider_earnings_bdt", None)
        if rider_earn_val is None:
            rider_earn_val = round(float(t.amount_bdt or 0) - platform_fee_val, 2)

        transactions_list.append({
            "id": t.id,
            "trx_id": t.trx_id,
            "booking_id": t.booking_id,
            "ride_id": t.ride_id,
            "passenger_name": passenger_name,
            "passenger_phone": passenger_phone,
            "route": route_str,
            "corridor": corridor_str,
            "payment_method": t.payment_method,
            "card_brand": t.card_brand,
            "account_mask": t.account_mask,
            "amount_bdt": t.amount_bdt,
            "platform_fee_bdt": platform_fee_val,
            "rider_earnings_bdt": rider_earn_val,
            "currency": t.currency,
            "status": t.status,
            "created_at": t.created_at.isoformat() if t.created_at else None,
            "confirmed_at": t.confirmed_at.isoformat() if t.confirmed_at else None,
            "can_confirm_cash": can_confirm_cash,
        })

    platform_fee_total = round(float(total_received) * 0.05, 2)
    rider_net_total = round(float(total_received) - platform_fee_total, 2)

    return {
        "success": True,
        "summary": {
            "total_received": total_received,
            "platform_fee_total": platform_fee_total,
            "rider_net_total": rider_net_total,
            "bkash_received": bkash_received,
            "bank_received": bank_received,
            "cash_received": cash_received,
            "completed_count": sum(1 for t in all_rider_txs if t.status == "completed"),
            "pending_count": sum(1 for t in all_rider_txs if t.status in ("pending", "awaiting_cash_confirmation")),
        },
        "total_count": filtered_count,
        "limit": limit,
        "offset": offset,
        "transactions": transactions_list,
    }
