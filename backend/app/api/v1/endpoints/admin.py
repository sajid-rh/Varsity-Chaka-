from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Query, status, Response, Body, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
import uuid

from app.api.deps import get_current_admin, get_current_super_admin
from app.api.v1.endpoints.auth import build_user_response
from app.core.security import create_access_token
from app.db.session import get_db
from app.models.user import User
from app.models.university import University
from app.models.university_billing import UniversityBilling
from app.schemas.admin import (
    AdminLogin,
    AdminDashboardStats,
    AdminUserListItem,
    AdminUserDetail,
    AdminUserCreate,
    AdminUserStatusUpdate,
    AdminUserUpdate,
    AdminUserRoleUpdate,
    AdminRiderVerificationAction,
    AdminRiderRejectionAction,
    AdminRiderRevokeAction,
    AdminMotorcycleRejectionAction,
    AdminMotorcycleVerifyResponse,
    AdminRiderQueueResponse,
    AdminLicenseExpiryStats,
    AdminExpiryScanResponse,
    AdminUniversityListItem,
    AdminUniversityDetail,
    AdminUniversityCreate,
    AdminUniversityUpdate,
    AdminUniversityStatusUpdate,
    AdminVerificationSummary,
    AdminAnalyticsResponse,
    AdminActivityItem,
    AdminCorridorItem,
    AdminAlertItem,
    AdminUniversalSearchResponse,
    AdminUniversityAdminItem,
    AdminUniversityAdminCreate,
    AdminInvitationItem,
    AdminInvitationResendRequest,
    TenantOperationalControls,
    TenantOperationalControlsUpdate,
    AdminUniversityDependencyCheck,
    AdminUniversityArchiveRequest,
    AdminUniversityRestoreRequest,
    AdminUniversityPermanentDeleteRequest,
    # Phase B schemas
    AdminRideListItem,
    AdminRideListResponse,
    AdminRideDetail,
    AdminRideCancelRequest,
    AdminMatchingOverview,
    AdminMatchingRequestResponse,
    AdminNotificationItem,
    AdminNotificationListResponse,
    AdminBroadcastNotificationRequest,
    AdminBroadcastNotificationResponse,
    AdminAnnouncementItem,
    AdminAnnouncementCreateRequest,
    AdminFinanceOverview,
    AdminCostSharingTransactionItem,
    AdminTransactionsResponse,
    AdminPromotionItem,
    AdminPromotionCreateRequest,
    AdminAnalyticsOverview,
    AdminUniversityAnalyticsItem,
)
from app.schemas.fare import PricingSettingsResponse, PricingSettingsUpdate
from app.models.system_setting import SystemSetting
from app.services.fare_service import FareService
from app.schemas.user import TokenResponse
from app.services.admin_service import AdminService
from app.services.admin_phase_b_service import AdminPhaseBService

router = APIRouter()


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Administrator Login",
    description="Authenticates an administrator using their username or email, returning a signed JWT access token.",
)
def admin_login(
    login_in: AdminLogin,
    db: Session = Depends(get_db)
):
    admin_user = AdminService.authenticate_admin(db, login_in)
    token = create_access_token(subject=admin_user.id)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=build_user_response(admin_user),
    )


