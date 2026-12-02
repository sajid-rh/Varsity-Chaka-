import logging
import uuid
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, object_session
from sqlalchemy import select, and_, desc

from app.api.deps import get_current_user
from app.api.v1.endpoints.rides import build_ride_response
from app.db.session import get_db
from app.models.user import User
from app.models.university import University
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.notification import Notification
from app.models.payment import PaymentTransaction
from app.models.activity_log import ActivityLog
from app.models.review import Review
from app.schemas.ride_request import (
    RideRequestCreate,
    RideRequestCancel,
    RiderCounterOfferIn,
    CounterOfferRespondIn,
    RideRequestResponse,
    PublicPassengerInfo,
    CashSelectIn,
    CashConfirmIn,
)
from app.schemas.common import MessageResponse

logger = logging.getLogger("varsity_chaka.ride_requests_endpoint")
router = APIRouter()


def mask_phone_number(phone: Optional[str]) -> Optional[str]:
    """
    Masks phone numbers for privacy protection before authorized confirmation.
    e.g. '01712345678' -> '017****5678'
         '+8801712345678' -> '+88017****5678'
    """
    if not phone:
        return None
    cleaned = str(phone).strip()
    if not cleaned:
        return None
    if len(cleaned) <= 4:
        return "****"
    if len(cleaned) <= 7:
        return cleaned[:2] + "****" + cleaned[-1:]

    if cleaned.startswith("+880"):
        prefix = cleaned[:6]
        suffix = cleaned[-4:]
        masked_len = max(3, len(cleaned) - len(prefix) - len(suffix))
        return prefix + ("*" * masked_len) + suffix

    prefix = cleaned[:3]
    suffix = cleaned[-4:]
    masked_len = max(3, len(cleaned) - len(prefix) - len(suffix))
    return prefix + ("*" * masked_len) + suffix


def should_reveal_passenger_phone(req: RideRequest, current_user: Optional[User]) -> bool:
    """
    Determines whether the requesting user is authorized to view
    the passenger's full unmasked phone number according to trip lifecycle rules:
    1. Authenticated user is the passenger themselves -> Reveal.
    2. Authenticated user is an administrator -> Reveal.
    3. Authenticated user is the offering rider AND trip is in confirmed/active lifecycle state
       ('confirmed', 'started', 'completed') -> Reveal.
    4. In all other cases (e.g. pending, accepted, declined, cancelled, or non-participant) -> Mask.
    """
    if not current_user:
        return False

    # 1. Admin privilege
    if getattr(current_user, "role", None) in ("admin", "super_admin"):
        return True

    # 2. Passenger viewing their own request
    if current_user.id == req.passenger_id:
        return True

    # 3. Offering rider viewing participant contact after trip confirmation
    ride = req.ride
    if ride and current_user.id == ride.rider_id:
        if req.status in ("confirmed", "started", "completed"):
            return True

    return False


def check_has_reviewed(req: RideRequest, current_user: Optional[User]) -> bool:
    if not current_user or req.status != "completed":
        return False
    sess = object_session(req)
    if sess:
        rev = sess.scalars(
            select(Review.id).where(
                Review.ride_id == req.ride_id,
                Review.reviewer_id == current_user.id
            )
        ).first()
        return rev is not None
    return False


