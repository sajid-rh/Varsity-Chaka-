from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class SupportTicketCreate(BaseModel):
    category: str = Field(..., max_length=50) # ride_issue, lost_found, fuel_split, account_verification, technical_bug, general
    subject: str = Field(..., min_length=2, max_length=200)
    description: str = Field(..., min_length=5, max_length=3000)


class SupportTicketResponse(BaseModel):
    id: int
    user_id: int
    ticket_number: str
    category: str
    subject: str
    description: str
    status: str
    admin_response: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
