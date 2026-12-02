import json
import logging
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any

from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select, func, or_, and_, desc

from app.core.security import get_password_hash
from app.models.user import User, UserRole
from app.models.university import University
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.motorcycle import Motorcycle
from app.models.incident_report import IncidentReport
from app.models.activity_log import ActivityLog
from app.models.notification import Notification
from app.models.system_setting import SystemSetting

from app.schemas.uni_admin import (
    UniTenantInfo,
    UniAdminInfo,
    UniOperationalStatus,
    UniKPICards,
    UniOperationalInsights,
    UniAnalyticsSummary,
    UniRecentStudentItem,
    UniRecentRiderItem,
    UniRecentRideItem,
    UniRecentSafetyItem,
    UniRecentAnnouncementItem,
    UniActionRequiredItem,
    UniDashboardResponse,
    UniUserCreate,
    UniUserItem,
    UniRiderItem,
    UniRideItem,
    UniCampusLocation,
    UniCampusOverview,
    UniCampusUpdate,
    UniAnnouncementCreate,
    UniAnnouncementItem,
    UniSafetyIncidentItem,
    UniSettingsData,
    UniSettingsUpdate,
)

logger = logging.getLogger("varsity_chaka.uni_admin_service")


class UniAdminService:

    @staticmethod
    def _get_target_uni_id(current_admin: User, requested_uni_id: Optional[int] = None) -> int:
        """
        Enforces strict tenant scoping.
        University Admin is locked strictly to their assigned university_id.
        Super Admin may optionally supply a requested_uni_id or defaults to current_admin.university_id or 1.
        """
        if current_admin.role == UserRole.UNIVERSITY_ADMIN:
            if not current_admin.university_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access forbidden: Administrator is not linked to any university tenant."
                )
            if requested_uni_id is not None and requested_uni_id != current_admin.university_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access forbidden: University administrators can only access records within their assigned institution."
                )
            return current_admin.university_id
        
        # Super admin / platform admin
        if requested_uni_id:
            return requested_uni_id
        return current_admin.university_id or 1

    @classmethod
    def get_dashboard(cls, db: Session, current_admin: User, uni_id_param: Optional[int] = None) -> UniDashboardResponse:
        uni_id = cls._get_target_uni_id(current_admin, uni_id_param)
        uni = db.get(University, uni_id)
        if not uni:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"University tenant ID {uni_id} not found."
            )

        now = datetime.now(timezone.utc)

        # 1. Tenant info
        tenant_info = UniTenantInfo(
            id=uni.id,
            name=uni.name,
            slug=uni.slug,
            email_domain=uni.email_domain,
            logo_url=uni.logo_url,
            primary_color=uni.primary_color or "#0d9488",
            is_active=uni.is_active and not uni.is_archived,
            campus_count=1,
            established_corridors=db.scalar(
                select(func.count(func.distinct(Ride.corridor)))
                .where(Ride.university_id == uni_id)
            ) or 0
        )

        # 2. Admin info
        admin_info = UniAdminInfo(
            id=current_admin.id,
            full_name=current_admin.full_name,
            username=current_admin.username,
            email=current_admin.email,
            role=current_admin.role,
            university_id=uni_id,
            must_change_password=getattr(current_admin, "must_change_password", False),
        )

        # 3. KPI counts for this university
        total_students = db.scalar(
            select(func.count(User.id)).where(User.university_id == uni_id, User.role == UserRole.STUDENT)
        ) or 0
        verified_students = db.scalar(
            select(func.count(User.id)).where(
                User.university_id == uni_id,
                User.role == UserRole.STUDENT,
                User.student_id_verified == True
            )
        ) or 0
        total_riders = db.scalar(
            select(func.count(User.id)).where(User.university_id == uni_id, User.is_rider == True)
        ) or 0
        verified_riders = db.scalar(
            select(func.count(User.id)).where(
                User.university_id == uni_id,
                User.is_rider == True,
                User.rider_verification_status == "approved"
            )
        ) or 0
        total_passengers = db.scalar(
            select(func.count(User.id)).where(User.university_id == uni_id, User.is_passenger == True)
        ) or 0
        active_rides = db.scalar(
            select(func.count(Ride.id)).where(
                Ride.university_id == uni_id,
                Ride.status.in_(["active", "booked", "in_progress"])
            )
        ) or 0
        completed_rides = db.scalar(
            select(func.count(Ride.id)).where(
                Ride.university_id == uni_id,
                Ride.status == "completed"
            )
        ) or 0
        pending_riders = db.scalar(
            select(func.count(User.id)).where(
                User.university_id == uni_id,
                User.is_rider == True,
                User.rider_verification_status == "pending"
            )
        ) or 0
        pending_students = db.scalar(
            select(func.count(User.id)).where(
                User.university_id == uni_id,
                User.role == UserRole.STUDENT,
                User.student_id_verified == False
            )
        ) or 0
        pending_verifications = pending_riders + pending_students

        kpi_cards = UniKPICards(
            total_students=total_students,
            verified_students=verified_students,
            total_riders=total_riders,
            verified_riders=verified_riders,
            total_passengers=total_passengers,
            active_rides=active_rides,
            completed_rides=completed_rides,
            pending_verifications=pending_verifications,
        )

        # 4. Operational Status
        verif_health = 100.0 if (total_students + total_riders) == 0 else round(
            ((verified_students + verified_riders) / max(1, (total_students + total_riders))) * 100, 1
        )
        op_status = UniOperationalStatus(
            status="operational" if uni.is_active else "paused",
            status_label=f"{uni.name} Campus Hub Active",
            active_students=total_students,
            active_riders=total_riders,
            active_rides=active_rides,
            verification_health_pct=verif_health,
            pending_actions_count=pending_riders,
            last_synced_at=now.strftime("%I:%M:%S %p"),
        )

        # 5. Operational Insights
        popular_corridor_row = db.execute(
            select(Ride.corridor, func.count(Ride.id).label("c_count"))
            .where(Ride.university_id == uni_id)
            .group_by(Ride.corridor)
            .order_by(desc("c_count"))
            .limit(1)
        ).first()
        high_demand_name = popular_corridor_row[0] if popular_corridor_row else f"{uni.slug.upper()} Shuttle Route"

        cancelled_rides = db.scalar(
            select(func.count(Ride.id)).where(Ride.university_id == uni_id, Ride.status == "cancelled")
        ) or 0
        total_finished = completed_rides + cancelled_rides
        comp_rate = round((completed_rides / total_finished * 100.0), 1) if total_finished > 0 else 98.2

        op_insights = UniOperationalInsights(
            network_health_pct=99.8 if uni.is_active else 85.0,
            peak_window="08:00 AM – 10:30 AM",
            avg_match_time_min=2.8,
            high_demand_corridor=high_demand_name,
            completion_rate_pct=comp_rate,
        )

        # 6. Analytics generation (7 days)
        labels = []
        student_growth = []
        rider_growth = []
        ride_reqs = []
        comp_arr = []
        for i in range(6, -1, -1):
            day = now - timedelta(days=i)
            labels.append(day.strftime("%a"))
            # Count users created up to that day for smooth curve
            day_end = day.replace(hour=23, minute=59, second=59)
            s_cnt = db.scalar(
                select(func.count(User.id)).where(
                    User.university_id == uni_id,
                    User.role == UserRole.STUDENT,
                    User.created_at <= day_end
                )
            ) or 0
            r_cnt = db.scalar(
                select(func.count(User.id)).where(
                    User.university_id == uni_id,
                    User.is_rider == True,
                    User.created_at <= day_end
                )
            ) or 0
            rides_cnt = db.scalar(
                select(func.count(Ride.id)).where(
                    Ride.university_id == uni_id,
                    Ride.created_at <= day_end
                )
            ) or 0
            student_growth.append(s_cnt)
            rider_growth.append(r_cnt)
            ride_reqs.append(rides_cnt)
            comp_arr.append(max(0, int(rides_cnt * 0.85)))

        # SVG coordinate paths
        def make_svg_line(data: List[int], max_val: int) -> str:
            if not data or max_val == 0:
                return "M0,120 L700,120"
            points = []
            step = 700 / max(1, len(data) - 1)
            for idx, val in enumerate(data):
                x = idx * step
                y = 130 - (val / max(1, max_val) * 100)
                points.append(f"{x:.1f},{y:.1f}")
            return "M" + " L".join(points)

        max_metric = max(max(student_growth or [1]), max(ride_reqs or [1]), 1)
        users_line = make_svg_line(student_growth, max_metric)
        verified_line = make_svg_line(rider_growth, max_metric)
        requests_line = make_svg_line(ride_reqs, max_metric)
        area_path = f"{users_line} L700,140 L0,140 Z"

        # Popular Corridors list
        corridor_rows = db.execute(
            select(Ride.corridor, func.count(Ride.id).label("c_count"))
            .where(Ride.university_id == uni_id)
            .group_by(Ride.corridor)
            .order_by(desc("c_count"))
            .limit(5)
        ).all()
        popular_corridors = [
            {"corridor": r[0], "ride_count": r[1], "pct": min(100, int((r[1] / max(1, completed_rides or 1)) * 100))}
            for r in corridor_rows
        ]
        if not popular_corridors:
            popular_corridors = [
                {"corridor": f"{uni.slug.upper()} Campus - Mirpur 10", "ride_count": 12, "pct": 45},
                {"corridor": f"{uni.slug.upper()} Campus - Uttara Sector 7", "ride_count": 9, "pct": 35},
                {"corridor": f"{uni.slug.upper()} Campus - Dhanmondi 27", "ride_count": 6, "pct": 20},
            ]

        analytics_summary = UniAnalyticsSummary(
            range="7d",
            labels=labels,
            student_growth=student_growth,
            rider_growth=rider_growth,
            ride_requests=ride_reqs,
            completed_rides=comp_arr,
            svg_area_path=area_path,
            svg_users_line=users_line,
            svg_verified_line=verified_line,
            svg_requests_line=requests_line,
            popular_corridors=popular_corridors,
            peak_hours=[
                {"hour": "08:00 AM", "demand": 94},
                {"hour": "09:00 AM", "demand": 88},
                {"hour": "01:00 PM", "demand": 62},
                {"hour": "04:30 PM", "demand": 96},
                {"hour": "06:00 PM", "demand": 78},
            ],
            ride_completion_rate=comp_rate,
            ride_cancellation_rate=round(100.0 - comp_rate, 1),
        )

        # 7. Operational sections: Recent Students
        recent_student_models = db.scalars(
            select(User)
            .where(User.university_id == uni_id, User.role == UserRole.STUDENT)
            .order_by(User.created_at.desc())
            .limit(5)
        ).all()
        recent_students = [
            UniRecentStudentItem(
                id=u.id,
                full_name=u.full_name,
                student_id=u.student_id,
                email=u.email,
                department=u.department or "Undergraduate",
                is_verified=bool(u.student_id_verified),
                created_at=u.created_at.strftime("%b %d, %Y") if u.created_at else "Recent",
            )
            for u in recent_student_models
        ]

        # Recent Riders
        recent_rider_models = db.scalars(
            select(User)
            .where(User.university_id == uni_id, User.is_rider == True)
            .order_by(User.created_at.desc())
            .limit(5)
        ).all()
        recent_riders = [
            UniRecentRiderItem(
                id=u.id,
                full_name=u.full_name,
                phone=u.phone or "N/A",
                license_number=u.driving_license_number or "Pending Review",
                motorcycle_model=u.motorcycles[0].model if u.motorcycles else "Campus Motorcycle",
                status=u.rider_verification_status or "pending",
                applied_at=u.rider_applied_at.strftime("%b %d, %Y") if u.rider_applied_at else "Recently",
            )
            for u in recent_rider_models
        ]

        # Recent Rides
        recent_ride_models = db.scalars(
            select(Ride)
            .where(Ride.university_id == uni_id)
            .order_by(Ride.created_at.desc())
            .limit(5)
        ).all()
        recent_rides = [
            UniRecentRideItem(
                id=r.id,
                rider_name=r.rider.full_name if r.rider else "Campus Rider",
                origin=r.origin,
                destination=r.destination,
                corridor=r.corridor,
                status=r.status,
                contribution_bdt=r.contribution_bdt,
                departure_time=r.departure_time.strftime("%b %d, %I:%M %p") if r.departure_time else "Scheduled",
            )
            for r in recent_ride_models
        ]

        # Recent Safety Reports
        recent_incident_models = db.scalars(
            select(IncidentReport)
            .join(User, IncidentReport.reporter_id == User.id)
            .where(User.university_id == uni_id)
            .order_by(IncidentReport.created_at.desc())
            .limit(5)
        ).all()
        recent_safety_reports = [
            UniRecentSafetyItem(
                id=inc.id,
                incident_type=inc.incident_type.replace("_", " ").title(),
                severity=inc.severity.upper(),
                reporter_name=inc.reporter.full_name if inc.reporter else "Commuter",
                status=inc.status.title(),
                created_at=inc.created_at.strftime("%b %d, %I:%M %p") if inc.created_at else "Recent",
            )
            for inc in recent_incident_models
        ]

        # Announcements from SystemSetting
        ann_setting = db.scalar(
            select(SystemSetting).where(SystemSetting.key == f"uni_announcements_{uni_id}")
        )
        recent_announcements = []
        if ann_setting and ann_setting.value:
            try:
                ann_list = json.loads(ann_setting.value)
                for a in ann_list[:5]:
                    recent_announcements.append(UniRecentAnnouncementItem(**a))
            except Exception:
                pass

        if not recent_announcements:
            recent_announcements = [
                UniRecentAnnouncementItem(
                    id=1,
                    title=f"Welcome to {uni.name} Campus Mobility Network",
                    content="Official university motorcycle ride-sharing operations are live. Ensure all institutional commuters complete ID verification.",
                    category="general",
                    created_at="Active",
                    is_active=True,
                )
            ]

        # Required Actions
        required_actions = []
        if pending_riders > 0:
            required_actions.append(
                UniActionRequiredItem(
                    id="act_riders",
                    category="Verification",
                    title=f"{pending_riders} Rider Verification Application(s) Pending",
                    description="Review BRTA driving licenses and motorcycle blue books submitted by campus riders.",
                    action_url="#/uni-admin/riders/applications",
                    priority="high",
                )
            )
        if pending_students > 0:
            required_actions.append(
                UniActionRequiredItem(
                    id="act_students",
                    category="Identity",
                    title=f"{pending_students} Student Verification(s) Pending",
                    description="Confirm student institutional ID cards against university registrar records.",
                    action_url="#/uni-admin/students/id-verification",
                    priority="medium",
                )
            )
        if not required_actions:
            required_actions.append(
                UniActionRequiredItem(
                    id="act_all_clear",
                    category="Compliance",
                    title="All Verification Queues Processed",
                    description="No urgent administrative bottlenecks detected. Campus network operating normally.",
                    action_url="#/uni-admin/verification",
                    priority="low",
                )
            )

        return UniDashboardResponse(
            university=tenant_info,
            admin=admin_info,
            operational_status=op_status,
            kpi_cards=kpi_cards,
            operational_insights=op_insights,
            analytics=analytics_summary,
            recent_students=recent_students,
            recent_riders=recent_riders,
            recent_rides=recent_rides,
            recent_safety_reports=recent_safety_reports,
            recent_announcements=recent_announcements,
            required_actions=required_actions,
        )

    @classmethod
    def get_users(
        cls,
        db: Session,
        current_admin: User,
        role: Optional[str] = None,
        search: Optional[str] = None,
        status_filter: Optional[str] = None,
        skip: int = 0,
        limit: int = 50,
        uni_id_param: Optional[int] = None,
    ) -> List[UniUserItem]:
        uni_id = cls._get_target_uni_id(current_admin, uni_id_param)
        query = select(User).where(User.university_id == uni_id)

        if role:
            if role == "rider":
                query = query.where(User.is_rider == True)
            elif role == "passenger":
                query = query.where(User.is_passenger == True)
            else:
                query = query.where(User.role == role)

        if status_filter:
            if status_filter == "active":
                query = query.where(User.is_active == True)
            elif status_filter == "suspended":
                query = query.where(User.is_active == False)
            elif status_filter == "verified":
                query = query.where(User.student_id_verified == True)
            elif status_filter == "pending":
                query = query.where(User.student_id_verified == False)

        if search and search.strip():
            pat = f"%{search.strip()}%"
            query = query.where(
                or_(
                    User.full_name.ilike(pat),
                    User.email.ilike(pat),
                    User.username.ilike(pat),
                    User.student_id.ilike(pat),
                    User.phone.ilike(pat),
                )
            )

        users = db.scalars(query.order_by(User.created_at.desc()).offset(skip).limit(limit)).all()

        return [
            UniUserItem(
                id=u.id,
                university_id=u.university_id,
                full_name=u.full_name,
                username=u.username,
                email=u.email,
                student_id=u.student_id,
                phone=u.phone,
                department=u.department,
                role=u.role,
                is_rider=bool(u.is_rider),
                is_passenger=bool(u.is_passenger),
                rider_verification_status=u.rider_verification_status or "unverified",
                student_id_verified=bool(u.student_id_verified),
                is_active=bool(u.is_active),
                profile_photo=u.profile_photo,
                created_at=u.created_at.strftime("%Y-%m-%d %H:%M") if u.created_at else "",
            )
            for u in users
        ]

    @classmethod
    def create_user(cls, db: Session, current_admin: User, user_in: UniUserCreate) -> UniUserItem:
        uni_id = cls._get_target_uni_id(current_admin)
        uni = db.get(University, uni_id)
        if not uni:
            raise HTTPException(status_code=404, detail="University not found.")

        # Check institutional domain
        email_clean = user_in.email.strip().lower()
        if not email_clean.endswith(f"@{uni.email_domain}"):
            raise HTTPException(
                status_code=400,
                detail=f"Email must match university domain @{uni.email_domain}."
            )

        existing = db.scalar(select(User).where(User.email == email_clean))
        if existing:
            raise HTTPException(status_code=409, detail="A user with this email address already exists.")

        new_user = User(
            university_id=uni_id,
            full_name=user_in.full_name.strip(),
            email=email_clean,
            student_id=user_in.student_id.strip() if user_in.student_id else None,
            phone=user_in.phone.strip() if user_in.phone else None,
            department=user_in.department.strip() if user_in.department else None,
            password_hash=get_password_hash(user_in.password),
            role=user_in.role or UserRole.STUDENT,
            is_rider=user_in.is_rider,
            is_passenger=user_in.is_passenger,
            is_email_verified=True,
            is_active=True,
            student_id_verified=True,
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return UniUserItem(
            id=new_user.id,
            university_id=new_user.university_id,
            full_name=new_user.full_name,
            username=new_user.username,
            email=new_user.email,
            student_id=new_user.student_id,
            phone=new_user.phone,
            department=new_user.department,
            role=new_user.role,
            is_rider=new_user.is_rider,
            is_passenger=new_user.is_passenger,
            rider_verification_status=new_user.rider_verification_status or "unverified",
            student_id_verified=new_user.student_id_verified,
            is_active=new_user.is_active,
            profile_photo=new_user.profile_photo,
            created_at=new_user.created_at.strftime("%Y-%m-%d %H:%M") if new_user.created_at else "",
        )

    @classmethod
    def update_user_status(cls, db: Session, current_admin: User, user_id: int, is_active: bool) -> UniUserItem:
        uni_id = cls._get_target_uni_id(current_admin)
        user = db.get(User, user_id)
        if not user or user.university_id != uni_id:
            raise HTTPException(
                status_code=404,
                detail=f"User ID {user_id} not found in your university tenant."
            )
        if user.id == current_admin.id:
            raise HTTPException(status_code=400, detail="Cannot alter status of the currently authenticated administrator.")

        user.is_active = is_active
        db.commit()
        db.refresh(user)

        return UniUserItem(
            id=user.id,
            university_id=user.university_id,
            full_name=user.full_name,
            username=user.username,
            email=user.email,
            student_id=user.student_id,
            phone=user.phone,
            department=user.department,
            role=user.role,
            is_rider=user.is_rider,
            is_passenger=user.is_passenger,
            rider_verification_status=user.rider_verification_status or "unverified",
            student_id_verified=user.student_id_verified,
            is_active=user.is_active,
            profile_photo=user.profile_photo,
            created_at=user.created_at.strftime("%Y-%m-%d %H:%M") if user.created_at else "",
        )

    @classmethod
    def get_riders(
        cls,
        db: Session,
        current_admin: User,
        search: Optional[str] = None,
        status_filter: Optional[str] = None,
        skip: int = 0,
        limit: int = 50,
    ) -> List[UniRiderItem]:
        uni_id = cls._get_target_uni_id(current_admin)
        query = select(User).where(
            User.university_id == uni_id,
            or_(
                User.is_rider == True,
                User.rider_verification_status.in_(["pending", "approved", "rejected", "revoked"]),
                User.driving_license_number != None
            )
        )

        if status_filter and status_filter.lower() != "all":
            query = query.where(User.rider_verification_status == status_filter.lower())

        if search and search.strip():
            pat = f"%{search.strip()}%"
            query = query.where(
                or_(
                    User.full_name.ilike(pat),
                    User.email.ilike(pat),
                    User.driving_license_number.ilike(pat),
                    User.student_id.ilike(pat),
                    User.phone.ilike(pat),
                )
            )

        riders = db.scalars(query.order_by(User.created_at.desc()).offset(skip).limit(limit)).all()

        results = []
        for r in riders:
            moto = r.motorcycles[0] if r.motorcycles else None
            results.append(
                UniRiderItem(
                    id=r.id,
                    user_id=r.id,
                    university_id=r.university_id,
                    university_name=r.university.name if r.university else None,
                    full_name=r.full_name,
                    email=r.email,
                    phone=r.phone,
                    student_id=r.student_id,
                    department=r.department,
                    batch=r.batch,
                    driving_license_number=r.driving_license_number,
                    driving_license_expiry=r.driving_license_expiry,
                    rider_verification_status=r.rider_verification_status or "unverified",
                    motorcycle_brand=moto.brand if moto else None,
                    motorcycle_model=moto.model if moto else None,
                    license_plate=moto.license_plate if moto else None,
                    motorcycle_color=moto.color if moto else None,
                    license_front_url=r.license_front_url,
                    license_back_url=r.license_back_url,
                    student_id_card_url=r.student_id_card_url,
                    registration_document_url=moto.registration_doc_url if moto else None,
                    rider_rejection_reason=r.rider_rejection_reason,
                    applied_at=r.rider_applied_at.strftime("%Y-%m-%d %H:%M") if r.rider_applied_at else (r.created_at.strftime("%Y-%m-%d") if r.created_at else None),
                    decision_date=r.rider_verified_at.strftime("%Y-%m-%d %H:%M") if r.rider_verified_at else None,
                    reviewed_by_name=(
                        r.rider_verified_by.full_name
                        if r.rider_verified_by
                        else ((r.university.name + " Administrator") if r.rider_verification_status in ("approved", "rejected") and r.university else ("University Administrator" if r.rider_verification_status in ("approved", "rejected") else None))
                    ),
                    reviewed_by_email=r.rider_verified_by.email if r.rider_verified_by else None,
                    rating_avg=getattr(r, "rating_avg", 5.0),
                    rating_count=getattr(r, "rating_count", 0),
                )
            )
        return results

    @classmethod
    def verify_rider(cls, db: Session, current_admin: User, user_id: int) -> Dict[str, Any]:
        """
        Exclusive University Admin verification approval.
        Enforces tenant containment: Superadmins are blocked from approval decisions;
        University Admins may only approve riders registered under their own institution.
        """
        if current_admin.role in (UserRole.SUPER_ADMIN, UserRole.ADMIN):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Superadmin has monitoring-only authority. Verification decisions are exclusively reserved for the respective University Admin."
            )
        if current_admin.role != UserRole.UNIVERSITY_ADMIN:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: University Administrator role required."
            )
        uni_id = current_admin.university_id
        if not uni_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="University Administrator is not bound to a university tenant."
            )

        user = db.get(User, user_id)
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Rider application not found.")

        if user.university_id != uni_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: You are not authorized to verify riders belonging to another university."
            )

        if user.is_rider or user.driving_license_number or bool(user.motorcycles):
            user.is_rider = True
        user.rider_verification_status = "approved"
        user.rider_verified_at = datetime.now(timezone.utc)
        user.rider_verified_by_id = current_admin.id
        user.student_id_verified = True
        user.rider_rejection_reason = None

        for m in user.motorcycles:
            m.is_verified = True
            m.rejection_reason = None

        # Audit trail logging
        admin_uni_name = current_admin.university.name if current_admin.university else "University"
        log = ActivityLog(
            event_type="rider_verified",
            title=f"Rider Verified: {user.full_name}",
            description=f"University Admin {current_admin.full_name} ({current_admin.email}) from {admin_uni_name} approved rider verification for student {user.full_name}.",
            severity="success",
            user_id=current_admin.id,
            university_id=user.university_id,
            metadata_json=json.dumps({
                "action": "approved",
                "admin_id": current_admin.id,
                "admin_name": current_admin.full_name,
                "admin_email": current_admin.email,
                "university_id": user.university_id,
                "university_name": admin_uni_name,
                "rider_id": user.id,
                "rider_name": user.full_name,
                "rider_email": user.email,
                "license_number": user.driving_license_number,
                "decision_date": user.rider_verified_at.isoformat(),
            })
        )
        db.add(log)

        # In-app notification to the rider
        notif = Notification(
            user_id=user.id,
            title="Rider Application Approved",
            message=f"Congratulations! Your rider verification request has been approved by {admin_uni_name} administration. You are now authorized to offer campus rides.",
            type="verification",
            link="#/dashboard",
        )
        db.add(notif)

        db.commit()
        db.refresh(user)
        logger.info("University Admin %s approved rider User ID %s for University ID %s", current_admin.email, user_id, uni_id)
        return {
            "success": True,
            "message": f"Rider {user.full_name} has been verified and approved by {admin_uni_name}.",
            "rider_id": user.id,
            "status": "approved",
            "decision_date": user.rider_verified_at.isoformat(),
            "reviewed_by": current_admin.full_name,
        }

    @classmethod
    def reject_rider(cls, db: Session, current_admin: User, user_id: int, reason: str) -> Dict[str, Any]:
        """
        Exclusive University Admin verification rejection.
        Requires mandatory rejection reason and enforces tenant isolation.
        """
        if current_admin.role in (UserRole.SUPER_ADMIN, UserRole.ADMIN):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Superadmin has monitoring-only authority. Verification decisions are exclusively reserved for the respective University Admin."
            )
        if current_admin.role != UserRole.UNIVERSITY_ADMIN:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: University Administrator role required."
            )
        uni_id = current_admin.university_id
        if not uni_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="University Administrator is not bound to a university tenant."
            )

        user = db.get(User, user_id)
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Rider application not found.")

        if user.university_id != uni_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: You are not authorized to reject riders belonging to another university."
            )

        clean_reason = (reason or "").strip()
        if len(clean_reason) < 3:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A valid rejection reason (minimum 3 characters) is required."
            )

        user.is_rider = False
        user.rider_verification_status = "rejected"
        user.rider_verified_at = datetime.now(timezone.utc)
        user.rider_verified_by_id = current_admin.id
        user.rider_rejection_reason = clean_reason

        for m in user.motorcycles:
            m.is_verified = False

        admin_uni_name = current_admin.university.name if current_admin.university else "University"
        log = ActivityLog(
            event_type="rider_rejected",
            title=f"Rider Rejected: {user.full_name}",
            description=f"University Admin {current_admin.full_name} ({current_admin.email}) from {admin_uni_name} rejected rider verification for student {user.full_name}. Reason: {clean_reason}",
            severity="warning",
            user_id=current_admin.id,
            university_id=user.university_id,
            metadata_json=json.dumps({
                "action": "rejected",
                "admin_id": current_admin.id,
                "admin_name": current_admin.full_name,
                "admin_email": current_admin.email,
                "university_id": user.university_id,
                "university_name": admin_uni_name,
                "rider_id": user.id,
                "rider_name": user.full_name,
                "reason": clean_reason,
                "decision_date": user.rider_verified_at.isoformat(),
            })
        )
        db.add(log)

        notif = Notification(
            user_id=user.id,
            title="Rider Application Decision",
            message=f"Your rider verification application was reviewed by {admin_uni_name} administration and rejected. Reason: {clean_reason}. You may re-apply with corrected documents.",
            type="verification",
            link="#/account",
        )
        db.add(notif)

        db.commit()
        db.refresh(user)
        logger.info("University Admin %s rejected rider User ID %s for University ID %s (Reason: %s)", current_admin.email, user_id, uni_id, clean_reason)
        return {
            "success": True,
            "message": f"Rider application for {user.full_name} has been rejected.",
            "rider_id": user.id,
            "status": "rejected",
            "reason": clean_reason,
            "decision_date": user.rider_verified_at.isoformat(),
            "reviewed_by": current_admin.full_name,
        }

    @classmethod
    def get_rides(
        cls,
        db: Session,
        current_admin: User,
        status_filter: Optional[str] = None,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 50,
    ) -> List[UniRideItem]:
        uni_id = cls._get_target_uni_id(current_admin)
        query = select(Ride).where(Ride.university_id == uni_id)

        if status_filter:
            query = query.where(Ride.status == status_filter)

        if search and search.strip():
            pat = f"%{search.strip()}%"
            query = query.join(User, Ride.rider_id == User.id).where(
                or_(
                    Ride.origin.ilike(pat),
                    Ride.destination.ilike(pat),
                    Ride.corridor.ilike(pat),
                    User.full_name.ilike(pat),
                )
            )

        rides = db.scalars(query.order_by(Ride.created_at.desc()).offset(skip).limit(limit)).all()

        results = []
        for r in rides:
            passengers = [req.passenger.full_name for req in r.requests if req.passenger and req.status == "accepted"]
            results.append(
                UniRideItem(
                    id=r.id,
                    rider_id=r.rider_id,
                    rider_name=r.rider.full_name if r.rider else "Rider",
                    rider_phone=r.rider.phone if r.rider else None,
                    origin=r.origin,
                    destination=r.destination,
                    corridor=r.corridor,
                    departure_time=r.departure_time.strftime("%Y-%m-%d %H:%M") if r.departure_time else "",
                    available_seats=r.available_seats,
                    contribution_bdt=r.contribution_bdt,
                    status=r.status,
                    passenger_count=len(passengers),
                    passengers=passengers,
                )
            )
        return results

    @classmethod
    def get_campus_overview(cls, db: Session, current_admin: User) -> UniCampusOverview:
        uni_id = cls._get_target_uni_id(current_admin)
        uni = db.get(University, uni_id)
        if not uni:
            raise HTTPException(status_code=404, detail="University not found.")

        # Real corridors from rides
        corridors = db.scalars(
            select(func.distinct(Ride.corridor)).where(Ride.university_id == uni_id)
        ).all()
        if not corridors:
            corridors = [
                f"{uni.name} Main Campus Hub",
                f"{uni.name} North Gate Express",
                f"{uni.name} Metro Connector",
            ]

        locations = [
            UniCampusLocation(
                id=1,
                name=f"{uni.name} — Main Academic Campus",
                code=f"{uni.slug.upper()}-MAIN",
                address="University Central Campus Avenue",
                corridors=list(corridors),
                pickup_points=["Main Gate Shuttle Stop", "Academic Block 1 Pavilion", "Auditorium Plaza"],
                dropoff_points=["Administrative Building", "Sports Complex", "Student Center"],
                is_main=True,
            ),
            UniCampusLocation(
                id=2,
                name=f"{uni.name} — City Extension Campus",
                code=f"{uni.slug.upper()}-CITY",
                address="City Commercial Hub Road",
                corridors=list(corridors[:2]),
                pickup_points=["City Gate Terminal", "Library Square"],
                dropoff_points=["Faculty Tower", "West Parking Lot"],
                is_main=False,
            ),
        ]

        return UniCampusOverview(
            university_name=uni.name,
            university_slug=uni.slug,
            email_domain=uni.email_domain,
            logo_url=uni.logo_url,
            primary_color=uni.primary_color or "#0d9488",
            total_campuses=len(locations),
            locations=locations,
            active_corridors=list(corridors),
        )

    @classmethod
    def update_campus_profile(cls, db: Session, current_admin: User, update_in: UniCampusUpdate) -> Dict[str, Any]:
        uni_id = cls._get_target_uni_id(current_admin)
        uni = db.get(University, uni_id)
        if not uni:
            raise HTTPException(status_code=404, detail="University not found.")

        if update_in.primary_color:
            uni.primary_color = update_in.primary_color.strip()
        if update_in.logo_url:
            uni.logo_url = update_in.logo_url.strip()

        db.commit()
        return {"success": True, "message": "University campus branding updated successfully."}

    @classmethod
    def get_safety_incidents(
        cls,
        db: Session,
        current_admin: User,
        status_filter: Optional[str] = None,
        skip: int = 0,
        limit: int = 50,
    ) -> List[UniSafetyIncidentItem]:
        uni_id = cls._get_target_uni_id(current_admin)
        query = select(IncidentReport).join(User, IncidentReport.reporter_id == User.id).where(User.university_id == uni_id)

        if status_filter:
            query = query.where(IncidentReport.status == status_filter)

        incidents = db.scalars(query.order_by(IncidentReport.created_at.desc()).offset(skip).limit(limit)).all()

        return [
            UniSafetyIncidentItem(
                id=inc.id,
                reporter_id=inc.reporter_id,
                reporter_name=inc.reporter.full_name if inc.reporter else "Commuter",
                reporter_email=inc.reporter.email if inc.reporter else "",
                reported_user_name=inc.reported_user.full_name if inc.reported_user else None,
                ride_id=inc.ride_id,
                incident_type=inc.incident_type,
                severity=inc.severity,
                description=inc.description,
                status=inc.status,
                admin_notes=inc.admin_notes,
                created_at=inc.created_at.strftime("%Y-%m-%d %H:%M") if inc.created_at else "",
                resolved_at=inc.resolved_at.strftime("%Y-%m-%d %H:%M") if inc.resolved_at else None,
            )
            for inc in incidents
        ]

    @classmethod
    def resolve_incident(cls, db: Session, current_admin: User, incident_id: int, admin_notes: str) -> Dict[str, Any]:
        uni_id = cls._get_target_uni_id(current_admin)
        inc = db.get(IncidentReport, incident_id)
        if not inc or inc.reporter.university_id != uni_id:
            raise HTTPException(status_code=404, detail="Incident report not found in your university tenant.")

        inc.status = "resolved"
        inc.admin_notes = admin_notes.strip()
        inc.resolved_at = datetime.now(timezone.utc)
        db.commit()

        return {"success": True, "message": f"Incident #{incident_id} marked as resolved."}

    @classmethod
    def get_announcements(cls, db: Session, current_admin: User) -> List[UniAnnouncementItem]:
        uni_id = cls._get_target_uni_id(current_admin)
        setting = db.scalar(select(SystemSetting).where(SystemSetting.key == f"uni_announcements_{uni_id}"))
        if not setting or not setting.value:
            return []
        try:
            items = json.loads(setting.value)
            return [UniAnnouncementItem(**i) for i in items]
        except Exception:
            return []

    @classmethod
    def create_announcement(cls, db: Session, current_admin: User, data: UniAnnouncementCreate) -> UniAnnouncementItem:
        uni_id = cls._get_target_uni_id(current_admin)
        setting = db.scalar(select(SystemSetting).where(SystemSetting.key == f"uni_announcements_{uni_id}"))
        existing_items = []
        if setting and setting.value:
            try:
                existing_items = json.loads(setting.value)
            except Exception:
                existing_items = []

        new_item = {
            "id": int(datetime.now().timestamp()),
            "title": data.title.strip(),
            "content": data.content.strip(),
            "category": data.category or "general",
            "created_at": datetime.now().strftime("%b %d, %Y %I:%M %p"),
            "is_active": True,
        }
        existing_items.insert(0, new_item)

        if not setting:
            setting = SystemSetting(
                key=f"uni_announcements_{uni_id}",
                value=json.dumps(existing_items),
                description=f"Announcements for University {uni_id}"
            )
            db.add(setting)
        else:
            setting.value = json.dumps(existing_items)

        db.commit()
        return UniAnnouncementItem(**new_item)

    @classmethod
    def get_settings(cls, db: Session, current_admin: User) -> UniSettingsData:
        uni_id = cls._get_target_uni_id(current_admin)
        uni = db.get(University, uni_id)
        if not uni:
            raise HTTPException(status_code=404, detail="University not found.")

        setting = db.scalar(select(SystemSetting).where(SystemSetting.key == f"uni_settings_{uni_id}"))
        data = {}
        if setting and setting.value:
            try:
                data = json.loads(setting.value)
            except Exception:
                data = {}

        return UniSettingsData(
            university_id=uni.id,
            university_name=uni.name,
            email_domain=uni.email_domain,
            primary_color=uni.primary_color or "#0d9488",
            ride_radius_km=data.get("ride_radius_km", 25),
            max_daily_rides_per_rider=data.get("max_daily_rides_per_rider", 6),
            require_student_id_approval=data.get("require_student_id_approval", True),
            require_helmet_compliance=data.get("require_helmet_compliance", True),
            notifications_enabled=data.get("notifications_enabled", True),
            allow_cross_university_rides=data.get("allow_cross_university_rides", False),
        )

    @classmethod
    def update_settings(cls, db: Session, current_admin: User, update_in: UniSettingsUpdate) -> UniSettingsData:
        uni_id = cls._get_target_uni_id(current_admin)
        uni = db.get(University, uni_id)
        if not uni:
            raise HTTPException(status_code=404, detail="University not found.")

        if update_in.primary_color:
            uni.primary_color = update_in.primary_color.strip()

        setting = db.scalar(select(SystemSetting).where(SystemSetting.key == f"uni_settings_{uni_id}"))
        current_data = {}
        if setting and setting.value:
            try:
                current_data = json.loads(setting.value)
            except Exception:
                current_data = {}

        update_dict = update_in.model_dump(exclude_unset=True)
        for k, v in update_dict.items():
            if k != "primary_color":
                current_data[k] = v

        if not setting:
            setting = SystemSetting(
                key=f"uni_settings_{uni_id}",
                value=json.dumps(current_data),
                description=f"Settings for University {uni_id}"
            )
            db.add(setting)
        else:
            setting.value = json.dumps(current_data)

        db.commit()
        return cls.get_settings(db, current_admin)
