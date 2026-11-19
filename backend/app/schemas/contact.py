from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field, EmailStr


class ContactMessageCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    role: str = Field("student", max_length=50)
    subject: str = Field(..., min_length=2, max_length=200)
    message: str = Field(..., min_length=10, max_length=3000)


class ContactMessageResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    subject: str
    message: str
    is_resolved: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
