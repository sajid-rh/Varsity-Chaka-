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
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.notification import Notification
from app.schemas.ride_request import (
    RideRequestCreate,
    RideRequestResponse,
    PublicPassengerInfo,
)
from app.schemas.common import MessageResponse

logger = logging.getLogger("varsity_chaka.ride_requests_endpoint")
router = APIRouter()


def build_request_response(req: RideRequest) -> RideRequestResponse:
    passenger = req.passenger
    pass_info = None
    if passenger:
        pass_info = PublicPassengerInfo(
            id=passenger.id,
            full_name=passenger.full_name,
            department=getattr(passenger, "department", None),
            rating_avg=getattr(passenger, "rating_avg", 5.0) or 5.0,
            rating_count=getattr(passenger, "rating_count", 0) or 0,
            student_id_verified=getattr(passenger, "is_email_verified", True),
            profile_photo=getattr(passenger, "profile_photo", None),
            phone=getattr(passenger, "phone", None),
        )

    ride_resp = build_ride_response(req.ride) if req.ride else None

    return RideRequestResponse(
        id=req.id,
        ride_id=req.ride_id,
        passenger_id=req.passenger_id,
        pickup_point=req.pickup_point,
        note=req.note,
        status=req.status,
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
    ride = db.get(Ride, ride_id)
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")

    # Multi-University tenant security isolation (Part 5)
    if current_user.role not in ("admin", "super_admin"):
        if ride.university_id != current_user.university_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="University security restriction: You can only request rides within your own university community.",
            )

    if ride.rider_id == current_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You cannot book a seat on your own ride.")

    # Seat availability check (Part 4)
    if ride.status != "active" or ride.available_seats < 1:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This ride is full or no longer available.")

    # Prevent duplicate pending or accepted request from same passenger (Part 4)
    existing_req = db.scalars(
        select(RideRequest).where(
            RideRequest.ride_id == ride.id,
            RideRequest.passenger_id == current_user.id,
            RideRequest.status.in_(["pending", "accepted"])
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
    return build_request_response(req)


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
    return build_request_response(req) if req else None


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
    return [build_request_response(r) for r in requests]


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
    """
    req = db.get(RideRequest, request_id)
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    ride = req.ride
    if not ride or ride.rider_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the offering rider can accept this request.")

    if req.status != "pending":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Request is already {req.status}.")

    req.status = "accepted"
    ride.available_seats = 0
    ride.status = "booked"

    # Notify accepted passenger
    notif_accept = Notification(
        user_id=req.passenger_id,
        title="Ride Request Accepted!",
        message=f"Your ride request with {current_user.full_name} on corridor '{ride.corridor}' has been accepted!",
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
    return build_request_response(req)


@router.post("/ride-requests/{request_id}/decline", response_model=RideRequestResponse, summary="Decline Ride Request")
def decline_ride_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Rider declines a passenger request."""
    req = db.get(RideRequest, request_id)
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    ride = req.ride
    if not ride or ride.rider_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the offering rider can decline this request.")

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
    return build_request_response(req)


@router.post("/ride-requests/{request_id}/cancel", response_model=RideRequestResponse, summary="Cancel My Ride Request")
def cancel_ride_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Passenger cancels their own request."""
    req = db.get(RideRequest, request_id)
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    if req.passenger_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not own this ride request.")

    ride = req.ride
    was_accepted = (req.status == "accepted")
    req.status = "cancelled"

    if was_accepted and ride:
        ride.available_seats = 1
        if ride.status == "booked":
            ride.status = "active"
        # Notify rider that passenger cancelled
        notif = Notification(
            user_id=ride.rider_id,
            title="Passenger Cancelled Booking",
            message=f"{current_user.full_name} cancelled their booking on corridor '{ride.corridor}'. Your seat is available again.",
            type="request",
            link="#/my-rides",
        )
        db.add(notif)

    db.commit()
    db.refresh(req)
    return build_request_response(req)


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
        r_resp["requests"] = [build_request_response(rq).model_dump() for rq in reqs]
        offered_data.append(r_resp)

    # 2. Rides requested as passenger
    booked_requests = db.scalars(
        select(RideRequest)
        .where(RideRequest.passenger_id == current_user.id)
        .order_by(desc(RideRequest.created_at))
    ).all()

    requested_data = [build_request_response(rq).model_dump() for rq in booked_requests]

    return {
        "offered_rides": offered_data,
        "passenger_requests": requested_data,
    }

