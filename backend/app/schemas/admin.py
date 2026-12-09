from datetime import datetime
from typing import Optional, List, Dict, Any, Union
from pydantic import BaseModel, ConfigDict, Field, EmailStr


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
    license_front_url: Optional[str] = None
    license_back_url: Optional[str] = None
    student_id_card_url: Optional[str] = None
    nid_card_url: Optional[str] = None
    uni_admin_approved: bool = False
    super_admin_approved: bool = False
    uni_admin_verified_at: Optional[datetime] = None
    super_admin_verified_at: Optional[datetime] = None
    rider_rejection_reason: Optional[str] = None
    rider_applied_at: Optional[datetime] = None
    rider_verified_at: Optional[datetime] = None
    is_email_verified: bool
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class AdminUserCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr = Field(..., max_length=150)
    password: str = Field(..., min_length=6, max_length=100)
    university_id: int = Field(..., gt=0)
    role: str = Field(default="student", description="Role: student, passenger, admin, university_admin, super_admin")
    student_id: Optional[str] = None
    is_rider: bool = False
    is_active: bool = True
    is_email_verified: bool = True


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
    status: str = Field("approved", description="'approved' or 'rejected'")
    note: Optional[str] = None


class AdminRiderRejectionAction(BaseModel):
    reason: str = Field(..., min_length=3, max_length=500, description="Mandatory administrative rejection reason.")


class AdminRiderRevokeAction(BaseModel):
    reason: str = Field(..., min_length=3, max_length=500, description="Mandatory administrative revocation reason.")


class AdminMotorcycleRejectionAction(BaseModel):
    reason: str = Field(..., min_length=3, max_length=500, description="Mandatory motorcycle rejection reason.")


class AdminMotorcycleVerifyResponse(BaseModel):
    message: str
    motorcycle_id: int
    user_id: int
    is_verified: bool
    rejection_reason: Optional[str] = None


class AdminRiderQueueDocumentItem(BaseModel):
    license_front_url: Optional[str] = None
    license_back_url: Optional[str] = None
    student_id_card_url: Optional[str] = None
    nid_card_url: Optional[str] = None
    registration_doc_url: Optional[str] = None
    motorcycle_photo_url: Optional[str] = None
    license_front_stream: Optional[str] = None
    license_back_stream: Optional[str] = None
    student_id_card_stream: Optional[str] = None
    nid_card_stream: Optional[str] = None
    registration_doc_stream: Optional[str] = None
    motorcycle_photo_stream: Optional[str] = None


class AdminRiderQueueMotorcycleItem(BaseModel):
    id: int
    brand: str
    model: str
    license_plate: str
    color: str
    cc: Optional[int] = None
    is_verified: bool
    registration_number: Optional[str] = None
    registration_doc_url: Optional[str] = None
    motorcycle_photo_url: Optional[str] = None
    motorcycle_photo_stream: Optional[str] = None
    rejection_reason: Optional[str] = None


class AdminRiderQueueItem(BaseModel):
    user_id: int
    id: Optional[int] = None
    full_name: str
    email: str
    phone: Optional[str] = None
    department: Optional[str] = None
    batch: Optional[str] = None
    student_id: Optional[str] = None
    university_id: int
    university_name: Optional[str] = None
    university_slug: Optional[str] = None
    role: str
    is_rider: bool
    is_passenger: bool = True
    account_type: str = "rider"
    rider_verification_status: str
    uni_admin_approved: bool = False
    super_admin_approved: bool = False
    uni_admin_verified_at: Optional[datetime] = None
    super_admin_verified_at: Optional[datetime] = None
    rider_applied_at: Optional[datetime] = None
    rider_verified_at: Optional[datetime] = None
    decision_date: Optional[datetime] = None
    rider_verified_by_id: Optional[int] = None
    reviewed_by_name: Optional[str] = None
    reviewed_by_email: Optional[str] = None
    reviewing_university_admin: Optional[str] = None
    rider_rejection_reason: Optional[str] = None
    driving_license_number: Optional[str] = None
    driving_license_expiry: Optional[str] = None
    student_id_verified: bool
    documents: AdminRiderQueueDocumentItem
    motorcycle: Optional[AdminRiderQueueMotorcycleItem] = None
    created_at: datetime


