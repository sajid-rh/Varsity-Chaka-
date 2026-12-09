from datetime import datetime
from typing import Optional, List, Dict, Any, Union
from pydantic import BaseModel, ConfigDict, Field, EmailStr

# University Identity & Branding
class UniTenantInfo(BaseModel):
    id: int
    name: str
    slug: str
    email_domain: str
    logo_url: Optional[str] = None
    primary_color: Optional[str] = "#0d9488"
    is_active: bool = True
    campus_count: int = 1
    established_corridors: int = 0

class UniAdminInfo(BaseModel):
    id: int
    full_name: str
    username: Optional[str] = None
    email: str
    role: str
    university_id: int
    must_change_password: bool = False

# Operational Status Banner
class UniOperationalStatus(BaseModel):
    status: str = "operational"
    status_label: str = "Live & Synchronized"
    active_students: int
    active_riders: int
    active_rides: int
    verification_health_pct: float
    pending_actions_count: int
    last_synced_at: str

# 8 KPI Stat Cards
class UniKPICards(BaseModel):
    total_students: int
    verified_students: int
    total_riders: int
    verified_riders: int
    total_passengers: int
    active_rides: int
    completed_rides: int
    pending_verifications: int

# Operational Insights (5 Compact Pills)
class UniOperationalInsights(BaseModel):
    network_health_pct: float = 99.8
    peak_window: str = "08:00 AM – 10:00 AM"
    avg_match_time_min: float = 3.2
    high_demand_corridor: str = "Campus Main Gate – City Center"
    completion_rate_pct: float = 96.4

# Analytics & SVG Graph Lines
class UniAnalyticsSummary(BaseModel):
    range: str = "7d"
    labels: List[str]
    student_growth: List[int]
    rider_growth: List[int]
    ride_requests: List[int]
    completed_rides: List[int]
    svg_area_path: str
    svg_users_line: str
    svg_verified_line: str
    svg_requests_line: str
    popular_corridors: List[Dict[str, Any]]
    peak_hours: List[Dict[str, Any]]
    ride_completion_rate: float
    ride_cancellation_rate: float

# Operational Sections items
class UniRecentStudentItem(BaseModel):
    id: int
    full_name: str
    student_id: Optional[str] = None
    email: str
    department: Optional[str] = None
    is_verified: bool
    created_at: str

class UniRecentRiderItem(BaseModel):
    id: int
    full_name: str
    phone: Optional[str] = None
    license_number: Optional[str] = None
    motorcycle_model: Optional[str] = None
    status: str
    applied_at: str

class UniRecentRideItem(BaseModel):
    id: int
    rider_name: str
    origin: str
    destination: str
    corridor: str
    status: str
    contribution_bdt: int
    departure_time: str

class UniRecentSafetyItem(BaseModel):
    id: int
    incident_type: str
    severity: str
    reporter_name: str
    status: str
    created_at: str

class UniRecentAnnouncementItem(BaseModel):
    id: int
    title: str
    content: str
    category: str
    created_at: str
    is_active: bool

class UniActionRequiredItem(BaseModel):
    id: str
    category: str
    title: str
    description: str
    action_url: str
    priority: str = "medium"

# Combined Main Dashboard Response
class UniDashboardResponse(BaseModel):
    university: UniTenantInfo
    admin: UniAdminInfo
    operational_status: UniOperationalStatus
    kpi_cards: UniKPICards
    operational_insights: UniOperationalInsights
    analytics: UniAnalyticsSummary
    recent_students: List[UniRecentStudentItem]
    recent_riders: List[UniRecentRiderItem]
    recent_rides: List[UniRecentRideItem]
    recent_safety_reports: List[UniRecentSafetyItem]
    recent_announcements: List[UniRecentAnnouncementItem]
    required_actions: List[UniActionRequiredItem]

# User & Student Creation / Update
class UniUserCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    student_id: Optional[str] = Field(None, max_length=50)
    phone: Optional[str] = Field(None, max_length=20)
    department: Optional[str] = Field(None, max_length=100)
    password: str = Field(..., min_length=8)
    role: str = "student"
    is_rider: bool = False
    is_passenger: bool = True

