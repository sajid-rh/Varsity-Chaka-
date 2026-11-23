import logging
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import select, or_, and_, desc

from app.api.deps import get_current_user, get_optional_current_user
from app.db.session import get_db
from app.models.user import User
from app.models.university import University
from app.models.motorcycle import Motorcycle
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.incident_report import IncidentReport
from pydantic import BaseModel, Field
from app.schemas.ride import (
    RideCreate,
    RideUpdate,
    RideResponse,
    PublicRiderInfo,
    SmartMatchItem,
)
from app.schemas.motorcycle import MotorcycleResponse
from app.schemas.common import MessageResponse
from app.schemas.fare import CostBreakdown
from app.services.fare_service import FareService
from app.services.trip_lifecycle_service import TripLifecycleService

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
        estimated_fare=ride.contribution_bdt,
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

    # 1b. Expiry Safeguard: BRTA Driving License must not be expired
    if current_user.driving_license_expiry:
        try:
            exp_date = datetime.strptime(current_user.driving_license_expiry, "%Y-%m-%d").date()
            today = datetime.now(timezone.utc).date()
            if exp_date < today:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Your driving license expired on {current_user.driving_license_expiry}. You cannot offer rides until you update and reverify your license.",
                )
        except ValueError:
            pass

    if not current_user.university_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your account is not linked to any registered university tenant.",
        )

    uni = db.get(University, current_user.university_id)
    if not uni or not uni.is_active or getattr(uni, "is_archived", False):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your institution's tenant partition is currently inactive or archived. Cannot offer rides.",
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

    if not bike.is_verified:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The selected motorcycle has not yet been verified by campus administration.",
        )

    corridor_val = (
        ride_in.corridor.strip()
        if ride_in.corridor and ride_in.corridor.strip()
        else f"{origin_clean} - {dest_clean}"
    )

    # Authoritative Fare Calculation & Bound Enforcement (Phase 8)
    try:
        cost_breakdown = FareService.calculate_cost_breakdown(
            db=db, origin=origin_clean, destination=dest_clean, corridor=corridor_val
        )
        suggested_fare = cost_breakdown.suggested_contribution_bdt
        # Authoritative peer cost sharing: floor ৳25, hard university ceiling ৳250, corridor ceiling
        corridor_ceiling = min(250, max(120, int(round(suggested_fare * 2.5))))
        if ride_in.contribution_bdt is None or ride_in.contribution_bdt <= 0:
            final_contrib = suggested_fare
        elif ride_in.contribution_bdt > 250:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Requested contribution ৳{ride_in.contribution_bdt} exceeds the maximum authorized university peer fuel ceiling of ৳250.",
            )
        elif ride_in.contribution_bdt > corridor_ceiling:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Requested contribution ৳{ride_in.contribution_bdt} exceeds the maximum authorized peer fuel split of ৳{corridor_ceiling} for this corridor.",
            )
        else:
            final_contrib = max(25, ride_in.contribution_bdt)
    except HTTPException:
        raise
    except Exception:
        final_contrib = ride_in.contribution_bdt or 70

    ride = Ride(
        rider_id=current_user.id,
        motorcycle_id=bike.id,
        university_id=current_user.university_id,
        origin=origin_clean,
        destination=dest_clean,
        corridor=corridor_val,
        departure_time=ride_in.departure_time,
        available_seats=ride_in.available_seats,
        contribution_bdt=final_contrib,
        helmet_provided=ride_in.helmet_provided,
        notes=ride_in.notes.strip() if ride_in.notes else None,
        status="active",
    )
    db.add(ride)
    db.commit()
    db.refresh(ride)
    return build_ride_response(ride)


@router.get("/estimate-cost", response_model=CostBreakdown, summary="Calculate Transparent Fuel Cost & ETA")
def estimate_ride_cost(
    origin: str = Query(..., description="Pickup landmark or area"),
    destination: str = Query(..., description="Drop-off landmark or campus"),
    corridor: Optional[str] = Query(None, description="Optional route corridor"),
    db: Session = Depends(get_db),
):
    """Calculates non-profit peer fuel share breakdown, traffic-adjusted ETA, and savings."""
    return FareService.calculate_cost_breakdown(
        db=db, origin=origin, destination=destination, corridor=corridor
    )


