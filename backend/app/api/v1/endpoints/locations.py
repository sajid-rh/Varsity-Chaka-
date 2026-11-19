import logging
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select, desc

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.ride_location import RideLocation
from app.schemas.location import LocationUpdatePayload, LiveLocationResponse

logger = logging.getLogger("varsity_chaka.locations_endpoint")
router = APIRouter()


@router.post(
    "/rides/{ride_id}/location",
    summary="Update Live Rider GPS Telemetry",
    description="Rider sends GPS coordinates. Strictly permitted ONLY when ride is in_progress.",
)
def update_ride_location(
    ride_id: int,
    payload: LocationUpdatePayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ride = db.get(Ride, ride_id)
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")

    if ride.rider_id != current_user.id and current_user.role not in ("admin", "super_admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the offering rider can broadcast GPS location for this ride."
        )

    # Privacy and security gate: active trip only
    if ride.status != "in_progress":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Live GPS tracking is inactive. Location broadcast is only permitted when trip is 'in_progress' (current status: '{ride.status}')."
        )

    loc = RideLocation(
        ride_id=ride.id,
        rider_id=current_user.id,
        latitude=payload.latitude,
        longitude=payload.longitude,
        speed_kmh=payload.speed_kmh,
        heading_deg=payload.heading_deg,
    )
    db.add(loc)
    db.commit()
    db.refresh(loc)

    return {
        "status": "success",
        "ride_id": ride.id,
        "latitude": loc.latitude,
        "longitude": loc.longitude,
        "recorded_at": loc.recorded_at,
    }


@router.get(
    "/rides/{ride_id}/location",
    response_model=LiveLocationResponse,
    summary="Get Current Live Trip Location",
    description="Returns latest GPS position of rider for active participants (rider and confirmed passengers).",
)
def get_ride_location(
    ride_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ride = db.get(Ride, ride_id)
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")

    is_rider = (ride.rider_id == current_user.id)
    is_admin = current_user.role in ("admin", "super_admin")
    is_passenger = db.scalars(
        select(RideRequest).where(
            RideRequest.ride_id == ride.id,
            RideRequest.passenger_id == current_user.id,
            RideRequest.status.in_(["accepted", "confirmed", "started", "completed"])
        )
    ).first() is not None

    if not (is_rider or is_admin or is_passenger):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Live telemetry is restricted to active trip participants."
        )

    latest_loc = db.scalars(
        select(RideLocation)
        .where(RideLocation.ride_id == ride.id)
        .order_by(desc(RideLocation.recorded_at))
    ).first()

    tracking_active = (ride.status == "in_progress")

    if not latest_loc:
        # Fallback to origin coordinates if rider hasn't posted live ping yet
        from app.core.gis import resolve_coordinates
        coords = resolve_coordinates(ride.origin)
        return LiveLocationResponse(
            ride_id=ride.id,
            rider_id=ride.rider_id,
            latitude=coords[0],
            longitude=coords[1],
            speed_kmh=0.0,
            heading_deg=0.0,
            recorded_at=datetime.now(timezone.utc),
            tracking_active=tracking_active,
            ride_status=ride.status,
        )

    return LiveLocationResponse(
        ride_id=ride.id,
        rider_id=latest_loc.rider_id,
        latitude=latest_loc.latitude,
        longitude=latest_loc.longitude,
        speed_kmh=latest_loc.speed_kmh,
        heading_deg=latest_loc.heading_deg,
        recorded_at=latest_loc.recorded_at,
        tracking_active=tracking_active,
        ride_status=ride.status,
    )