def build_request_response(req: RideRequest, current_user: Optional[User] = None) -> RideRequestResponse:
    passenger = req.passenger
    pass_info = None
    if passenger:
        can_reveal = should_reveal_passenger_phone(req, current_user)
        raw_phone = getattr(passenger, "phone", None)
        phone_val = raw_phone if can_reveal else mask_phone_number(raw_phone)

        pass_info = PublicPassengerInfo(
            id=passenger.id,
            full_name=passenger.full_name,
            department=getattr(passenger, "department", None),
            rating_avg=getattr(passenger, "rating_avg", 5.0) or 5.0,
            rating_count=getattr(passenger, "rating_count", 0) or 0,
            student_id_verified=getattr(passenger, "is_email_verified", True),
            profile_photo=getattr(passenger, "profile_photo", None),
            phone=phone_val,
            is_phone_masked=(not can_reveal if raw_phone else False),
        )

    ride_resp = build_ride_response(req.ride) if req.ride else None
    proposed_fare = req.ride.contribution_bdt if req.ride else None
    offered_fare = getattr(req, "offered_fare_bdt", None)
    counter_fare = getattr(req, "rider_counter_fare_bdt", None)
    fuel_amt = getattr(req, "payment_amount", None) or counter_fare or offered_fare or proposed_fare
    platform_fee = round(float(fuel_amt) * 0.05, 2) if fuel_amt is not None else None
    rider_earnings = round(float(fuel_amt) - platform_fee, 2) if (fuel_amt is not None and platform_fee is not None) else None

    return RideRequestResponse(
        id=req.id,
        ride_id=req.ride_id,
        passenger_id=req.passenger_id,
        pickup_point=req.pickup_point,
        note=req.note,
        status=req.status,
        started_at=req.started_at,
        completed_at=req.completed_at,
        cancelled_at=req.cancelled_at,
        cancellation_reason=req.cancellation_reason,
        payment_status=getattr(req, "payment_status", "unpaid") or "unpaid",
        payment_method=getattr(req, "payment_method", None),
        payment_amount=fuel_amt,
        proposed_fare_bdt=proposed_fare,
        offered_fare_bdt=offered_fare,
        rider_counter_fare_bdt=counter_fare,
        fare_negotiation_note=getattr(req, "fare_negotiation_note", None),
        platform_fee_bdt=platform_fee,
        rider_earnings_bdt=rider_earnings,
        cash_confirmed_by_id=getattr(req, "cash_confirmed_by_id", None),
        cash_confirmed_by_name=(req.cash_confirmed_by.full_name if getattr(req, "cash_confirmed_by", None) else None),
        cash_confirmed_at=getattr(req, "cash_confirmed_at", None),
        destination_arrived=bool(getattr(req, "destination_arrived", False)),
        destination_arrived_at=getattr(req, "destination_arrived_at", None),
        has_reviewed=check_has_reviewed(req, current_user),
        created_at=req.created_at,
        updated_at=req.updated_at,
        passenger=pass_info,
        ride=ride_resp,
    )


