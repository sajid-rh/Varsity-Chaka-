from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str = Field(default="healthy", description="Current backend status")
    app: str = Field(default="Varsity Chaka API", description="Application name")
    version: str = Field(default="1.0.0", description="API version")
    database: str = Field(default="connected", description="Database connection health")
    timestamp: datetime = Field(default_factory=datetime.utcnow, description="UTC timestamp of the check")


class MessageResponse(BaseModel):
    message: str
    detail: Optional[str] = None

