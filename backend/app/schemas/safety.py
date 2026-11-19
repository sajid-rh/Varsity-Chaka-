from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, Field


class EmergencyContactCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    relationship_type: str = Field("guardian", max_length=50) # parent, guardian, sibling, friend
    phone: str = Field(..., min_length=11, max_length=15, json_schema_extra={"example": "01712345678"})
    is_primary: bool = Field(False)


class EmergencyContactResponse(BaseModel):
    id: int
    user_id: int
    name: str
    relationship_type: str
    phone: str
    is_primary: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SOSTriggerRequest(BaseModel):
    note: Optional[str] = Field(None, max_length=300)
    reason: Optional[str] = Field(None, max_length=300)
    current_lat: Optional[float] = Field(None, ge=-90.0, le=90.0)
    latitude: Optional[float] = Field(None, ge=-90.0, le=90.0)
    current_lng: Optional[float] = Field(None, ge=-180.0, le=180.0)
    longitude: Optional[float] = Field(None, ge=-180.0, le=180.0)

    @property
    def resolved_lat(self) -> Optional[float]:
        return self.current_lat if self.current_lat is not None else self.latitude

    @property
    def resolved_lng(self) -> Optional[float]:
        return self.current_lng if self.current_lng is not None else self.longitude

    @property
    def resolved_note(self) -> Optional[str]:
        return self.note or self.reason


class SOSResponse(BaseModel):
    incident_id: int
    ride_id: Optional[int] = None
    status: str
    contacts_notified: int
    message: str


class IncidentReportCreate(BaseModel):
    reported_user_id: Optional[int] = None
    ride_id: Optional[int] = None
    incident_type: str = Field(..., max_length=50) # reckless_driving, harassment, fare_dispute, other
    description: str = Field(..., min_length=10, max_length=2000)
    severity: str = Field("medium", max_length=20) # low, medium, high, critical


class IncidentReportResponse(BaseModel):
    id: int
    reporter_id: int
    reporter_name: Optional[str] = None
    reported_user_id: Optional[int] = None
    reported_user_name: Optional[str] = None
    ride_id: Optional[int] = None
    incident_type: str
    severity: str
    description: str
    status: str
    admin_notes: Optional[str] = None
    created_at: datetime
    resolved_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class IncidentResolveRequest(BaseModel):
    status: str = Field(..., max_length=20) # investigating, resolved, dismissed
    admin_notes: str = Field(..., min_length=3, max_length=1000)