@router.post("/rides/{ride_id}/request", response_model=RideRequestResponse, status_code=status.HTTP_201_CREATED, summary="Request Seat on a Ride")
def create_ride_request(
    ride_id: int,
    req_in: RideRequestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Submits a booking request from passenger to the motorcycle rider.
    Enforces university community verification and prevents duplicate booking.
    """
    query = select(Ride).where(Ride.id == ride_id)
    if db.bind and db.bind.dialect.name != "sqlite":
        query = query.with_for_update()
    ride = db.scalars(query).first()
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")

    # Multi-University tenant security isolation (Part 5)
    if current_user.role not in ("admin", "super_admin"):
        if ride.university_id != current_user.university_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="University security restriction: You can only request rides within your own university community.",
            )

    uni = db.get(University, ride.university_id)
    if not uni or not uni.is_active or getattr(uni, "is_archived", False):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The university tenant for this ride is inactive or archived. Bookings are not allowed.",
        )

    if current_user.is_rider and not current_user.is_passenger and current_user.role not in ("admin", "super_admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Rider accounts cannot book seats on rides. If you want to commute as a passenger, please register as a Passenger.",
        )

    if ride.rider_id == current_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You cannot book a seat on your own ride.")

    # Seat availability check (Part 4)
    if ride.status != "active" or ride.available_seats < 1:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This ride is full or no longer available.")

    # Prevent duplicate active request from same passenger (Part 4 & Phase 7)
    existing_req = db.scalars(
        select(RideRequest).where(
            RideRequest.ride_id == ride.id,
            RideRequest.passenger_id == current_user.id,
            RideRequest.status.in_(["pending", "accepted", "confirmed", "started"])
        )
    ).first()

    if existing_req:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="You already have an active request for this ride.")

    proposed_rate = int(ride.contribution_bdt or 50)
    offered_fare = req_in.offered_fare_bdt if req_in.offered_fare_bdt is not None else proposed_rate
    if offered_fare < proposed_rate:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Offered fare ৳{offered_fare} cannot be less than the ride's proposed rate of ৳{proposed_rate}.",
        )

    req = RideRequest(
        ride_id=ride.id,
        passenger_id=current_user.id,
        pickup_point=req_in.pickup_point.strip(),
        note=req_in.note.strip() if req_in.note else None,
        status="pending",
        offered_fare_bdt=offered_fare,
        payment_amount=offered_fare,
    )
    db.add(req)

    # Notify Rider
    offer_suffix = f" (Offered ৳{offered_fare} vs proposed ৳{proposed_rate})" if offered_fare > proposed_rate else f" (Fare: ৳{offered_fare})"
    notification = Notification(
        user_id=ride.rider_id,
        title="New Ride Request",
        message=f"{current_user.full_name} requested to join your ride ({ride.corridor}) at {req_in.pickup_point}.{offer_suffix}",
        type="request",
        link="#/passenger-requests",
    )
    db.add(notification)

    db.commit()
    db.refresh(req)
    return build_request_response(req, current_user=current_user)


@router.get("/rides/{ride_id}/my-request", response_model=Optional[RideRequestResponse], summary="Check My Request for Ride")
def get_my_request_for_ride(
    ride_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Checks if the authenticated user has submitted a request for this ride."""
    req = db.scalars(
        select(RideRequest).where(
            RideRequest.ride_id == ride_id,
            RideRequest.passenger_id == current_user.id,
        ).order_by(desc(RideRequest.created_at))
    ).first()
    return build_request_response(req, current_user=current_user) if req else None


@router.get("/rides/{ride_id}/requests", response_model=List[RideRequestResponse], summary="List Requests for a Ride")
def get_ride_requests(
    ride_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allows the offering rider to view all incoming requests for their ride."""
    ride = db.get(Ride, ride_id)
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")
    if ride.rider_id != current_user.id and current_user.role not in ("admin", "super_admin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not own this ride.")

    requests = db.scalars(
        select(RideRequest)
        .where(RideRequest.ride_id == ride.id)
        .order_by(desc(RideRequest.created_at))
    ).all()
    return [build_request_response(r, current_user=current_user) for r in requests]


@router.post("/ride-requests/{request_id}/accept", response_model=RideRequestResponse, summary="Accept Ride Request")
def accept_ride_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Rider accepts a passenger request.
    Strictly reserves 1:1 seat, transitions ride status to 'booked',
    and declines any other competing pending requests.
    Valid transition: PENDING -> ACCEPTED.
    """
    query_req = select(RideRequest).where(RideRequest.id == request_id)
    if db.bind and db.bind.dialect.name != "sqlite":
        query_req = query_req.with_for_update()
    req = db.scalars(query_req).first()
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    query_ride = select(Ride).where(Ride.id == req.ride_id)
    if db.bind and db.bind.dialect.name != "sqlite":
        query_ride = query_ride.with_for_update()
    ride = db.scalars(query_ride).first()
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated ride not found.")

    if current_user.role not in ("admin", "super_admin"):
        if ride.rider_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the offering rider can accept this request.")
        if ride.university_id != current_user.university_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="University community security mismatch.")

    if req.status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot accept ride request in '{req.status}' status. Only pending requests can be accepted."
        )

    if ride.status != "active" or ride.available_seats < 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This ride is no longer active or the seat has already been booked."
        )

    req.status = "accepted"
    ride.available_seats = 0
    ride.status = "booked"

    # Notify accepted passenger
    notif_accept = Notification(
        user_id=req.passenger_id,
        title="Ride Request Accepted!",
        message=f"Your ride request with {current_user.full_name} on corridor '{ride.corridor}' has been accepted! Please confirm your trip to finalize booking.",
        type="request",
        link="#/my-rides",
    )
    db.add(notif_accept)

    # Decline any other pending requests on this ride
    other_requests = db.scalars(
        select(RideRequest).where(
            RideRequest.ride_id == ride.id,
            RideRequest.id != req.id,
            RideRequest.status == "pending"
        )
    ).all()

    for other_r in other_requests:
        other_r.status = "declined"
        notif_declined = Notification(
            user_id=other_r.passenger_id,
            title="Ride Seat Filled",
            message=f"The seat on corridor '{ride.corridor}' was assigned to another student rider.",
            type="request",
            link="#/find-ride",
        )
        db.add(notif_declined)

    db.commit()
    db.refresh(req)
    return build_request_response(req, current_user=current_user)


