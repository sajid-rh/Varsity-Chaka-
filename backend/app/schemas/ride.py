from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, Field, field_validator, ValidationInfo
from app.schemas.motorcycle import MotorcycleResponse


class PublicRiderInfo(BaseModel):
    id: int
    full_name: str
    department: Optional[str] = None
    rating_avg: float = 5.0
    rating_count: int = 0
    is_verified_student: bool = True
    profile_photo: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class RideBase(BaseModel):
    origin: str = Field(..., min_length=2, max_length=150, json_schema_extra={"example": "Mirpur 10 Roundabout"})
    destination: str = Field(..., min_length=2, max_length=150, json_schema_extra={"example": "DIU Knowledge Tower, Ashulia"})
    corridor: Optional[str] = Field(None, max_length=100, json_schema_extra={"example": "Mirpur 10 - Ashulia"})
    departure_time: datetime
    available_seats: int = Field(1, ge=1, le=2, description="Available seats (strict 1:1 motorcycle capacity)")
    contribution_bdt: int = Field(..., ge=10, le=500, description="Recommended fuel cost contribution in BDT")
    helmet_provided: bool = Field(True, description="Whether the rider provides a passenger helmet")
    notes: Optional[str] = Field(None, max_length=500)
    motorcycle_id: Optional[int] = None

    @field_validator("destination")
    @classmethod
    def check_different_locations(cls, v: str, info: ValidationInfo) -> str:
        origin = info.data.get("origin")
        if origin and v and origin.strip().lower() == v.strip().lower():
            raise ValueError("Pickup location and Destination cannot be identical.")
        return v


class RideCreate(RideBase):
    pass


class RideUpdate(BaseModel):
    status: Optional[str] = None
    departure_time: Optional[datetime] = None
    notes: Optional[str] = None
    contribution_bdt: Optional[int] = None
    helmet_provided: Optional[bool] = None
    available_seats: Optional[int] = None


class RideResponse(BaseModel):
    id: int
    rider_id: int
    motorcycle_id: Optional[int] = None
    university_id: int
    origin: str
    destination: str
    corridor: str
    departure_time: datetime
    available_seats: int = 1
    contribution_bdt: int
    helmet_provided: bool
    notes: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime

    rider: Optional[PublicRiderInfo] = None
    motorcycle: Optional[MotorcycleResponse] = None
    estimated_fare: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)


class SmartMatchItem(RideResponse):
    ride_id: int
    match_score: int
    match_level: str
    match_badge_color: str
    match_reasons: List[str]
    is_best_match: bool = False
    score_breakdown: Optional[dict] = None
    detour_km: Optional[float] = None
    detour_minutes: Optional[int] = None
    routing_source: Optional[str] = None
    pickup_distance_km: Optional[float] = None
    dest_distance_km: Optional[float] = None
    reliability_score: Optional[float] = 5.0


class SmartMatchResponse(BaseModel):
    total_matches: int
    best_match_score: Optional[int] = None
    applied_criteria: dict
    matches: List[SmartMatchItem]

