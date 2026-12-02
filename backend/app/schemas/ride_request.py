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
    offered_fare_bdt: Optional[int] = Field(None, ge=50, description="Optional fare offered by passenger (>= proposed ride fare)")


class RiderCounterOfferIn(BaseModel):
    counter_fare_bdt: int = Field(..., ge=50, description="Rider counter-offer fare in BDT")
    note: Optional[str] = Field(None, max_length=300)


class CounterOfferRespondIn(BaseModel):
    accept: bool = Field(..., description="Whether passenger accepts the rider's negotiated fare")


class RideRequestCancel(BaseModel):
    reason: Optional[str] = Field(None, max_length=300, json_schema_extra={"example": "Schedule changed"})


class CashSelectIn(BaseModel):
    amount_bdt: Optional[int] = Field(None, gt=0, description="Fuel contribution amount in BDT")
    notes: Optional[str] = Field(None, max_length=255)


class CashConfirmIn(BaseModel):
    confirm_arrival: bool = Field(True, description="Explicit confirmation of destination arrival")
    notes: Optional[str] = Field(None, max_length=255)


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

    # Payment & Fare Negotiation Lifecycle
    payment_status: str = "unpaid"
    payment_method: Optional[str] = None
    payment_amount: Optional[int] = None
    proposed_fare_bdt: Optional[int] = None
    offered_fare_bdt: Optional[int] = None
    rider_counter_fare_bdt: Optional[int] = None
    fare_negotiation_note: Optional[str] = None
    platform_fee_bdt: Optional[float] = None
    rider_earnings_bdt: Optional[float] = None
    cash_confirmed_by_id: Optional[int] = None
    cash_confirmed_by_name: Optional[str] = None
    cash_confirmed_at: Optional[datetime] = None

    # Destination Arrival Verification
    destination_arrived: bool = False
    destination_arrived_at: Optional[datetime] = None

    # Review Status
    has_reviewed: bool = False

    created_at: datetime
    updated_at: datetime

    passenger: Optional[PublicPassengerInfo] = None
    ride: Optional[RideResponse] = None

    model_config = ConfigDict(from_attributes=True)