@router.post("/ride-requests/{request_id}/decline", response_model=RideRequestResponse, summary="Decline Ride Request")
def decline_ride_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Rider declines a passenger request.
    Valid transition: PENDING -> DECLINED.
    """
    req = db.get(RideRequest, request_id)
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    ride = req.ride
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated ride not found.")

    if current_user.role not in ("admin", "super_admin"):
        if ride.rider_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the offering rider can decline this request.")
        if ride.university_id != current_user.university_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="University community security mismatch.")

    if req.status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot decline ride request in '{req.status}' status. Only pending requests can be declined."
        )

    req.status = "declined"

    notif = Notification(
        user_id=req.passenger_id,
        title="Ride Request Declined",
        message=f"Your request for ride on '{ride.corridor}' was declined by the rider.",
        type="request",
        link="#/find-ride",
    )
    db.add(notif)

    db.commit()
    db.refresh(req)
    return build_request_response(req, current_user=current_user)


@router.post("/ride-requests/{request_id}/counter-offer", response_model=RideRequestResponse, summary="Rider Requests Negotiated Counter-Fare")
def counter_offer_ride_request(
    request_id: int,
    payload: RiderCounterOfferIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Allows the rider to ask for an adjusted (usually higher) fare before accepting.
    Sets rider_counter_fare_bdt and payment_amount so passenger can accept or decline in My Bookings.
    """
    req = db.get(RideRequest, request_id)
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    ride = req.ride
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated ride not found.")

    if current_user.role not in ("admin", "super_admin"):
        if ride.rider_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the offering rider can negotiate fare.")
        if ride.university_id != current_user.university_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="University community security mismatch.")

    if req.status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot negotiate fare in '{req.status}' status. Fare can only be negotiated on pending requests.",
        )

    req.rider_counter_fare_bdt = payload.counter_fare_bdt
    req.payment_amount = payload.counter_fare_bdt
    if payload.note and payload.note.strip():
        req.fare_negotiation_note = payload.note.strip()

    proposed_rate = int(ride.contribution_bdt or 50)
    note_text = f" Note: {req.fare_negotiation_note}" if req.fare_negotiation_note else ""
    notif = Notification(
        user_id=req.passenger_id,
        title="Rider Proposed a Counter-Fare",
        message=f"{current_user.full_name} asked for ৳{payload.counter_fare_bdt} (Proposed rate: ৳{proposed_rate}) for '{ride.corridor}'.{note_text}",
        type="request",
        link="#/my-bookings",
    )
    db.add(notif)

    db.commit()
    db.refresh(req)
    return build_request_response(req, current_user=current_user)


@router.post("/ride-requests/{request_id}/respond-counter-offer", response_model=RideRequestResponse, summary="Passenger Responds to Rider Counter-Fare")
def respond_counter_offer(
    request_id: int,
    payload: CounterOfferRespondIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Passenger accepts or declines a rider's counter-fare on a pending request.
    Accepting reserves the seat and transitions the request directly to 'confirmed'.
    Declining cancels the request without blocking seat availability.
    """
    query_req = select(RideRequest).where(RideRequest.id == request_id)
    if db.bind and db.bind.dialect.name != "sqlite":
        query_req = query_req.with_for_update()
    req = db.scalars(query_req).first()
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    query_ride = select(Ride).where(Ride.id == req.ride_id)
    if db.bind and db.bind.dialect.name != "sqlite":
        query_ride = query_ride.with_for_update()
    ride = db.scalars(query_ride).first()
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated ride not found.")

    if req.passenger_id != current_user.id and current_user.role not in ("admin", "super_admin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the requesting passenger can respond to this offer.")

    if req.status != "pending" or req.rider_counter_fare_bdt is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No active rider counter-fare to respond to.",
        )

    agreed_fare = int(req.rider_counter_fare_bdt)
    if payload.accept:
        if ride.status != "active" or ride.available_seats < 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This ride seat is no longer available.",
            )
        req.status = "confirmed"
        req.payment_amount = agreed_fare
        ride.available_seats = 0
        ride.status = "booked"

        notif_rider = Notification(
            user_id=ride.rider_id,
            title="Counter-Fare Accepted & Seat Confirmed",
            message=f"{current_user.full_name} accepted your negotiated fare of ৳{agreed_fare} for '{ride.corridor}'. Ready to start trip!",
            type="request",
            link="#/passenger-requests",
        )
        db.add(notif_rider)

        # Decline other competing pending requests on this ride
        other_requests = db.scalars(
            select(RideRequest).where(
                RideRequest.ride_id == ride.id,
                RideRequest.id != req.id,
                RideRequest.status == "pending",
            )
        ).all()
        for other_r in other_requests:
            other_r.status = "declined"
            db.add(Notification(
                user_id=other_r.passenger_id,
                title="Ride Seat Filled",
                message=f"The seat on corridor '{ride.corridor}' was assigned to another student commuter.",
                type="request",
                link="#/find-ride",
            ))
    else:
        req.status = "cancelled"
        req.cancelled_at = datetime.now(timezone.utc)
        req.cancellation_reason = "Passenger declined rider counter-fare offer."
        db.add(Notification(
            user_id=ride.rider_id,
            title="Counter-Fare Declined",
            message=f"{current_user.full_name} declined the negotiated fare of ৳{agreed_fare} for '{ride.corridor}'.",
            type="request",
            link="#/passenger-requests",
        ))

    db.commit()
    db.refresh(req)
    return build_request_response(req, current_user=current_user)


@router.post("/ride-requests/{request_id}/confirm", response_model=RideRequestResponse, summary="Confirm Accepted Trip (Passenger)")
def confirm_ride_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Passenger confirms the accepted ride request, locking in the booking.
    Valid transition: ACCEPTED -> CONFIRMED.
    """
    req = db.get(RideRequest, request_id)
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    ride = req.ride
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated ride not found.")

    if current_user.role not in ("admin", "super_admin"):
        if req.passenger_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the passenger can confirm this trip.")
        if ride.university_id != current_user.university_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="University community security mismatch.")

    if req.status != "accepted":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot confirm ride request in '{req.status}' status. Only accepted requests can be confirmed."
        )

    req.status = "confirmed"

    # Notify rider that passenger has confirmed
    notif = Notification(
        user_id=ride.rider_id,
        title="Passenger Confirmed Trip!",
        message=f"{current_user.full_name} confirmed the ride on corridor '{ride.corridor}'. Get ready to start when departure time arrives.",
        type="request",
        link="#/my-rides",
    )
    db.add(notif)

    db.commit()
    db.refresh(req)
    return build_request_response(req, current_user=current_user)