class UniUserItem(BaseModel):
    id: int
    university_id: Optional[int] = None
    full_name: str
    username: Optional[str] = None
    email: str
    student_id: Optional[str] = None
    phone: Optional[str] = None
    department: Optional[str] = None
    role: str
    is_rider: bool
    is_passenger: bool
    rider_verification_status: str
    student_id_verified: bool
    is_active: bool
    profile_photo: Optional[str] = None
    created_at: str

class UniRiderItem(BaseModel):
    id: int
    user_id: int
    university_id: Optional[int] = None
    university_name: Optional[str] = None
    full_name: str
    email: str
    phone: Optional[str] = None
    student_id: Optional[str] = None
    department: Optional[str] = None
    batch: Optional[str] = None
    is_rider: bool = False
    is_passenger: bool = True
    account_type: str = "rider"
    student_id_verified: bool = False
    driving_license_number: Optional[str] = None
    driving_license_expiry: Optional[str] = None
    rider_verification_status: str
    uni_admin_approved: bool = False
    super_admin_approved: bool = False
    uni_admin_verified_at: Optional[str] = None
    super_admin_verified_at: Optional[str] = None
    motorcycle_brand: Optional[str] = None
    motorcycle_model: Optional[str] = None
    license_plate: Optional[str] = None
    motorcycle_color: Optional[str] = None
    motorcycle_cc: Optional[int] = None
    registration_number: Optional[str] = None
    motorcycle_photo_url: Optional[str] = None
    license_front_url: Optional[str] = None
    license_back_url: Optional[str] = None
    student_id_card_url: Optional[str] = None
    nid_card_url: Optional[str] = None
    registration_document_url: Optional[str] = None
    rider_rejection_reason: Optional[str] = None
    applied_at: Optional[str] = None
    decision_date: Optional[str] = None
    reviewed_by_name: Optional[str] = None
    reviewed_by_email: Optional[str] = None
    rating_avg: float = 5.0
    rating_count: int = 0

class UniRideItem(BaseModel):
    id: int
    rider_id: int
    rider_name: str
    rider_phone: Optional[str] = None
    origin: str
    destination: str
    corridor: str
    departure_time: str
    available_seats: int
    contribution_bdt: int
    status: str
    passenger_count: int = 0
    passengers: List[str] = []

class UniCampusLocation(BaseModel):
    id: int
    name: str
    code: str
    address: str
    corridors: List[str]
    pickup_points: List[str]
    dropoff_points: List[str]
    is_main: bool = False

class UniCampusOverview(BaseModel):
    university_name: str
    university_slug: str
    email_domain: str
    logo_url: Optional[str] = None
    primary_color: str
    total_campuses: int
    locations: List[UniCampusLocation]
    active_corridors: List[str]

class UniCampusUpdate(BaseModel):
    primary_color: Optional[str] = None
    logo_url: Optional[str] = None

class UniAnnouncementCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=150)
    content: str = Field(..., min_length=5, max_length=1000)
    category: str = "general" # general, ride_safety, corridor_update, event

class UniAnnouncementItem(BaseModel):
    id: int
    title: str
    content: str
    category: str
    created_at: str
    is_active: bool = True

class UniSafetyIncidentItem(BaseModel):
    id: int
    reporter_id: int
    reporter_name: str
    reporter_email: str
    reported_user_name: Optional[str] = None
    ride_id: Optional[int] = None
    incident_type: str
    severity: str
    description: str
    status: str
    admin_notes: Optional[str] = None
    created_at: str
    resolved_at: Optional[str] = None

class UniSafetyResolveRequest(BaseModel):
    admin_notes: str = Field(..., min_length=3, max_length=500)
    status: str = "resolved"

class UniSettingsData(BaseModel):
    university_id: int
    university_name: str
    email_domain: str
    primary_color: str
    ride_radius_km: int = 25
    max_daily_rides_per_rider: int = 6
    require_student_id_approval: bool = True
    require_helmet_compliance: bool = True
    notifications_enabled: bool = True
    allow_cross_university_rides: bool = False

class UniSettingsUpdate(BaseModel):
    primary_color: Optional[str] = None
    ride_radius_km: Optional[int] = None
    max_daily_rides_per_rider: Optional[int] = None
    require_student_id_approval: Optional[bool] = None
    require_helmet_compliance: Optional[bool] = None
    notifications_enabled: Optional[bool] = None
    allow_cross_university_rides: Optional[bool] = None
