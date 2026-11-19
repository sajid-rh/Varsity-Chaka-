from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field
from app.schemas.ride import RideResponse, PublicRiderInfo


class PublicPassengerInfo(BaseModel):
    id: int
    full_name: str
    department: Optional[str] = None
    rating_avg: float = 5.0
    rating_count: int = 0
    student_id_verified: bool = False
    profile_photo: Optional[str] = None
    phone: Optional[str] = None
    is_phone_masked: bool = False

    model_config = ConfigDict(from_attributes=True)


class RideRequestCreate(BaseModel):
    pickup_point: str = Field(..., min_length=2, max_length=150, json_schema_extra={"example": "Mirpur 10 Bus Stand"})
    note: Optional[str] = Field(None, max_length=300)


class RideRequestCancel(BaseModel):
    reason: Optional[str] = Field(None, max_length=300, json_schema_extra={"example": "Schedule changed"})


class RideRequestResponse(BaseModel):
    id: int
    ride_id: int
    passenger_id: int
    pickup_point: str
    note: Optional[str] = None
    status: str
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    cancelled_at: Optional[datetime] = None
    cancellation_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    passenger: Optional[PublicPassengerInfo] = None
    ride: Optional[RideResponse] = None

    model_config = ConfigDict(from_attributes=True)

