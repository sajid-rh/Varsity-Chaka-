from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class UniversityBase(BaseModel):
    name: str = Field(..., max_length=150, example="Daffodil International University")
    slug: str = Field(..., max_length=50, example="diu")
    email_domain: str = Field(..., max_length=100, example="diu.edu.bd")
    logo_url: Optional[str] = Field(None, max_length=255)
    primary_color: Optional[str] = Field("#16a34a", max_length=20)
    is_active: bool = Field(default=True)


class UniversityCreate(UniversityBase):
    pass


class UniversityResponse(UniversityBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