class AdminRiderQueueResponse(BaseModel):
    items: List[AdminRiderQueueItem]
    total: int
    page: int
    per_page: int
    total_pages: int
    total_pending: Optional[int] = 0
    total_approved: Optional[int] = 0
    total_rejected: Optional[int] = 0
    university_stats: Optional[List[Dict[str, Any]]] = None


class AdminLicenseExpiryStats(BaseModel):
    total_riders: int
    valid: int
    expiring_30d: int
    expiring_7d: int
    expired: int


class AdminExpiryScanResponse(BaseModel):
    scanned: int
    expired_count: int
    expiring_7d_count: int
    expiring_30d_count: int
    notifications_sent: int
    message: str


class AdminInitialAdminCreate(BaseModel):
    admin_full_name: str = Field(..., min_length=2, max_length=100, description="Full name of initial university administrator")
    admin_email: EmailStr = Field(..., description="Institutional email address matching university domain")
    admin_phone: Optional[str] = Field(None, max_length=20, description="Optional administrator phone number")
    admin_username: Optional[str] = Field(None, max_length=50, description="Administrator username for login")
    admin_password: Optional[str] = Field(None, min_length=4, max_length=100, description="Administrator direct login password")
    activation_method: str = Field(default="email_invite", description="'email_invite', 'dev_link', or 'direct_credentials'")


class AdminUniversityListItem(BaseModel):
    id: int
    name: str
    slug: str
    email_domain: str
    logo_url: Optional[str] = None
    primary_color: Optional[str] = None
    is_active: bool
    is_archived: bool = False
    archived_at: Optional[datetime] = None
    archival_reason: Optional[str] = None
    user_count: int = 0
    rider_count: int = 0
    rides_count: int = 0
    verification_rate: float = 100.0
    created_at: datetime
    initial_admin_name: Optional[str] = None
    initial_admin_email: Optional[str] = None
    initial_admin_username: Optional[str] = None
    initial_admin_password: Optional[str] = None
    initial_admin_status: Optional[str] = None
    invitation_token: Optional[str] = None
    activation_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class AdminUniversityDetail(BaseModel):
    id: int
    name: str
    slug: str
    email_domain: str
    logo_url: Optional[str] = None
    primary_color: Optional[str] = None
    is_active: bool
    is_archived: bool = False
    archived_at: Optional[datetime] = None
    archival_reason: Optional[str] = None
    archived_by_id: Optional[int] = None
    total_users: int = 0
    total_students: int = 0
    total_riders: int = 0
    total_verified: int = 0
    active_corridors: int = 0
    created_at: datetime
    initial_admin_name: Optional[str] = None
    initial_admin_email: Optional[str] = None
    initial_admin_username: Optional[str] = None
    initial_admin_password: Optional[str] = None
    initial_admin_status: Optional[str] = None
    invitation_token: Optional[str] = None
    activation_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class AdminUniversityDependencyCheck(BaseModel):
    university_id: int
    name: str
    slug: str
    email_domain: Optional[str] = None
    is_active: bool
    is_archived: bool
    students_count: int
    registered_students_count: Optional[int] = None
    riders_count: int
    registered_riders_count: Optional[int] = None
    administrators_count: int
    university_admins_count: Optional[int] = None
    total_users_count: int
    active_rides_count: int
    total_rides_count: int
    active_bookings_count: int
    can_archive: bool
    blocking_reasons: List[str]
    can_permanently_delete: bool = False
    permanent_delete_blocking_reasons: List[str] = []


class AdminUniversityArchiveRequest(BaseModel):
    confirmation_name: str
    reason: Optional[str] = None


class AdminUniversityRestoreRequest(BaseModel):
    reason: Optional[str] = None


class AdminUniversityPermanentDeleteRequest(BaseModel):
    confirmation_name: str
    confirmation_text: Optional[str] = "DELETE PERMANENTLY"
    reason: Optional[str] = None


class AdminUniversityCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    slug: str = Field(..., min_length=2, max_length=50)
    email_domain: str = Field(..., min_length=3, max_length=100)
    logo_url: Optional[str] = None
    primary_color: Optional[str] = "#16a34a"
    is_active: bool = True
    initial_admin: Optional[AdminInitialAdminCreate] = None


class AdminInvitationItem(BaseModel):
    id: int
    email: str
    full_name: str
    phone: Optional[str] = None
    university_id: int
    user_id: Optional[int] = None
    status: str
    activation_method: str
    token: Optional[str] = None
    activation_url: Optional[str] = None
    expires_at: datetime
    created_at: datetime
    accepted_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class AdminInvitationVerifyResponse(BaseModel):
    valid: bool
    email: str
    full_name: str
    university_id: int
    university_name: str
    university_slug: str
    expires_at: datetime


class AdminInvitationActivateRequest(BaseModel):
    password: str = Field(..., min_length=8, max_length=100, description="New strong password")
    confirm_password: Optional[str] = None


class AdminInvitationResendRequest(BaseModel):
    email: Optional[EmailStr] = None
    user_id: Optional[int] = None
    invitation_id: Optional[int] = None


class AdminUniversityStatusUpdate(BaseModel):
    is_active: bool = Field(..., description="Target active status for the university partition")


class AdminUniversityUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    email_domain: Optional[str] = None
    logo_url: Optional[str] = None
    primary_color: Optional[str] = None
    is_active: Optional[bool] = None
    admin_username: Optional[str] = None
    admin_password: Optional[str] = None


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


# Phase 3: Multi-University Administration & Tenant Controls
class AdminUniversityAdminItem(BaseModel):
    id: int
    full_name: str
    email: str
    university_id: int
    university_name: str
    role: str
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminUniversityAdminCreate(BaseModel):
    user_id: int = Field(..., description="ID of student/staff to promote to University Administrator")
    university_id: Optional[int] = Field(None, description="Target university ID (defaults to creator tenant for uni admins)")


class TenantOperationalControls(BaseModel):
    university_id: int
    university_name: str
    is_active: bool
    max_pillion_seats: int = 1
    helmet_required: bool = True
    operating_start_time: str = "06:00"
    operating_end_time: str = "22:00"
    allowed_domain: str


class TenantOperationalControlsUpdate(BaseModel):
    is_active: Optional[bool] = None
    max_pillion_seats: Optional[int] = None
    helmet_required: Optional[bool] = None
    operating_start_time: Optional[str] = None
    operating_end_time: Optional[str] = None


# ============================================================================
# PHASE B: SUPER ADMIN DYNAMIC INTEGRATION SCHEMAS
# ============================================================================

# --- Module 1: Ride Management & Matching Oversight ---

class AdminRideListItem(BaseModel):
    id: int
    rider_id: int
    rider_name: str
    rider_email: str
    rider_phone: Optional[str] = None
    rider_avatar: Optional[str] = None
    university_id: Optional[int] = None
    university_name: Optional[str] = None
    motorcycle_id: Optional[int] = None
    motorcycle_info: Optional[str] = None
    origin: str
    destination: str
    corridor: Optional[str] = None
    departure_time: datetime
    available_seats: int
    contribution_bdt: float
    helmet_provided: bool
    status: str
    passenger_count: int = 0
    passengers: List[str] = []
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminRideListResponse(BaseModel):
    total: int
    page: int
    limit: int
    rides: List[AdminRideListItem]


class AdminRideDetail(BaseModel):
    id: int
    rider: Dict[str, Any]
    motorcycle: Optional[Dict[str, Any]] = None
    university: Optional[Dict[str, Any]] = None
    origin: str
    destination: str
    corridor: Optional[str] = None
    departure_time: datetime
    available_seats: int
    contribution_bdt: float
    helmet_provided: bool
    notes: Optional[str] = None
    status: str
    created_at: datetime
    requests: List[Dict[str, Any]] = []
    locations: List[Dict[str, Any]] = []
    reviews: List[Dict[str, Any]] = []
    incidents: List[Dict[str, Any]] = []


