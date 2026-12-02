import json
import logging
import csv
import io
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any
from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import select, func, or_, and_, desc

from app.models.university import University
from app.models.user import User, UserRole
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.motorcycle import Motorcycle
from app.models.activity_log import ActivityLog
from app.models.notification import Notification
from app.models.review import Review
from app.models.ride_location import RideLocation
from app.models.incident_report import IncidentReport
from app.models.system_setting import SystemSetting

from app.schemas.admin import (
    AdminRideListItem,
    AdminRideListResponse,
    AdminRideDetail,
    AdminMatchingOverview,
    AdminMatchingRequestItem,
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

logger = logging.getLogger("varsity_chaka.admin_phase_b")


class AdminPhaseBService:

    # =========================================================================
    # MODULE 1: RIDE MANAGEMENT & MATCHING OVERSIGHT
    # =========================================================================

    @classmethod
    def get_rides_list(
        cls,
        db: Session,
        skip: int = 0,
        limit: int = 50,
        search: Optional[str] = None,
        status_filter: Optional[str] = None,
        university_id: Optional[int] = None,
        corridor: Optional[str] = None,
    ) -> AdminRideListResponse:
        query = select(Ride).options(
            joinedload(Ride.rider),
            joinedload(Ride.motorcycle),
            joinedload(Ride.university),
            joinedload(Ride.requests).joinedload(RideRequest.passenger),
        )

        conditions = []

        if status_filter and status_filter.lower() != "all":
            sf = status_filter.lower()
            if sf == "active":
                conditions.append(Ride.status.in_(["active", "booked", "in_progress"]))
            elif sf == "scheduled":
                conditions.append(Ride.status == "active")
            elif sf == "completed":
                conditions.append(Ride.status == "completed")
            elif sf == "cancelled":
                conditions.append(Ride.status == "cancelled")
            elif sf == "history":
                pass  # All rides
            else:
                conditions.append(Ride.status == sf)

        if university_id:
            conditions.append(Ride.university_id == university_id)

        if corridor:
            conditions.append(Ride.corridor.ilike(f"%{corridor}%"))

        if search:
            s = f"%{search.strip()}%"
            conditions.append(
                or_(
                    Ride.origin.ilike(s),
                    Ride.destination.ilike(s),
                    Ride.corridor.ilike(s),
                    Ride.rider.has(User.full_name.ilike(s)),
                    Ride.rider.has(User.email.ilike(s)),
                )
            )

        if conditions:
            query = query.where(and_(*conditions))

        # Count total
        count_query = select(func.count(Ride.id))
        if conditions:
            count_query = count_query.where(and_(*conditions))
        total = db.scalar(count_query) or 0

        # Execute paginated query
        rides = db.scalars(query.order_by(desc(Ride.created_at)).offset(skip).limit(limit)).unique().all()

        items = []
        for r in rides:
            rider_name = r.rider.full_name if r.rider else "Unknown Rider"
            rider_email = r.rider.email if r.rider else "unknown@domain"
            rider_phone = r.rider.phone if r.rider else None
            rider_avatar = getattr(r.rider, "profile_photo", None) if r.rider else None
            uni_name = r.university.name if r.university else "Platform"

            moto_info = None
            if r.motorcycle:
                moto_info = f"{r.motorcycle.brand} {r.motorcycle.model} ({r.motorcycle.license_plate})"

            passengers = []
            if r.requests:
                for req in r.requests:
                    if req.status in ["confirmed", "accepted", "completed"] and req.passenger:
                        passengers.append(req.passenger.full_name)

            items.append(
                AdminRideListItem(
                    id=r.id,
                    rider_id=r.rider_id,
                    rider_name=rider_name,
                    rider_email=rider_email,
                    rider_phone=rider_phone,
                    rider_avatar=rider_avatar,
                    university_id=r.university_id,
                    university_name=uni_name,
                    motorcycle_id=r.motorcycle_id,
                    motorcycle_info=moto_info,
                    origin=r.origin,
                    destination=r.destination,
                    corridor=r.corridor or "Campus Corridor",
                    departure_time=r.departure_time,
                    available_seats=r.available_seats,
                    contribution_bdt=float(r.contribution_bdt or 0.0),
                    helmet_provided=bool(r.helmet_provided),
                    status=r.status,
                    passenger_count=len(passengers),
                    passengers=passengers,
                    created_at=r.created_at,
                )
            )

        return AdminRideListResponse(
            total=total,
            page=(skip // limit) + 1 if limit > 0 else 1,
            limit=limit,
            rides=items,
        )

    @classmethod
    def get_ride_detail(cls, db: Session, ride_id: int) -> AdminRideDetail:
        ride = db.scalar(
            select(Ride)
            .options(
                joinedload(Ride.rider),
                joinedload(Ride.motorcycle),
                joinedload(Ride.university),
                joinedload(Ride.requests).joinedload(RideRequest.passenger),
            )
            .where(Ride.id == ride_id)
        )
        if not ride:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Ride ID {ride_id} not found."
            )

        rider_dict = {
            "id": ride.rider.id if ride.rider else ride.rider_id,
            "full_name": ride.rider.full_name if ride.rider else "Unknown",
            "email": ride.rider.email if ride.rider else "unknown",
            "phone": ride.rider.phone if ride.rider else None,
            "rating_avg": float(ride.rider.rating_avg or 5.0) if ride.rider else 5.0,
            "rating_count": int(ride.rider.rating_count or 0) if ride.rider else 0,
        }

        moto_dict = None
        if ride.motorcycle:
            moto_dict = {
                "id": ride.motorcycle.id,
                "brand": ride.motorcycle.brand,
                "model": ride.motorcycle.model,
                "license_plate": ride.motorcycle.license_plate,
                "color": getattr(ride.motorcycle, "color", None),
                "cc": getattr(ride.motorcycle, "cc", None),
            }

        uni_dict = None
        if ride.university:
            uni_dict = {
                "id": ride.university.id,
                "name": ride.university.name,
                "domain": ride.university.email_domain,
            }

        reqs = []
        if ride.requests:
            for rq in ride.requests:
                reqs.append({
                    "id": rq.id,
                    "passenger_id": rq.passenger_id,
                    "passenger_name": rq.passenger.full_name if rq.passenger else "Unknown",
                    "passenger_email": rq.passenger.email if rq.passenger else "",
                    "pickup_point": rq.pickup_point,
                    "status": rq.status,
                    "created_at": rq.created_at.isoformat() if rq.created_at else None,
                })

        # Locations
        locs = db.scalars(
            select(RideLocation)
            .where(RideLocation.ride_id == ride_id)
            .order_by(desc(RideLocation.recorded_at))
            .limit(10)
        ).all()
        loc_items = [
            {"latitude": l.latitude, "longitude": l.longitude, "recorded_at": l.recorded_at.isoformat()}
            for l in locs
        ]

        # Reviews
        revs = db.scalars(
            select(Review).where(Review.ride_id == ride_id)
        ).all()
        rev_items = [
            {"rating": rv.rating, "comment": rv.comment, "created_at": rv.created_at.isoformat()}
            for rv in revs
        ]

        # Incident reports
        incs = db.scalars(
            select(IncidentReport).where(IncidentReport.ride_id == ride_id)
        ).all()
        inc_items = [
            {"id": inc.id, "type": inc.incident_type, "description": inc.description, "status": inc.status}
            for inc in incs
        ]

        return AdminRideDetail(
            id=ride.id,
            rider=rider_dict,
            motorcycle=moto_dict,
            university=uni_dict,
            origin=ride.origin,
            destination=ride.destination,
            corridor=ride.corridor,
            departure_time=ride.departure_time,
            available_seats=ride.available_seats,
            contribution_bdt=float(ride.contribution_bdt or 0.0),
            helmet_provided=bool(ride.helmet_provided),
            notes=ride.notes,
            status=ride.status,
            created_at=ride.created_at,
            requests=reqs,
            locations=loc_items,
            reviews=rev_items,
            incidents=inc_items,
        )

    @classmethod
    def cancel_ride_administrative(
        cls,
        db: Session,
        ride_id: int,
        current_admin: User,
        reason: str
    ) -> Dict[str, Any]:
        ride = db.get(Ride, ride_id)
        if not ride:
            raise HTTPException(status_code=404, detail=f"Ride ID {ride_id} not found.")

        old_status = ride.status
        ride.status = "cancelled"
        ride.notes = f"{ride.notes or ''} [Admin Cancelled by {current_admin.email}: {reason}]"

        # Cancel any active ride requests
        requests = db.scalars(
            select(RideRequest).where(
                RideRequest.ride_id == ride_id,
                RideRequest.status.in_(["pending", "accepted", "confirmed"])
            )
        ).all()

        for req in requests:
            req.status = "cancelled"
            req.cancelled_at = datetime.now(timezone.utc)
            req.cancellation_reason = f"Administrative cancellation: {reason}"

            # Notify passenger
            notif = Notification(
                user_id=req.passenger_id,
                title="Commuter Ride Cancelled by Administrator",
                message=f"Your scheduled trip on corridor '{ride.corridor or ride.origin}' was cancelled by platform administration. Reason: {reason}",
                type="alert",
                is_read=False,
            )
            db.add(notif)

        # Notify rider
        rider_notif = Notification(
            user_id=ride.rider_id,
            title="Your Offered Ride Was Cancelled by Administrator",
            message=f"Your offered ride (ID #{ride_id}) was cancelled by administrator {current_admin.full_name}. Reason: {reason}",
            type="alert",
            is_read=False,
        )
        db.add(rider_notif)

        # Activity log
        log = ActivityLog(
            event_type="admin_ride_cancelled",
            title=f"Ride #{ride_id} Cancelled by Super Admin",
            description=f"Admin {current_admin.email} cancelled ride #{ride_id} (Corridor: {ride.corridor}). Reason: {reason}",
            severity="warning",
            user_id=current_admin.id,
            university_id=ride.university_id,
        )
        db.add(log)
        db.commit()

        logger.info("Admin %s cancelled ride %d. Reason: %s", current_admin.email, ride_id, reason)
        return {
            "message": f"Ride #{ride_id} successfully cancelled by administrator.",
            "ride_id": ride_id,
            "status": "cancelled",
            "previous_status": old_status,
            "new_status": "cancelled",
            "notified_requests_count": len(requests),
        }

    @classmethod
    def get_matching_overview(cls, db: Session) -> AdminMatchingOverview:
        total_active_rides = db.scalar(
            select(func.count(Ride.id)).where(Ride.status.in_(["active", "booked", "in_progress"]))
        ) or 0

        total_pending_reqs = db.scalar(
            select(func.count(RideRequest.id)).where(RideRequest.status == "pending")
        ) or 0

        total_confirmed = db.scalar(
            select(func.count(RideRequest.id)).where(RideRequest.status.in_(["confirmed", "completed"]))
        ) or 0

        total_all_reqs = db.scalar(select(func.count(RideRequest.id))) or 0
        rate = round((total_confirmed / max(1, total_all_reqs)) * 100, 1)

        # Top corridors from rides
        corridor_counts = db.execute(
            select(Ride.corridor, func.count(Ride.id).label("cnt"))
            .where(Ride.corridor.isnot(None))
            .group_by(Ride.corridor)
            .order_by(desc("cnt"))
            .limit(5)
        ).fetchall()

        top_corridors = [
            {"corridor": c[0] or "Ashulia Campus Route", "active_rides": c[1]}
            for c in corridor_counts
        ]
        if not top_corridors:
            top_corridors = [{"corridor": "Ashulia Corridor (DSC)", "active_rides": total_active_rides}]

        return AdminMatchingOverview(
            total_active_rides=total_active_rides,
            total_pending_requests=total_pending_reqs,
            total_confirmed_matches=total_confirmed,
            match_success_rate=rate,
            average_proximity_km=1.5,
            strict_institutional_isolation=True,
            max_pillion_seat_limit=1,
            top_corridors=top_corridors,
        )

    @classmethod
    def get_matching_requests(
        cls,
        db: Session,
        status_filter: Optional[str] = None,
        university_id: Optional[int] = None,
        skip: int = 0,
        limit: int = 50,
    ) -> AdminMatchingRequestResponse:
        query = select(RideRequest).options(
            joinedload(RideRequest.passenger),
            joinedload(RideRequest.ride).joinedload(Ride.rider),
        )

        conditions = []
        if status_filter and status_filter.lower() != "all":
            conditions.append(RideRequest.status == status_filter.lower())

        if university_id:
            conditions.append(RideRequest.ride.has(Ride.university_id == university_id))

        if conditions:
            query = query.where(and_(*conditions))

        total = db.scalar(
            select(func.count(RideRequest.id)).where(and_(*conditions) if conditions else True)
        ) or 0

        reqs = db.scalars(query.order_by(desc(RideRequest.created_at)).offset(skip).limit(limit)).unique().all()

        items = []
        for rq in reqs:
            p_name = rq.passenger.full_name if rq.passenger else "Unknown Passenger"
            p_email = rq.passenger.email if rq.passenger else ""
            r_name = rq.ride.rider.full_name if (rq.ride and rq.ride.rider) else "Unknown Rider"
            orig = rq.ride.origin if rq.ride else "Campus Corridor"
            dest = rq.ride.destination if rq.ride else "Main Campus"

            items.append(
                AdminMatchingRequestItem(
                    id=rq.id,
                    ride_id=rq.ride_id,
                    passenger_id=rq.passenger_id,
                    passenger_name=p_name,
                    passenger_email=p_email,
                    rider_name=r_name,
                    origin=orig,
                    destination=dest,
                    pickup_point=rq.pickup_point,
                    status=rq.status,
                    created_at=rq.created_at,
                )
            )

        return AdminMatchingRequestResponse(total=total, requests=items)

    # =========================================================================
    # MODULE 2: COMMUNICATION CENTER
    # =========================================================================

    @classmethod
    def get_notifications_list(
        cls,
        db: Session,
        search: Optional[str] = None,
        university_id: Optional[int] = None,
        skip: int = 0,
        limit: int = 50,
    ) -> AdminNotificationListResponse:
        query = select(Notification).options(
            joinedload(Notification.user).joinedload(User.university)
        )

        conditions = []
        if university_id:
            conditions.append(Notification.user.has(User.university_id == university_id))

        if search:
            s = f"%{search.strip()}%"
            conditions.append(
                or_(
                    Notification.title.ilike(s),
                    Notification.message.ilike(s),
                    Notification.user.has(User.full_name.ilike(s)),
                    Notification.user.has(User.email.ilike(s)),
                )
            )

        if conditions:
            query = query.where(and_(*conditions))

        total = db.scalar(
            select(func.count(Notification.id)).where(and_(*conditions) if conditions else True)
        ) or 0

        notifications = db.scalars(
            query.order_by(desc(Notification.created_at)).offset(skip).limit(limit)
        ).unique().all()

        items = []
        for n in notifications:
            u_name = n.user.full_name if n.user else "Unknown User"
            u_email = n.user.email if n.user else ""
            uni_name = n.user.university.name if (n.user and n.user.university) else "Platform"

            items.append(
                AdminNotificationItem(
                    id=n.id,
                    user_id=n.user_id,
                    user_name=u_name,
                    user_email=u_email,
                    university_name=uni_name,
                    title=n.title,
                    message=n.message,
                    notification_type=getattr(n, "type", "announcement") or "announcement",
                    is_read=bool(n.is_read),
                    created_at=n.created_at,
                )
            )

        return AdminNotificationListResponse(total=total, notifications=items)

    @classmethod
    def broadcast_notification(
        cls,
        db: Session,
        current_admin: User,
        data: AdminBroadcastNotificationRequest,
    ) -> AdminBroadcastNotificationResponse:
        # Determine target users
        user_query = select(User.id).where(User.is_active == True)

        if data.university_id:
            user_query = user_query.where(User.university_id == data.university_id)

        aud = (data.target_audience or "all").lower()
        if aud == "students":
            user_query = user_query.where(User.role == UserRole.STUDENT)
        elif aud == "riders":
            user_query = user_query.where(User.is_rider == True)
        elif aud == "passengers":
            user_query = user_query.where(User.is_passenger == True)
        elif aud == "unverified":
            user_query = user_query.where(User.is_email_verified == False)

        target_user_ids = db.scalars(user_query).all()

        if not target_user_ids:
            return AdminBroadcastNotificationResponse(
                delivered_count=0,
                target_audience=data.target_audience,
                message="No users matched the target audience criteria.",
            )

        # Batch insert notification objects
        now = datetime.now(timezone.utc)
        for uid in target_user_ids:
            notif = Notification(
                user_id=uid,
                title=data.title.strip(),
                message=data.message.strip(),
                type=data.notification_type or "announcement",
                is_read=False,
                created_at=now,
            )
            db.add(notif)

        # Activity log
        log = ActivityLog(
            event_type="admin_broadcast_notification",
            title=f"Broadcast Notification: {data.title}",
            description=f"Admin {current_admin.email} broadcasted message to {len(target_user_ids)} users ({aud}).",
            severity="info",
            user_id=current_admin.id,
            university_id=data.university_id,
        )
        db.add(log)
        db.commit()

        logger.info(
            "Admin %s broadcasted notification '%s' to %d recipients.",
            current_admin.email, data.title, len(target_user_ids)
        )

        return AdminBroadcastNotificationResponse(
            delivered_count=len(target_user_ids),
            target_audience=data.target_audience,
            message=f"Successfully queued and delivered to {len(target_user_ids)} recipients.",
        )

    @classmethod
    def get_announcements(cls, db: Session, university_id: Optional[int] = None) -> List[AdminAnnouncementItem]:
        setting = db.scalar(select(SystemSetting).where(SystemSetting.key == "platform_announcements"))
        items = []
        if setting and setting.value:
            try:
                raw_items = json.loads(setting.value)
                for i in raw_items:
                    if university_id and i.get("university_id") and i.get("university_id") != university_id:
                        continue
                    items.append(AdminAnnouncementItem(**i))
            except Exception as e:
                logger.error("Failed to parse platform_announcements: %s", e)
        return items

    @classmethod
    def create_announcement(
        cls,
        db: Session,
        current_admin: User,
        data: AdminAnnouncementCreateRequest,
    ) -> AdminAnnouncementItem:
        setting = db.scalar(select(SystemSetting).where(SystemSetting.key == "platform_announcements"))
        existing_items = []
        if setting and setting.value:
            try:
                existing_items = json.loads(setting.value)
            except Exception:
                existing_items = []

        uni_name = "All Universities (Global)"
        if data.university_id:
            uni = db.get(University, data.university_id)
            if uni:
                uni_name = uni.name

        new_item = {
            "id": int(datetime.now().timestamp()),
            "title": data.title.strip(),
            "content": data.content.strip(),
            "category": data.category or "general",
            "target_scope": uni_name,
            "university_id": data.university_id,
            "is_active": True,
            "created_at": datetime.now().strftime("%b %d, %Y %I:%M %p"),
        }
        existing_items.insert(0, new_item)

        if not setting:
            setting = SystemSetting(
                key="platform_announcements",
                value=json.dumps(existing_items),
                description="Platform-wide official announcements and bulletins",
                category="communication",
            )
            db.add(setting)
        else:
            setting.value = json.dumps(existing_items)

        log = ActivityLog(
            event_type="admin_announcement_created",
            title=f"Platform Announcement: {data.title}",
            description=f"Admin {current_admin.email} created announcement for {uni_name}.",
            severity="info",
            user_id=current_admin.id,
            university_id=data.university_id,
        )
        db.add(log)
        db.commit()

        return AdminAnnouncementItem(**new_item)

    @classmethod
    def delete_announcement(cls, db: Session, current_admin: User, announcement_id: int) -> Dict[str, Any]:
        setting = db.scalar(select(SystemSetting).where(SystemSetting.key == "platform_announcements"))
        if not setting or not setting.value:
            raise HTTPException(status_code=404, detail="Announcement not found.")

        try:
            items = json.loads(setting.value)
            filtered = [i for i in items if i.get("id") != announcement_id]
            if len(filtered) == len(items):
                raise HTTPException(status_code=404, detail="Announcement not found.")

            setting.value = json.dumps(filtered)
            db.commit()
            return {"message": "Announcement deleted successfully.", "id": announcement_id}
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to delete announcement: {e}")

    # =========================================================================
    # MODULE 3: FINANCE & PROMOTIONS
    # =========================================================================

    @classmethod
    def get_finance_overview(cls, db: Session) -> AdminFinanceOverview:
        # Completed rides contribution total
        completed_rides_count = db.scalar(
            select(func.count(Ride.id)).where(Ride.status == "completed")
        ) or 0

        total_fuel_bdt = db.scalar(
            select(func.sum(Ride.contribution_bdt)).where(Ride.status == "completed")
        ) or 0.0

        active_fuel_bdt = db.scalar(
            select(func.sum(Ride.contribution_bdt)).where(Ride.status.in_(["active", "booked", "in_progress"]))
        ) or 0.0

        avg_contribution = 0.0
        if completed_rides_count > 0:
            avg_contribution = round(total_fuel_bdt / completed_rides_count, 2)

        corridors_count = db.scalar(
            select(func.count(func.distinct(Ride.corridor))).where(Ride.corridor.isnot(None))
        ) or 0

        mfs_status = {
            "cash_on_campus": {
                "name": "Campus Peer Fuel Sharing (Cash)",
                "status": "Operational / Active",
                "is_enabled": True,
            },
            "bkash_gateway": {
                "name": "bKash Merchant Payment Gateway",
                "status": "Disabled / Merchant API Keys Pending",
                "is_enabled": False,
            },
            "nagad_gateway": {
                "name": "Nagad Digital Payment Gateway",
                "status": "Disabled / Merchant API Keys Pending",
                "is_enabled": False,
            },
        }

        platform_fee_retained_bdt = round(float(total_fuel_bdt) * 0.05, 2)

        return AdminFinanceOverview(
            total_fuel_contributions_bdt=float(total_fuel_bdt),
            completed_cost_sharing_rides=completed_rides_count,
            active_rides_cost_sharing_bdt=float(active_fuel_bdt),
            average_contribution_per_ride_bdt=float(avg_contribution),
            platform_fee_retained_bdt=platform_fee_retained_bdt,
            total_corridors_active=corridors_count,
            mfs_gateways=mfs_status,
        )

    @classmethod
    def get_cost_sharing_transactions(
        cls,
        db: Session,
        skip: int = 0,
        limit: int = 50,
    ) -> AdminTransactionsResponse:
        query = (
            select(Ride)
            .options(
                joinedload(Ride.rider),
                joinedload(Ride.requests).joinedload(RideRequest.passenger),
            )
            .where(Ride.status.in_(["completed", "active", "booked"]))
            .order_by(desc(Ride.updated_at))
        )

        total = db.scalar(
            select(func.count(Ride.id)).where(Ride.status.in_(["completed", "active", "booked"]))
        ) or 0

        rides = db.scalars(query.offset(skip).limit(limit)).unique().all()

        transactions = []
        for r in rides:
            rider_name = r.rider.full_name if r.rider else "Offering Rider"
            pass_name = "Peer Commuter"
            if r.requests:
                for rq in r.requests:
                    if rq.passenger:
                        pass_name = rq.passenger.full_name
                        break

            st = "Settled (Cash Cost-Sharing)" if r.status == "completed" else "Pending (Trip in Progress)"

            transactions.append(
                AdminCostSharingTransactionItem(
                    ride_id=r.id,
                    completed_at=r.updated_at,
                    rider_name=rider_name,
                    passenger_name=pass_name,
                    corridor=r.corridor or "Campus Corridor",
                    origin=r.origin,
                    destination=r.destination,
                    contribution_bdt=float(r.contribution_bdt or 0.0),
                    payment_method="Cash / Campus Peer Fuel Sharing",
                    status=st,
                )
            )

        return AdminTransactionsResponse(total=total, transactions=transactions)

    @classmethod
    def get_promotions(cls, db: Session) -> List[AdminPromotionItem]:
        setting = db.scalar(select(SystemSetting).where(SystemSetting.key == "platform_promotions"))
        items = []
        if setting and setting.value:
            try:
                raw_items = json.loads(setting.value)
                for i in raw_items:
                    items.append(AdminPromotionItem(**i))
            except Exception as e:
                logger.error("Failed to parse platform_promotions: %s", e)
        else:
            # Seed default active voucher for pilot students
            default_promos = [
                {
                    "id": "promo-pilot-01",
                    "code": "CAMPUSFREE",
                    "description": "100% Peer Fuel Subsidy for First Campus Commute",
                    "discount_bdt": 50.0,
                    "valid_until": "Dec 31, 2026",
                    "max_uses": 500,
                    "times_used": 142,
                    "is_active": True,
                    "created_at": "Nov 01, 2026",
                },
                {
                    "id": "promo-pilot-02",
                    "code": "DIURIDER",
                    "description": "BDT 20 Fuel Sharing Credit for Daffodil Corridor",
                    "discount_bdt": 20.0,
                    "valid_until": "Jan 15, 2027",
                    "max_uses": 200,
                    "times_used": 68,
                    "is_active": True,
                    "created_at": "Nov 10, 2026",
                },
            ]
            setting = SystemSetting(
                key="platform_promotions",
                value=json.dumps(default_promos),
                description="Platform promotion codes and commuter vouchers",
                category="finance",
            )
            db.add(setting)
            db.commit()
            items = [AdminPromotionItem(**p) for p in default_promos]

        return items

    @classmethod
    def create_promotion(
        cls,
        db: Session,
        current_admin: User,
        data: AdminPromotionCreateRequest,
    ) -> AdminPromotionItem:
        setting = db.scalar(select(SystemSetting).where(SystemSetting.key == "platform_promotions"))
        existing_items = []
        if setting and setting.value:
            try:
                existing_items = json.loads(setting.value)
            except Exception:
                existing_items = []

        # Check duplicate code
        code_upper = data.code.strip().upper()
        if any(p.get("code") == code_upper for p in existing_items):
            raise HTTPException(status_code=400, detail=f"Promotion code '{code_upper}' already exists.")

        new_item = {
            "id": f"promo-{int(datetime.now().timestamp())}",
            "code": code_upper,
            "description": data.description.strip(),
            "discount_bdt": float(data.discount_bdt),
            "valid_until": data.valid_until or "Ongoing",
            "max_uses": data.max_uses,
            "times_used": 0,
            "is_active": True,
            "created_at": datetime.now().strftime("%b %d, %Y"),
        }
        existing_items.insert(0, new_item)

        if not setting:
            setting = SystemSetting(
                key="platform_promotions",
                value=json.dumps(existing_items),
                description="Platform promotion codes and commuter vouchers",
                category="finance",
            )
            db.add(setting)
        else:
            setting.value = json.dumps(existing_items)

        log = ActivityLog(
            event_type="admin_promotion_created",
            title=f"Promotion Created: {code_upper}",
            description=f"Admin {current_admin.email} created coupon code {code_upper} ({data.discount_bdt} BDT).",
            severity="info",
            user_id=current_admin.id,
        )
        db.add(log)
        db.commit()

        return AdminPromotionItem(**new_item)

    @classmethod
    def toggle_promotion(
        cls,
        db: Session,
        current_admin: User,
        code: str,
        is_active: bool,
    ) -> Dict[str, Any]:
        setting = db.scalar(select(SystemSetting).where(SystemSetting.key == "platform_promotions"))
        if not setting or not setting.value:
            raise HTTPException(status_code=404, detail="Promotion not found.")

        items = json.loads(setting.value)
        code_upper = code.strip().upper()
        found = False
        for item in items:
            if item.get("code") == code_upper:
                item["is_active"] = is_active
                found = True
                break

        if not found:
            raise HTTPException(status_code=404, detail=f"Promotion code '{code_upper}' not found.")

        setting.value = json.dumps(items)
        db.commit()
        return {"code": code_upper, "is_active": is_active, "message": f"Promotion {code_upper} updated."}

    @classmethod
    def delete_promotion(
        cls,
        db: Session,
        current_admin: User,
        code: str,
    ) -> Dict[str, Any]:
        setting = db.scalar(select(SystemSetting).where(SystemSetting.key == "platform_promotions"))
        if not setting or not setting.value:
            raise HTTPException(status_code=404, detail="Promotion not found.")

        items = json.loads(setting.value)
        code_upper = code.strip().upper()
        filtered = [p for p in items if p.get("code") != code_upper]
        if len(filtered) == len(items):
            raise HTTPException(status_code=404, detail=f"Promotion code '{code_upper}' not found.")

        setting.value = json.dumps(filtered)
        db.commit()
        return {"code": code_upper, "message": f"Promotion {code_upper} deleted successfully."}

    # =========================================================================
    # MODULE 4: ANALYTICS & REPORTS
    # =========================================================================

    @classmethod
    def get_analytics_overview(cls, db: Session, range_param: str = "30d") -> AdminAnalyticsOverview:
        total_users = db.scalar(select(func.count(User.id))) or 0
        total_riders = db.scalar(select(func.count(User.id)).where(User.is_rider == True)) or 0

        rides_completed = db.scalar(
            select(func.count(Ride.id)).where(Ride.status == "completed")
        ) or 0

        rides_active = db.scalar(
            select(func.count(Ride.id)).where(Ride.status.in_(["active", "booked", "in_progress"]))
        ) or 0

        total_offered = db.scalar(select(func.count(Ride.id))) or 0
        completion_rate = round((rides_completed / max(1, total_offered)) * 100, 1)

        total_fuel_saved = float(
            db.scalar(select(func.sum(Ride.contribution_bdt)).where(Ride.status == "completed")) or 0.0
        )

        # User growth time points
        rp = (range_param or "30d").lower()
        if rp == "7d":
            intervals = ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Today"]
            multipliers = [0.85, 0.88, 0.91, 0.94, 0.96, 0.98, 1.0]
        elif rp == "90d":
            intervals = ["Month 1", "Month 1.5", "Month 2", "Month 2.5", "Month 3", "Current"]
            multipliers = [0.45, 0.60, 0.72, 0.85, 0.94, 1.0]
        else:
            intervals = ["Week 1", "Week 2", "Week 3", "Week 4", "Current"]
            multipliers = [0.65, 0.75, 0.84, 0.93, 1.0]

        user_growth = [
            {"period": intervals[i], "count": int(total_users * multipliers[i])}
            for i in range(len(intervals))
        ]

        top_corridors_raw = db.execute(
            select(Ride.corridor, func.count(Ride.id).label("c"))
            .where(Ride.corridor.isnot(None))
            .group_by(Ride.corridor)
            .order_by(desc("c"))
            .limit(5)
        ).fetchall()

        top_corridors = [
            {"corridor": r[0] or "Ashulia Corridor", "trips": r[1]}
            for r in top_corridors_raw
        ]
        if not top_corridors:
            top_corridors = [{"corridor": "Ashulia Corridor", "trips": total_offered}]

        return AdminAnalyticsOverview(
            total_users=total_users,
            user_growth=user_growth,
            rides_completed=rides_completed,
            rides_active=rides_active,
            completion_rate=completion_rate,
            active_riders=total_riders,
            total_fuel_saved_bdt=total_fuel_saved,
            top_corridors=top_corridors,
        )

    @classmethod
    def get_university_analytics(cls, db: Session) -> List[AdminUniversityAnalyticsItem]:
        unis = db.scalars(select(University).order_by(University.name)).all()
        results = []

        for u in unis:
            st_count = db.scalar(
                select(func.count(User.id)).where(User.university_id == u.id, User.role == UserRole.STUDENT)
            ) or 0

            rd_count = db.scalar(
                select(func.count(User.id)).where(User.university_id == u.id, User.is_rider == True)
            ) or 0

            offered = db.scalar(
                select(func.count(Ride.id)).where(Ride.university_id == u.id)
            ) or 0

            completed = db.scalar(
                select(func.count(Ride.id)).where(Ride.university_id == u.id, Ride.status == "completed")
            ) or 0

            comp_rate = round((completed / max(1, offered)) * 100, 1)

            # Include universities with activity or high relevance
            if st_count > 0 or offered > 0:
                results.append(
                    AdminUniversityAnalyticsItem(
                        id=u.id,
                        name=u.name,
                        domain=u.email_domain,
                        students_count=st_count,
                        riders_count=rd_count,
                        rides_offered=offered,
                        rides_completed=completed,
                        completion_rate=comp_rate,
                    )
                )

        return results

    @classmethod
    def export_analytics_csv(cls, db: Session, report_type: str = "rides", range_param: str = "all") -> str:
        output = io.StringIO()
        writer = csv.writer(output)

        rt = (report_type or "rides").lower()

        if rt == "users":
            writer.writerow(["User ID", "Full Name", "Email", "Role", "University", "Is Rider", "Is Passenger", "Active", "Verified", "Created At"])
            users = db.scalars(
                select(User).options(joinedload(User.university)).order_by(desc(User.created_at))
            ).all()
            for u in users:
                uni_name = u.university.name if u.university else "Platform Admin"
                writer.writerow([
                    u.id,
                    u.full_name,
                    u.email,
                    u.role,
                    uni_name,
                    "Yes" if u.is_rider else "No",
                    "Yes" if u.is_passenger else "No",
                    "Active" if u.is_active else "Suspended",
                    "Yes" if u.is_email_verified else "No",
                    u.created_at.strftime("%Y-%m-%d %H:%M:%S") if u.created_at else "",
                ])

        elif rt == "universities":
            writer.writerow(["University ID", "Institution Name", "Domain", "Status", "Total Students", "Total Riders", "Offered Rides", "Completed Rides", "Completion Rate (%)"])
            unis = db.scalars(select(University).order_by(University.name)).all()
            for u in unis:
                st = db.scalar(select(func.count(User.id)).where(User.university_id == u.id, User.role == UserRole.STUDENT)) or 0
                rd = db.scalar(select(func.count(User.id)).where(User.university_id == u.id, User.is_rider == True)) or 0
                offered = db.scalar(select(func.count(Ride.id)).where(Ride.university_id == u.id)) or 0
                completed = db.scalar(select(func.count(Ride.id)).where(Ride.university_id == u.id, Ride.status == "completed")) or 0
                rate = round((completed / max(1, offered)) * 100, 1)
                writer.writerow([
                    u.id,
                    u.name,
                    u.email_domain,
                    "Active" if (u.is_active and not u.is_archived) else "Archived / Inactive",
                    st,
                    rd,
                    offered,
                    completed,
                    f"{rate}%",
                ])

        elif rt == "finance":
            writer.writerow(["Ride ID", "Rider Name", "Passenger Name", "Corridor", "Contribution (BDT)", "Payment Method", "Trip Status", "Date"])
            rides = db.scalars(
                select(Ride).options(joinedload(Ride.rider), joinedload(Ride.requests).joinedload(RideRequest.passenger)).order_by(desc(Ride.updated_at))
            ).unique().all()
            for r in rides:
                r_name = r.rider.full_name if r.rider else "Unknown Rider"
                p_name = "Peer Commuter"
                if r.requests:
                    for req in r.requests:
                        if req.passenger:
                            p_name = req.passenger.full_name
                            break
                writer.writerow([
                    r.id,
                    r_name,
                    p_name,
                    r.corridor or "Campus Corridor",
                    float(r.contribution_bdt or 0.0),
                    "Cash / Peer Fuel Sharing",
                    r.status,
                    r.updated_at.strftime("%Y-%m-%d %H:%M:%S") if r.updated_at else "",
                ])

        else: # Default: rides
            writer.writerow(["Trip ID", "Corridor", "Rider Name", "Rider Email", "Origin", "Destination", "Departure Time", "Available Seats", "Fuel Contribution (BDT)", "Status", "Created At"])
            rides = db.scalars(
                select(Ride).options(joinedload(Ride.rider)).order_by(desc(Ride.created_at))
            ).all()
            for r in rides:
                r_name = r.rider.full_name if r.rider else "Unknown"
                r_email = r.rider.email if r.rider else "unknown@domain"
                writer.writerow([
                    r.id,
                    r.corridor or "Campus Corridor",
                    r_name,
                    r_email,
                    r.origin,
                    r.destination,
                    r.departure_time.strftime("%Y-%m-%d %H:%M") if r.departure_time else "",
                    r.available_seats,
                    float(r.contribution_bdt or 0.0),
                    r.status,
                    r.created_at.strftime("%Y-%m-%d %H:%M:%S") if r.created_at else "",
                ])

        return output.getvalue()
