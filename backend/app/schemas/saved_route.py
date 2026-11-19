from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class SavedRouteCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    origin: str = Field(..., min_length=2, max_length=150)
    destination: str = Field(..., min_length=2, max_length=150)
    corridor: Optional[str] = Field(None, max_length=100)


class SavedRouteResponse(BaseModel):
    id: int
    user_id: int
    name: str
    origin: str
    destination: str
    corridor: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