class AdminRideCancelRequest(BaseModel):
    reason: str = Field(..., min_length=3, description="Administrative cancellation justification")


class AdminMatchingOverview(BaseModel):
    total_active_rides: int
    total_pending_requests: int
    total_confirmed_matches: int
    match_success_rate: float
    average_proximity_km: float
    strict_institutional_isolation: bool = True
    max_pillion_seat_limit: int = 1
    top_corridors: List[Dict[str, Any]]


class AdminMatchingRequestItem(BaseModel):
    id: int
    ride_id: int
    passenger_id: int
    passenger_name: str
    passenger_email: str
    rider_name: str
    origin: str
    destination: str
    pickup_point: Optional[str] = None
    status: str
    created_at: datetime


class AdminMatchingRequestResponse(BaseModel):
    total: int
    requests: List[AdminMatchingRequestItem]


# --- Module 2: Communication Center ---

class AdminNotificationItem(BaseModel):
    id: int
    user_id: int
    user_name: str
    user_email: str
    university_name: Optional[str] = None
    title: str
    message: str
    notification_type: str
    is_read: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminNotificationListResponse(BaseModel):
    total: int
    notifications: List[AdminNotificationItem]


class AdminBroadcastNotificationRequest(BaseModel):
    title: str = Field(..., min_length=3)
    message: str = Field(..., min_length=5)
    notification_type: str = Field("announcement", description="system, safety, alert, announcement")
    target_audience: str = Field("all", description="all, students, riders, passengers, unverified")
    university_id: Optional[int] = None


class AdminBroadcastNotificationResponse(BaseModel):
    delivered_count: int
    target_audience: str
    message: str


class AdminAnnouncementItem(BaseModel):
    id: int
    title: str
    content: str
    category: str
    target_scope: str
    university_id: Optional[int] = None
    is_active: bool
    created_at: str


class AdminAnnouncementCreateRequest(BaseModel):
    title: str = Field(..., min_length=3)
    content: str = Field(..., min_length=5)
    category: str = Field("general", description="general, safety, policy, campus")
    university_id: Optional[int] = None


# --- Module 3: Finance & Promotions ---

class AdminFinanceOverview(BaseModel):
    total_fuel_contributions_bdt: float
    completed_cost_sharing_rides: int
    active_rides_cost_sharing_bdt: float
    average_contribution_per_ride_bdt: float
    platform_fee_retained_bdt: float = 0.0
    total_corridors_active: int
    mfs_gateways: Dict[str, Any]


class AdminCostSharingTransactionItem(BaseModel):
    ride_id: int
    completed_at: Optional[datetime] = None
    rider_name: str
    passenger_name: str
    corridor: str
    origin: str
    destination: str
    contribution_bdt: float
    payment_method: str = "Cash / Campus Peer Fuel Sharing"
    status: str


class AdminTransactionsResponse(BaseModel):
    total: int
    transactions: List[AdminCostSharingTransactionItem]


class AdminPromotionItem(BaseModel):
    id: str
    code: str
    description: str
    discount_bdt: float
    valid_until: Optional[str] = None
    max_uses: int
    times_used: int
    is_active: bool
    created_at: str


class AdminPromotionCreateRequest(BaseModel):
    code: str = Field(..., min_length=3, max_length=20)
    description: str = Field(..., min_length=3)
    discount_bdt: float = Field(..., ge=0)
    valid_until: Optional[str] = None
    max_uses: int = Field(100, ge=1)


# --- Module 4: Analytics & Reports ---

class AdminAnalyticsOverview(BaseModel):
    total_users: int
    user_growth: List[Dict[str, Any]]
    rides_completed: int
    rides_active: int
    completion_rate: float
    active_riders: int
    total_fuel_saved_bdt: float
    top_corridors: List[Dict[str, Any]]


class AdminUniversityAnalyticsItem(BaseModel):
    id: int
    name: str
    domain: str
    students_count: int
    riders_count: int
    rides_offered: int
    rides_completed: int
    completion_rate: float