@router.post("/ride-requests/{request_id}/start", response_model=RideRequestResponse, summary="Start Trip (Rider)")
def start_trip(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Rider starts the trip once passenger has confirmed and departure commences.
    Valid transition: CONFIRMED -> STARTED.
    Sets ride.status to 'in_progress'.
    """
    req = db.get(RideRequest, request_id)
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    ride = req.ride
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated ride not found.")

    if current_user.role not in ("admin", "super_admin"):
        if ride.rider_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the offering rider can start this trip.")
        if ride.university_id != current_user.university_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="University community security mismatch.")

    if req.status != "confirmed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot start trip in '{req.status}' status. The trip must be confirmed by passenger before starting."
        )

    req.status = "started"
    req.started_at = datetime.now(timezone.utc)
    ride.status = "in_progress"

    # Notify passenger that trip has started
    notif = Notification(
        user_id=req.passenger_id,
        title="The trip has started.",
        message=f"{current_user.full_name} has started your trip on corridor '{ride.corridor}'. Track real-time movement on the live map!",
        type="trip",
        link="#/live-map",
    )
    db.add(notif)

    db.commit()
    db.refresh(req)
    return build_request_response(req, current_user=current_user)


@router.post("/ride-requests/{request_id}/complete", response_model=RideRequestResponse, summary="Complete Trip (Rider)")
def complete_trip(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Rider completes the trip after arriving at destination.
    Valid transition: STARTED -> COMPLETED.
    Sets ride.status to 'completed'.
    """
    req = db.get(RideRequest, request_id)
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    ride = req.ride
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated ride not found.")

    if current_user.role not in ("admin", "super_admin"):
        if ride.rider_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the offering rider can complete this trip.")
        if ride.university_id != current_user.university_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="University community security mismatch.")

    if req.status != "started":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot complete trip in '{req.status}' status. The trip must be started before completing."
        )

    req.status = "completed"
    req.completed_at = datetime.now(timezone.utc)
    ride.status = "completed"

    # Notify passenger
    notif = Notification(
        user_id=req.passenger_id,
        title="Trip Completed!",
        message=f"Your trip on corridor '{ride.corridor}' with {current_user.full_name} has completed. Thank you for riding with Varsity Chaka!",
        type="trip",
        link="#/my-rides",
    )
    db.add(notif)

    db.commit()
    db.refresh(req)
    return build_request_response(req, current_user=current_user)


