from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, Field


class AdminLogin(BaseModel):
    username_or_email: str = Field(..., min_length=2, json_schema_extra={"example": "tarek"})
    password: str = Field(..., min_length=1)


class AdminDashboardStats(BaseModel):
    total_users: int
    total_universities: int
    verified_users: int
    pending_verifications: int
    total_riders: int
    active_tenants: int
    environment: str = "development"
    phase: str = "Phase 3 - Admin Dashboard Foundation"


class AdminUserListItem(BaseModel):
    id: int
    full_name: str
    username: Optional[str] = None
    email: str
    student_id: Optional[str] = None
    university_id: int
    university_name: Optional[str] = None
    university_slug: Optional[str] = None
    role: str
    is_rider: bool
    is_passenger: bool = True
    is_email_verified: bool
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminUserDetail(BaseModel):
    id: int
    full_name: str
    username: Optional[str] = None
    email: str
    student_id: Optional[str] = None
    university_id: int
    university_name: Optional[str] = None
    university_slug: Optional[str] = None
    role: str
    is_rider: bool
    is_passenger: bool
    is_email_verified: bool
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class AdminUserStatusUpdate(BaseModel):
    is_active: bool = Field(..., description="Target active status for the account")


class AdminUserRoleUpdate(BaseModel):
    role: str = Field(..., description="Target role: student, admin, university_admin, super_admin")


class AdminUniversityListItem(BaseModel):
    id: int
    name: str
    slug: str
    email_domain: str
    logo_url: Optional[str] = None
    primary_color: Optional[str] = None
    is_active: bool
    user_count: int = 0
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminUniversityDetail(BaseModel):
    id: int
    name: str
    slug: str
    email_domain: str
    logo_url: Optional[str] = None
    primary_color: Optional[str] = None
    is_active: bool
    total_users: int = 0
    total_students: int = 0
    total_riders: int = 0
    total_verified: int = 0
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminVerificationSummary(BaseModel):
    total_users: int
    verified_students: int
    pending_email_verifications: int
    registered_riders: int
    pending_rider_documents: int = 0
    verified_riders: int = 0
    recent_verifications: List[AdminUserListItem]


