from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class MotorcycleBase(BaseModel):
    brand: str = Field(..., min_length=2, max_length=50, json_schema_extra={"example": "Yamaha"})
    model: str = Field(..., min_length=2, max_length=50, json_schema_extra={"example": "FZS V3"})
    license_plate: str = Field(..., min_length=3, max_length=50, json_schema_extra={"example": "Dhaka Metro-La 12-3456"})
    color: str = Field(..., min_length=2, max_length=30, json_schema_extra={"example": "Matte Black"})
    cc: Optional[int] = Field(None, json_schema_extra={"example": 150})
    registration_number: Optional[str] = Field(None, max_length=50)


class MotorcycleCreate(MotorcycleBase):
    is_active: Optional[bool] = True


class MotorcycleUpdate(BaseModel):
    brand: Optional[str] = None
    model: Optional[str] = None
    license_plate: Optional[str] = None
    color: Optional[str] = None
    cc: Optional[int] = None
    registration_number: Optional[str] = None
    is_active: Optional[bool] = None


class MotorcycleResponse(MotorcycleBase):
    id: int
    user_id: int
    is_active: bool
    is_verified: bool
    registration_doc_url: Optional[str] = None
    motorcycle_photo_url: Optional[str] = None
    rejection_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