@router.post("/ride-requests/{request_id}/select-cash", response_model=RideRequestResponse, summary="Passenger Selects Cash Payment")
def select_cash_payment(
    request_id: int,
    payload: Optional[CashSelectIn] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Passenger selects Cash as the payment method for their fuel contribution.
    Transitions payment status to 'awaiting_cash_confirmation' without completing payment.
    The passenger CANNOT mark the cash payment as completed.
    """
    req = db.get(RideRequest, request_id)
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    if req.passenger_id != current_user.id and current_user.role not in ("admin", "super_admin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the passenger can select cash payment.")

    if req.status not in ("accepted", "confirmed", "started", "completed"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot select payment method for ride request in '{req.status}' status."
        )

    if req.payment_status == "paid":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment for this trip has already been completed."
        )

    ride = req.ride
    fuel_amount = (
        payload.amount_bdt
        if (payload and payload.amount_bdt)
        else (req.payment_amount or (ride.contribution_bdt if ride else 58))
    )
    platform_fee = round(float(fuel_amount) * 0.05, 2)
    rider_earnings = round(float(fuel_amount) - platform_fee, 2)

    req.payment_method = "cash"
    req.payment_status = "awaiting_cash_confirmation"
    req.payment_amount = fuel_amount

    # Create or update pending payment transaction
    trx = db.scalars(
        select(PaymentTransaction).where(
            PaymentTransaction.booking_id == req.id,
            PaymentTransaction.status == "pending",
        )
    ).first()

    if not trx:
        trx = PaymentTransaction(
            user_id=current_user.id,
            ride_id=req.ride_id,
            booking_id=req.id,
            amount_bdt=fuel_amount,
            platform_fee_bdt=platform_fee,
            rider_earnings_bdt=rider_earnings,
            currency="BDT",
            payment_method="cash",
            account_mask="Cash Handover",
            card_brand="Cash",
            trx_id=f"CASH-{uuid.uuid4().hex[:10].upper()}",
            status="pending",
            payer_name=current_user.full_name,
            merchant="Varsity Chaka Mobility",
            notes=payload.notes if (payload and payload.notes) else "Cash payment chosen by passenger; awaiting rider handover.",
        )
        db.add(trx)
    else:
        trx.amount_bdt = fuel_amount
        trx.platform_fee_bdt = platform_fee
        trx.rider_earnings_bdt = rider_earnings
        if payload and payload.notes:
            trx.notes = payload.notes

    # In-app notification to the rider
    if ride and ride.rider_id:
        notif = Notification(
            user_id=ride.rider_id,
            title="Passenger Selected Cash Payment",
            message=f"{current_user.full_name} selected Cash for corridor '{ride.corridor}'. Please collect ৳{fuel_amount} upon reaching destination.",
            type="payment",
            link="#/passenger-requests",
        )
        db.add(notif)

    log = ActivityLog(
        event_type="cash_payment_selected",
        title="Passenger Selected Cash",
        description=f"Passenger {current_user.full_name} selected cash payment of ৳{fuel_amount} for booking #{req.id}.",
        severity="info",
        user_id=current_user.id,
    )
    db.add(log)

    db.commit()
    db.refresh(req)
    return build_request_response(req, current_user=current_user)


@router.post("/ride-requests/{request_id}/arrive", response_model=RideRequestResponse, summary="Rider Confirms Destination Arrival")
def confirm_destination_arrival(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Rider confirms that they have reached the passenger's destination.
    Required prerequisite before cash receipt can complete the trip.
    """
    req = db.get(RideRequest, request_id)
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    ride = req.ride
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated ride not found.")

    if current_user.role in ("admin", "super_admin") and ride.rider_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrators cannot confirm destination arrival on behalf of riders."
        )

    if ride.rider_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the assigned rider can confirm destination arrival.")

    if req.status not in ("started", "confirmed") or ride.status not in ("in_progress", "active", "booked"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot confirm arrival for trip in '{req.status}' status. Trip must be active."
        )

    now = datetime.now(timezone.utc)
    req.destination_arrived = True
    req.destination_arrived_at = now

    notif = Notification(
        user_id=req.passenger_id,
        title="Arrived at Destination!",
        message=f"Your rider {current_user.full_name} has arrived at {ride.destination}. Please prepare exact fuel share and return helmet.",
        type="trip",
        link="#/my-bookings",
    )
    db.add(notif)

    log = ActivityLog(
        event_type="destination_arrived_confirmed",
        title="Destination Arrival Confirmed",
        description=f"Rider {current_user.full_name} confirmed arrival at destination for booking #{req.id}.",
        severity="info",
        user_id=current_user.id,
    )
    db.add(log)

    db.commit()
    db.refresh(req)
    return build_request_response(req, current_user=current_user)


