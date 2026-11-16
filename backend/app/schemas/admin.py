from datetime import datetime
from typing import Optional, List, Dict, Any, Union
from pydantic import BaseModel, ConfigDict, Field


class AdminLogin(BaseModel):
    username_or_email: str = Field(..., min_length=2, json_schema_extra={"example": "tarek"})
    password: str = Field(..., min_length=1)


class AdminOperationalInsights(BaseModel):
    network_health_pct: float = 99.8
    peak_window: str = "08:00 AM – 10:00 AM"
    avg_match_time_min: float = 3.2
    high_demand_corridor: str = "Mirpur 10 - Ashulia"
    completion_rate_pct: float = 96.4


class AdminDashboardStats(BaseModel):
    total_users: int
    total_students: int
    total_riders: int
    active_commuters: int
    verified_users: int
    pending_verifications: int
    total_universities: int
    active_tenants: int
    total_campuses: int
    total_corridors: int
    institutional_domains: int
    total_rides: int
    active_rides: int
    completed_rides: int
    daily_rides: int
    total_ride_requests: int
    match_success_rate: float
    safety_compliance_rate: float
    total_gmv_bdt: int
    avg_contribution_bdt: int
    growth_rate_pct: float = 18.4
    operational_insights: AdminOperationalInsights
    environment: str = "production-ready"
    phase: str = "Phase 11 - Full Dynamic Enterprise Architecture"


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
    rider_verification_status: Optional[str] = "unverified"
    student_id_verified: bool = False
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
    rider_verification_status: Optional[str] = "unverified"
    student_id_verified: bool = False
    driving_license_number: Optional[str] = None
    driving_license_expiry: Optional[str] = None
    is_email_verified: bool
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class AdminUserStatusUpdate(BaseModel):
    is_active: bool = Field(..., description="Target active status for the account")


class AdminUserUpdate(BaseModel):
    full_name: Optional[str] = None
    student_id: Optional[str] = None
    role: Optional[str] = None
    is_rider: Optional[bool] = None
    is_active: Optional[bool] = None
    is_email_verified: Optional[bool] = None


class AdminUserRoleUpdate(BaseModel):
    role: str = Field(..., description="Target role: student, admin, university_admin, super_admin")


class AdminRiderVerificationAction(BaseModel):
    status: str = Field(..., description="'approved' or 'rejected'")
    note: Optional[str] = None


class AdminUniversityListItem(BaseModel):
    id: int
    name: str
    slug: str
    email_domain: str
    logo_url: Optional[str] = None
    primary_color: Optional[str] = None
    is_active: bool
    user_count: int = 0
    rider_count: int = 0
    rides_count: int = 0
    verification_rate: float = 100.0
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
    active_corridors: int = 0
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminUniversityCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    slug: str = Field(..., min_length=2, max_length=50)
    email_domain: str = Field(..., min_length=3, max_length=100)
    logo_url: Optional[str] = None
    primary_color: Optional[str] = "#16a34a"
    is_active: bool = True


class AdminVerificationSummary(BaseModel):
    total_users: int
    verified_students: int
    pending_email_verifications: int
    registered_riders: int
    pending_rider_documents: int = 0
    verified_riders: int = 0
    recent_verifications: List[AdminUserListItem]


class AdminUniversityMetric(BaseModel):
    id: int
    name: str
    slug: str
    primary_color: str
    users_count: int
    riders_count: int
    rides_count: int
    completion_rate: float


class AdminAnalyticsResponse(BaseModel):
    range: str
    labels: List[str]
    user_growth: List[int]
    verified_growth: List[int]
    ride_requests: List[int]
    completed_rides: List[int]
    svg_area_path: str
    svg_users_line: str
    svg_verified_line: str
    svg_requests_line: str
    user_distribution: Dict[str, int]
    university_comparison: List[AdminUniversityMetric]
    heatmap_matrix: List[List[int]]


class AdminActivityItem(BaseModel):
    id: int
    event_type: str
    title: str
    description: str
    severity: str
    timestamp: datetime
    time_ago: str
    user_name: Optional[str] = None
    user_email: Optional[str] = None
    user_role: Optional[str] = None
    user_avatar: Optional[str] = None
    university_name: Optional[str] = None
    university_slug: Optional[str] = None
    metadata_json: Optional[str] = None


class AdminCorridorItem(BaseModel):
    name: str
    university_name: str
    university_slug: str
    active_rides: int
    completed_rides: int
    avg_fare: int
    peak_demand: str
    status: str


class AdminAlertItem(BaseModel):
    id: str
    title: str
    description: str
    priority: str
    category: str
    timestamp: str
    action_label: Optional[str] = None
    action_href: Optional[str] = None


class AdminSearchResultItem(BaseModel):
    id: Union[int, str]
    category: str  # "users", "universities", "rides", "navigation"
    title: str
    subtitle: str
    badge: Optional[str] = None
    badge_variant: Optional[str] = "default"  # "primary", "success", "warning", "info"
    icon: Optional[str] = None
    url: str
    metadata: Optional[Dict[str, Any]] = None


class AdminUniversalSearchResponse(BaseModel):
    query: str
    total_results: int
    categories: Dict[str, List[AdminSearchResultItem]] = Field(default_factory=dict)
    results: List[AdminSearchResultItem] = Field(default_factory=list)
