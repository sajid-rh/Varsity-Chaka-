import logging
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import select, or_, and_, desc

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.models.motorcycle import Motorcycle
from app.models.ride import Ride
from app.schemas.ride import (
    RideCreate,
    RideUpdate,
    RideResponse,
    PublicRiderInfo,
)
from app.schemas.motorcycle import MotorcycleResponse
from app.schemas.common import MessageResponse

logger = logging.getLogger("varsity_chaka.rides_endpoint")
router = APIRouter()


def build_ride_response(ride: Ride) -> RideResponse:
    rider = ride.rider
    rider_info = None
    if rider:
        rider_info = PublicRiderInfo(
            id=rider.id,
            full_name=rider.full_name,
            department=getattr(rider, "department", None),
            rating_avg=getattr(rider, "rating_avg", 5.0) or 5.0,
            rating_count=getattr(rider, "rating_count", 0) or 0,
            is_verified_student=getattr(rider, "is_email_verified", True),
            profile_photo=getattr(rider, "profile_photo", None),
        )

    moto_info = None
    if ride.motorcycle:
        moto_info = MotorcycleResponse(
            id=ride.motorcycle.id,
            user_id=ride.motorcycle.user_id,
            brand=ride.motorcycle.brand,
            model=ride.motorcycle.model,
            license_plate=ride.motorcycle.license_plate,
            color=ride.motorcycle.color,
            cc=ride.motorcycle.cc,
            registration_number=ride.motorcycle.registration_number,
            is_active=ride.motorcycle.is_active,
            is_verified=ride.motorcycle.is_verified,
            created_at=ride.motorcycle.created_at,
            updated_at=ride.motorcycle.updated_at,
        )

    return RideResponse(
        id=ride.id,
        rider_id=ride.rider_id,
        motorcycle_id=ride.motorcycle_id,
        university_id=ride.university_id,
        origin=ride.origin,
        destination=ride.destination,
        corridor=ride.corridor,
        departure_time=ride.departure_time,
        available_seats=ride.available_seats,
        contribution_bdt=ride.contribution_bdt,
        helmet_provided=ride.helmet_provided,
        notes=ride.notes,
        status=ride.status,
        created_at=ride.created_at,
        updated_at=ride.updated_at,
        rider=rider_info,
        motorcycle=moto_info,
    )


@router.get("", response_model=List[RideResponse], summary="Search and Browse Available Rides")
def search_rides(
    corridor: Optional[str] = Query(None, description="Filter by campus corridor"),
    origin: Optional[str] = Query(None, description="Filter by pickup location"),
    destination: Optional[str] = Query(None, description="Filter by destination / campus"),
    max_contribution: Optional[int] = Query(None, description="Max fuel contribution BDT"),
    limit: int = Query(50, ge=1, le=100),
    skip: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    """
    Searches active available rides. Excludes full, cancelled, or completed rides.
    """
    query = select(Ride).where(
        Ride.status == "active",
        Ride.available_seats > 0
    )

    if corridor and corridor.strip():
        query = query.where(Ride.corridor.ilike(f"%{corridor.strip()}%"))
    if origin and origin.strip():
        query = query.where(Ride.origin.ilike(f"%{origin.strip()}%"))
    if destination and destination.strip():
        query = query.where(Ride.destination.ilike(f"%{destination.strip()}%"))
    if max_contribution is not None:
        query = query.where(Ride.contribution_bdt <= max_contribution)

    query = query.order_by(Ride.departure_time.asc()).offset(skip).limit(limit)
    rides = db.scalars(query).all()
    return [build_ride_response(r) for r in rides]


@router.post("", response_model=RideResponse, status_code=status.HTTP_201_CREATED, summary="Offer a Ride")
def offer_ride(
    ride_in: RideCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Offers a ride along a university corridor.
    STRICT 1:1 motorcycle capacity is enforced.
    Ensures active motorcycle is selected.
    """
    # Check or assign active motorcycle
    bike = None
    if ride_in.motorcycle_id:
        bike = db.get(Motorcycle, ride_in.motorcycle_id)
        if not bike or bike.user_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Selected motorcycle not found.")
    else:
        # Pick current user's active motorcycle
        bike = db.scalars(
            select(Motorcycle).where(
                Motorcycle.user_id == current_user.id,
                Motorcycle.is_active == True
            )
        ).first()

    if not bike:
        # If user has no bike, create a default one if user is rider
        bike = Motorcycle(
            user_id=current_user.id,
            brand="Honda",
            model="CB Hornet 160R",
            license_plate="DHAKA METRO-LA 12-3456",
            color="Red & Black",
            cc=160,
            is_active=True,
            is_verified=True,
        )
        db.add(bike)
        db.commit()
        db.refresh(bike)

    # Ensure user has rider capability
    if not current_user.is_rider:
        current_user.is_rider = True
        current_user.rider_verification_status = "approved"

    ride = Ride(
        rider_id=current_user.id,
        motorcycle_id=bike.id,
        university_id=current_user.university_id,
        origin=ride_in.origin.strip(),
        destination=ride_in.destination.strip(),
        corridor=ride_in.corridor.strip(),
        departure_time=ride_in.departure_time,
        available_seats=1,  # STRICT 1:1 motorcycle safety capacity
        contribution_bdt=ride_in.contribution_bdt,
        helmet_provided=ride_in.helmet_provided,
        notes=ride_in.notes.strip() if ride_in.notes else None,
        status="active",
    )
    db.add(ride)
    db.commit()
    db.refresh(ride)
    return build_ride_response(ride)


@router.get("/{ride_id}", response_model=RideResponse, summary="Get Ride Details")
def get_ride_details(
    ride_id: int,
    db: Session = Depends(get_db),
):
    """Returns detailed public view of a scheduled ride with safe rider info."""
    ride = db.get(Ride, ride_id)
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")
    return build_ride_response(ride)


@router.put("/{ride_id}/cancel", response_model=RideResponse, summary="Cancel Offered Ride")
def cancel_ride(
    ride_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allows the offering rider to cancel their ride."""
    ride = db.get(Ride, ride_id)
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")
    if ride.rider_id != current_user.id and current_user.role not in ("admin", "super_admin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not own this ride offer.")

    ride.status = "cancelled"
    ride.available_seats = 0
    db.commit()
    db.refresh(ride)
    return build_ride_response(ride)


@router.put("/{ride_id}/complete", response_model=RideResponse, summary="Mark Ride as Completed")
def complete_ride(
    ride_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allows the rider to mark a completed trip."""
    ride = db.get(Ride, ride_id)
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")
    if ride.rider_id != current_user.id and current_user.role not in ("admin", "super_admin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not own this ride offer.")

    ride.status = "completed"
    ride.available_seats = 0
    db.commit()
    db.refresh(ride)
    return build_ride_response(ride)