@router.post("/ride-requests/{request_id}/cash-received", response_model=RideRequestResponse, summary="Rider Confirms Cash Receipt and Completes Trip")
def confirm_cash_received(
    request_id: int,
    payload: Optional[CashConfirmIn] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Mandatory Business Rule:
    The rider pressing 'Cash Received' is the single action that triggers both cash payment confirmation
    and trip completion, but ONLY after the rider has reached the destination and confirmed arrival.
    
    Verifies all 8 required conditions:
    1. Booking belongs to authenticated rider
    2. Superadmin/others cannot falsely confirm
    3. Trip is currently active
    4. Rider has reached destination and confirmed arrival
    5. Passenger payment method is Cash
    6. Rider confirms physical cash received
    7. Payment has not already been confirmed
    8. Trip has not already been completed or cancelled
    
    Executes atomic update of both payment and trip completion.
    """
    req = db.get(RideRequest, request_id)
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    ride = req.ride
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated ride not found.")

    # 1 & 2. Role and assigned rider ownership check
    if current_user.role in ("admin", "super_admin") and ride.rider_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrators cannot confirm cash payment on behalf of riders."
        )

    if ride.rider_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the assigned rider can confirm cash receipt for this booking."
        )

    # 3. Trip is active
    if req.status not in ("started", "confirmed") or ride.status not in ("in_progress", "active", "booked"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot confirm cash receipt for a trip in '{req.status}' status. Trip must be active."
        )

    # 4. Destination arrival verified
    arrival_confirmed = req.destination_arrived or (payload and payload.confirm_arrival)
    if not arrival_confirmed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rider must reach the passenger's destination and confirm arrival before confirming cash payment."
        )

    # 5. Payment method is Cash
    if req.payment_method != "cash":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Selected payment method is '{req.payment_method or 'unspecified'}'. Cash Received action only applies to cash payments."
        )

    # 6 & 7. Payment not already confirmed
    if req.payment_status == "paid":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cash payment has already been confirmed."
        )

    # 8. Trip not already completed or cancelled
    if req.status in ("completed", "cancelled"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Trip is already {req.status}."
        )

    # === ATOMIC COMPLETION OPERATION ===
    now = datetime.now(timezone.utc)
    amount = req.payment_amount or (ride.contribution_bdt if ride else 58)
    platform_fee = round(float(amount) * 0.05, 2)
    rider_earnings = round(float(amount) - platform_fee, 2)

    # 1. Update Booking
    req.destination_arrived = True
    if not req.destination_arrived_at:
        req.destination_arrived_at = now
    req.payment_status = "paid"
    req.payment_method = "cash"
    req.payment_amount = amount
    req.cash_confirmed_by_id = current_user.id
    req.cash_confirmed_at = now
    req.status = "completed"
    req.completed_at = now

    # 2. Update Ride Offer
    ride.status = "completed"
    ride.available_seats = 0

    # 3. Record / Complete PaymentTransaction
    trx = db.scalars(
        select(PaymentTransaction).where(
            PaymentTransaction.booking_id == req.id
        )
    ).first()

    if trx:
        trx.status = "completed"
        trx.payment_method = "cash"
        trx.card_brand = "Cash"
        trx.account_mask = "Cash Handover"
        trx.amount_bdt = amount
        trx.platform_fee_bdt = platform_fee
        trx.rider_earnings_bdt = rider_earnings
        trx.cash_received_by_id = current_user.id
        trx.confirmed_at = now
    else:
        trx = PaymentTransaction(
            user_id=req.passenger_id,
            ride_id=ride.id,
            booking_id=req.id,
            amount_bdt=amount,
            platform_fee_bdt=platform_fee,
            rider_earnings_bdt=rider_earnings,
            currency="BDT",
            payment_method="cash",
            account_mask="Cash Handover",
            card_brand="Cash",
            trx_id=f"CASH-{uuid.uuid4().hex[:10].upper()}",
            status="completed",
            payer_name=req.passenger.full_name if req.passenger else "Student Commuter",
            merchant="Varsity Chaka Mobility",
            notes="Direct student fuel cost-sharing received in physical cash",
            cash_received_by_id=current_user.id,
            confirmed_at=now,
        )
        db.add(trx)

    # 4. In-App Notification to Passenger
    notif = Notification(
        user_id=req.passenger_id,
        title="Cash Received · Trip Completed!",
        message=f"Rider {current_user.full_name} confirmed receipt of ৳{amount} cash. Your trip is completed! Please rate your rider.",
        type="payment",
        link="#/my-bookings",
    )
    db.add(notif)

    # 5. Activity Log
    log = ActivityLog(
        event_type="cash_payment_confirmed",
        title="Cash Received & Trip Completed",
        description=f"Rider {current_user.full_name} confirmed receipt of ৳{amount} cash for booking #{req.id}. Trip marked completed.",
        severity="success",
        user_id=current_user.id,
    )
    db.add(log)

    db.commit()
    db.refresh(req)
    return build_request_response(req, current_user=current_user)


@router.post("/ride-requests/{request_id}/cancel", response_model=RideRequestResponse, summary="Cancel Ride Request or Booking")
def cancel_ride_request(
    request_id: int,
    cancel_in: Optional[RideRequestCancel] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Cancels a ride request or confirmed booking.
    Can be initiated by passenger or rider.
    Valid states to cancel: PENDING, ACCEPTED, CONFIRMED.
    Disallowed states: STARTED, COMPLETED, DECLINED, CANCELLED.
    Restores ride seats if was previously accepted or confirmed.
    """
    query_req = select(RideRequest).where(RideRequest.id == request_id)
    if db.bind and db.bind.dialect.name != "sqlite":
        query_req = query_req.with_for_update()
    req = db.scalars(query_req).first()
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    query_ride = select(Ride).where(Ride.id == req.ride_id)
    if db.bind and db.bind.dialect.name != "sqlite":
        query_ride = query_ride.with_for_update()
    ride = db.scalars(query_ride).first()
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated ride not found.")

    is_passenger = (req.passenger_id == current_user.id)
    is_rider = (ride.rider_id == current_user.id)
    is_admin = current_user.role in ("admin", "super_admin")

    if not (is_passenger or is_rider or is_admin):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not have permission to cancel this trip.")

    if not is_admin and ride.university_id != current_user.university_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="University community security mismatch.")

    if req.status in ("started", "completed"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot cancel a trip that is already {req.status}."
        )

    if req.status in ("cancelled", "declined"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Ride request is already {req.status}."
        )

    if req.status not in ("pending", "accepted", "confirmed"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot cancel ride request in '{req.status}' status."
        )

    was_booked = (req.status in ("accepted", "confirmed"))
    if was_booked and is_passenger and not is_admin and ride.departure_time:
        dep_dt = ride.departure_time
        if dep_dt.tzinfo is None:
            dep_dt = dep_dt.replace(tzinfo=timezone.utc)
        mins_until_departure = (dep_dt - datetime.now(timezone.utc)).total_seconds() / 60.0
        if mins_until_departure < 15.0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Free cancellation is only available up to 15 minutes before departure. Please contact your rider directly."
            )

    req.status = "cancelled"
    req.cancelled_at = datetime.now(timezone.utc)
    if cancel_in and cancel_in.reason:
        req.cancellation_reason = cancel_in.reason.strip()

    if was_booked and ride:
        ride.available_seats = 1
        if ride.status == "booked":
            ride.status = "active"

    reason_text = f" Reason: {req.cancellation_reason}" if req.cancellation_reason else ""

    # Send notification to the counter-party
    if is_passenger:
        # Notify rider
        notif = Notification(
            user_id=ride.rider_id,
            title="Passenger Cancelled Trip",
            message=f"{current_user.full_name} cancelled their request/booking on corridor '{ride.corridor}'.{reason_text} Seat is available again.",
            type="request",
            link="#/my-rides",
        )
        db.add(notif)
    else:
        # Cancelled by rider (or admin) -> notify passenger
        notif = Notification(
            user_id=req.passenger_id,
            title="Rider Cancelled Trip",
            message=f"The rider ({current_user.full_name}) has cancelled the ride on corridor '{ride.corridor}'.{reason_text}",
            type="request",
            link="#/find-ride",
        )
        db.add(notif)

    db.commit()
    db.refresh(req)
    return build_request_response(req, current_user=current_user)


