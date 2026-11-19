import logging
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select, and_, desc

from app.api.deps import get_current_user
from app.api.v1.endpoints.rides import build_ride_response
from app.db.session import get_db
from app.models.user import User
from app.models.university import University
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.notification import Notification
from app.schemas.ride_request import (
    RideRequestCreate,
    RideRequestCancel,
    RideRequestResponse,
    PublicPassengerInfo,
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

    req = RideRequest(
        ride_id=ride.id,
        passenger_id=current_user.id,
        pickup_point=req_in.pickup_point.strip(),
        note=req_in.note.strip() if req_in.note else None,
        status="pending",
    )
    db.add(req)

    # Notify Rider
    notification = Notification(
        user_id=ride.rider_id,
        title="New Ride Request",
        message=f"{current_user.full_name} requested to join your ride ({ride.corridor}) at {req_in.pickup_point}.",
        type="request",
        link="#/my-rides",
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
        title="Trip Started!",
        message=f"{current_user.full_name} has started your trip on corridor '{ride.corridor}'. Wear your helmet and have a safe ride!",
        type="trip",
        link="#/my-rides",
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

