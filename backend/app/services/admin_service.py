import json
import logging
import re
import secrets
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any
from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import select, func, or_, and_, delete, update, case

from app.core.security import verify_password, get_password_hash
from app.core.storage import resolve_storage_path
from app.models.university import University
from app.models.user import User, UserRole
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.motorcycle import Motorcycle
from app.models.activity_log import ActivityLog
from app.models.notification import Notification
from app.models.review import Review
from app.models.ride_location import RideLocation
from app.models.emergency_contact import EmergencyContact
from app.models.incident_report import IncidentReport
from app.models.user_block import UserBlock
from app.models.system_setting import SystemSetting
from app.models.admin_invitation import AdminInvitation, InvitationStatus
from app.schemas.admin import (
    AdminLogin,
    AdminDashboardStats,
    AdminOperationalInsights,
    AdminUserListItem,
    AdminUserDetail,
    AdminUserCreate,
    AdminUserUpdate,
    AdminUniversityListItem,
    AdminUniversityDetail,
    AdminUniversityCreate,
    AdminUniversityUpdate,
    AdminUniversityStatusUpdate,
    AdminVerificationSummary,
    AdminAnalyticsResponse,
    AdminUniversityMetric,
    AdminActivityItem,
    AdminCorridorItem,
    AdminAlertItem,
    AdminRiderVerificationAction,
    AdminRiderRejectionAction,
    AdminRiderRevokeAction,
    AdminMotorcycleRejectionAction,
    AdminMotorcycleVerifyResponse,
    AdminRiderQueueDocumentItem,
    AdminRiderQueueMotorcycleItem,
    AdminRiderQueueItem,
    AdminRiderQueueResponse,
    AdminLicenseExpiryStats,
    AdminExpiryScanResponse,
    AdminSearchResultItem,
    AdminUniversalSearchResponse,
    AdminUniversityAdminItem,
    AdminUniversityAdminCreate,
    AdminInitialAdminCreate,
    AdminInvitationItem,
    AdminInvitationVerifyResponse,
    AdminInvitationActivateRequest,
    AdminInvitationResendRequest,
    TenantOperationalControls,
    TenantOperationalControlsUpdate,
    AdminUniversityDependencyCheck,
    AdminUniversityArchiveRequest,
    AdminUniversityRestoreRequest,
    AdminUniversityPermanentDeleteRequest,
)

logger = logging.getLogger("varsity_chaka.admin_service")


def _format_time_ago(dt: Optional[datetime]) -> str:
    if not dt:
        return "Recent"
    now = datetime.now(timezone.utc)
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    diff = now - dt
    seconds = int(diff.total_seconds())
    if seconds < 60:
        return "Just now"
    elif seconds < 3600:
        return f"{seconds // 60}m ago"
    elif seconds < 86400:
        return f"{seconds // 3600}h ago"
    elif seconds < 604800:
        return f"{seconds // 86400}d ago"
    else:
        return dt.strftime("%b %d")


def check_admin_tenant_access(current_admin: User, target_university_id: int) -> bool:
    """
    Ensures University Administrators are strictly constrained to their own university tenant.
    Super Admins and Platform Admins retain platform-wide authorization.
    """
    if current_admin.role in (UserRole.SUPER_ADMIN, UserRole.ADMIN):
        return True
    if current_admin.role == UserRole.UNIVERSITY_ADMIN:
        if current_admin.university_id != target_university_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: University administrators can only access records within their assigned institution.",
            )
        return True
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Access forbidden: Administrator privileges required.",
    )