@router.get("/ride-requests/{request_id}", response_model=RideRequestResponse, summary="Get Ride Request Details")
def get_ride_request_details(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Returns single ride request details.
    Enforces authorization: only participant passenger, offering rider, or platform admin can view.
    """
    req = db.get(RideRequest, request_id)
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    ride = req.ride
    is_passenger = (req.passenger_id == current_user.id)
    is_rider = bool(ride and ride.rider_id == current_user.id)
    is_admin = current_user.role in ("admin", "super_admin")

    if not (is_passenger or is_rider or is_admin):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this ride request."
        )

    return build_request_response(req, current_user=current_user)


@router.get("/my-rides", summary="Get User My Rides (Offered and Requested)")
def get_my_rides(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Returns aggregated dashboard for student's offered rides and requested rides.
    """
    # 1. Rides offered as rider
    offered_rides = db.scalars(
        select(Ride)
        .where(Ride.rider_id == current_user.id)
        .order_by(desc(Ride.departure_time))
    ).all()

    offered_data = []
    for ride in offered_rides:
        r_resp = build_ride_response(ride).model_dump()
        # include passenger requests for each offered ride
        reqs = db.scalars(select(RideRequest).where(RideRequest.ride_id == ride.id)).all()
        r_resp["requests"] = [build_request_response(rq, current_user=current_user).model_dump() for rq in reqs]
        offered_data.append(r_resp)

    # 2. Rides requested as passenger
    booked_requests = db.scalars(
        select(RideRequest)
        .where(RideRequest.passenger_id == current_user.id)
        .order_by(desc(RideRequest.created_at))
    ).all()

    requested_data = [build_request_response(rq, current_user=current_user).model_dump() for rq in booked_requests]

    return {
        "offered_rides": offered_data,
        "passenger_requests": requested_data,
        "booked_rides": requested_data,
    }

