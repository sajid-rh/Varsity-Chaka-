import logging
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import select, or_, and_, desc

from app.api.deps import get_current_user, get_optional_current_user
from app.db.session import get_db
from app.models.user import User
from app.models.motorcycle import Motorcycle
from app.models.ride import Ride
from app.schemas.ride import (
    RideCreate,
    RideUpdate,
    RideResponse,
    PublicRiderInfo,
    SmartMatchItem,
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
    departure_date: Optional[str] = Query(None, description="Filter by departure date (YYYY-MM-DD)"),
    max_contribution: Optional[int] = Query(None, description="Max fuel contribution BDT"),
    university_id: Optional[int] = Query(None, description="Filter by university tenant (admin/public fallback)"),
    limit: int = Query(50, ge=1, le=100),
    skip: int = Query(0, ge=0),
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    """
    Searches active available rides. Excludes full, cancelled, or completed rides.
    Enforces same-university isolation for authenticated student users.
    """
    query = select(Ride).where(
        Ride.status == "active",
        Ride.available_seats > 0
    )

    # University tenant security isolation (Part 5)
    if current_user and current_user.role not in ("admin", "super_admin"):
        # Authenticated student/passenger/rider sees ONLY rides in their own university
        query = query.where(Ride.university_id == current_user.university_id)
    elif university_id is not None:
        query = query.where(Ride.university_id == university_id)

    if corridor and corridor.strip():
        query = query.where(Ride.corridor.ilike(f"%{corridor.strip()}%"))
    if origin and origin.strip():
        query = query.where(Ride.origin.ilike(f"%{origin.strip()}%"))
    if destination and destination.strip():
        query = query.where(Ride.destination.ilike(f"%{destination.strip()}%"))
    if max_contribution is not None:
        query = query.where(Ride.contribution_bdt <= max_contribution)

    if departure_date and departure_date.strip():
        try:
            target_dt = datetime.strptime(departure_date.strip(), "%Y-%m-%d").date()
            start_of_day = datetime(target_dt.year, target_dt.month, target_dt.day, 0, 0, 0, tzinfo=timezone.utc)
            end_of_day = datetime(target_dt.year, target_dt.month, target_dt.day, 23, 59, 59, tzinfo=timezone.utc)
            query = query.where(Ride.departure_time >= start_of_day, Ride.departure_time <= end_of_day)
        except (ValueError, TypeError):
            pass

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
    Validation requirements:
    - Only authenticated and verified campus riders can offer a ride.
    - Available seats must be a valid positive number.
    - Pickup location and destination cannot be the same.
    - Same-university context is strictly enforced.
    """
    # 1. Verification Check: Only verified campus riders
    if not current_user.is_rider or current_user.rider_verification_status != "approved":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only verified campus riders can offer a ride. Please apply or complete your rider verification first.",
        )

    if not current_user.university_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your account is not linked to any registered university tenant.",
        )

    # 2. Location Validation
    origin_clean = ride_in.origin.strip()
    dest_clean = ride_in.destination.strip()
    if origin_clean.lower() == dest_clean.lower():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Pickup location and Destination cannot be identical.",
        )

    # 3. Available Seats Validation
    if ride_in.available_seats < 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Available seats must be a valid positive number.",
        )

    # 4. Motorcycle verification & selection
    bike = None
    if ride_in.motorcycle_id:
        bike = db.get(Motorcycle, ride_in.motorcycle_id)
        if not bike or bike.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Selected motorcycle not found or does not belong to your account.",
            )
        if not bike.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Selected motorcycle is not active.",
            )
    else:
        # Check user's active motorcycle
        bike = db.scalars(
            select(Motorcycle).where(
                Motorcycle.user_id == current_user.id,
                Motorcycle.is_active == True,
            )
        ).first()

        if not bike:
            # Fallback to any registered motorcycle of the user
            bike = db.scalars(
                select(Motorcycle).where(Motorcycle.user_id == current_user.id)
            ).first()

    if not bike:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please register a motorcycle before offering a campus ride.",
        )

    corridor_val = (
        ride_in.corridor.strip()
        if ride_in.corridor and ride_in.corridor.strip()
        else f"{origin_clean} - {dest_clean}"
    )

    ride = Ride(
        rider_id=current_user.id,
        motorcycle_id=bike.id,
        university_id=current_user.university_id,
        origin=origin_clean,
        destination=dest_clean,
        corridor=corridor_val,
        departure_time=ride_in.departure_time,
        available_seats=ride_in.available_seats,
        contribution_bdt=ride_in.contribution_bdt,
        helmet_provided=ride_in.helmet_provided,
        notes=ride_in.notes.strip() if ride_in.notes else None,
        status="active",
    )
    db.add(ride)
    db.commit()
    db.refresh(ride)
    return build_ride_response(ride)


@router.get("/matches", response_model=List[SmartMatchItem], summary="Smart Matching Rides for Passenger")
def get_smart_matches(
    pickup: Optional[str] = Query(None, description="Passenger pickup location or landmark"),
    destination: Optional[str] = Query(None, description="Passenger destination or campus"),
    preferred_date: Optional[str] = Query(None, description="Preferred travel date (YYYY-MM-DD)"),
    preferred_time: Optional[str] = Query(None, description="Preferred departure time (HH:MM)"),
    corridor: Optional[str] = Query(None, description="Filter by campus corridor"),
    max_contribution: Optional[int] = Query(None, description="Max fuel share contribution BDT"),
    university_id: Optional[int] = Query(None, description="Target university tenant ID"),
    limit: int = Query(50, ge=1, le=100),
    skip: int = Query(0, ge=0),
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    """
    Phase 6: Core Smart Matching Engine.
    Evaluates verified rides across multi-factor proximity, route alignment,
    departure schedule, and rider trust to return ranked match scores (0-100).
    Enforces multi-tenant same-university isolation.
    """
    from app.services.matching_service import MatchingService

    return MatchingService.find_matches(
        db=db,
        current_user=current_user,
        pickup=pickup,
        destination=destination,
        preferred_date=preferred_date,
        preferred_time=preferred_time,
        corridor=corridor,
        max_contribution=max_contribution,
        university_id=university_id,
        limit=limit,
        skip=skip,
    )


@router.get("/{ride_id}", response_model=RideResponse, summary="Get Ride Details")
def get_ride_details(
    ride_id: int,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    """
    Returns detailed public view of a scheduled ride with safe rider info.
    Enforces university security restriction.
    """
    ride = db.get(Ride, ride_id)
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")

    if current_user and current_user.role not in ("admin", "super_admin"):
        if ride.university_id != current_user.university_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="University security restriction: You can only view rides within your own university community.",
            )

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