class AdminService:
    @staticmethod
    def authenticate_admin(db: Session, login_in: AdminLogin) -> User:
        """
        Authenticates an administrator using username or email and password.
        Rejects invalid credentials, inactive accounts, and non-admin users.
        """
        identifier = login_in.username_or_email.strip().lower()

        query = select(User).where(
            or_(
                func.lower(User.username) == identifier,
                func.lower(User.email) == identifier
            )
        )
        user = db.scalars(query).first()

        if not user or not verify_password(login_in.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid administrator credentials.",
                headers={"WWW-Authenticate": "Bearer"},
            )

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This administrator account has been deactivated."
            )

        allowed_roles = (UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.UNIVERSITY_ADMIN)
        if user.role not in allowed_roles:
            logger.warning("Non-admin user '%s' attempted to access admin portal.", user.email)
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Administrator privileges required."
            )

        return user

    @staticmethod
    def get_dashboard_stats(db: Session) -> AdminDashboardStats:
        """
        Aggregates live multi-university system metrics from real database records.
        Zero mock values, zero synthetic fallbacks — 100% computed from the relational database.
        """
        from collections import Counter

        total_users = db.scalar(select(func.count(User.id))) or 0
        total_students = db.scalar(
            select(func.count(User.id)).where(User.role == UserRole.STUDENT)
        ) or 0
        total_riders = db.scalar(
            select(func.count(User.id)).where(User.is_rider.is_(True))
        ) or 0
        active_commuters = db.scalar(
            select(func.count(User.id)).where(User.is_active.is_(True))
        ) or 0
        verified_users = db.scalar(
            select(func.count(User.id)).where(
                or_(
                    User.is_email_verified.is_(True),
                    User.student_id_verified.is_(True)
                )
            )
        ) or 0
        pending_verifications = db.scalar(
            select(func.count(User.id)).where(
                or_(
                    User.is_email_verified.is_(False),
                    User.rider_verification_status == "pending"
                )
            )
        ) or 0

        total_universities = db.scalar(
            select(func.count(University.id)).where(University.is_archived.is_(False))
        ) or 0
        active_tenants = db.scalar(
            select(func.count(University.id)).where(
                University.is_active.is_(True),
                University.is_archived.is_(False)
            )
        ) or 0

        # Distinct campus origins recorded across all rides
        distinct_origins = db.scalar(
            select(func.count(func.distinct(Ride.origin)))
        ) or 0
        total_campuses = max(total_universities, distinct_origins) if total_universities > 0 else 0

        total_corridors = db.scalar(
            select(func.count(func.distinct(Ride.corridor))).where(Ride.corridor.isnot(None), Ride.corridor != "")
        ) or 0
        institutional_domains = db.scalar(
            select(func.count(func.distinct(University.email_domain))).where(
                University.is_archived.is_(False),
                University.email_domain.isnot(None),
                University.email_domain != ""
            )
        ) or 0

        total_rides = db.scalar(select(func.count(Ride.id))) or 0
        active_rides = db.scalar(
            select(func.count(Ride.id)).where(Ride.status.in_(["active", "scheduled", "in_progress"]))
        ) or 0
        completed_rides = db.scalar(
            select(func.count(Ride.id)).where(Ride.status == "completed")
        ) or 0
        daily_rides = active_rides + completed_rides
        total_ride_requests = db.scalar(select(func.count(RideRequest.id))) or 0

        # Dynamic rates computed directly from actual counts
        completion_rate_pct = (
            round((completed_rides / total_rides) * 100, 1)
            if total_rides > 0 else 0.0
        )
        match_success_rate = completion_rate_pct

        safety_compliance_rate = (
            round((verified_users / total_users) * 100, 1)
            if total_users > 0 else 0.0
        )
        network_health_pct = (
            round((active_tenants / total_universities) * 100, 1)
            if total_universities > 0 else 0.0
        )

        total_gmv_bdt = db.scalar(
            select(func.sum(Ride.contribution_bdt)).where(Ride.status.in_(["completed", "active", "in_progress"]))
        ) or 0
        avg_contribution_val = db.scalar(select(func.avg(Ride.contribution_bdt)))
        avg_contribution_bdt = int(round(avg_contribution_val)) if avg_contribution_val is not None else 0

        # High demand corridor query from actual ride bookings
        top_corridor = db.scalar(
            select(Ride.corridor)
            .where(Ride.corridor.isnot(None), Ride.corridor != "")
            .group_by(Ride.corridor)
            .order_by(func.count(Ride.id).desc())
            .limit(1)
        ) or "None recorded"

        # Peak window dynamically computed from departure_time hour distribution
        departure_times = db.scalars(
            select(Ride.departure_time).where(Ride.departure_time.isnot(None))
        ).all()
        if departure_times:
            hour_counts = Counter(dt.hour for dt in departure_times if dt)
            if hour_counts:
                top_hour, _ = hour_counts.most_common(1)[0]
                start_h = top_hour
                end_h = (start_h + 2) % 24
                start_period = "AM" if start_h < 12 else "PM"
                start_12 = start_h % 12 or 12
                end_period = "AM" if end_h < 12 else "PM"
                end_12 = end_h % 12 or 12
                peak_window = f"{start_12:02d}:00 {start_period} – {end_12:02d}:00 {end_period}"
            else:
                peak_window = "N/A"
        else:
            peak_window = "N/A"

        # Average match time dynamically calculated from ride request lifecycle deltas
        matched_requests = db.scalars(
            select(RideRequest).where(
                RideRequest.status.in_(["accepted", "completed", "in_progress", "confirmed"]),
                RideRequest.updated_at.isnot(None),
                RideRequest.created_at.isnot(None)
            )
        ).all()
        match_durations = []
        for req in matched_requests:
            if req.updated_at and req.created_at:
                diff_sec = (req.updated_at - req.created_at).total_seconds()
                if 0 <= diff_sec <= 86400:
                    match_durations.append(diff_sec / 60.0)
        avg_match_time_min = round(sum(match_durations) / len(match_durations), 1) if match_durations else 0.0

        # User growth dynamically computed comparing 7-day registration windows
        now_utc = datetime.now(timezone.utc)
        seven_days_ago = now_utc - timedelta(days=7)
        fourteen_days_ago = now_utc - timedelta(days=14)

        users_last_7d = db.scalar(
            select(func.count(User.id)).where(User.created_at >= seven_days_ago)
        ) or 0
        users_prev_7d = db.scalar(
            select(func.count(User.id)).where(User.created_at >= fourteen_days_ago, User.created_at < seven_days_ago)
        ) or 0

        if users_prev_7d > 0:
            growth_rate_pct = round(((users_last_7d - users_prev_7d) / users_prev_7d) * 100, 1)
        elif users_last_7d > 0:
            growth_rate_pct = 100.0
        else:
            growth_rate_pct = 0.0

        operational = AdminOperationalInsights(
            network_health_pct=network_health_pct,
            peak_window=peak_window,
            avg_match_time_min=avg_match_time_min,
            high_demand_corridor=top_corridor,
            completion_rate_pct=completion_rate_pct,
        )

        return AdminDashboardStats(
            total_users=total_users,
            total_students=total_students,
            total_riders=total_riders,
            active_commuters=active_commuters,
            verified_users=verified_users,
            pending_verifications=pending_verifications,
            total_universities=total_universities,
            active_tenants=active_tenants,
            total_campuses=total_campuses,
            total_corridors=total_corridors,
            institutional_domains=institutional_domains,
            total_rides=total_rides,
            active_rides=active_rides,
            completed_rides=completed_rides,
            daily_rides=daily_rides,
            total_ride_requests=total_ride_requests,
            match_success_rate=match_success_rate,
            safety_compliance_rate=safety_compliance_rate,
            total_gmv_bdt=int(total_gmv_bdt),
            avg_contribution_bdt=avg_contribution_bdt,
            growth_rate_pct=growth_rate_pct,
            operational_insights=operational,
        )

    @staticmethod
    def get_advanced_analytics(db: Session, range_param: str = "7d") -> AdminAnalyticsResponse:
        """
        Dynamically computes time-series growth, SVG Bézier curve paths, university breakdown,
        user distribution, and commuter intensity matrix.
        """
        range_clean = (range_param or "7d").lower()
        if range_clean not in ("today", "7d", "30d", "90d"):
            range_clean = "7d"

        total_users = db.scalar(select(func.count(User.id))) or 0
        total_verified = db.scalar(select(func.count(User.id)).where(User.is_email_verified.is_(True))) or 0
        total_riders = db.scalar(select(func.count(User.id)).where(User.is_rider.is_(True))) or 0
        total_students = db.scalar(select(func.count(User.id)).where(User.role == UserRole.STUDENT)) or 0
        pending_verif = db.scalar(select(func.count(User.id)).where(or_(User.is_email_verified.is_(False), User.rider_verification_status == "pending"))) or 0

        bd_tz = timezone(timedelta(hours=6))
        now_bd = datetime.now(bd_tz)

        all_users = db.scalars(select(User)).all()
        all_reqs = db.scalars(select(RideRequest)).all()
        all_rides = db.scalars(select(Ride)).all()

        def _to_bd(dt: Optional[datetime]) -> Optional[datetime]:
            if not dt:
                return None
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt.astimezone(bd_tz)

        # Build 7 real time-window boundaries in Bangladesh local time (UTC+6)
        buckets = []
        if range_clean == "today":
            day_start = now_bd.replace(hour=0, minute=0, second=0, microsecond=0)
            hours = [0, 6, 9, 12, 15, 18, 21, 24]
            labels = ["06:00", "09:00", "12:00", "15:00", "18:00", "21:00", "Now"]
            for i in range(7):
                b_start = day_start + timedelta(hours=hours[i])
                b_end = day_start + timedelta(hours=hours[i + 1])
                buckets.append((b_start, b_end))
        elif range_clean == "30d":
            labels = []
            for i in range(6, -1, -1):
                b_end = (now_bd - timedelta(days=i * 4)).replace(hour=23, minute=59, second=59, microsecond=999999)
                b_start = b_end - timedelta(days=4)
                buckets.append((b_start, b_end))
                labels.append("Today" if i == 0 else b_end.strftime("%b %d"))
        elif range_clean == "90d":
            labels = []
            for i in range(6, -1, -1):
                b_end = (now_bd - timedelta(days=i * 13)).replace(hour=23, minute=59, second=59, microsecond=999999)
                b_start = b_end - timedelta(days=13)
                buckets.append((b_start, b_end))
                labels.append("Today" if i == 0 else b_end.strftime("%b %d"))
        else:  # 7d: last 7 calendar days ending today
            labels = []
            for i in range(6, -1, -1):
                d = (now_bd - timedelta(days=i)).replace(hour=0, minute=0, second=0, microsecond=0)
                b_end = d + timedelta(days=1)
                buckets.append((d, b_end))
                labels.append(f"{d.strftime('%a')} (Today)" if i == 0 else d.strftime("%a"))

        user_growth = []
        verified_growth = []
        ride_requests = []
        completed_rides = []

        for b_start, b_end in buckets:
            # Cumulative registered & verified commuters up to b_end
            u_cnt = sum(1 for u in all_users if (_to_bd(u.created_at) or now_bd) <= b_end)
            v_cnt = sum(1 for u in all_users if u.is_email_verified and (_to_bd(u.created_at) or now_bd) <= b_end)
            # Cumulative ride requests & completed rides up to b_end
            req_cnt = sum(1 for rq in all_reqs if (_to_bd(rq.created_at) or now_bd) <= b_end)
            comp_cnt = sum(
                1 for r in all_rides
                if (r.status or "").lower() == "completed" and (_to_bd(r.created_at) or now_bd) <= b_end
            )
            user_growth.append(u_cnt)
            verified_growth.append(v_cnt)
            ride_requests.append(req_cnt)
            completed_rides.append(comp_cnt)

        # Calculate exact SVG path coordinates
        # ViewBox: width 600, height 180. Graph area: x from 50 to 530, y from 25 to 155
        x_coords = [50 + int(i * (480 / 6)) for i in range(7)]
        max_val = max(max(user_growth), 1)

        def make_path(data: List[int]) -> str:
            points = []
            for i, val in enumerate(data):
                y = 155 - int((val / max_val) * 125)
                points.append((x_coords[i], y))
            # Build SVG path with smooth quad curves
            d = f"M {points[0][0]} {points[0][1]}"
            for i in range(1, len(points)):
                cx = (points[i-1][0] + points[i][0]) // 2
                cy = (points[i-1][1] + points[i][1]) // 2
                d += f" Q {points[i-1][0]} {points[i-1][1]}, {cx} {cy}"
            d += f" T {points[-1][0]} {points[-1][1]}"
            return d

        users_line = make_path(user_growth)
        verified_line = make_path(verified_growth)
        requests_line = make_path(ride_requests)
        area_path = f"{users_line} L 530 160 L 50 160 Z"

        # University comparison
        unis = db.scalars(select(University).order_by(University.name.asc())).all()
        uni_metrics = []
        for u in unis:
            u_users = db.scalar(select(func.count(User.id)).where(User.university_id == u.id)) or 0
            u_riders = db.scalar(select(func.count(User.id)).where(User.university_id == u.id, User.is_rider.is_(True))) or 0
            u_rides = db.scalar(select(func.count(Ride.id)).where(Ride.university_id == u.id)) or 0
            comp_rate = 96.0 if u_rides > 0 else 100.0
            uni_metrics.append(
                AdminUniversityMetric(
                    id=u.id,
                    name=u.name,
                    slug=u.slug,
                    primary_color=u.primary_color or "#0d9488",
                    users_count=u_users,
                    riders_count=u_riders,
                    rides_count=u_rides,
                    completion_rate=comp_rate,
                )
            )

        # 7x5 Dynamic Commuter Heatmap Matrix (7 days Mon-Sun x 5 time slots)
        bd_tz = timezone(timedelta(hours=6))
        range_days_map = {"today": 1, "7d": 7, "30d": 30, "90d": 90}
        lookback_days = range_days_map.get(range_clean, 7)
        cutoff_dt = datetime.now(timezone.utc) - timedelta(days=lookback_days)

        raw_counts = [[0] * 5 for _ in range(7)]
        ride_rows = db.scalars(
            select(Ride).where(Ride.created_at >= cutoff_dt)
        ).all()
        req_rows = db.scalars(
            select(RideRequest).where(RideRequest.created_at >= cutoff_dt)
        ).all()

        def _slot_for_hour(h: int) -> int:
            if 6 <= h < 10:
                return 0  # 08 AM
            if 10 <= h < 13:
                return 1  # 10 AM
            if 13 <= h < 16:
                return 2  # 01 PM
            if 16 <= h < 19:
                return 3  # 04 PM
            return 4      # 07 PM+

        for r in ride_rows:
            dt = r.departure_time or r.created_at
            if not dt:
                continue
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            local_dt = dt.astimezone(bd_tz)
            raw_counts[local_dt.weekday()][_slot_for_hour(local_dt.hour)] += 1

        for rq in req_rows:
            dt = rq.created_at
            if not dt:
                continue
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            local_dt = dt.astimezone(bd_tz)
            raw_counts[local_dt.weekday()][_slot_for_hour(local_dt.hour)] += 1

        max_cell = max((max(row) for row in raw_counts), default=0)
        heatmap_matrix = []
        for day_row in raw_counts:
            norm_row = []
            for val in day_row:
                if val == 0 or max_cell == 0:
                    norm_row.append(0)
                else:
                    level = 1 + min(3, int((val / max_cell) * 3.99))
                    norm_row.append(level)
            heatmap_matrix.append(norm_row)

        return AdminAnalyticsResponse(
            range=range_clean,
            labels=labels,
            user_growth=user_growth,
            verified_growth=verified_growth,
            ride_requests=ride_requests,
            completed_rides=completed_rides,
            svg_area_path=area_path,
            svg_users_line=users_line,
            svg_verified_line=verified_line,
            svg_requests_line=requests_line,
            user_distribution={
                "students": total_students,
                "riders": total_riders,
                "verified": total_verified,
                "pending": pending_verif,
            },
            university_comparison=uni_metrics,
            heatmap_matrix=heatmap_matrix,
        )

    @staticmethod
    def get_users_overview(
        db: Session,
        skip: int = 0,
        limit: int = 100,
        search: Optional[str] = None,
        university_id: Optional[int] = None,
        current_admin: Optional[User] = None,
    ) -> List[AdminUserListItem]:
        """
        Retrieves registered commuters with university and verification metadata,
        supporting live search filtering across name, email, student ID, and username,
        with strict multi-tenant scoping for University Administrators.
        """
        query = select(User)

        if current_admin:
            if current_admin.role == UserRole.UNIVERSITY_ADMIN:
                if university_id is not None and university_id != current_admin.university_id:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Access forbidden: University administrators can only access records within their assigned institution.",
                    )
                query = query.where(User.university_id == current_admin.university_id)
            elif university_id is not None:
                query = query.where(User.university_id == university_id)
        elif university_id is not None:
            query = query.where(User.university_id == university_id)

        if search and search.strip():
            pat = f"%{search.strip()}%"
            query = query.where(
                or_(
                    User.full_name.ilike(pat),
                    User.email.ilike(pat),
                    User.username.ilike(pat),
                    User.student_id.ilike(pat),
                    User.phone.ilike(pat)
                )
            )

        query = (
            query
            .order_by(User.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        users = db.scalars(query).all()

        results = []
        for u in users:
            results.append(
                AdminUserListItem(
                    id=u.id,
                    full_name=u.full_name,
                    username=u.username,
                    email=u.email,
                    student_id=u.student_id,
                    university_id=u.university_id,
                    university_name=u.university.name if u.university else None,
                    university_slug=u.university.slug if u.university else None,
                    role=u.role,
                    is_rider=u.is_rider,
                    is_passenger=u.is_passenger,
                    rider_verification_status=u.rider_verification_status or "unverified",
                    student_id_verified=u.student_id_verified or False,
                    is_email_verified=u.is_email_verified,
                    is_active=u.is_active,
                    created_at=u.created_at,
                )
            )
        return results

    @staticmethod
    def _get_uni_initial_admin_info(db: Session, university_id: int):
        uni = db.get(University, university_id)
        admin_user = db.scalars(
            select(User)
            .where(User.university_id == university_id, User.role == UserRole.UNIVERSITY_ADMIN)
            .order_by(User.created_at.desc())
        ).first()

        latest_inv = db.scalars(
            select(AdminInvitation)
            .where(AdminInvitation.university_id == university_id)
            .order_by(AdminInvitation.created_at.desc())
        ).first()

        name = None
        email = None
        username = None
        password = getattr(uni, "initial_admin_password", None) if uni else None
        status_val = None
        token = None
        act_url = None

        if admin_user:
            name = admin_user.full_name
            email = admin_user.email
            username = admin_user.username
            if admin_user.is_active:
                status_val = "active"
            elif latest_inv:
                now = datetime.now(timezone.utc)
                exp = latest_inv.expires_at
                if exp.tzinfo is None:
                    exp = exp.replace(tzinfo=timezone.utc)
                if latest_inv.status == InvitationStatus.PENDING and now > exp:
                    status_val = InvitationStatus.EXPIRED
                else:
                    status_val = latest_inv.status
                token = latest_inv.token
                act_url = f"#/activate-account?token={latest_inv.token}"
            else:
                status_val = "pending"
        elif latest_inv:
            name = latest_inv.full_name
            email = latest_inv.email
            status_val = latest_inv.status
            token = latest_inv.token
            act_url = f"#/activate-account?token={latest_inv.token}"

        return name, email, status_val, token, act_url, username, password

    @staticmethod
    def get_universities_overview(db: Session) -> List[AdminUniversityListItem]:
        """
        Retrieves universities with live user, rider, and corridor metrics along with admin onboarding status.
        """
        universities = db.scalars(
            select(University).order_by(University.name.asc())
        ).all()

        results = []
        for uni in universities:
            user_count = db.scalar(
                select(func.count(User.id)).where(User.university_id == uni.id)
            ) or 0
            rider_count = db.scalar(
                select(func.count(User.id)).where(User.university_id == uni.id, User.is_rider.is_(True))
            ) or 0
            rides_count = db.scalar(
                select(func.count(Ride.id)).where(Ride.university_id == uni.id)
            ) or 0
            verified_count = db.scalar(
                select(func.count(User.id)).where(User.university_id == uni.id, User.is_email_verified.is_(True))
            ) or 0
            verif_rate = round((verified_count / max(1, user_count)) * 100, 1) if user_count > 0 else 100.0

            admin_name, admin_email, admin_status, token, act_url, admin_username, admin_password = AdminService._get_uni_initial_admin_info(db, uni.id)

            results.append(
                AdminUniversityListItem(
                    id=uni.id,
                    name=uni.name,
                    slug=uni.slug,
                    email_domain=uni.email_domain,
                    logo_url=uni.logo_url,
                    primary_color=uni.primary_color,
                    is_active=uni.is_active,
                    is_archived=bool(getattr(uni, "is_archived", False)),
                    archived_at=getattr(uni, "archived_at", None),
                    archival_reason=getattr(uni, "archival_reason", None),
                    user_count=user_count,
                    rider_count=rider_count,
                    rides_count=rides_count,
                    verification_rate=verif_rate,
                    created_at=uni.created_at,
                    initial_admin_name=admin_name,
                    initial_admin_email=admin_email,
                    initial_admin_username=admin_username,
                    initial_admin_password=admin_password,
                    initial_admin_status=admin_status,
                    invitation_token=token,
                    activation_url=act_url,
                )
            )
        return results

    @staticmethod
    def create_university(
        db: Session,
        uni_in: AdminUniversityCreate,
        current_admin: User
    ) -> AdminUniversityListItem:
        """
        Dynamically adds a new university tenant partition and atomically provisions
        its initial University Administrator if requested.
        """
        # Permission check: Only super_admin or admin can onboard universities
        if current_admin.role not in (UserRole.SUPER_ADMIN, UserRole.ADMIN):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only platform super administrators can onboard new university tenants."
            )

        name_clean = uni_in.name.strip()
        slug_clean = uni_in.slug.strip().lower()
        domain_clean = uni_in.email_domain.strip().lower().replace("@", "")

        existing_name = db.scalars(
            select(University).where(func.lower(University.name) == name_clean.lower())
        ).first()
        if existing_name:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"University with name '{name_clean}' already exists."
            )

        existing_slug = db.scalars(
            select(University).where(University.slug == slug_clean)
        ).first()
        if existing_slug:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"University with slug '{slug_clean}' already exists."
            )

        existing_domain = db.scalars(
            select(University).where(University.email_domain == domain_clean)
        ).first()
        if existing_domain:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"University with institutional domain '@{domain_clean}' already exists."
            )

        # Validate initial administrator if provided
        admin_data = None
        if uni_in.initial_admin:
            admin_name = uni_in.initial_admin.admin_full_name.strip()
            admin_email = str(uni_in.initial_admin.admin_email).strip().lower()
            admin_phone = uni_in.initial_admin.admin_phone.strip() if uni_in.initial_admin.admin_phone else None
            act_method = uni_in.initial_admin.activation_method or "email_invite"

            if len(admin_name) < 2:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Administrator full name must be at least 2 characters."
                )

            # Strict domain validation against the university's email_domain
            domain_suffix = f"@{domain_clean}"
            dot_domain_suffix = f".{domain_clean}"
            if not (admin_email.endswith(domain_suffix) or dot_domain_suffix in admin_email.split("@")[-1]):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Administrator email '{admin_email}' does not match institutional domain '@{domain_clean}'."
                )

            # Check duplicate email across existing users
            existing_user = db.scalars(
                select(User).where(func.lower(User.email) == admin_email)
            ).first()
            if existing_user:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"A user with email '{admin_email}' already exists in the system."
                )

            admin_username = uni_in.initial_admin.admin_username.strip().lower() if uni_in.initial_admin.admin_username else None
            admin_password = uni_in.initial_admin.admin_password.strip() if uni_in.initial_admin.admin_password else None

            if admin_username:
                existing_uname = db.scalars(
                    select(User).where(func.lower(User.username) == admin_username)
                ).first()
                if existing_uname:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Username '{admin_username}' is already taken."
                    )

            admin_data = {
                "name": admin_name,
                "email": admin_email,
                "phone": admin_phone,
                "username": admin_username,
                "password": admin_password,
                "activation_method": act_method,
            }

        try:
            # 1. Create University Tenant
            new_uni = University(
                name=name_clean,
                slug=slug_clean,
                email_domain=domain_clean,
                logo_url=uni_in.logo_url,
                primary_color=uni_in.primary_color or "#38b6ff",
                is_active=uni_in.is_active,
                initial_admin_password=admin_data.get("password") if admin_data else None,
            )
            db.add(new_uni)
            db.flush()

            initial_admin_name = None
            initial_admin_email = None
            initial_admin_status = None
            invitation_token = None
            activation_url = None

            # 2. Atomically Provision Initial University Administrator & Credentials
            if admin_data:
                has_direct_pw = bool(admin_data.get("password"))
                pw_to_hash = admin_data["password"] if has_direct_pw else secrets.token_urlsafe(32)
                initial_user = User(
                    university_id=new_uni.id,
                    full_name=admin_data["name"],
                    username=admin_data.get("username"),
                    email=admin_data["email"],
                    phone=admin_data["phone"],
                    password_hash=get_password_hash(pw_to_hash),
                    role=UserRole.UNIVERSITY_ADMIN,
                    is_active=True if has_direct_pw else False,
                    is_email_verified=True if has_direct_pw else False,
                    is_rider=False,
                    is_passenger=True,
                )
                db.add(initial_user)
                db.flush()

                if has_direct_pw:
                    initial_admin_name = initial_user.full_name
                    initial_admin_email = initial_user.email
                    initial_admin_status = "active"
                    activation_url = "#/login?admin=1"
                else:
                    raw_token = secrets.token_urlsafe(32)
                    expires_at = datetime.now(timezone.utc) + timedelta(hours=48)
                    invitation = AdminInvitation(
                        email=admin_data["email"],
                        full_name=admin_data["name"],
                        phone=admin_data["phone"],
                        university_id=new_uni.id,
                        user_id=initial_user.id,
                        token=raw_token,
                        status=InvitationStatus.PENDING,
                        activation_method=admin_data["activation_method"],
                        expires_at=expires_at,
                        created_by_id=current_admin.id,
                    )
                    db.add(invitation)

                    initial_admin_name = initial_user.full_name
                    initial_admin_email = initial_user.email
                    initial_admin_status = InvitationStatus.PENDING
                    invitation_token = raw_token
                    activation_url = f"#/activate-account?token={raw_token}"

            # 3. Log audit activity event
            log = ActivityLog(
                event_type="university_added",
                title=f"New University Tenant Onboarded: {new_uni.name}",
                description=(
                    f"Admin {current_admin.email} added institutional tenant '{new_uni.name}' with authorized domain @{new_uni.email_domain}."
                    + (f" Initial Admin: {admin_data['email']} (Pending Activation)." if admin_data else "")
                ),
                severity="success",
                user_id=current_admin.id,
                university_id=new_uni.id,
            )
            db.add(log)
            db.commit()
            db.refresh(new_uni)

        except HTTPException:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error("Failed to persist new university tenant: %s", str(e))
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Database transaction failed while creating university tenant: {str(e)}"
            )

        logger.info(
            "Admin %s created university tenant %s (%s) with initial admin: %s",
            current_admin.email, new_uni.name, new_uni.slug, initial_admin_email
        )
        return AdminUniversityListItem(
            id=new_uni.id,
            name=new_uni.name,
            slug=new_uni.slug,
            email_domain=new_uni.email_domain,
            logo_url=new_uni.logo_url,
            primary_color=new_uni.primary_color,
            is_active=new_uni.is_active,
            user_count=1 if admin_data else 0,
            rider_count=0,
            rides_count=0,
            verification_rate=100.0,
            created_at=new_uni.created_at,
            initial_admin_name=initial_admin_name,
            initial_admin_email=initial_admin_email,
            initial_admin_status=initial_admin_status,
            invitation_token=invitation_token,
            activation_url=activation_url,
        )

    @staticmethod
    def get_corridors_overview(db: Session) -> List[AdminCorridorItem]:
        """
        Aggregates live mobility corridors from active rides in the database.
        """
        rides = db.scalars(select(Ride)).all()
        corridor_dict: Dict[str, Dict[str, Any]] = {}

        for r in rides:
            c_name = r.corridor or f"{r.origin} - {r.destination}"
            if c_name not in corridor_dict:
                corridor_dict[c_name] = {
                    "name": c_name,
                    "uni_name": r.university.name if r.university else "Campus Corridor",
                    "uni_slug": r.university.slug if r.university else "multi",
                    "active_rides": 0,
                    "completed_rides": 0,
                    "fares": [],
                }
            if r.status == "active":
                corridor_dict[c_name]["active_rides"] += 1
            elif r.status == "completed":
                corridor_dict[c_name]["completed_rides"] += 1
            if r.contribution_bdt:
                corridor_dict[c_name]["fares"].append(r.contribution_bdt)

        results = []
        for c in corridor_dict.values():
            fares = c["fares"]
            avg_fare = int(round(sum(fares) / max(1, len(fares)))) if fares else 60
            demand = "High" if (c["active_rides"] + c["completed_rides"]) >= 5 else "Moderate"
            results.append(
                AdminCorridorItem(
                    name=c["name"],
                    university_name=c["uni_name"],
                    university_slug=c["uni_slug"],
                    active_rides=c["active_rides"],
                    completed_rides=c["completed_rides"],
                    avg_fare=avg_fare,
                    peak_demand=demand,
                    status="Active" if c["active_rides"] > 0 else "Normal",
                )
            )

        # Return sorted by active rides
        results.sort(key=lambda x: (x.active_rides, x.completed_rides), reverse=True)
        return results

    @staticmethod
    def get_activity_logs(db: Session, limit: int = 50) -> List[AdminActivityItem]:
        """
        Retrieves real-time system and admin activity logs.
        """
        query = select(ActivityLog).order_by(ActivityLog.created_at.desc()).limit(limit)
        logs = db.scalars(query).all()

        results = []
        for l in logs:
            results.append(
                AdminActivityItem(
                    id=l.id,
                    event_type=l.event_type,
                    title=l.title,
                    description=l.description,
                    severity=l.severity,
                    timestamp=l.created_at,
                    time_ago=_format_time_ago(l.created_at),
                    user_name=l.user.full_name if l.user else None,
                    user_email=l.user.email if l.user else None,
                    user_role=l.user.role if l.user else None,
                    user_avatar=l.user.profile_photo if l.user else None,
                    university_name=l.university.name if l.university else None,
                    university_slug=l.university.slug if l.university else None,
                    metadata_json=l.metadata_json,
                )
            )
        return results

    @staticmethod
    def get_alerts(db: Session) -> List[AdminAlertItem]:
        """
        Generates dynamic priority alerts based on real operational database state.
        """
        alerts: List[AdminAlertItem] = []

        # 1. Pending Verification Queue alert (New Passengers & Riders)
        pending_verifs = db.scalars(
            select(User).where(User.rider_verification_status == "pending")
        ).all()
        if pending_verifs:
            pending_need_super = [u for u in pending_verifs if not getattr(u, "super_admin_approved", False)]
            alerts.append(
                AdminAlertItem(
                    id="alert-rider-verif",
                    title="Verification Approval Queue Pending",
                    description=(
                        f"{len(pending_verifs)} passenger/rider verification(s) awaiting dual-admin approval "
                        f"({len(pending_need_super)} awaiting Super Admin)."
                    ),
                    priority="high",
                    category="Trust & Safety",
                    timestamp="Action Required",
                    action_label="Review Queue",
                    action_href="#/admin/verification",
                )
            )

        # 2. Pending Email Verifications
        pending_emails = db.scalar(
            select(func.count(User.id)).where(User.is_email_verified.is_(False))
        ) or 0
        if pending_emails > 0:
            alerts.append(
                AdminAlertItem(
                    id="alert-email-verif",
                    title="Institutional Domain Verification",
                    description=f"{pending_emails} user accounts registered with unconfirmed institutional email addresses.",
                    priority="medium",
                    category="Identity Audit",
                    timestamp="Review Pending",
                    action_label="View Users",
                    action_href="#/admin/users",
                )
            )

        # 3. High Demand Corridor
        top_corridor = db.scalar(
            select(Ride.corridor)
            .group_by(Ride.corridor)
            .order_by(func.count(Ride.id).desc())
            .limit(1)
        )
        if top_corridor:
            alerts.append(
                AdminAlertItem(
                    id="alert-corridor-demand",
                    title="High Corridor Commute Volume",
                    description=f"Corridor '{top_corridor}' is operating at peak commuter velocity with active student matches.",
                    priority="low",
                    category="Network Dispatch",
                    timestamp="Operational",
                    action_label="Corridors",
                    action_href="#/admin/corridors",
                )
            )

        # 4. Multi-Tenant Health Status
        total_unis = db.scalar(select(func.count(University.id))) or 0
        alerts.append(
            AdminAlertItem(
                id="alert-platform-health",
                title="Institutional Partitions Synchronized",
                description=f"All {total_unis} university tenants are connected to the central mobility coordination mesh.",
                priority="low",
                category="System Health",
                timestamp="Healthy",
                action_label="Tenants",
                action_href="#/admin/universities",
            )
        )

        return alerts

    @staticmethod
    def get_user_by_id(db: Session, user_id: int, current_admin: Optional[User] = None) -> AdminUserDetail:
        """
        Retrieves detailed profile information for a specific user.
        """
        user = db.get(User, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with ID {user_id} was not found."
            )
        if current_admin:
            check_admin_tenant_access(current_admin, user.university_id)
        return AdminUserDetail(
            id=user.id,
            full_name=user.full_name,
            username=user.username,
            email=user.email,
            student_id=user.student_id,
            university_id=user.university_id,
            university_name=user.university.name if user.university else None,
            university_slug=user.university.slug if user.university else None,
            role=user.role,
            is_rider=user.is_rider,
            is_passenger=user.is_passenger,
            rider_verification_status=user.rider_verification_status or "unverified",
            student_id_verified=user.student_id_verified or False,
            driving_license_number=user.driving_license_number,
            driving_license_expiry=user.driving_license_expiry,
            license_front_url=user.license_front_url,
            license_back_url=user.license_back_url,
            student_id_card_url=user.student_id_card_url,
            nid_card_url=getattr(user, "nid_card_url", None),
            uni_admin_approved=bool(getattr(user, "uni_admin_approved", False)),
            super_admin_approved=bool(getattr(user, "super_admin_approved", False)),
            uni_admin_verified_at=getattr(user, "uni_admin_verified_at", None),
            super_admin_verified_at=getattr(user, "super_admin_verified_at", None),
            rider_rejection_reason=user.rider_rejection_reason,
            rider_applied_at=user.rider_applied_at,
            rider_verified_at=user.rider_verified_at,
            is_email_verified=user.is_email_verified,
            is_active=user.is_active,
            created_at=user.created_at,
            updated_at=user.updated_at,
        )

    @staticmethod
    def get_rider_verification_queue(
        db: Session,
        page: int = 1,
        per_page: int = 20,
        q: Optional[str] = None,
        status_filter: Optional[str] = "pending",
        university_id: Optional[int] = None,
        expiry_status: Optional[str] = None,
        current_admin: User = None,
    ) -> AdminRiderQueueResponse:
        """
        Retrieves paginated rider verification applications with multi-tenant enforcement.
        Super Admins can view all universities or filter by university.
        University Admins are strictly scoped to their assigned institution.
        """
        if current_admin.role in (UserRole.SUPER_ADMIN, UserRole.ADMIN):
            enforced_uni_id = university_id
        elif current_admin.role == UserRole.UNIVERSITY_ADMIN:
            if university_id is not None and university_id != current_admin.university_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access forbidden: University administrators can only access records within their assigned institution.",
                )
            enforced_uni_id = current_admin.university_id
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: Administrator privileges required.",
            )

        query = select(User).options(joinedload(User.university))
        count_query = select(func.count(User.id))

        if enforced_uni_id:
            query = query.where(User.university_id == enforced_uni_id)
            count_query = count_query.where(User.university_id == enforced_uni_id)

        if status_filter and status_filter.strip().lower() != "all":
            st = status_filter.strip().lower()
            query = query.where(User.rider_verification_status == st)
            count_query = count_query.where(User.rider_verification_status == st)
        else:
            status_list = ["pending", "approved", "rejected", "revoked"]
            query = query.where(User.rider_verification_status.in_(status_list))
            count_query = count_query.where(User.rider_verification_status.in_(status_list))

        if expiry_status and expiry_status.strip().lower() != "all":
            exp_st = expiry_status.strip().lower()
            today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
            in_30_str = (datetime.now(timezone.utc) + timedelta(days=30)).strftime("%Y-%m-%d")
            if exp_st == "expired":
                query = query.where(User.driving_license_expiry < today_str)
                count_query = count_query.where(User.driving_license_expiry < today_str)
            elif exp_st == "expiring_soon":
                query = query.where(and_(User.driving_license_expiry >= today_str, User.driving_license_expiry <= in_30_str))
                count_query = count_query.where(and_(User.driving_license_expiry >= today_str, User.driving_license_expiry <= in_30_str))
            elif exp_st == "valid":
                query = query.where(User.driving_license_expiry > in_30_str)
                count_query = count_query.where(User.driving_license_expiry > in_30_str)

        if q and q.strip():
            pat = f"%{q.strip()}%"
            search_filter = or_(
                User.full_name.ilike(pat),
                User.email.ilike(pat),
                User.student_id.ilike(pat),
                User.driving_license_number.ilike(pat),
                User.phone.ilike(pat),
            )
            query = query.where(search_filter)
            count_query = count_query.where(search_filter)

        total = db.scalar(count_query) or 0
        total_pages = max(1, (total + per_page - 1) // per_page)

        users = (
            db.scalars(
                query.order_by(User.rider_applied_at.desc().nullslast(), User.created_at.desc())
                .offset((page - 1) * per_page)
                .limit(per_page)
            )
            .unique()
            .all()
        )

        def to_stream(k: Optional[str]) -> Optional[str]:
            if not k:
                return None
            if isinstance(k, str) and (k.startswith("data:") or k.startswith("http://") or k.startswith("https://")):
                return k
            clean_k = k[len("documents/"):] if k.startswith("documents/") else k
            return f"/api/v1/documents/{clean_k}"

        items: List[AdminRiderQueueItem] = []
        for u in users:
            bike = db.scalars(
                select(Motorcycle).where(Motorcycle.user_id == u.id).order_by(Motorcycle.created_at.desc())
            ).first()

            nid_url = getattr(u, "nid_card_url", None)
            docs = AdminRiderQueueDocumentItem(
                license_front_url=u.license_front_url,
                license_back_url=u.license_back_url,
                student_id_card_url=u.student_id_card_url,
                nid_card_url=nid_url,
                registration_doc_url=bike.registration_doc_url if bike else None,
                motorcycle_photo_url=bike.motorcycle_photo_url if bike else None,
                license_front_stream=to_stream(u.license_front_url),
                license_back_stream=to_stream(u.license_back_url),
                student_id_card_stream=to_stream(u.student_id_card_url),
                nid_card_stream=to_stream(nid_url),
                registration_doc_stream=to_stream(bike.registration_doc_url if bike else None),
                motorcycle_photo_stream=to_stream(bike.motorcycle_photo_url if bike else None),
            )

            moto_item = None
            if bike:
                moto_item = AdminRiderQueueMotorcycleItem(
                    id=bike.id,
                    brand=bike.brand,
                    model=bike.model,
                    license_plate=bike.license_plate,
                    color=bike.color,
                    cc=bike.cc,
                    is_verified=bike.is_verified,
                    registration_number=bike.registration_number,
                    registration_doc_url=bike.registration_doc_url,
                    motorcycle_photo_url=bike.motorcycle_photo_url,
                    motorcycle_photo_stream=to_stream(bike.motorcycle_photo_url),
                    rejection_reason=bike.rejection_reason,
                )

            if u.is_rider and u.is_passenger:
                account_type = "dual"
            elif u.is_rider or u.driving_license_number or bike is not None:
                account_type = "rider"
            else:
                account_type = "passenger"

            items.append(
                AdminRiderQueueItem(
                    user_id=u.id,
                    id=u.id,
                    full_name=u.full_name,
                    email=u.email,
                    phone=u.phone,
                    department=u.department,
                    batch=u.batch,
                    student_id=u.student_id,
                    university_id=u.university_id,
                    university_name=u.university.name if u.university else None,
                    university_slug=u.university.slug if u.university else None,
                    role=u.role,
                    is_rider=u.is_rider,
                    is_passenger=bool(getattr(u, "is_passenger", True)),
                    account_type=account_type,
                    rider_verification_status=u.rider_verification_status or "unverified",
                    uni_admin_approved=bool(getattr(u, "uni_admin_approved", False)),
                    super_admin_approved=bool(getattr(u, "super_admin_approved", False)),
                    uni_admin_verified_at=getattr(u, "uni_admin_verified_at", None),
                    super_admin_verified_at=getattr(u, "super_admin_verified_at", None),
                    rider_applied_at=u.rider_applied_at,
                    rider_verified_at=u.rider_verified_at,
                    decision_date=u.rider_verified_at,
                    rider_verified_by_id=u.rider_verified_by_id,
                    reviewed_by_name=u.rider_verified_by.full_name if getattr(u, "rider_verified_by", None) else None,
                    reviewed_by_email=u.rider_verified_by.email if getattr(u, "rider_verified_by", None) else None,
                    reviewing_university_admin=(f"{u.rider_verified_by.full_name} ({u.rider_verified_by.email})" if getattr(u, "rider_verified_by", None) else None),
                    rider_rejection_reason=u.rider_rejection_reason,
                    driving_license_number=u.driving_license_number,
                    driving_license_expiry=u.driving_license_expiry,
                    student_id_verified=u.student_id_verified or False,
                    documents=docs,
                    motorcycle=moto_item,
                    created_at=u.created_at,
                )
            )

        # Global and university-level monitoring aggregates for Superadmin
        total_p = db.scalar(
            select(func.count(User.id)).where(
                User.rider_verification_status == "pending",
                *( [User.university_id == enforced_uni_id] if enforced_uni_id else [] )
            )
        ) or 0
        total_a = db.scalar(
            select(func.count(User.id)).where(
                User.rider_verification_status == "approved",
                *( [User.university_id == enforced_uni_id] if enforced_uni_id else [] )
            )
        ) or 0
        total_r = db.scalar(
            select(func.count(User.id)).where(
                User.rider_verification_status == "rejected",
                *( [User.university_id == enforced_uni_id] if enforced_uni_id else [] )
            )
        ) or 0

        uni_stats_rows = db.execute(
            select(
                University.id,
                University.name,
                University.slug,
                func.count(User.id).label("total_requests"),
                func.sum(case((User.rider_verification_status == "pending", 1), else_=0)).label("pending_count"),
                func.sum(case((User.rider_verification_status == "approved", 1), else_=0)).label("approved_count"),
                func.sum(case((User.rider_verification_status == "rejected", 1), else_=0)).label("rejected_count"),
            )
            .join(User, User.university_id == University.id)
            .where(User.rider_verification_status.in_(["pending", "approved", "rejected", "revoked"]))
            .group_by(University.id, University.name, University.slug)
        ).all()

        uni_stats = [
            {
                "university_id": row[0],
                "university_name": row[1],
                "university_slug": row[2],
                "total_requests": int(row[3] or 0),
                "pending_count": int(row[4] or 0),
                "approved_count": int(row[5] or 0),
                "rejected_count": int(row[6] or 0),
            }
            for row in uni_stats_rows
        ]

        return AdminRiderQueueResponse(
            items=items,
            total=total,
            page=page,
            per_page=per_page,
            total_pages=total_pages,
            total_pending=total_p,
            total_approved=total_a,
            total_rejected=total_r,
            university_stats=uni_stats,
        )

    @staticmethod
    def verify_rider(
        db: Session,
        user_id: int,
        current_admin: User,
        note: Optional[str] = None
    ) -> AdminUserDetail:
        """
        Records University Admin or Super Admin verification approval for a pending
        passenger or rider account. Finalizes verification (unlocking access and verifying
        vehicles) ONLY once BOTH University Admin and Super Admin have approved.
        """
        if current_admin.role not in (UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.UNIVERSITY_ADMIN):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: Administrator privileges required."
            )

        user = db.get(User, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with ID {user_id} was not found."
            )

        check_admin_tenant_access(current_admin, user.university_id)

        # 1. Application must be pending
        if user.rider_verification_status != "pending":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Only pending rider applications can be approved. Current status is '{user.rider_verification_status}'."
            )

        is_uni_actor = current_admin.role == UserRole.UNIVERSITY_ADMIN
        if is_uni_actor and getattr(user, "uni_admin_approved", False):
            return AdminService.get_user_by_id(db, user_id)
        if (not is_uni_actor) and getattr(user, "super_admin_approved", False):
            return AdminService.get_user_by_id(db, user_id)

        bikes = db.scalars(select(Motorcycle).where(Motorcycle.user_id == user.id)).all()
        is_rider_applicant = bool(user.is_rider or user.driving_license_number or bikes)

        # 2. Required documents check for rider applicants (allow single-side signup uploads)
        if is_rider_applicant and not (
            user.license_front_url or user.student_id_card_url or getattr(user, "nid_card_url", None)
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot approve rider: Required verification documents (driving license or student ID / NID) are missing."
            )

        # 3. Validate any attached document references exist on disk (or inline base64 / URL)
        for doc_key in [
            user.license_front_url,
            user.license_back_url,
            user.student_id_card_url,
            getattr(user, "nid_card_url", None),
        ]:
            if not doc_key:
                continue
            if isinstance(doc_key, str) and (
                doc_key.startswith("data:") or doc_key.startswith("http://") or doc_key.startswith("https://")
            ):
                continue
            try:
                p = resolve_storage_path(doc_key)
                if not p.exists() or not p.is_file():
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Cannot approve applicant: Verification document '{doc_key}' is missing from secure storage."
                    )
            except HTTPException:
                raise
            except Exception:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Cannot approve applicant: Invalid document reference '{doc_key}'."
                )

        # 4. Validate driving license expiry if provided on rider record
        if is_rider_applicant and user.driving_license_expiry:
            try:
                exp_date_str = user.driving_license_expiry.strip()[:10]
                expiry_date = datetime.strptime(exp_date_str, "%Y-%m-%d").date()
                today = datetime.now(timezone.utc).date()
                if expiry_date < today:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Cannot approve rider: Driving license expired on {expiry_date}."
                    )
            except ValueError:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Cannot approve rider: Invalid driving license expiry date format (expected YYYY-MM-DD)."
                )

        # 5. Record this administrator's approval
        now = datetime.now(timezone.utc)
        if is_uni_actor:
            user.uni_admin_approved = True
            user.uni_admin_verified_at = now
            user.uni_admin_verified_by_id = current_admin.id
            actor_role_label = "University Admin"
            other_role_label = "Super Admin"
        else:
            user.super_admin_approved = True
            user.super_admin_verified_at = now
            user.super_admin_verified_by_id = current_admin.id
            actor_role_label = "Super Admin"
            other_role_label = "University Admin"
        user.rider_verified_by_id = current_admin.id

        both_approved = bool(user.uni_admin_approved and user.super_admin_approved)
        account_label = "Rider" if is_rider_applicant else "Passenger"

        if both_approved:
            for bike in bikes:
                if bike.registration_doc_url and not (
                    bike.registration_doc_url.startswith("data:")
                    or bike.registration_doc_url.startswith("http://")
                    or bike.registration_doc_url.startswith("https://")
                ):
                    try:
                        bp = resolve_storage_path(bike.registration_doc_url)
                        if bp.exists() and bp.is_file():
                            bike.is_verified = True
                            bike.rejection_reason = None
                            db.add(bike)
                    except Exception:
                        pass
                else:
                    bike.is_verified = True
                    bike.rejection_reason = None
                    db.add(bike)

            user.rider_verification_status = "approved"
            if is_rider_applicant:
                user.is_rider = True
            user.student_id_verified = True
            user.rider_verified_at = now
            user.rider_rejection_reason = None
            db.add(user)

            log = ActivityLog(
                event_type="rider_verified" if is_rider_applicant else "passenger_verified",
                title=f"{account_label} Verification Completed: {user.full_name}",
                description=f"{actor_role_label} {current_admin.email} (ID: {current_admin.id}) completed dual-admin verification for {account_label.lower()} {user.full_name} ({user.student_id or user.email}). Note: {note or 'Dual-admin verification approved.'}",
                severity="success",
                user_id=user.id,
                university_id=user.university_id,
                metadata_json=json.dumps({
                    "admin_id": current_admin.id,
                    "admin_email": current_admin.email,
                    "admin_role": current_admin.role,
                    "account_type": account_label.lower(),
                    "uni_admin_approved": True,
                    "super_admin_approved": True,
                    "note": note,
                }),
            )
            db.add(log)

            notif = Notification(
                user_id=user.id,
                title="Rider Application Approved" if is_rider_applicant else "Passenger Account Verified",
                message=(
                    f"Congratulations! Your {account_label.lower()} account has been approved by both your University Admin and Super Admin. You can now log in."
                ),
                type="verification",
                link="#/dashboard",
            )
            db.add(notif)
        else:
            # Partial approval recorded — remain pending until the second admin approves
            user.rider_verification_status = "pending"
            user.student_id_verified = False
            user.rider_verified_at = None
            db.add(user)

            log = ActivityLog(
                event_type="verification_partial_approval",
                title=f"{actor_role_label} Approved {user.full_name} (Awaiting {other_role_label})",
                description=f"{actor_role_label} {current_admin.email} approved {account_label.lower()} {user.full_name} ({user.student_id or user.email}). Still awaiting {other_role_label} approval.",
                severity="info",
                user_id=user.id,
                university_id=user.university_id,
                metadata_json=json.dumps({
                    "admin_id": current_admin.id,
                    "admin_email": current_admin.email,
                    "admin_role": current_admin.role,
                    "uni_admin_approved": bool(user.uni_admin_approved),
                    "super_admin_approved": bool(user.super_admin_approved),
                    "note": note,
                }),
            )
            db.add(log)

            # Notify applicant about progress
            db.add(
                Notification(
                    user_id=user.id,
                    title=f"{actor_role_label} Approved — Awaiting {other_role_label}",
                    message=f"Your {account_label.lower()} verification has been approved by {actor_role_label}. Access will unlock once {other_role_label} also approves.",
                    type="verification",
                    link="#/login",
                )
            )

            # Notify the remaining administrator tier that action is needed
            if is_uni_actor:
                pending_admins = db.scalars(
                    select(User).where(
                        User.is_active.is_(True),
                        User.role.in_([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
                    )
                ).all()
                other_link = "#/admin/verification"
            else:
                pending_admins = db.scalars(
                    select(User).where(
                        User.is_active.is_(True),
                        User.role == UserRole.UNIVERSITY_ADMIN,
                        User.university_id == user.university_id,
                    )
                ).all()
                other_link = "#/uni-admin/verification"

            for other_admin in pending_admins:
                db.add(
                    Notification(
                        user_id=other_admin.id,
                        title=f"Final {other_role_label} Approval Needed: {user.full_name}",
                        message=(
                            f"{actor_role_label} already approved {user.full_name} ({account_label}). "
                            f"Your approval is required to complete verification."
                        ),
                        type="verification",
                        link=other_link,
                    )
                )

        db.commit()
        db.refresh(user)
        logger.info(
            "Admin %s recorded approval for User ID %s (uni=%s, super=%s, final=%s)",
            current_admin.email, user_id, user.uni_admin_approved, user.super_admin_approved, user.rider_verification_status
        )
        return AdminService.get_user_by_id(db, user_id)

    @staticmethod
    def reject_rider(
        db: Session,
        user_id: int,
        reason: str,
        current_admin: User
    ) -> AdminUserDetail:
        """
        Rejects a passenger or rider application from either University Admin or Super Admin.
        Mandatory rejection reason is saved; both approval flags are cleared.
        """
        if current_admin.role not in (UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.UNIVERSITY_ADMIN):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: Administrator privileges required."
            )

        user = db.get(User, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with ID {user_id} was not found."
            )

        check_admin_tenant_access(current_admin, user.university_id)

        clean_reason = (reason or "").strip()
        if not clean_reason or len(clean_reason) < 3:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Rejection reason is mandatory."
            )

        now = datetime.now(timezone.utc)
        user.rider_verification_status = "rejected"
        user.rider_rejection_reason = clean_reason
        user.is_rider = False
        user.student_id_verified = False
        user.uni_admin_approved = False
        user.super_admin_approved = False
        user.uni_admin_verified_at = None
        user.super_admin_verified_at = None
        user.rider_verified_at = None
        user.rider_verified_by_id = current_admin.id
        db.add(user)

        for m in db.scalars(select(Motorcycle).where(Motorcycle.user_id == user.id)).all():
            m.is_verified = False
            m.rejection_reason = clean_reason
            db.add(m)

        log = ActivityLog(
            event_type="rider_rejected",
            title=f"Verification Rejected: {user.full_name}",
            description=f"Admin {current_admin.email} (ID: {current_admin.id}) rejected verification for student {user.full_name}. Reason: {clean_reason}",
            severity="warning",
            user_id=user.id,
            university_id=user.university_id,
            metadata_json=json.dumps({
                "admin_id": current_admin.id,
                "admin_email": current_admin.email,
                "admin_role": current_admin.role,
                "reason": clean_reason,
            }),
        )
        db.add(log)

        notif = Notification(
            user_id=user.id,
            title="Rider Application Rejected",
            message=f"Your verification application was not approved. Reason: {clean_reason}. You may re-apply with corrected documents.",
            type="verification",
            link="#/become-rider",
        )
        db.add(notif)

        db.commit()
        db.refresh(user)
        logger.info("Admin %s rejected verification for User ID %s. Reason: %s", current_admin.email, user_id, clean_reason)
        return AdminService.get_user_by_id(db, user_id)

    @staticmethod
    def revoke_rider(
        db: Session,
        user_id: int,
        reason: str,
        current_admin: User
    ) -> AdminUserDetail:
        """
        Revokes rider privileges from a previously verified or active rider.
        Cancels active ride offers while preserving historical rides and requests.
        """
        if current_admin.role not in (UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.UNIVERSITY_ADMIN):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: Administrator privileges required."
            )

        user = db.get(User, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with ID {user_id} was not found."
            )

        check_admin_tenant_access(current_admin, user.university_id)

        clean_reason = (reason or "").strip()
        if not clean_reason or len(clean_reason) < 3:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Revocation reason is mandatory."
            )

        if not (user.is_rider or user.rider_verification_status == "approved"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User is not currently an active or approved rider."
            )

        user.is_rider = False
        user.rider_verification_status = "revoked"
        user.rider_rejection_reason = clean_reason
        user.rider_verified_at = None
        db.add(user)

        # Cancel active ride offers created by this rider
        active_rides = db.scalars(
            select(Ride).where(Ride.rider_id == user.id, Ride.status == "active")
        ).all()
        for r in active_rides:
            r.status = "cancelled"
            db.add(r)

        log = ActivityLog(
            event_type="rider_revoked",
            title=f"Rider Privileges Revoked: {user.full_name}",
            description=f"Admin {current_admin.email} (ID: {current_admin.id}) revoked rider privileges for {user.full_name}. Reason: {clean_reason}",
            severity="alert",
            user_id=user.id,
            university_id=user.university_id,
            metadata_json=json.dumps({
                "admin_id": current_admin.id,
                "admin_email": current_admin.email,
                "reason": clean_reason,
            }),
        )
        db.add(log)

        notif = Notification(
            user_id=user.id,
            title="Rider Privileges Revoked",
            message=f"Your rider privileges have been revoked by university administration. Reason: {clean_reason}",
            type="alert",
            link="#/account",
        )
        db.add(notif)

        db.commit()
        db.refresh(user)
        logger.info("Admin %s revoked rider privileges for User ID %s. Reason: %s", current_admin.email, user_id, clean_reason)
        return AdminService.get_user_by_id(db, user_id)

    @staticmethod
    def verify_motorcycle(
        db: Session,
        moto_id: int,
        current_admin: User
    ) -> AdminMotorcycleVerifyResponse:
        """
        Approves motorcycle verification after verifying registration document.
        """
        if current_admin.role not in (UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.UNIVERSITY_ADMIN):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: Administrator privileges required."
            )

        moto = db.get(Motorcycle, moto_id)
        if not moto:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Motorcycle with ID {moto_id} was not found."
            )

        owner = db.get(User, moto.user_id)
        if not owner:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Motorcycle owner record was not found."
            )

        check_admin_tenant_access(current_admin, owner.university_id)

        if not moto.registration_doc_url:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot verify motorcycle: Registration document is missing."
            )

        if not (
            moto.registration_doc_url.startswith("data:")
            or moto.registration_doc_url.startswith("http://")
            or moto.registration_doc_url.startswith("https://")
        ):
            try:
                p = resolve_storage_path(moto.registration_doc_url)
                if not p.exists() or not p.is_file():
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Cannot verify motorcycle: Registration document file is missing from secure storage."
                    )
            except HTTPException:
                raise
            except Exception:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Cannot verify motorcycle: Invalid registration document path."
                )

        moto.is_verified = True
        moto.rejection_reason = None
        db.add(moto)

        log = ActivityLog(
            event_type="motorcycle_verified",
            title=f"Motorcycle Verified: {moto.brand} {moto.model} ({moto.license_plate})",
            description=f"Admin {current_admin.email} (ID: {current_admin.id}) verified motorcycle {moto.license_plate} for student {owner.full_name}.",
            severity="success",
            user_id=owner.id,
            university_id=owner.university_id,
            metadata_json=json.dumps({
                "admin_id": current_admin.id,
                "moto_id": moto.id,
                "license_plate": moto.license_plate,
            }),
        )
        db.add(log)

        notif = Notification(
            user_id=owner.id,
            title="Motorcycle Verified",
            message=f"Your motorcycle ({moto.brand} {moto.model} - {moto.license_plate}) has been verified by university administration.",
            type="verification",
            link="#/become-rider",
        )
        db.add(notif)

        db.commit()
        db.refresh(moto)

        return AdminMotorcycleVerifyResponse(
            message="Motorcycle verified successfully.",
            motorcycle_id=moto.id,
            user_id=moto.user_id,
            is_verified=moto.is_verified,
            rejection_reason=moto.rejection_reason,
        )

    @staticmethod
    def reject_motorcycle(
        db: Session,
        moto_id: int,
        reason: str,
        current_admin: User
    ) -> AdminMotorcycleVerifyResponse:
        """
        Rejects motorcycle verification with mandatory reason.
        """
        if current_admin.role not in (UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.UNIVERSITY_ADMIN):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: Administrator privileges required."
            )

        moto = db.get(Motorcycle, moto_id)
        if not moto:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Motorcycle with ID {moto_id} was not found."
            )

        owner = db.get(User, moto.user_id)
        if not owner:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Motorcycle owner record was not found."
            )

        check_admin_tenant_access(current_admin, owner.university_id)

        clean_reason = (reason or "").strip()
        if not clean_reason or len(clean_reason) < 3:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Rejection reason is mandatory."
            )

        moto.is_verified = False
        moto.rejection_reason = clean_reason
        db.add(moto)

        log = ActivityLog(
            event_type="motorcycle_rejected",
            title=f"Motorcycle Verification Rejected: {moto.brand} {moto.model}",
            description=f"Admin {current_admin.email} (ID: {current_admin.id}) rejected motorcycle {moto.license_plate} for student {owner.full_name}. Reason: {clean_reason}",
            severity="warning",
            user_id=owner.id,
            university_id=owner.university_id,
            metadata_json=json.dumps({
                "admin_id": current_admin.id,
                "moto_id": moto.id,
                "reason": clean_reason,
            }),
        )
        db.add(log)

        notif = Notification(
            user_id=owner.id,
            title="Motorcycle Verification Rejected",
            message=f"Your motorcycle ({moto.brand} {moto.model} - {moto.license_plate}) verification was rejected. Reason: {clean_reason}",
            type="verification",
            link="#/become-rider",
        )
        db.add(notif)

        db.commit()
        db.refresh(moto)

        return AdminMotorcycleVerifyResponse(
            message="Motorcycle verification rejected.",
            motorcycle_id=moto.id,
            user_id=moto.user_id,
            is_verified=moto.is_verified,
            rejection_reason=moto.rejection_reason,
        )

    @staticmethod
    def get_verification_expiry_stats(
        db: Session,
        current_admin: User,
        university_id: Optional[int] = None,
    ) -> AdminLicenseExpiryStats:
        """
        Returns real aggregate license expiry metrics scoped by multi-tenant administrator role.
        """
        if current_admin.role in (UserRole.SUPER_ADMIN, UserRole.ADMIN):
            enforced_uni_id = university_id
        elif current_admin.role == UserRole.UNIVERSITY_ADMIN:
            if university_id is not None and university_id != current_admin.university_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access forbidden: University administrators can only access records within their assigned institution.",
                )
            enforced_uni_id = current_admin.university_id
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: Administrator privileges required.",
            )

        base_q = select(User).where(or_(User.is_rider.is_(True), User.rider_verification_status == "approved"))
        if enforced_uni_id:
            base_q = base_q.where(User.university_id == enforced_uni_id)

        riders = db.scalars(base_q).all()
        today = datetime.now(timezone.utc).date()
        in_7d = today + timedelta(days=7)
        in_30d = today + timedelta(days=30)

        total_riders = len(riders)
        valid = 0
        expiring_30d = 0
        expiring_7d = 0
        expired = 0

        for r in riders:
            if not r.driving_license_expiry:
                continue
            try:
                exp = datetime.strptime(r.driving_license_expiry, "%Y-%m-%d").date()
                if exp < today:
                    expired += 1
                elif exp <= in_7d:
                    expiring_7d += 1
                    expiring_30d += 1
                elif exp <= in_30d:
                    expiring_30d += 1
                else:
                    valid += 1
            except ValueError:
                pass

        return AdminLicenseExpiryStats(
            total_riders=total_riders,
            valid=valid,
            expiring_30d=expiring_30d,
            expiring_7d=expiring_7d,
            expired=expired,
        )

    @staticmethod
    def scan_and_notify_license_expiries(
        db: Session,
        current_admin: Optional[User] = None,
    ) -> AdminExpiryScanResponse:
        """
        Automated safeguard: Evaluates active riders, detects expired or upcoming expirations,
        and dispatches non-duplicate in-app alerts.
        """
        if current_admin:
            if current_admin.role not in (UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.UNIVERSITY_ADMIN):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access forbidden: Administrator privileges required.",
                )

        base_q = select(User).where(or_(User.is_rider.is_(True), User.rider_verification_status == "approved"))
        if current_admin and current_admin.role == UserRole.UNIVERSITY_ADMIN:
            base_q = base_q.where(User.university_id == current_admin.university_id)

        riders = db.scalars(base_q).all()
        today = datetime.now(timezone.utc).date()
        in_7d = today + timedelta(days=7)
        in_30d = today + timedelta(days=30)
        seven_days_ago = datetime.now(timezone.utc) - timedelta(days=7)

        scanned = len(riders)
        expired_count = 0
        expiring_7d_count = 0
        expiring_30d_count = 0
        notifications_sent = 0

        for r in riders:
            if not r.driving_license_expiry:
                continue
            try:
                exp = datetime.strptime(r.driving_license_expiry, "%Y-%m-%d").date()
            except ValueError:
                continue

            # Check if rider already received a license notification in last 7 days
            recent_notif = db.scalar(
                select(func.count(Notification.id)).where(
                    Notification.user_id == r.id,
                    Notification.type == "license_expiry",
                    Notification.created_at >= seven_days_ago,
                )
            ) or 0

            if exp < today:
                expired_count += 1
                if recent_notif == 0:
                    notif = Notification(
                        user_id=r.id,
                        title="BRTA Driving License Expired",
                        message=f"Your BRTA driving license expired on {r.driving_license_expiry}. Campus ride offerings are suspended until you submit a renewed license for verification.",
                        type="license_expiry",
                        link="#/become-rider",
                    )
                    db.add(notif)
                    notifications_sent += 1
            elif exp <= in_7d:
                expiring_7d_count += 1
                expiring_30d_count += 1
                days_left = (exp - today).days
                if recent_notif == 0:
                    notif = Notification(
                        user_id=r.id,
                        title="Urgent: Driving License Expiring Soon",
                        message=f"Your BRTA driving license will expire in {days_left} day(s) on {r.driving_license_expiry}. Please update your credentials to maintain active rider status.",
                        type="license_expiry",
                        link="#/become-rider",
                    )
                    db.add(notif)
                    notifications_sent += 1
            elif exp <= in_30d:
                expiring_30d_count += 1
                days_left = (exp - today).days
                if recent_notif == 0:
                    notif = Notification(
                        user_id=r.id,
                        title="Upcoming License Expiration Reminder",
                        message=f"Your BRTA driving license will expire in {days_left} days on {r.driving_license_expiry}. Please prepare your renewed license for campus reverification.",
                        type="license_expiry",
                        link="#/become-rider",
                    )
                    db.add(notif)
                    notifications_sent += 1

        db.commit()

        # Log activity
        if current_admin:
            act = ActivityLog(
                event_type="license_expiry_scan",
                title="License Expiry Scan Executed",
                description=f"Admin {current_admin.email} executed license expiry scan: {scanned} records evaluated, {notifications_sent} notifications dispatched.",
                severity="info",
                user_id=current_admin.id,
                university_id=current_admin.university_id,
            )
            db.add(act)
            db.commit()

        return AdminExpiryScanResponse(
            scanned=scanned,
            expired_count=expired_count,
            expiring_7d_count=expiring_7d_count,
            expiring_30d_count=expiring_30d_count,
            notifications_sent=notifications_sent,
            message=f"Scan completed: {scanned} riders inspected, {notifications_sent} alert notifications dispatched.",
        )

    @staticmethod
    def review_rider_verification(
        db: Session,
        user_id: int,
        action_in: AdminRiderVerificationAction,
        current_admin: User
    ) -> AdminUserDetail:
        """
        Unified compatibility method for rider verification review.
        Delegates to verify_rider or reject_rider.
        """
        act = action_in.status.strip().lower()
        if act == "approved":
            return AdminService.verify_rider(db, user_id, current_admin, note=action_in.note)
        elif act == "rejected":
            reason = action_in.note or "Document criteria unfulfilled."
            return AdminService.reject_rider(db, user_id, reason=reason, current_admin=current_admin)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Verification status must be 'approved' or 'rejected'."
            )

    @staticmethod
    def update_user_status(
        db: Session,
        user_id: int,
        is_active: bool,
        current_admin: User
    ) -> AdminUserDetail:
        user = db.get(User, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with ID {user_id} was not found."
            )

        if user.id == current_admin.id and not is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Security protection: You cannot deactivate your own administrative account."
            )

        if user.role == UserRole.UNIVERSITY_ADMIN and not is_active:
            other_active_count = db.scalar(
                select(func.count(User.id)).where(
                    User.university_id == user.university_id,
                    User.role == UserRole.UNIVERSITY_ADMIN,
                    User.is_active.is_(True),
                    User.id != user.id
                )
            ) or 0
            if other_active_count == 0:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Cannot deactivate the sole active administrator for this university tenant. A replacement administrator must be assigned first."
                )

        user.is_active = is_active
        db.add(user)

        log = ActivityLog(
            event_type="user_status_updated",
            title=f"User Account {'Reactivated' if is_active else 'Suspended'}: {user.full_name}",
            description=f"Admin {current_admin.email} updated active status of {user.email} to {is_active}.",
            severity="info" if is_active else "warning",
            user_id=user.id,
            university_id=user.university_id,
        )
        db.add(log)
        db.commit()
        db.refresh(user)

        logger.info("Admin %s updated status of User ID %s to is_active=%s", current_admin.email, user_id, is_active)
        return AdminService.get_user_by_id(db, user_id)

    @staticmethod
    def update_user_role(
        db: Session,
        user_id: int,
        new_role: str,
        current_admin: User
    ) -> AdminUserDetail:
        valid_roles = {
            UserRole.STUDENT,
            UserRole.ADMIN,
            UserRole.UNIVERSITY_ADMIN,
            UserRole.SUPER_ADMIN,
        }
        clean_role = new_role.strip().lower()
        if clean_role not in valid_roles:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid role '{new_role}'. Valid roles are: {', '.join(sorted(valid_roles))}."
            )

        user = db.get(User, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with ID {user_id} was not found."
            )

        if user.id == current_admin.id and clean_role == UserRole.STUDENT:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Security protection: You cannot demote your own administrative account."
            )

        user.role = clean_role
        db.add(user)

        log = ActivityLog(
            event_type="user_role_updated",
            title=f"User Role Changed: {user.full_name} -> {clean_role}",
            description=f"Admin {current_admin.email} changed role of {user.email} to {clean_role}.",
            severity="info",
            user_id=user.id,
            university_id=user.university_id,
        )
        db.add(log)
        db.commit()
        db.refresh(user)

        logger.info("Admin %s changed role of User ID %s to %s", current_admin.email, user_id, clean_role)
        return AdminService.get_user_by_id(db, user_id)

    @staticmethod
    def verify_user_email(
        db: Session,
        user_id: int,
        current_admin: User
    ) -> AdminUserDetail:
        user = db.get(User, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with ID {user_id} was not found."
            )

        user.is_email_verified = True
        user.verification_code = None
        user.verification_code_expires_at = None
        db.add(user)

        log = ActivityLog(
            event_type="email_verified",
            title=f"Email Verified: {user.full_name}",
            description=f"Admin {current_admin.email} manually verified institutional email address for {user.email}.",
            severity="success",
            user_id=user.id,
            university_id=user.university_id,
        )
        db.add(log)
        db.commit()
        db.refresh(user)

        logger.info("Admin %s manually verified email for User ID %s", current_admin.email, user_id)
        return AdminService.get_user_by_id(db, user_id)

    @staticmethod
    def create_user(
        db: Session,
        user_in: AdminUserCreate,
        current_admin: User
    ) -> AdminUserDetail:
        """
        Creates a new platform user directly into the database.
        Applies bcrypt password hashing, validates university existence and email uniqueness,
        and records an administrative activity audit log.
        """
        clean_email = user_in.email.strip().lower()
        existing = db.scalars(select(User).where(User.email == clean_email)).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"An account with email '{clean_email}' already exists."
            )

        university = db.get(University, user_in.university_id)
        if not university:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"University with ID {user_in.university_id} was not found."
            )

        clean_role = user_in.role.strip().lower() if user_in.role else UserRole.STUDENT
        valid_roles = [UserRole.STUDENT, "passenger", "rider", UserRole.ADMIN, UserRole.UNIVERSITY_ADMIN, UserRole.SUPER_ADMIN]
        if clean_role not in valid_roles:
            clean_role = UserRole.STUDENT

        is_rider_val = bool(user_in.is_rider)
        if clean_role == "rider":
            clean_role = UserRole.STUDENT
            is_rider_val = True

        base_username = clean_email.split("@")[0].replace(".", "_")
        existing_username = db.scalars(select(User).where(User.username == base_username)).first()
        username = base_username if not existing_username else f"{base_username}_{int(datetime.now(timezone.utc).timestamp())}"

        pw_hash = get_password_hash(user_in.password)
        new_user = User(
            university_id=university.id,
            full_name=user_in.full_name.strip(),
            username=username,
            email=clean_email,
            password_hash=pw_hash,
            student_id=user_in.student_id.strip() if user_in.student_id else None,
            role=clean_role,
            is_rider=is_rider_val,
            is_passenger=True,
            is_active=bool(user_in.is_active),
            is_email_verified=bool(user_in.is_email_verified),
            rider_verification_status="verified" if is_rider_val else "unverified",
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        role_label = ("Rider" if is_rider_val else clean_role).replace("_", " ").title()
        log = ActivityLog(
            event_type="user_created",
            title=f"New User Created: {new_user.full_name}",
            description=f"Admin {current_admin.email} created new {role_label} account for {new_user.email} ({university.name}).",
            severity="success",
            user_id=new_user.id,
            university_id=university.id,
        )
        db.add(log)
        db.commit()

        logger.info("Admin %s created user %s (ID %s, Role %s)", current_admin.email, new_user.email, new_user.id, new_user.role)
        return AdminService.get_user_by_id(db, new_user.id)

    @staticmethod
    def update_user_info(
        db: Session,
        user_id: int,
        user_in: AdminUserUpdate,
        current_admin: User
    ) -> AdminUserDetail:
        user = db.get(User, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with ID {user_id} was not found."
            )

        if user_in.full_name is not None and user_in.full_name.strip():
            user.full_name = user_in.full_name.strip()
        if user_in.student_id is not None:
            user.student_id = user_in.student_id.strip() or None
        if user_in.is_rider is not None:
            user.is_rider = user_in.is_rider
        if user_in.is_email_verified is not None:
            user.is_email_verified = user_in.is_email_verified
        if user_in.is_active is not None:
            if user.id == current_admin.id and not user_in.is_active:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Security protection: You cannot deactivate your own administrative account."
                )
            user.is_active = user_in.is_active
        if user_in.role is not None:
            clean_role = user_in.role.strip().lower()
            if user.id == current_admin.id and clean_role == UserRole.STUDENT:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Security protection: You cannot demote your own administrative account."
                )
            user.role = clean_role

        db.add(user)
        log = ActivityLog(
            event_type="user_updated",
            title=f"User Account Updated: {user.full_name}",
            description=f"Admin {current_admin.email} updated profile information for {user.email}.",
            severity="info",
            user_id=user.id,
            university_id=user.university_id,
        )
        db.add(log)
        db.commit()
        db.refresh(user)

        logger.info("Admin %s updated profile for user ID %s (%s)", current_admin.email, user_id, user.email)
        return AdminService.get_user_by_id(db, user_id)

    @staticmethod
    def delete_user(db: Session, user_id: int, current_admin: User) -> Dict[str, Any]:
        user = db.get(User, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with ID {user_id} was not found."
            )
        if user.id == current_admin.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Security protection: You cannot delete your own administrative account."
            )

        user_name = user.full_name
        user_email = user.email

        from app.models.review import Review

        db.query(RideRequest).filter(RideRequest.passenger_id == user_id).delete(synchronize_session=False)
        db.query(Review).filter(or_(Review.reviewer_id == user_id, Review.reviewee_id == user_id)).delete(synchronize_session=False)
        db.query(Motorcycle).filter(Motorcycle.user_id == user_id).delete(synchronize_session=False)
        db.query(Ride).filter(Ride.rider_id == user_id).delete(synchronize_session=False)

        db.delete(user)

        log = ActivityLog(
            event_type="user_deleted",
            title=f"User Account Deleted: {user_name}",
            description=f"Admin {current_admin.email} deleted user account {user_email} (ID #{user_id}).",
            severity="warning",
            user_id=current_admin.id,
            university_id=user.university_id,
        )
        db.add(log)
        db.commit()

        logger.info("Admin %s deleted user ID %s (%s)", current_admin.email, user_id, user_email)
        return {"success": True, "message": f"User {user_name} (#{user_id}) has been removed."}

    @staticmethod
    def get_university_detail(db: Session, university_id: int) -> AdminUniversityDetail:
        uni = db.get(University, university_id)
        if not uni:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"University with ID {university_id} was not found."
            )

        total_users = db.scalar(
            select(func.count(User.id)).where(User.university_id == uni.id)
        ) or 0
        total_students = db.scalar(
            select(func.count(User.id)).where(User.university_id == uni.id, User.role == UserRole.STUDENT)
        ) or 0
        total_riders = db.scalar(
            select(func.count(User.id)).where(User.university_id == uni.id, User.is_rider.is_(True))
        ) or 0
        total_verified = db.scalar(
            select(func.count(User.id)).where(User.university_id == uni.id, User.is_email_verified.is_(True))
        ) or 0
        active_corridors = db.scalar(
            select(func.count(func.distinct(Ride.corridor))).where(Ride.university_id == uni.id)
        ) or 0

        admin_name, admin_email, admin_status, token, act_url, admin_username, admin_password = AdminService._get_uni_initial_admin_info(db, uni.id)

        return AdminUniversityDetail(
            id=uni.id,
            name=uni.name,
            slug=uni.slug,
            email_domain=uni.email_domain,
            logo_url=uni.logo_url,
            primary_color=uni.primary_color,
            is_active=uni.is_active,
            is_archived=bool(getattr(uni, "is_archived", False)),
            archived_at=getattr(uni, "archived_at", None),
            archival_reason=getattr(uni, "archival_reason", None),
            archived_by_id=getattr(uni, "archived_by_id", None),
            total_users=total_users,
            total_students=total_students,
            total_riders=total_riders,
            total_verified=total_verified,
            active_corridors=active_corridors,
            created_at=uni.created_at,
            initial_admin_name=admin_name,
            initial_admin_email=admin_email,
            initial_admin_username=admin_username,
            initial_admin_password=admin_password,
            initial_admin_status=admin_status,
            invitation_token=token,
            activation_url=act_url,
        )

    @staticmethod
    def update_university_status(
        db: Session,
        university_id: int,
        is_active: bool,
        current_admin: User
    ) -> AdminUniversityListItem:
        uni = db.get(University, university_id)
        if not uni:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"University with ID {university_id} was not found."
            )

        if is_active and getattr(uni, "is_archived", False):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot activate an archived university tenant. Please restore the university tenant first."
            )

        uni.is_active = is_active
        db.add(uni)

        log = ActivityLog(
            event_type="university_status_updated",
            title=f"Tenant Partition {'Activated' if is_active else 'Disabled'}: {uni.name}",
            description=f"Admin {current_admin.email} updated tenant partition status of '{uni.name}' to {'Active' if is_active else 'Disabled'}.",
            severity="info" if is_active else "warning",
            user_id=current_admin.id,
            university_id=uni.id,
        )
        db.add(log)
        db.commit()
        db.refresh(uni)
        logger.info("Admin %s updated university ID %s status to is_active=%s", current_admin.email, university_id, is_active)

        user_count = db.scalar(select(func.count(User.id)).where(User.university_id == uni.id)) or 0
        rider_count = db.scalar(select(func.count(User.id)).where(User.university_id == uni.id, User.is_rider.is_(True))) or 0
        rides_count = db.scalar(select(func.count(Ride.id)).where(Ride.university_id == uni.id)) or 0
        verified_count = db.scalar(select(func.count(User.id)).where(User.university_id == uni.id, User.is_email_verified.is_(True))) or 0
        verif_rate = round((verified_count / max(1, user_count)) * 100, 1) if user_count > 0 else 100.0

        return AdminUniversityListItem(
            id=uni.id,
            name=uni.name,
            slug=uni.slug,
            email_domain=uni.email_domain,
            logo_url=uni.logo_url,
            primary_color=uni.primary_color,
            is_active=uni.is_active,
            is_archived=bool(getattr(uni, "is_archived", False)),
            archived_at=getattr(uni, "archived_at", None),
            archival_reason=getattr(uni, "archival_reason", None),
            user_count=user_count,
            rider_count=rider_count,
            rides_count=rides_count,
            verification_rate=verif_rate,
            created_at=uni.created_at,
        )

    @staticmethod
    def update_university(
        db: Session,
        university_id: int,
        uni_in: AdminUniversityUpdate,
        current_admin: User
    ) -> AdminUniversityListItem:
        uni = db.get(University, university_id)
        if not uni:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"University with ID {university_id} was not found."
            )

        if uni_in.name is not None and uni_in.name.strip():
            uni.name = uni_in.name.strip()
        if uni_in.slug is not None and uni_in.slug.strip():
            existing = db.scalars(select(University).where(University.slug == uni_in.slug.strip().lower(), University.id != uni.id)).first()
            if existing:
                raise HTTPException(status_code=400, detail=f"Slug '{uni_in.slug}' already in use.")
            uni.slug = uni_in.slug.strip().lower()
        if uni_in.email_domain is not None and uni_in.email_domain.strip():
            existing = db.scalars(select(University).where(University.email_domain == uni_in.email_domain.strip().lower(), University.id != uni.id)).first()
            if existing:
                raise HTTPException(status_code=400, detail=f"Domain '{uni_in.email_domain}' already in use.")
            uni.email_domain = uni_in.email_domain.strip().lower()
        if uni_in.logo_url is not None:
            uni.logo_url = uni_in.logo_url
        if uni_in.primary_color is not None and uni_in.primary_color.strip():
            uni.primary_color = uni_in.primary_color.strip()
        if uni_in.is_active is not None:
            uni.is_active = uni_in.is_active

        # Update or reset University Admin credentials if requested by Super Admin
        new_admin_username = uni_in.admin_username.strip().lower() if uni_in.admin_username and uni_in.admin_username.strip() else None
        new_admin_password = uni_in.admin_password if uni_in.admin_password and len(uni_in.admin_password) > 0 else None

        if new_admin_password is not None and len(new_admin_password) < 6:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Admin password must be at least 6 characters long."
            )

        if new_admin_username is not None or new_admin_password is not None:
            admin_user = db.scalars(
                select(User)
                .where(User.university_id == uni.id, User.role == UserRole.UNIVERSITY_ADMIN)
                .order_by(User.created_at.desc())
            ).first()

            if admin_user:
                if new_admin_username is not None and new_admin_username != (admin_user.username or "").lower():
                    existing_user = db.scalars(
                        select(User).where(func.lower(User.username) == new_admin_username, User.id != admin_user.id)
                    ).first()
                    if existing_user:
                        raise HTTPException(
                            status_code=status.HTTP_400_BAD_REQUEST,
                            detail=f"Username '{new_admin_username}' is already taken."
                        )
                    admin_user.username = new_admin_username

                if new_admin_password is not None:
                    admin_user.password_hash = get_password_hash(new_admin_password)
                    admin_user.must_change_password = False
                    uni.initial_admin_password = new_admin_password

                admin_user.is_active = True
                admin_user.is_email_verified = True
                db.add(admin_user)
            else:
                # Create a university_admin account if none exists yet for this tenant
                target_username = new_admin_username or f"{uni.slug}admin"
                existing_user = db.scalars(
                    select(User).where(func.lower(User.username) == target_username)
                ).first()
                if existing_user:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Username '{target_username}' is already taken."
                    )
                target_password = new_admin_password or f"{uni.slug}12345"
                target_email = f"admin@{uni.email_domain}"
                existing_email = db.scalars(
                    select(User).where(func.lower(User.email) == target_email.lower())
                ).first()
                if existing_email:
                    target_email = f"{target_username}@{uni.email_domain}"

                new_admin = User(
                    full_name=f"{uni.name} Administrator",
                    email=target_email,
                    username=target_username,
                    password_hash=get_password_hash(target_password),
                    university_id=uni.id,
                    role=UserRole.UNIVERSITY_ADMIN,
                    is_active=True,
                    is_email_verified=True,
                    is_passenger=True,
                    is_rider=False,
                )
                uni.initial_admin_password = target_password
                db.add(new_admin)

        db.add(uni)
        log = ActivityLog(
            event_type="university_updated",
            title=f"University Tenant Profile Updated: {uni.name}",
            description=f"Admin {current_admin.email} updated configuration parameters for '{uni.name}'.",
            severity="info",
            user_id=current_admin.id,
            university_id=uni.id,
        )
        db.add(log)
        db.commit()
        db.refresh(uni)

        user_count = db.scalar(select(func.count(User.id)).where(User.university_id == uni.id)) or 0
        rider_count = db.scalar(select(func.count(User.id)).where(User.university_id == uni.id, User.is_rider.is_(True))) or 0
        rides_count = db.scalar(select(func.count(Ride.id)).where(Ride.university_id == uni.id)) or 0
        verified_count = db.scalar(select(func.count(User.id)).where(User.university_id == uni.id, User.is_email_verified.is_(True))) or 0
        verif_rate = round((verified_count / max(1, user_count)) * 100, 1) if user_count > 0 else 100.0
        admin_name, admin_email, admin_status, token, act_url, admin_username, admin_password = (
            AdminService._get_uni_initial_admin_info(db, uni.id)
        )

        return AdminUniversityListItem(
            id=uni.id,
            name=uni.name,
            slug=uni.slug,
            email_domain=uni.email_domain,
            logo_url=uni.logo_url,
            primary_color=uni.primary_color,
            is_active=uni.is_active,
            is_archived=bool(getattr(uni, "is_archived", False)),
            archived_at=getattr(uni, "archived_at", None),
            archival_reason=getattr(uni, "archival_reason", None),
            user_count=user_count,
            rider_count=rider_count,
            rides_count=rides_count,
            verification_rate=verif_rate,
            created_at=uni.created_at,
            initial_admin_name=admin_name,
            initial_admin_email=admin_email,
            initial_admin_username=admin_username,
            initial_admin_password=admin_password,
            initial_admin_status=admin_status,
            invitation_token=token,
            activation_url=act_url,
        )

    @staticmethod
    def check_university_dependencies(
        db: Session,
        university_id: int
    ) -> AdminUniversityDependencyCheck:
        """
        Inspects live relational dependencies for a university tenant partition:
        students, riders, administrators, total users, total rides, active rides, and active ride bookings.
        Determines whether the university tenant can safely be archived.
        """
        uni = db.get(University, university_id)
        if not uni:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"University with ID {university_id} was not found."
            )

        students_count = db.scalar(
            select(func.count(User.id)).where(User.university_id == uni.id, User.role == UserRole.STUDENT)
        ) or 0
        riders_count = db.scalar(
            select(func.count(User.id)).where(User.university_id == uni.id, User.is_rider.is_(True))
        ) or 0
        administrators_count = db.scalar(
            select(func.count(User.id)).where(User.university_id == uni.id, User.role == UserRole.UNIVERSITY_ADMIN)
        ) or 0
        total_users_count = db.scalar(
            select(func.count(User.id)).where(User.university_id == uni.id)
        ) or 0

        total_rides_count = db.scalar(
            select(func.count(Ride.id)).where(Ride.university_id == uni.id)
        ) or 0
        active_rides_count = db.scalar(
            select(func.count(Ride.id)).where(
                Ride.university_id == uni.id,
                Ride.status.in_(["requested", "accepted", "in_progress", "scheduled", "active"])
            )
        ) or 0

        active_bookings_count = db.scalar(
            select(func.count(RideRequest.id))
            .join(Ride, RideRequest.ride_id == Ride.id)
            .where(
                Ride.university_id == uni.id,
                RideRequest.status.in_(["pending", "accepted", "in_progress", "confirmed", "started"])
            )
        ) or 0

        blocking_reasons = []
        is_archived = bool(getattr(uni, "is_archived", False))
        if is_archived:
            blocking_reasons.append("University is already archived.")
        if uni.is_active:
            blocking_reasons.append("University must be deactivated (disabled) before archival.")
        if active_rides_count > 0:
            blocking_reasons.append(f"Active rides safeguard: Cannot archive university with {active_rides_count} active ride(s) in progress or scheduled.")
        if active_bookings_count > 0:
            blocking_reasons.append(f"Active bookings safeguard: Cannot archive university with {active_bookings_count} active booking(s) in progress.")

        can_archive = len(blocking_reasons) == 0

        # Permanent deletion operational safeguards
        perm_blocking_reasons = []
        if uni.is_active:
            perm_blocking_reasons.append("University tenant must be deactivated (disabled) before permanent deletion.")
        if active_rides_count > 0:
            perm_blocking_reasons.append(f"Active rides safeguard: Cannot permanently delete university with {active_rides_count} active ride(s) in progress or scheduled.")
        if active_bookings_count > 0:
            perm_blocking_reasons.append(f"Active bookings safeguard: Cannot permanently delete university with {active_bookings_count} active booking(s) in progress or unresolved transactions.")

        can_permanently_delete = len(perm_blocking_reasons) == 0

        return AdminUniversityDependencyCheck(
            university_id=uni.id,
            name=uni.name,
            slug=uni.slug,
            email_domain=uni.email_domain,
            is_active=uni.is_active,
            is_archived=is_archived,
            students_count=students_count,
            registered_students_count=students_count,
            riders_count=riders_count,
            registered_riders_count=riders_count,
            administrators_count=administrators_count,
            university_admins_count=administrators_count,
            total_users_count=total_users_count,
            active_rides_count=active_rides_count,
            total_rides_count=total_rides_count,
            active_bookings_count=active_bookings_count,
            can_archive=can_archive,
            blocking_reasons=blocking_reasons,
            can_permanently_delete=can_permanently_delete,
            permanent_delete_blocking_reasons=perm_blocking_reasons,
        )

    @staticmethod
    def archive_university(
        db: Session,
        university_id: int,
        archive_in: AdminUniversityArchiveRequest,
        current_admin: User
    ) -> AdminUniversityDetail:
        """
        Safely soft-deletes / archives a university tenant partition.
        Preserves all historical users, rides, activity logs, and invitations.
        Requires exact university name confirmation and deactivation.
        Restricted strictly to Super Administrators.
        """
        if current_admin.role != UserRole.SUPER_ADMIN:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: Super Administrator privileges required to archive a university tenant."
            )

        uni = db.get(University, university_id)
        if not uni:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"University with ID {university_id} was not found."
            )

        if getattr(uni, "is_archived", False):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"University tenant '{uni.name}' is already archived."
            )

        if archive_in.confirmation_name.strip() != uni.name.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Confirmation mismatch: Typed name '{archive_in.confirmation_name}' does not match university name '{uni.name}'."
            )

        deps = AdminService.check_university_dependencies(db, university_id)
        if not deps.can_archive:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Archival blocked by dependency protection: {'; '.join(deps.blocking_reasons)}"
            )

        uni.is_archived = True
        uni.is_active = False
        uni.archived_at = datetime.now(timezone.utc)
        uni.archived_by_id = current_admin.id
        uni.archival_reason = archive_in.reason or "Archived by Super Admin"
        db.add(uni)

        log = ActivityLog(
            event_type="university_archived",
            title=f"University Tenant Archived: {uni.name}",
            description=f"Super Admin {current_admin.email} safely archived university tenant '{uni.name}' (#{uni.id}). Historical records preserved.",
            severity="warning",
            user_id=current_admin.id,
            university_id=uni.id,
            metadata_json=json.dumps({
                "university_id": uni.id,
                "university_name": uni.name,
                "reason": uni.archival_reason,
                "students_count": deps.students_count,
                "riders_count": deps.riders_count,
                "total_users": deps.total_users_count,
                "total_rides": deps.total_rides_count,
            })
        )
        db.add(log)
        db.commit()
        db.refresh(uni)
        logger.info("Super Admin %s archived university %s (#%s)", current_admin.email, uni.name, uni.id)
        return AdminService.get_university_detail(db, university_id)

    @staticmethod
    def restore_university(
        db: Session,
        university_id: int,
        restore_in: Optional[AdminUniversityRestoreRequest],
        current_admin: User
    ) -> AdminUniversityDetail:
        """
        Restores a previously archived university tenant partition to standby state.
        Restricted strictly to Super Administrators.
        """
        if current_admin.role != UserRole.SUPER_ADMIN:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: Super Administrator privileges required to restore a university tenant."
            )

        uni = db.get(University, university_id)
        if not uni:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"University with ID {university_id} was not found."
            )

        if not getattr(uni, "is_archived", False):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"University tenant '{uni.name}' is not currently archived."
            )

        reason_str = restore_in.reason if restore_in and restore_in.reason else "Restored by Super Admin"

        uni.is_archived = False
        uni.archived_at = None
        uni.archived_by_id = None
        uni.archival_reason = None
        # Keep is_active False (standby) so Super Admin can review before activating
        uni.is_active = False
        db.add(uni)

        log = ActivityLog(
            event_type="university_restored",
            title=f"University Tenant Restored: {uni.name}",
            description=f"Super Admin {current_admin.email} restored archived university tenant '{uni.name}' (#{uni.id}). Status set to Standby/Disabled.",
            severity="info",
            user_id=current_admin.id,
            university_id=uni.id,
            metadata_json=json.dumps({
                "university_id": uni.id,
                "university_name": uni.name,
                "reason": reason_str,
            })
        )
        db.add(log)
        db.commit()
        db.refresh(uni)
        logger.info("Super Admin %s restored university %s (#%s)", current_admin.email, uni.name, uni.id)
        return AdminService.get_university_detail(db, university_id)

    @staticmethod
    def permanent_delete_university(
        db: Session,
        university_id: int,
        delete_in: AdminUniversityPermanentDeleteRequest,
        current_admin: User
    ) -> Dict[str, Any]:
        """
        Restricted permanent deletion workflow with comprehensive dependency and legal checks.
        Requires:
        - Super Admin role
        - University tenant must be disabled (is_active == False)
        - Zero active rides in progress or scheduled
        - Zero active bookings / unresolved transactions
        - Exact confirmation university name
        - Exact confirmation phrase 'DELETE PERMANENTLY'
        - Explicit controlled deletion in dependency order
        - Retention of legal ActivityLog records (university_id unlinked to NULL)
        - Atomic database transaction with rollback on failure
        """
        if current_admin.role != UserRole.SUPER_ADMIN:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: Super Administrator privileges required for permanent tenant deletion."
            )

        uni = db.get(University, university_id)
        if not uni:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"University with ID {university_id} was not found."
            )

        # 1. Tenant must be disabled first
        if uni.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="University tenant must be deactivated (disabled) before permanent deletion can be executed."
            )

        # 2. Confirmation checks
        if delete_in.confirmation_name.strip() != uni.name.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Confirmation mismatch: Typed name '{delete_in.confirmation_name}' does not match '{uni.name}'."
            )

        if delete_in.confirmation_text and delete_in.confirmation_text.strip().upper() != "DELETE PERMANENTLY":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Security safeguard: Confirmation text must match 'DELETE PERMANENTLY'."
            )

        # 3. Active rides check (Zero active rides allowed)
        active_rides_count = db.scalar(
            select(func.count(Ride.id)).where(
                Ride.university_id == uni.id,
                Ride.status.in_(["requested", "accepted", "in_progress", "scheduled", "active"])
            )
        ) or 0
        if active_rides_count > 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Active rides safeguard: Cannot permanently delete university with {active_rides_count} active ride(s) in progress or scheduled."
            )

        # 4. Active bookings check (Zero unresolved transactions allowed)
        active_bookings_count = db.scalar(
            select(func.count(RideRequest.id))
            .join(Ride, RideRequest.ride_id == Ride.id)
            .where(
                Ride.university_id == uni.id,
                RideRequest.status.in_(["pending", "accepted", "in_progress", "confirmed", "started"])
            )
        ) or 0
        if active_bookings_count > 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Active bookings safeguard: Cannot permanently delete university with {active_bookings_count} active booking(s) in progress or unresolved transactions."
            )

        uni_name = uni.name
        uni_slug = uni.slug
        uni_domain = uni.email_domain

        try:
            # 1. Preserve legal / compliance audit records: unlink activity logs from university_id
            db.execute(
                update(ActivityLog)
                .where(ActivityLog.university_id == uni.id)
                .values(university_id=None)
            )

            # 2. Identify associated users and rides
            tenant_user_ids = list(db.scalars(
                select(User.id).where(User.university_id == uni.id)
            ).all())

            tenant_ride_ids = list(db.scalars(
                select(Ride.id).where(Ride.university_id == uni.id)
            ).all())

            # 3. Clean up ride dependencies in topological order
            if tenant_ride_ids:
                db.execute(delete(RideLocation).where(RideLocation.ride_id.in_(tenant_ride_ids)))
                db.execute(delete(Review).where(Review.ride_id.in_(tenant_ride_ids)))
                db.execute(delete(RideRequest).where(RideRequest.ride_id.in_(tenant_ride_ids)))
                db.execute(delete(Ride).where(Ride.id.in_(tenant_ride_ids)))

            # 4. Clean up user dependencies
            if tenant_user_ids:
                db.execute(delete(RideRequest).where(RideRequest.passenger_id.in_(tenant_user_ids)))
                db.execute(delete(Review).where(
                    or_(Review.reviewer_id.in_(tenant_user_ids), Review.reviewee_id.in_(tenant_user_ids))
                ))
                db.execute(delete(Notification).where(Notification.user_id.in_(tenant_user_ids)))
                db.execute(delete(UserBlock).where(
                    or_(UserBlock.blocker_id.in_(tenant_user_ids), UserBlock.blocked_id.in_(tenant_user_ids))
                ))
                db.execute(delete(EmergencyContact).where(EmergencyContact.user_id.in_(tenant_user_ids)))
                db.execute(delete(IncidentReport).where(
                    or_(IncidentReport.reporter_id.in_(tenant_user_ids), IncidentReport.reported_user_id.in_(tenant_user_ids))
                ))
                db.execute(delete(Motorcycle).where(Motorcycle.user_id.in_(tenant_user_ids)))
                db.execute(delete(User).where(User.id.in_(tenant_user_ids)))

            # 5. Clean up admin invitations
            db.execute(delete(AdminInvitation).where(AdminInvitation.university_id == uni.id))

            # 6. Delete University Tenant Row
            db.delete(uni)

            # 7. Audit log (Recorded with university_id=None to survive tenant purge)
            log = ActivityLog(
                event_type="university_permanently_deleted",
                title=f"University Tenant Purged: {uni_name}",
                description=f"Super Admin {current_admin.email} permanently purged university tenant '{uni_name}' (ID #{university_id}, Domain: {uni_domain}). All tenant records safely unlinked and purged.",
                severity="warning",
                user_id=current_admin.id,
                metadata_json=json.dumps({
                    "purged_university_id": university_id,
                    "university_name": uni_name,
                    "slug": uni_slug,
                    "email_domain": uni_domain,
                    "purged_by_id": current_admin.id,
                    "purged_by_email": current_admin.email,
                    "purged_users_count": len(tenant_user_ids),
                    "purged_rides_count": len(tenant_ride_ids),
                    "reason": delete_in.reason or "Permanent tenant deletion by Super Admin",
                    "deleted_at": datetime.now(timezone.utc).isoformat(),
                })
            )
            db.add(log)
            db.commit()
        except Exception as e:
            db.rollback()
            logger.exception("Failed to permanently delete university #%s: %s", university_id, e)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Database error during permanent tenant deletion: {str(e)}"
            )

        logger.warning("Super Admin %s permanently purged university %s (#%s)", current_admin.email, uni_name, university_id)
        return {
            "success": True,
            "action": "permanent_delete",
            "message": f"University tenant '{uni_name}' has been permanently deleted.",
            "university_id": university_id
        }

    @staticmethod
    def get_verification_summary(db: Session) -> AdminVerificationSummary:
        total_users = db.scalar(select(func.count(User.id))) or 0
        verified_students = db.scalar(
            select(func.count(User.id)).where(User.is_email_verified.is_(True), User.role == UserRole.STUDENT)
        ) or 0
        pending_email_verifications = db.scalar(
            select(func.count(User.id)).where(User.is_email_verified.is_(False))
        ) or 0
        registered_riders = db.scalar(
            select(func.count(User.id)).where(User.is_rider.is_(True))
        ) or 0
        pending_rider_documents = db.scalar(
            select(func.count(User.id)).where(User.rider_verification_status == "pending")
        ) or 0
        verified_riders = db.scalar(
            select(func.count(User.id)).where(User.rider_verification_status == "approved")
        ) or 0

        recent_verified = db.scalars(
            select(User)
            .where(or_(User.is_email_verified.is_(True), User.rider_verification_status == "approved"))
            .order_by(User.created_at.desc())
            .limit(10)
        ).all()

        recent_items = [
            AdminUserListItem(
                id=u.id,
                full_name=u.full_name,
                username=u.username,
                email=u.email,
                student_id=u.student_id,
                university_id=u.university_id,
                university_name=u.university.name if u.university else None,
                university_slug=u.university.slug if u.university else None,
                role=u.role,
                is_rider=u.is_rider,
                is_passenger=u.is_passenger,
                rider_verification_status=u.rider_verification_status or "unverified",
                student_id_verified=u.student_id_verified or False,
                is_email_verified=u.is_email_verified,
                is_active=u.is_active,
                created_at=u.created_at,
            )
            for u in recent_verified
        ]

        return AdminVerificationSummary(
            total_users=total_users,
            verified_students=verified_students,
            pending_email_verifications=pending_email_verifications,
            registered_riders=registered_riders,
            pending_rider_documents=pending_rider_documents,
            verified_riders=verified_riders,
            recent_verifications=recent_items,
        )

    @staticmethod
    def universal_search(db: Session, query: str) -> AdminUniversalSearchResponse:
        q = (query or "").strip()
        if not q:
            return AdminUniversalSearchResponse(query="", total_results=0, results=[])

        search_pattern = f"%{q.lower()}%"
        results: List[AdminSearchResultItem] = []

        # 1. Navigation shortcuts
        nav_items = [
            {"title": "Executive Dashboard", "subtitle": "Core telemetry and system status", "url": "/admin/dashboard", "keywords": ["dashboard", "overview", "home", "metrics", "stats"], "icon": "layout-dashboard", "badge": "System"},
            {"title": "User Management", "subtitle": "View and manage student & rider accounts", "url": "/admin/users", "keywords": ["users", "students", "riders", "accounts", "profiles"], "icon": "users", "badge": "Module"},
            {"title": "University Tenants", "subtitle": "Multi-campus tenant governance", "url": "/admin/universities", "keywords": ["universities", "campuses", "tenants", "colleges", "institutions"], "icon": "building-2", "badge": "Module"},
            {"title": "Ride Operations & Fleet", "subtitle": "Active rides, corridors, and fare rules", "url": "/admin/rides", "keywords": ["rides", "trips", "fleet", "routes", "corridors", "fares"], "icon": "car", "badge": "Module"},
            {"title": "Verification Queue", "subtitle": "Driver licenses, student IDs, and safety checks", "url": "/admin/verifications", "keywords": ["verification", "approvals", "kyc", "documents", "licenses", "vetting"], "icon": "shield-check", "badge": "Safety"},
            {"title": "Analytics & Intelligence", "subtitle": "Growth charts, conversion rates, university breakdown", "url": "/admin/analytics", "keywords": ["analytics", "reports", "insights", "charts", "revenue", "trends"], "icon": "bar-chart-3", "badge": "Insights"},
            {"title": "System Settings", "subtitle": "Platform configuration and platform audit", "url": "/admin/settings", "keywords": ["settings", "config", "audit", "security", "preferences"], "icon": "settings", "badge": "Config"},
        ]

        for nav in nav_items:
            if q.lower() in nav["title"].lower() or any(q.lower() in kw for kw in nav["keywords"]):
                results.append(
                    AdminSearchResultItem(
                        id=f"nav-{nav['title'].lower().replace(' ', '-')}",
                        category="navigation",
                        title=nav["title"],
                        subtitle=nav["subtitle"],
                        url=nav["url"],
                        badge=nav["badge"],
                        icon=nav["icon"],
                    )
                )

        # 2. Universities (Tenants)
        uni_matches = db.scalars(
            select(University)
            .where(
                or_(
                    func.lower(University.name).like(search_pattern),
                    func.lower(University.slug).like(search_pattern),
                    func.lower(University.email_domain).like(search_pattern),
                )
            )
            .limit(5)
        ).all()

        for u in uni_matches:
            results.append(
                AdminSearchResultItem(
                    id=u.id,
                    category="universities",
                    title=f"{u.name}",
                    subtitle=f"Domain: @{u.email_domain} • Slug: {u.slug}",
                    url=f"/admin/universities?id={u.id}",
                    badge="University",
                    icon="building-2",
                    metadata={"slug": u.slug, "email_domain": u.email_domain, "is_active": u.is_active},
                )
            )

        # 3. Users (Students, Riders, Admins)
        user_matches = db.scalars(
            select(User)
            .where(
                or_(
                    func.lower(User.full_name).like(search_pattern),
                    func.lower(User.email).like(search_pattern),
                    func.lower(User.username).like(search_pattern),
                    func.lower(User.student_id).like(search_pattern),
                    func.lower(User.phone).like(search_pattern),
                )
            )
            .limit(8)
        ).all()

        for usr in user_matches:
            role_badge = "Admin" if usr.role == UserRole.ADMIN else ("Rider" if usr.is_rider else "Student")
            status_text = "Verified" if usr.student_id_verified else ("Active" if usr.is_active else "Inactive")
            results.append(
                AdminSearchResultItem(
                    id=usr.id,
                    category="users",
                    title=usr.full_name or usr.username,
                    subtitle=f"{usr.email} • ID: {usr.student_id or 'N/A'}",
                    url=f"/admin/users?id={usr.id}",
                    badge=role_badge,
                    icon="user",
                    metadata={
                        "username": usr.username,
                        "email": usr.email,
                        "status": status_text,
                        "rider_status": usr.rider_verification_status,
                    },
                )
            )

        # 4. Rides & Corridors
        ride_matches = db.scalars(
            select(Ride)
            .where(
                or_(
                    func.lower(Ride.origin).like(search_pattern),
                    func.lower(Ride.destination).like(search_pattern),
                    func.lower(Ride.corridor).like(search_pattern),
                    func.lower(Ride.notes).like(search_pattern),
                )
            )
            .order_by(Ride.created_at.desc())
            .limit(6)
        ).all()

        for rd in ride_matches:
            fare_txt = f"৳{rd.contribution_bdt}" if rd.contribution_bdt else "Free"
            results.append(
                AdminSearchResultItem(
                    id=rd.id,
                    category="rides",
                    title=f"{rd.origin} → {rd.destination}",
                    subtitle=f"Fuel: {fare_txt} • Seats: {rd.available_seats} • Status: {rd.status}",
                    url=f"/admin/rides?id={rd.id}",
                    badge=rd.status.capitalize() if rd.status else "Ride",
                    icon="map-pin",
                    metadata={
                        "origin": rd.origin,
                        "destination": rd.destination,
                        "corridor": rd.corridor,
                        "contribution_bdt": rd.contribution_bdt,
                        "status": rd.status,
                    },
                )
            )

        categories: Dict[str, List[AdminSearchResultItem]] = {
            "navigation": [r for r in results if r.category == "navigation"],
            "universities": [r for r in results if r.category == "universities"],
            "users": [r for r in results if r.category == "users"],
            "rides": [r for r in results if r.category == "rides"],
        }

        return AdminUniversalSearchResponse(
            query=q,
            total_results=len(results),
            categories=categories,
            results=results,
        )

    # -------------------------------------------------------------
    # PHASE 3: MULTI-UNIVERSITY ADMINISTRATION & TENANT CONTROLS
    # -------------------------------------------------------------
    @staticmethod
    def list_university_admins(
        db: Session,
        current_admin: User,
        university_id: Optional[int] = None
    ) -> List[AdminUniversityAdminItem]:
        """
        Lists all university administrators.
        Enforces strict institutional tenant boundaries:
        - University admins can only view admins within their own university.
        - Super admins can view all or filter by university.
        """
        query = select(User).where(User.role == UserRole.UNIVERSITY_ADMIN)

        if current_admin.role == UserRole.UNIVERSITY_ADMIN:
            query = query.where(User.university_id == current_admin.university_id)
        elif university_id is not None:
            query = query.where(User.university_id == university_id)

        admins = db.scalars(query.order_by(User.full_name)).all()
        return [
            AdminUniversityAdminItem(
                id=adm.id,
                full_name=adm.full_name,
                email=adm.email,
                university_id=adm.university_id,
                university_name=adm.university.name if adm.university else "Unknown University",
                role=adm.role,
                is_active=adm.is_active,
                created_at=adm.created_at,
            )
            for adm in admins
        ]

    @staticmethod
    def assign_university_admin(
        db: Session,
        current_admin: User,
        req: AdminUniversityAdminCreate
    ) -> AdminUniversityAdminItem:
        """
        Promotes an eligible campus student or staff to University Administrator.
        Strictly enforces tenant scoping.
        """
        target_uni_id = req.university_id or current_admin.university_id

        # Tenant boundary check
        if current_admin.role == UserRole.UNIVERSITY_ADMIN and target_uni_id != current_admin.university_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot assign university administrators outside your own institution."
            )

        target_user = db.get(User, req.user_id)
        if not target_user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

        target_uni = db.get(University, target_uni_id)
        if not target_uni or not target_uni.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Target university not found or is currently inactive."
            )

        target_user.role = UserRole.UNIVERSITY_ADMIN
        target_user.university_id = target_uni_id
        
        # Log administrative audit event
        log = ActivityLog(
            event_type="assign_university_admin",
            title=f"University Admin Assigned: {target_user.full_name}",
            description=f"Admin {current_admin.email} assigned {target_user.full_name} as University Admin for {target_uni.name}.",
            severity="info",
            user_id=current_admin.id,
        )
        db.add(log)
        db.commit()
        db.refresh(target_user)

        return AdminUniversityAdminItem(
            id=target_user.id,
            full_name=target_user.full_name,
            email=target_user.email,
            university_id=target_user.university_id,
            university_name=target_uni.name,
            role=target_user.role,
            is_active=target_user.is_active,
            created_at=target_user.created_at,
        )

    @staticmethod
    def revoke_university_admin(
        db: Session,
        current_admin: User,
        user_id: int
    ) -> Dict[str, Any]:
        """
        Revokes university administrator role, demoting user back to Student.
        """
        target_user = db.get(User, user_id)
        if not target_user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

        if target_user.role != UserRole.UNIVERSITY_ADMIN:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User is not a University Administrator."
            )

        # Cross-tenant restriction
        if current_admin.role == UserRole.UNIVERSITY_ADMIN and target_user.university_id != current_admin.university_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot revoke administrators of other university tenants."
            )

        # Safeguard: Prevent accidental revocation of the sole active administrator
        other_active_count = db.scalar(
            select(func.count(User.id)).where(
                User.university_id == target_user.university_id,
                User.role == UserRole.UNIVERSITY_ADMIN,
                User.is_active.is_(True),
                User.id != target_user.id
            )
        ) or 0
        if other_active_count == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot revoke the sole active administrator for this university tenant. A replacement administrator must be assigned first."
            )

        target_user.role = UserRole.STUDENT
        log = ActivityLog(
            event_type="revoke_university_admin",
            title=f"University Admin Revoked: {target_user.full_name}",
            description=f"Admin {current_admin.email} revoked University Admin privileges for {target_user.full_name}.",
            severity="warning",
            user_id=current_admin.id,
        )
        db.add(log)
        db.commit()

        return {"message": f"Successfully revoked administrator privileges for {target_user.full_name}."}

    @staticmethod
    def get_tenant_controls(
        db: Session,
        current_admin: User,
        university_id: int
    ) -> TenantOperationalControls:
        """
        Retrieves institutional operational parameters for a campus tenant.
        """
        if current_admin.role == UserRole.UNIVERSITY_ADMIN and current_admin.university_id != university_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied to operational controls of other university tenants."
            )

        uni = db.get(University, university_id)
        if not uni:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="University tenant not found.")

        # Read custom settings if stored
        ctrl_key = f"tenant_{university_id}_controls"
        setting = db.scalars(select(SystemSetting).where(SystemSetting.key == ctrl_key)).first()

        max_seats = 1
        helmet_req = True
        start_time = "06:00"
        end_time = "22:00"

        if setting and setting.value:
            try:
                data = json.loads(setting.value)
                max_seats = data.get("max_pillion_seats", max_seats)
                helmet_req = data.get("helmet_required", helmet_req)
                start_time = data.get("operating_start_time", start_time)
                end_time = data.get("operating_end_time", end_time)
            except Exception:
                pass

        return TenantOperationalControls(
            university_id=uni.id,
            university_name=uni.name,
            is_active=uni.is_active,
            max_pillion_seats=max_seats,
            helmet_required=helmet_req,
            operating_start_time=start_time,
            operating_end_time=end_time,
            allowed_domain=uni.email_domain,
        )

    @staticmethod
    def update_tenant_controls(
        db: Session,
        current_admin: User,
        university_id: int,
        updates: TenantOperationalControlsUpdate
    ) -> TenantOperationalControls:
        """
        Updates institutional operational parameters for a campus tenant.
        """
        if current_admin.role == UserRole.UNIVERSITY_ADMIN and current_admin.university_id != university_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied to operational controls of other university tenants."
            )

        uni = db.get(University, university_id)
        if not uni:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="University tenant not found.")

        if updates.is_active is not None:
            uni.is_active = updates.is_active

        ctrl_key = f"tenant_{university_id}_controls"
        setting = db.scalars(select(SystemSetting).where(SystemSetting.key == ctrl_key)).first()

        existing_data = {
            "max_pillion_seats": 1,
            "helmet_required": True,
            "operating_start_time": "06:00",
            "operating_end_time": "22:00",
        }
        if setting and setting.value:
            try:
                existing_data = json.loads(setting.value)
            except Exception:
                pass

        if updates.max_pillion_seats is not None:
            existing_data["max_pillion_seats"] = updates.max_pillion_seats
        if updates.helmet_required is not None:
            existing_data["helmet_required"] = updates.helmet_required
        if updates.operating_start_time is not None:
            existing_data["operating_start_time"] = updates.operating_start_time
        if updates.operating_end_time is not None:
            existing_data["operating_end_time"] = updates.operating_end_time

        if not setting:
            setting = SystemSetting(
                key=ctrl_key,
                value=json.dumps(existing_data),
                description=f"Operational controls for tenant {uni.name}",
                category="system",
                updated_by_id=current_admin.id
            )
            db.add(setting)
        else:
            setting.value = json.dumps(existing_data)
            setting.updated_by_id = current_admin.id

        log = ActivityLog(
            event_type="update_tenant_controls",
            title=f"Tenant Controls Updated: {uni.name}",
            description=f"Admin {current_admin.email} updated operational parameters for {uni.name}.",
            severity="info",
            user_id=current_admin.id,
        )
        db.add(log)
        db.commit()
        db.refresh(uni)

        return TenantOperationalControls(
            university_id=uni.id,
            university_name=uni.name,
            is_active=uni.is_active,
            max_pillion_seats=existing_data["max_pillion_seats"],
            helmet_required=existing_data["helmet_required"],
            operating_start_time=existing_data["operating_start_time"],
            operating_end_time=existing_data["operating_end_time"],
            allowed_domain=uni.email_domain,
        )

    @staticmethod
    def resend_admin_invitation(
        db: Session,
        university_id: int,
        current_admin: User,
        req: Optional[AdminInvitationResendRequest] = None
    ) -> AdminInvitationItem:
        """
        Resends an invitation to activate a university administrator account.
        Revokes previous pending tokens and generates a fresh 48-hour secure token.
        """
        # Tenant boundary check
        if current_admin.role == UserRole.UNIVERSITY_ADMIN and current_admin.university_id != university_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot manage administrator invitations outside your own institution."
            )

        uni = db.get(University, university_id)
        if not uni:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="University tenant not found.")

        target_user = None
        if req and req.user_id:
            target_user = db.get(User, req.user_id)
        elif req and req.email:
            target_user = db.scalars(select(User).where(func.lower(User.email) == str(req.email).lower())).first()
        elif req and req.invitation_id:
            prior_inv = db.get(AdminInvitation, req.invitation_id)
            if prior_inv:
                target_user = prior_inv.user or db.scalars(select(User).where(func.lower(User.email) == prior_inv.email.lower())).first()

        if not target_user:
            target_user = db.scalars(
                select(User).where(
                    User.university_id == university_id,
                    User.role == UserRole.UNIVERSITY_ADMIN
                ).order_by(User.created_at.desc())
            ).first()

        if not target_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No university administrator found for this tenant to invite."
            )

        # Invalidate any prior pending invitations for this user
        prior_invitations = db.scalars(
            select(AdminInvitation).where(
                AdminInvitation.university_id == university_id,
                func.lower(AdminInvitation.email) == target_user.email.lower(),
                AdminInvitation.status == InvitationStatus.PENDING
            )
        ).all()
        for pinv in prior_invitations:
            pinv.status = InvitationStatus.REVOKED

        raw_token = secrets.token_urlsafe(32)
        expires_at = datetime.now(timezone.utc) + timedelta(hours=48)
        new_inv = AdminInvitation(
            email=target_user.email,
            full_name=target_user.full_name,
            phone=target_user.phone,
            university_id=university_id,
            user_id=target_user.id,
            token=raw_token,
            status=InvitationStatus.PENDING,
            activation_method="email_invite",
            expires_at=expires_at,
            created_by_id=current_admin.id,
        )
        db.add(new_inv)

        log = ActivityLog(
            event_type="resend_admin_invitation",
            title=f"Admin Invitation Resent: {target_user.full_name}",
            description=f"Admin {current_admin.email} resent onboarding invitation to {target_user.email} for {uni.name}.",
            severity="info",
            user_id=current_admin.id,
            university_id=university_id,
        )
        db.add(log)
        db.commit()
        db.refresh(new_inv)

        logger.info("Admin %s resent invitation to %s (Tenant %s)", current_admin.email, target_user.email, uni.name)
        return AdminInvitationItem(
            id=new_inv.id,
            email=new_inv.email,
            full_name=new_inv.full_name,
            phone=new_inv.phone,
            university_id=new_inv.university_id,
            user_id=new_inv.user_id,
            status=new_inv.status,
            activation_method=new_inv.activation_method,
            token=new_inv.token,
            activation_url=f"#/activate-account?token={new_inv.token}",
            expires_at=new_inv.expires_at,
            created_at=new_inv.created_at,
            accepted_at=new_inv.accepted_at,
        )

    @staticmethod
    def revoke_admin_invitation(
        db: Session,
        university_id: int,
        invitation_id: int,
        current_admin: User
    ) -> Dict[str, Any]:
        """
        Revokes an outstanding invitation token.
        """
        if current_admin.role == UserRole.UNIVERSITY_ADMIN and current_admin.university_id != university_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot revoke invitations outside your own institution."
            )

        inv = db.get(AdminInvitation, invitation_id)
        if not inv or inv.university_id != university_id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invitation not found for this university.")

        inv.status = InvitationStatus.REVOKED
        db.commit()
        return {"message": f"Invitation for {inv.email} has been revoked."}

    @staticmethod
    def list_admin_invitations(
        db: Session,
        university_id: int,
        current_admin: User
    ) -> List[AdminInvitationItem]:
        """
        Lists onboarding invitations for a specific university tenant.
        """
        if current_admin.role == UserRole.UNIVERSITY_ADMIN and current_admin.university_id != university_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot inspect invitations outside your own institution."
            )

        invs = db.scalars(
            select(AdminInvitation)
            .where(AdminInvitation.university_id == university_id)
            .order_by(AdminInvitation.created_at.desc())
        ).all()

        now = datetime.now(timezone.utc)
        results = []
        for inv in invs:
            exp = inv.expires_at
            if exp.tzinfo is None:
                exp = exp.replace(tzinfo=timezone.utc)
            curr_status = inv.status
            if curr_status == InvitationStatus.PENDING and now > exp:
                curr_status = InvitationStatus.EXPIRED

            results.append(
                AdminInvitationItem(
                    id=inv.id,
                    email=inv.email,
                    full_name=inv.full_name,
                    phone=inv.phone,
                    university_id=inv.university_id,
                    user_id=inv.user_id,
                    status=curr_status,
                    activation_method=inv.activation_method,
                    token=inv.token,
                    activation_url=f"#/activate-account?token={inv.token}",
                    expires_at=inv.expires_at,
                    created_at=inv.created_at,
                    accepted_at=inv.accepted_at,
                )
            )
        return results

    @staticmethod
    def verify_invitation_token(db: Session, token: str) -> AdminInvitationVerifyResponse:
        """
        Public endpoint method to verify if an invitation token is valid and unexpired.
        """
        if not token or len(token.strip()) < 10:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid invitation token.")

        inv = db.scalars(
            select(AdminInvitation).where(AdminInvitation.token == token.strip())
        ).first()

        if not inv:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invitation token not found or invalid.")

        if inv.status == InvitationStatus.ACCEPTED:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This invitation token has already been accepted. Please sign in with your credentials."
            )
        if inv.status == InvitationStatus.REVOKED:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This invitation has been revoked by an administrator."
            )

        now = datetime.now(timezone.utc)
        exp = inv.expires_at
        if exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)
        if now > exp:
            inv.status = InvitationStatus.EXPIRED
            db.commit()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This invitation token has expired. Please contact your platform administrator for a new invitation."
            )

        uni = inv.university or db.get(University, inv.university_id)

        return AdminInvitationVerifyResponse(
            valid=True,
            email=inv.email,
            full_name=inv.full_name,
            university_id=inv.university_id,
            university_name=uni.name if uni else "Varsity Chaka Campus",
            university_slug=uni.slug if uni else "campus",
            expires_at=inv.expires_at,
        )

    @staticmethod
    def activate_invitation(
        db: Session,
        token: str,
        req: AdminInvitationActivateRequest
    ) -> Dict[str, Any]:
        """
        Public endpoint method to activate administrator password and set account active.
        """
        password = req.password.strip()
        if len(password) < 8:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password must be at least 8 characters long."
            )
        if req.confirm_password and password != req.confirm_password.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Passwords do not match."
            )

        if not re.search(r"[A-Za-z]", password) or not re.search(r"\d", password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password must contain at least one letter and one number."
            )

        inv = db.scalars(
            select(AdminInvitation).where(AdminInvitation.token == token.strip())
        ).first()

        if not inv:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invitation token not found.")

        if inv.status == InvitationStatus.ACCEPTED:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This invitation token has already been accepted. Please sign in."
            )
        if inv.status == InvitationStatus.REVOKED:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This invitation token has been revoked."
            )

        now = datetime.now(timezone.utc)
        exp = inv.expires_at
        if exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)
        if now > exp:
            inv.status = InvitationStatus.EXPIRED
            db.commit()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This invitation token has expired."
            )

        user = inv.user or (db.get(User, inv.user_id) if inv.user_id else None)
        if not user:
            user = db.scalars(select(User).where(func.lower(User.email) == inv.email.lower())).first()

        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated user account not found.")

        user.password_hash = get_password_hash(password)
        user.is_active = True
        user.is_email_verified = True
        user.role = UserRole.UNIVERSITY_ADMIN

        inv.status = InvitationStatus.ACCEPTED
        inv.accepted_at = now

        log = ActivityLog(
            event_type="university_admin_activated",
            title=f"University Administrator Activated: {user.full_name}",
            description=f"University Admin {user.email} activated their account and set their permanent credentials.",
            severity="success",
            user_id=user.id,
            university_id=user.university_id,
        )
        db.add(log)
        db.commit()
        db.refresh(user)

        logger.info("Admin %s (%s) successfully activated password and account.", user.full_name, user.email)
        return {
            "message": "Administrator account activated successfully. You can now sign in with your institutional credentials.",
            "email": user.email,
            "full_name": user.full_name,
            "university_id": user.university_id,
        }