@router.get("/matches", response_model=List[SmartMatchItem], summary="Smart Matching Rides for Passenger")
def get_smart_matches(
    pickup: Optional[str] = Query(None, description="Passenger pickup location or landmark"),
    destination: Optional[str] = Query(None, description="Passenger destination or campus"),
    preferred_date: Optional[str] = Query(None, description="Preferred travel date (YYYY-MM-DD)"),
    preferred_time: Optional[str] = Query(None, description="Preferred departure time (HH:MM)"),
    corridor: Optional[str] = Query(None, description="Filter by campus corridor"),
    max_contribution: Optional[int] = Query(None, description="Max fuel share contribution BDT"),
    min_match_score: Optional[int] = Query(None, ge=0, le=100, description="Minimum match score filter"),
    sort_by: Optional[str] = Query("match_score", description="Sort by: match_score, detour, departure_time, cost"),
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
    Enforces multi-tenant same-university isolation and excludes blocked users.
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
        min_match_score=min_match_score,
        university_id=university_id,
        sort_by=sort_by or "match_score",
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
@router.post("/{ride_id}/cancel", response_model=RideResponse, summary="Cancel Offered Ride (POST alias)")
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


@router.put("/{ride_id}/start", response_model=RideResponse, summary="Start Ride Offer (Rider)")
@router.post("/{ride_id}/start", response_model=RideResponse, summary="Start Ride Offer (POST alias)")
def start_ride(
    ride_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allows the offering rider to begin an active trip, transitioning status to 'in_progress'."""
    ride = db.get(Ride, ride_id)
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")
    if ride.rider_id != current_user.id and current_user.role not in ("admin", "super_admin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not own this ride offer.")

    if ride.status not in ("active", "booked"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot start ride in '{ride.status}' status."
        )

    ride.status = "in_progress"
    now = datetime.now(timezone.utc)
    for req in ride.requests:
        if req.status == "confirmed":
            req.status = "started"
            req.started_at = now

    db.commit()
    db.refresh(ride)
    return build_ride_response(ride)


@router.put("/{ride_id}/complete", response_model=RideResponse, summary="Mark Ride as Completed")
@router.post("/{ride_id}/complete", response_model=RideResponse, summary="Mark Ride as Completed (POST alias)")
def complete_ride(
    ride_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allows the rider to mark a completed trip and updates all participant requests."""
    ride = db.get(Ride, ride_id)
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")
    if ride.rider_id != current_user.id and current_user.role not in ("admin", "super_admin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not own this ride offer.")

    ride.status = "completed"
    ride.available_seats = 0
    now = datetime.now(timezone.utc)
    for req in ride.requests:
        if req.status in ("accepted", "confirmed", "started"):
            req.status = "completed"
            req.completed_at = now

    db.commit()
    db.refresh(ride)
    return build_ride_response(ride)


@router.post("/auto-complete-stale", summary="Trigger Automated Stale Trip Completion Sweep")
def sweep_stale_trips(
    grace_hours: float = Query(2.0, ge=0.5, le=24.0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Sweeps and auto-completes in-progress trips exceeding elapsed schedule plus grace period."""
    if current_user.role not in ("admin", "super_admin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Administrator privileges required.")
    return TripLifecycleService.auto_complete_stale_trips(db=db, grace_hours=grace_hours)


class RideDisputeCreate(BaseModel):
    reason: str = Field(..., min_length=5, max_length=500)
    category: Optional[str] = Field("fare_dispute", max_length=50)


@router.post("/{ride_id}/dispute", summary="Raise Trip Dispute")
def raise_ride_dispute(
    ride_id: int,
    dispute_in: RideDisputeCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allows a trip participant (rider or passenger) to log a dispute or safety incident."""
    ride = db.get(Ride, ride_id)
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")

    is_rider = (ride.rider_id == current_user.id)
    accepted_req = db.scalars(
        select(RideRequest).where(
            RideRequest.ride_id == ride.id,
            RideRequest.passenger_id == current_user.id,
        )
    ).first()

    if not is_rider and not accepted_req:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You are not an authorized participant in this ride.")

    reported_user_id = accepted_req.passenger_id if is_rider and accepted_req else ride.rider_id

    incident = IncidentReport(
        reporter_id=current_user.id,
        reported_user_id=reported_user_id,
        ride_id=ride.id,
        incident_type=dispute_in.category or "fare_dispute",
        severity="medium",
        description=dispute_in.reason,
        status="open",
    )
    db.add(incident)
    db.commit()
    db.refresh(incident)

    return {
        "dispute_id": incident.id,
        "ride_id": ride.id,
        "status": incident.status,
        "message": "Your dispute has been registered and escalated to campus administration."
    }

