from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class LocationUpdatePayload(BaseModel):
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    speed_kmh: Optional[float] = Field(None, ge=0.0, le=150.0)
    heading_deg: Optional[float] = Field(None, ge=0.0, le=360.0)


class LiveLocationResponse(BaseModel):
    ride_id: int
    rider_id: int
    latitude: float
    longitude: float
    speed_kmh: Optional[float] = None
    heading_deg: Optional[float] = None
    recorded_at: datetime
    tracking_active: bool
    ride_status: str