@router.get(
    "/dashboard",
    response_model=AdminDashboardStats,
    summary="Admin Dashboard Overview Metrics",
    description="Returns aggregate real-time system metrics (total users, universities, rides, verifications).",
)
def get_dashboard_summary(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_dashboard_stats(db)


@router.get(
    "/analytics",
    response_model=AdminAnalyticsResponse,
    summary="Dynamic Growth & Mobility Analytics",
    description="Returns dynamically calculated timeline data, SVG coordinate paths, university comparisons, and commuter heatmap.",
)
def get_advanced_analytics(
    range: str = Query("7d", description="Time interval: 'today', '7d', '30d', '90d'"),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_advanced_analytics(db, range_param=range)


@router.get(
    "/activity",
    response_model=List[AdminActivityItem],
    summary="Real Platform Activity Stream",
    description="Returns recent audit events, verification submissions, and ride completions.",
)
def get_activity_stream(
    limit: int = Query(50, ge=1, le=200),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_activity_logs(db, limit=limit)


@router.get(
    "/corridors",
    response_model=List[AdminCorridorItem],
    summary="Live Campus Mobility Corridors",
    description="Returns active campus corridor routes, current demand, and ride counts.",
)
def get_corridors_overview(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_corridors_overview(db)


@router.get(
    "/alerts",
    response_model=List[AdminAlertItem],
    summary="Operational Priority Alerts",
    description="Returns dynamically generated priority alerts based on live database state.",
)
def get_alerts_overview(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_alerts(db)


@router.get(
    "/users",
    response_model=List[AdminUserListItem],
    summary="List Registered Users",
    description="Returns an overview list of registered users with verification status and assigned universities.",
)
def get_users_list(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    search: Optional[str] = Query(None),
    university_id: Optional[int] = Query(None),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_users_overview(
        db,
        skip=skip,
        limit=limit,
        search=search,
        university_id=university_id,
        current_admin=current_admin
    )


@router.post(
    "/users",
    response_model=AdminUserDetail,
    status_code=status.HTTP_201_CREATED,
    summary="Create New User Account",
    description="Registers a new platform user directly into the system with specified role, university, and status.",
)
def create_user_account(
    user_in: AdminUserCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.create_user(db, user_in=user_in, current_admin=current_admin)


@router.get(
    "/universities",
    response_model=List[AdminUniversityListItem],
    summary="List Configured Universities",
    description="Returns all university tenants with active user and corridor counts.",
)
def get_universities_list(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_universities_overview(db)


@router.post(
    "/universities",
    response_model=AdminUniversityListItem,
    status_code=status.HTTP_201_CREATED,
    summary="Create University Tenant",
    description="Onboards a new university tenant partition dynamically.",
)
def create_university_tenant(
    uni_in: AdminUniversityCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.create_university(db, uni_in=uni_in, current_admin=current_admin)


@router.get(
    "/users/{user_id}",
    response_model=AdminUserDetail,
    summary="Get User Details",
    description="Fetches full profile, university, and status details for a single user.",
)
def get_user_details(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_user_by_id(db, user_id=user_id, current_admin=current_admin)


@router.patch(
    "/users/{user_id}/status",
    response_model=AdminUserDetail,
    summary="Toggle User Active/Suspended Status",
    description="Suspends or reactivates a user account. Cannot deactivate current administrator.",
)
def update_user_status(
    user_id: int,
    status_in: AdminUserStatusUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.update_user_status(
        db,
        user_id=user_id,
        is_active=status_in.is_active,
        current_admin=current_admin
    )


@router.patch(
    "/users/{user_id}/role",
    response_model=AdminUserDetail,
    summary="Update User Role",
    description="Updates role between student, admin, etc. Cannot demote current administrator.",
)
def update_user_role(
    user_id: int,
    role_in: AdminUserRoleUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.update_user_role(
        db,
        user_id=user_id,
        new_role=role_in.role,
        current_admin=current_admin
    )


@router.get(
    "/verification/riders/queue",
    response_model=AdminRiderQueueResponse,
    summary="Admin Rider Verification Queue",
    description="Returns pending or filtered rider verification applications with multi-tenant scoping and document metadata.",
)
def get_rider_verification_queue(
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, le=100, description="Items per page"),
    q: Optional[str] = Query(None, description="Search by name, email, student ID, license number, or phone"),
    search: Optional[str] = Query(None, description="Alias for search query"),
    status: Optional[str] = Query(None, description="Status filter: pending, approved, rejected, revoked, all"),
    status_filter: Optional[str] = Query(None, description="Alias for status filter"),
    university_id: Optional[int] = Query(None, description="Tenant filter (Super Admin only)"),
    expiry_status: Optional[str] = Query(None, description="License expiry filter: valid, expiring_soon, expired"),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    final_q = q or search
    final_status = status or status_filter or "all"
    return AdminService.get_rider_verification_queue(
        db=db,
        page=page,
        per_page=per_page,
        q=final_q,
        status_filter=final_status,
        university_id=university_id,
        expiry_status=expiry_status,
        current_admin=current_admin,
    )


@router.get(
    "/verification/expiry-stats",
    response_model=AdminLicenseExpiryStats,
    summary="License Expiry Statistics",
    description="Aggregates live license expiry metrics (valid, expiring within 30 days, expiring within 7 days, expired) scoped to tenant.",
)
def get_verification_expiry_stats(
    university_id: Optional[int] = Query(None, description="University filter for super admins"),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_verification_expiry_stats(
        db=db,
        current_admin=current_admin,
        university_id=university_id,
    )


@router.post(
    "/verification/scan-expiries",
    response_model=AdminExpiryScanResponse,
    summary="Scan & Dispatch License Expiry Safeguard Notifications",
    description="Scans approved campus riders, detects upcoming or expired driving licenses, and dispatches automated in-app notifications with anti-spam safeguards.",
)
def scan_license_expiries(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.scan_and_notify_license_expiries(
        db=db,
        current_admin=current_admin,
    )


@router.patch(
    "/users/{user_id}/verify-rider",
    response_model=AdminUserDetail,
    summary="Approve Rider Application (University Admin Only)",
    description="Approves a pending rider application. Superadmin has monitoring-only authority.",
)
def verify_rider(
    user_id: int,
    action_in: Optional[AdminRiderVerificationAction] = None,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    if current_admin.role in (UserRole.SUPER_ADMIN, UserRole.ADMIN):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Superadmin has monitoring-only authority. Rider verification decisions must be made exclusively by the corresponding University Admin."
        )
    if action_in and action_in.status.strip().lower() == "rejected":
        return AdminService.reject_rider(
            db, user_id=user_id, reason=action_in.note or "Document criteria unfulfilled.", current_admin=current_admin
        )
    note = action_in.note if action_in else None
    return AdminService.verify_rider(
        db,
        user_id=user_id,
        current_admin=current_admin,
        note=note
    )


@router.patch(
    "/users/{user_id}/reject-rider",
    response_model=AdminUserDetail,
    summary="Reject Rider Application (University Admin Only)",
    description="Rejects a rider application with mandatory reason. Superadmin has monitoring-only authority.",
)
def reject_rider(
    user_id: int,
    action_in: AdminRiderRejectionAction,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    if current_admin.role in (UserRole.SUPER_ADMIN, UserRole.ADMIN):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Superadmin has monitoring-only authority. Rider verification decisions must be made exclusively by the corresponding University Admin."
        )
    return AdminService.reject_rider(
        db,
        user_id=user_id,
        reason=action_in.reason,
        current_admin=current_admin
    )


@router.post(
    "/users/{user_id}/revoke-rider",
    response_model=AdminUserDetail,
    summary="Revoke Rider Privileges (University Admin Only)",
    description="Revokes verified rider status. Superadmin has monitoring-only authority.",
)
def revoke_rider(
    user_id: int,
    action_in: AdminRiderRevokeAction,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    if current_admin.role in (UserRole.SUPER_ADMIN, UserRole.ADMIN):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Superadmin has monitoring-only authority. Rider verification decisions must be made exclusively by the corresponding University Admin."
        )
    return AdminService.revoke_rider(
        db,
        user_id=user_id,
        reason=action_in.reason,
        current_admin=current_admin
    )


@router.patch(
    "/motorcycles/{moto_id}/verify",
    response_model=AdminMotorcycleVerifyResponse,
    summary="Verify Registered Motorcycle (University Admin Only)",
    description="Verifies a student motorcycle. Superadmin has monitoring-only authority.",
)
def verify_motorcycle(
    moto_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    if current_admin.role in (UserRole.SUPER_ADMIN, UserRole.ADMIN):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Superadmin has monitoring-only authority. Motorcycle verification decisions must be made exclusively by the corresponding University Admin."
        )
    return AdminService.verify_motorcycle(
        db,
        moto_id=moto_id,
        current_admin=current_admin
    )


@router.patch(
    "/motorcycles/{moto_id}/reject",
    response_model=AdminMotorcycleVerifyResponse,
    summary="Reject Registered Motorcycle (University Admin Only)",
    description="Rejects motorcycle verification. Superadmin has monitoring-only authority.",
)
def reject_motorcycle(
    moto_id: int,
    action_in: AdminMotorcycleRejectionAction,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    if current_admin.role in (UserRole.SUPER_ADMIN, UserRole.ADMIN):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Superadmin has monitoring-only authority. Motorcycle verification decisions must be made exclusively by the corresponding University Admin."
        )
    return AdminService.reject_motorcycle(
        db,
        moto_id=moto_id,
        reason=action_in.reason,
        current_admin=current_admin
    )


@router.post(
    "/users/{user_id}/verify-email",
    response_model=AdminUserDetail,
    summary="Manually Verify User Email",
    description="Manually sets email verified to true for an institutional user.",
)
def verify_user_email(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.verify_user_email(
        db,
        user_id=user_id,
        current_admin=current_admin
    )


@router.patch(
    "/users/{user_id}",
    response_model=AdminUserDetail,
    summary="Update User Profile",
    description="Updates general user profile, full name, student ID, role, or credentials."
)
def update_user_profile(
    user_id: int,
    user_in: AdminUserUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.update_user_info(
        db,
        user_id=user_id,
        user_in=user_in,
        current_admin=current_admin
    )


@router.delete(
    "/users/{user_id}",
    summary="Delete User Account",
    description="Removes a user account and associated operational records."
)
def delete_user_account(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.delete_user(
        db,
        user_id=user_id,
        current_admin=current_admin
    )


@router.get(
    "/universities/{university_id}",
    response_model=AdminUniversityDetail,
    summary="Get University Tenant Details",
    description="Fetches comprehensive metadata and metrics for a specific university tenant.",
)
def get_university_details(
    university_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_university_detail(db, university_id=university_id)


@router.patch(
    "/universities/{university_id}/status",
    response_model=AdminUniversityListItem,
    summary="Toggle University Tenant Status",
    description="Enables or disables an institutional university tenant partition.",
)
def update_university_status(
    university_id: int,
    status_in: AdminUniversityStatusUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.update_university_status(
        db, university_id=university_id, is_active=status_in.is_active, current_admin=current_admin
    )


@router.put(
    "/universities/{university_id}",
    response_model=AdminUniversityListItem,
    summary="Update University Tenant Profile",
    description="Updates name, slug, domain whitelist, or brand color parameters.",
)
def update_university_profile(
    university_id: int,
    uni_in: AdminUniversityUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.update_university(
        db, university_id=university_id, uni_in=uni_in, current_admin=current_admin
    )


@router.get(
    "/universities/{university_id}/dependencies",
    response_model=AdminUniversityDependencyCheck,
    summary="Check University Tenant Dependencies",
    description="Inspects active rides, bookings, students, and administrators prior to archival or removal.",
)
def check_university_dependencies(
    university_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.check_university_dependencies(db, university_id=university_id)


@router.post(
    "/universities/{university_id}/archive",
    response_model=AdminUniversityDetail,
    summary="Archive University Tenant (Super Admin Only)",
    description="Soft-deletes and archives a university tenant partition. Preserves all historical records while blocking new activity.",
)
def archive_university(
    university_id: int,
    archive_in: AdminUniversityArchiveRequest,
    current_admin: User = Depends(get_current_super_admin),
    db: Session = Depends(get_db)
):
    return AdminService.archive_university(
        db, university_id=university_id, archive_in=archive_in, current_admin=current_admin
    )


@router.post(
    "/universities/{university_id}/restore",
    response_model=AdminUniversityDetail,
    summary="Restore Archived University Tenant (Super Admin Only)",
    description="Restores an archived university tenant back to Standby/Inactive state for review.",
)
def restore_university(
    university_id: int,
    restore_in: Optional[AdminUniversityRestoreRequest] = None,
    current_admin: User = Depends(get_current_super_admin),
    db: Session = Depends(get_db)
):
    return AdminService.restore_university(
        db, university_id=university_id, restore_in=restore_in, current_admin=current_admin
    )


@router.delete(
    "/universities/{university_id}/permanent",
    response_model=Dict[str, Any],
    summary="Permanently Purge University Tenant (Super Admin Only)",
    description="Restricted permanent deletion workflow requiring disabled tenant, zero active rides/bookings, dependency audit, and dual confirmation.",
)
def permanent_delete_university(
    university_id: int,
    delete_in: AdminUniversityPermanentDeleteRequest,
    current_admin: User = Depends(get_current_super_admin),
    db: Session = Depends(get_db)
):
    return AdminService.permanent_delete_university(
        db, university_id=university_id, delete_in=delete_in, current_admin=current_admin
    )


@router.get(
    "/verification/summary",
    response_model=AdminVerificationSummary,
    summary="Verification Center Summary",
    description="Returns aggregate verification pipeline statistics and recent verifications.",
)
def get_verification_summary(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.get_verification_summary(db)


@router.get(
    "/search",
    response_model=AdminUniversalSearchResponse,
    summary="Universal Admin Command Search",
    description="Searches across users, universities, rides, and navigation shortcuts.",
)
def universal_search(
    q: str = Query("", description="Search term for query"),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return AdminService.universal_search(db, query=q)


# -------------------------------------------------------------
# PHASE 3: MULTI-UNIVERSITY ADMINISTRATION & TENANT CONTROLS
# -------------------------------------------------------------
@router.get(
    "/university-admins",
    response_model=List[AdminUniversityAdminItem],
    summary="List University Administrators",
    description="Returns administrators scoped by institutional tenant permissions.",
)
def list_university_admins(
    university_id: Optional[int] = Query(None, description="Optional filter by university ID (Super Admin only)"),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminService.list_university_admins(db, current_admin=current_admin, university_id=university_id)


@router.post(
    "/university-admins",
    response_model=AdminUniversityAdminItem,
    status_code=status.HTTP_201_CREATED,
    summary="Assign University Administrator",
    description="Promotes a student or staff member to University Administrator for a tenant.",
)
def assign_university_admin(
    req: AdminUniversityAdminCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminService.assign_university_admin(db, current_admin=current_admin, req=req)


@router.delete(
    "/university-admins/{user_id}",
    summary="Revoke University Administrator",
    description="Revokes University Admin privileges and demotes user back to student.",
)
def revoke_university_admin(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminService.revoke_university_admin(db, current_admin=current_admin, user_id=user_id)


@router.get(
    "/tenants/{university_id}/controls",
    response_model=TenantOperationalControls,
    summary="Get Tenant Operational Controls",
    description="Retrieves institutional parameters (operating window, helmet policy, seat limits).",
)
def get_tenant_controls(
    university_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminService.get_tenant_controls(db, current_admin=current_admin, university_id=university_id)


@router.put(
    "/tenants/{university_id}/controls",
    response_model=TenantOperationalControls,
    summary="Update Tenant Operational Controls",
    description="Updates institutional parameters for a university tenant.",
)
def update_tenant_controls(
    university_id: int,
    updates: TenantOperationalControlsUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminService.update_tenant_controls(
        db, current_admin=current_admin, university_id=university_id, updates=updates
    )


@router.post(
    "/universities/{university_id}/invitations/resend",
    response_model=AdminInvitationItem,
    summary="Resend University Admin Invitation",
    description="Generates a new secure 48-hour invitation token and revokes older pending tokens.",
)
def resend_admin_invitation(
    university_id: int,
    req: Optional[AdminInvitationResendRequest] = None,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminService.resend_admin_invitation(
        db, university_id=university_id, current_admin=current_admin, req=req
    )


@router.post(
    "/universities/{university_id}/invitations/{invitation_id}/revoke",
    summary="Revoke University Admin Invitation",
    description="Revokes an outstanding invitation token.",
)
def revoke_admin_invitation(
    university_id: int,
    invitation_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminService.revoke_admin_invitation(
        db, university_id=university_id, invitation_id=invitation_id, current_admin=current_admin
    )


@router.get(
    "/universities/{university_id}/invitations",
    response_model=List[AdminInvitationItem],
    summary="List University Admin Invitations",
    description="Lists all administrator invitation records for a university tenant.",
)
def list_admin_invitations(
    university_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminService.list_admin_invitations(
        db, university_id=university_id, current_admin=current_admin
    )


# -------------------------------------------------------------
# PHASE 8: PLATFORM PRICING & FUEL CONFIGURATION
# -------------------------------------------------------------
@router.get(
    "/pricing-settings",
    response_model=PricingSettingsResponse,
    summary="Get Fuel & Pricing Parameters",
    description="Returns global octane fuel price, standard urban motorcycle mileage, and platform fee.",
)
def get_pricing_settings(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    settings_dict = FareService.get_pricing_settings(db)
    return PricingSettingsResponse(**settings_dict)


@router.put(
    "/pricing-settings",
    response_model=PricingSettingsResponse,
    summary="Update Fuel & Pricing Parameters",
    description="Updates fuel price, mileage benchmark, or platform fee with immediate recalculation.",
)
def update_pricing_settings(
    updates: PricingSettingsUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    if updates.fuel_octane_price_per_liter is not None:
        row = db.scalars(select(SystemSetting).where(SystemSetting.key == "fuel_octane_price_per_liter")).first()
        if not row:
            row = SystemSetting(key="fuel_octane_price_per_liter", value=str(updates.fuel_octane_price_per_liter), category="pricing")
            db.add(row)
        else:
            row.value = str(updates.fuel_octane_price_per_liter)
            row.updated_by_id = current_admin.id

    if updates.standard_motorcycle_mileage_km_per_liter is not None:
        row = db.scalars(select(SystemSetting).where(SystemSetting.key == "standard_motorcycle_mileage_km_per_liter")).first()
        if not row:
            row = SystemSetting(key="standard_motorcycle_mileage_km_per_liter", value=str(updates.standard_motorcycle_mileage_km_per_liter), category="pricing")
            db.add(row)
        else:
            row.value = str(updates.standard_motorcycle_mileage_km_per_liter)
            row.updated_by_id = current_admin.id

    if updates.base_platform_service_fee is not None:
        row = db.scalars(select(SystemSetting).where(SystemSetting.key == "base_platform_service_fee")).first()
        if not row:
            row = SystemSetting(key="base_platform_service_fee", value=str(updates.base_platform_service_fee), category="pricing")
            db.add(row)
        else:
            row.value = str(updates.base_platform_service_fee)
            row.updated_by_id = current_admin.id

    db.commit()
    return PricingSettingsResponse(**FareService.get_pricing_settings(db))


from app.api.v1.endpoints.platform import (
    PlatformBranding,
    PlatformBrandingUpdate,
    get_platform_branding as platform_get_branding,
    update_platform_branding as platform_update_branding,
)

# -------------------------------------------------------------
# BRANDING & GLOBAL LOGO MANAGEMENT (Super Admin)
# -------------------------------------------------------------
@router.get(
    "/branding",
    response_model=PlatformBranding,
    summary="Get Platform Global Branding",
    description="Returns global Varsity Chaka logo URL, platform name, and primary theme settings.",
)
def get_admin_branding(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return platform_get_branding(db)


@router.put(
    "/branding",
    response_model=PlatformBranding,
    summary="Update Platform Global Branding & Logo",
    description="Super Admin updates global Varsity Chaka logo and platform settings.",
)
def update_admin_branding(
    update_in: PlatformBrandingUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return platform_update_branding(update_in=update_in, current_admin=current_admin, db=db)


# ============================================================================
# PHASE B: SUPER ADMIN DYNAMIC INTEGRATION ENDPOINTS
# ============================================================================

# --- MODULE 1: RIDE MANAGEMENT & MATCHING OVERSIGHT ---

@router.get(
    "/rides",
    response_model=AdminRideListResponse,
    summary="List All Campus Commuter Rides",
    description="Returns paginated real rides with rider, passenger, route, and status details.",
)
def list_admin_rides(
    status: Optional[str] = Query("all", description="Status filter: all, active, scheduled, completed, cancelled, history"),
    search: Optional[str] = Query(None, description="Search rider name, route, or corridor"),
    university_id: Optional[int] = Query(None, description="Filter by university institution"),
    corridor: Optional[str] = Query(None, description="Filter by transit corridor"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.get_rides_list(
        db,
        skip=skip,
        limit=limit,
        search=search,
        status_filter=status,
        university_id=university_id,
        corridor=corridor,
    )


@router.get(
    "/rides/{ride_id}",
    response_model=AdminRideDetail,
    summary="Get Detailed Ride Record & Manifest",
    description="Retrieves complete ride dossier including rider, vehicle, passengers, telemetry, and reviews.",
)
def get_admin_ride_detail(
    ride_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.get_ride_detail(db, ride_id=ride_id)


@router.post(
    "/rides/{ride_id}/cancel",
    summary="Administrative Ride Cancellation",
    description="Enables Super Admin oversight to cancel a trip with audit logging and participant notification.",
)
def cancel_admin_ride(
    ride_id: int,
    payload: AdminRideCancelRequest,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.cancel_ride_administrative(
        db,
        ride_id=ride_id,
        current_admin=current_admin,
        reason=payload.reason,
    )


@router.get(
    "/matching/overview",
    response_model=AdminMatchingOverview,
    summary="Get Ride Matching Engine Metrics",
    description="Returns real matching algorithm throughput, corridor density, and success rates.",
)
def get_matching_overview(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.get_matching_overview(db)


@router.get(
    "/matching/requests",
    response_model=AdminMatchingRequestResponse,
    summary="List Corridor Ride Requests & Passenger Bookings",
    description="Returns live ride requests with participant and status details.",
)
def list_matching_requests(
    status: Optional[str] = Query("all", description="Filter by request status: pending, accepted, confirmed, cancelled, all"),
    university_id: Optional[int] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.get_matching_requests(
        db,
        status_filter=status,
        university_id=university_id,
        skip=skip,
        limit=limit,
    )


# --- MODULE 2: COMMUNICATION CENTER ---

@router.get(
    "/notifications",
    response_model=AdminNotificationListResponse,
    summary="List Dispatched Platform Notifications",
    description="Returns real audit history of dispatched push and in-app notifications.",
)
def list_admin_notifications(
    search: Optional[str] = Query(None),
    university_id: Optional[int] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.get_notifications_list(
        db,
        search=search,
        university_id=university_id,
        skip=skip,
        limit=limit,
    )


@router.post(
    "/notifications/broadcast",
    response_model=AdminBroadcastNotificationResponse,
    summary="Broadcast System Notification",
    description="Dispatches official broadcast notification to selected user cohort across campuses.",
)
def broadcast_admin_notification(
    payload: AdminBroadcastNotificationRequest,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.broadcast_notification(
        db,
        current_admin=current_admin,
        data=payload,
    )


@router.get(
    "/announcements",
    response_model=List[AdminAnnouncementItem],
    summary="List Official Platform Announcements",
    description="Retrieves all active platform and institutional announcements.",
)
def list_admin_announcements(
    university_id: Optional[int] = Query(None),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.get_announcements(db, university_id=university_id)


@router.post(
    "/announcements",
    response_model=AdminAnnouncementItem,
    status_code=status.HTTP_201_CREATED,
    summary="Publish Official Announcement",
    description="Creates and persists an official platform bulletin.",
)
def create_admin_announcement(
    payload: AdminAnnouncementCreateRequest,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.create_announcement(
        db,
        current_admin=current_admin,
        data=payload,
    )


@router.delete(
    "/announcements/{announcement_id}",
    summary="Delete Official Announcement",
)
def delete_admin_announcement(
    announcement_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.delete_announcement(
        db,
        current_admin=current_admin,
        announcement_id=announcement_id,
    )


# --- MODULE 3: FINANCE & PROMOTIONS ---

@router.get(
    "/finance/overview",
    response_model=AdminFinanceOverview,
    summary="Get Fuel Cost-Sharing & Financial Metrics",
    description="Returns aggregate non-commercial cost-sharing data and digital gateway integration health.",
)
def get_finance_overview(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.get_finance_overview(db)


@router.get(
    "/finance/transactions",
    response_model=AdminTransactionsResponse,
    summary="List Peer Fuel Cost-Sharing Ledgers",
    description="Returns individual completed trip settlements and contribution audit records.",
)
def list_cost_sharing_transactions(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.get_cost_sharing_transactions(db, skip=skip, limit=limit)


@router.get(
    "/finance/university-billing",
    summary="List University SaaS Subscriptions & Invoices",
)
def get_university_billing_ledger(
    current_admin: User = Depends(get_current_super_admin),
    db: Session = Depends(get_db),
):
    unis = db.scalars(
        select(University).where(University.is_archived == False).order_by(University.name.asc())
    ).all()
    uni_map = {u.id: u for u in unis}

    rows = db.scalars(
        select(UniversityBilling).order_by(UniversityBilling.created_at.desc())
    ).all()

    total_revenue = sum(r.amount_bdt for r in rows if r.status == "Paid")
    pending_amount = sum(r.amount_bdt for r in rows if r.status in ("Pending", "Overdue"))
    paid_count = sum(1 for r in rows if r.status == "Paid")
    pending_count = sum(1 for r in rows if r.status in ("Pending", "Overdue"))

    invoices = []
    for r in rows:
        u = uni_map.get(r.university_id) or db.get(University, r.university_id)
        invoices.append({
            "id": r.id,
            "university_id": r.university_id,
            "university_name": u.name if u else f"University #{r.university_id}",
            "university_slug": u.slug if u else "",
            "invoice_no": r.invoice_no,
            "plan_name": r.plan_name,
            "billing_cycle": r.billing_cycle,
            "amount_bdt": r.amount_bdt,
            "status": r.status,
            "payment_method": r.payment_method or "Bank Transfer",
            "due_date": r.due_date.isoformat() if r.due_date else None,
            "paid_at": r.paid_at.isoformat() if r.paid_at else None,
            "notes": r.notes or "",
            "created_at": r.created_at.isoformat() if r.created_at else None,
        })

    return {
        "summary": {
            "total_revenue_bdt": total_revenue,
            "pending_amount_bdt": pending_amount,
            "paid_invoices": paid_count,
            "pending_invoices": pending_count,
            "total_universities": len(unis),
        },
        "invoices": invoices,
        "universities": [
            {"id": u.id, "name": u.name, "slug": u.slug, "is_active": u.is_active}
            for u in unis
        ],
    }


@router.post(
    "/finance/university-billing",
    status_code=status.HTTP_201_CREATED,
    summary="Create University SaaS Subscription Invoice",
)
def create_university_billing_invoice(
    payload: Dict[str, Any] = Body(...),
    current_admin: User = Depends(get_current_super_admin),
    db: Session = Depends(get_db),
):
    university_id = payload.get("university_id")
    if not university_id:
        raise HTTPException(status_code=400, detail="university_id is required")
    uni = db.get(University, int(university_id))
    if not uni:
        raise HTTPException(status_code=404, detail="University not found")

    plan_name = str(payload.get("plan_name") or "Standard").strip()
    billing_cycle = str(payload.get("billing_cycle") or "Monthly").strip()
    amount_bdt = float(payload.get("amount_bdt") or 15000.0)
    inv_status = str(payload.get("status") or "Pending").strip()
    payment_method = str(payload.get("payment_method") or "Bank Transfer").strip()
    notes = str(payload.get("notes") or "").strip() or None

    due_date = None
    if payload.get("due_date"):
        try:
            due_date = datetime.fromisoformat(str(payload["due_date"]).replace("Z", "+00:00"))
        except Exception:
            due_date = None

    now_utc = datetime.now(timezone.utc)
    slug_code = (uni.slug or "UNI").upper()[:6]
    inv_no = f"INV-{slug_code}-{now_utc.strftime('%y%m')}-{uuid.uuid4().hex[:4].upper()}"

    record = UniversityBilling(
        university_id=uni.id,
        invoice_no=inv_no,
        plan_name=plan_name,
        billing_cycle=billing_cycle,
        amount_bdt=amount_bdt,
        status=inv_status,
        payment_method=payment_method,
        due_date=due_date,
        paid_at=now_utc if inv_status == "Paid" else None,
        notes=notes,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return {"id": record.id, "invoice_no": record.invoice_no, "status": record.status}


@router.patch(
    "/finance/university-billing/{billing_id}/mark-paid",
    summary="Mark University Invoice as Paid",
)
def mark_university_invoice_paid(
    billing_id: int,
    payload: Optional[Dict[str, Any]] = Body(default=None),
    current_admin: User = Depends(get_current_super_admin),
    db: Session = Depends(get_db),
):
    record = db.get(UniversityBilling, billing_id)
    if not record:
        raise HTTPException(status_code=404, detail="Invoice not found")
    record.status = "Paid"
    record.paid_at = datetime.now(timezone.utc)
    if payload and payload.get("payment_method"):
        record.payment_method = str(payload["payment_method"]).strip()
    db.commit()
    db.refresh(record)
    return {"id": record.id, "invoice_no": record.invoice_no, "status": record.status}


@router.delete(
    "/finance/university-billing/{billing_id}",
    summary="Delete University Billing Invoice",
)
def delete_university_invoice(
    billing_id: int,
    current_admin: User = Depends(get_current_super_admin),
    db: Session = Depends(get_db),
):
    record = db.get(UniversityBilling, billing_id)
    if not record:
        raise HTTPException(status_code=404, detail="Invoice not found")
    db.delete(record)
    db.commit()
    return {"deleted": True, "id": billing_id}


@router.get(
    "/promotions",
    response_model=List[AdminPromotionItem],
    summary="List Platform Promotional Vouchers",
    description="Returns active and inactive commuter vouchers and subsidy programs.",
)
def list_admin_promotions(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.get_promotions(db)


@router.post(
    "/promotions",
    response_model=AdminPromotionItem,
    status_code=status.HTTP_201_CREATED,
    summary="Create Commuter Promotion / Fuel Voucher",
)
def create_admin_promotion(
    payload: AdminPromotionCreateRequest,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.create_promotion(
        db,
        current_admin=current_admin,
        data=payload,
    )


@router.patch(
    "/promotions/{code}/status",
    summary="Toggle Promotion Active Status",
)
def toggle_admin_promotion(
    code: str,
    is_active: bool = Query(...),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.toggle_promotion(
        db,
        current_admin=current_admin,
        code=code,
        is_active=is_active,
    )


@router.delete(
    "/promotions/{code}",
    summary="Delete Promotion Code",
)
def delete_admin_promotion(
    code: str,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.delete_promotion(
        db,
        current_admin=current_admin,
        code=code,
    )


# --- MODULE 4: ANALYTICS & REPORTS ---

@router.get(
    "/analytics/overview",
    response_model=AdminAnalyticsOverview,
    summary="Get Database Analytics & Growth Metrics",
    description="Returns time-series adoption, corridor density, and trip completion analytics.",
)
def get_analytics_overview(
    range_param: str = Query("30d", alias="range", description="7d, 30d, 90d, all"),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.get_analytics_overview(db, range_param=range_param)


@router.get(
    "/analytics/universities",
    response_model=List[AdminUniversityAnalyticsItem],
    summary="Get University Institutional Adoption Analytics",
    description="Returns comparative metrics by campus institution.",
)
def get_university_analytics(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return AdminPhaseBService.get_university_analytics(db)


@router.get(
    "/analytics/export",
    summary="Export Real CSV Report",
    description="Generates genuine RFC 4180 CSV export for selected entity and range.",
)
def export_analytics_csv(
    report_type: str = Query("rides", description="rides, users, universities, finance"),
    range_param: str = Query("all", alias="range"),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    csv_content = AdminPhaseBService.export_analytics_csv(
        db,
        report_type=report_type,
        range_param=range_param,
    )
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"varsity_chaka_{report_type}_report_{timestamp}.csv"

    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename={filename}",
            "Cache-Control": "no-cache",
        },
    )

