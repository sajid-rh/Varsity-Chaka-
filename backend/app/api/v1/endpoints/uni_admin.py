from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
import uuid
from fastapi import APIRouter, Depends, Query, status, HTTPException, Body
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.api.deps import get_current_admin
from app.core.security import get_password_hash
from app.db.session import get_db
from app.models.user import User, UserRole
from app.models.university import University
from app.models.university_billing import UniversityBilling
from app.schemas.uni_admin import (
    UniDashboardResponse,
    UniUserCreate,
    UniUserItem,
    UniRiderItem,
    UniRideItem,
    UniCampusOverview,
    UniCampusUpdate,
    UniAnnouncementCreate,
    UniAnnouncementItem,
    UniSafetyIncidentItem,
    UniSafetyResolveRequest,
    UniSettingsData,
    UniSettingsUpdate,
)
from app.services.uni_admin_service import UniAdminService

router = APIRouter()


@router.get(
    "/dashboard",
    response_model=UniDashboardResponse,
    summary="University Command Center Overview Metrics",
    description="Returns aggregate real-time metrics strictly scoped to the authenticated administrator's university tenant.",
)
def get_uni_dashboard(
    current_admin: User = Depends(get_current_admin),
    university_id: Optional[int] = Query(None, description="Optional tenant ID (Super Admins only)"),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_dashboard(db, current_admin, uni_id_param=university_id)


@router.get(
    "/users",
    response_model=List[UniUserItem],
    summary="List University Users & Students",
    description="Returns users belonging strictly to the administrator's university tenant.",
)
def list_uni_users(
    role: Optional[str] = Query(None, description="Filter by role: student, rider, passenger"),
    search: Optional[str] = Query(None, description="Search by name, email, student ID"),
    status: Optional[str] = Query(None, description="Filter by status: active, suspended, verified, pending"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    university_id: Optional[int] = Query(None),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_users(
        db,
        current_admin=current_admin,
        role=role,
        search=search,
        status_filter=status,
        skip=skip,
        limit=limit,
        uni_id_param=university_id,
    )


@router.post(
    "/users",
    response_model=UniUserItem,
    status_code=status.HTTP_201_CREATED,
    summary="Provision New University User",
    description="Creates a new student or commuter record strictly partitioned to the administrator's university.",
)
def create_uni_user(
    user_in: UniUserCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.create_user(db, current_admin=current_admin, user_in=user_in)


@router.patch(
    "/users/{user_id}/status",
    response_model=UniUserItem,
    summary="Activate / Suspend University User",
    description="Toggles the active state of a user within the administrator's tenant.",
)
def update_uni_user_status(
    user_id: int,
    is_active: bool = Query(..., description="Target active status"),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.update_user_status(db, current_admin=current_admin, user_id=user_id, is_active=is_active)


@router.get(
    "/riders",
    response_model=List[UniRiderItem],
    summary="List University Riders & Applications",
    description="Lists campus riders and their verification status for the administrator's tenant.",
)
def list_uni_riders(
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None, description="unverified, pending, approved, rejected"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_riders(
        db,
        current_admin=current_admin,
        search=search,
        status_filter=status,
        skip=skip,
        limit=limit,
    )


@router.post(
    "/riders/{user_id}/verify",
    summary="Approve Campus Rider Application",
    description="Approves a rider's verification and their registered motorcycles.",
)
def verify_rider(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.verify_rider(db, current_admin=current_admin, user_id=user_id)


@router.post(
    "/riders/{user_id}/reject",
    summary="Reject Campus Rider Application",
    description="Rejects a rider's application with a required reason.",
)
def reject_rider(
    user_id: int,
    reason: str = Query("License document unreadable or mismatched credentials", min_length=3),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.reject_rider(db, current_admin=current_admin, user_id=user_id, reason=reason)


@router.get(
    "/rides",
    response_model=List[UniRideItem],
    summary="List University Rides",
    description="Returns live, upcoming, completed, or cancelled rides belonging to the university tenant.",
)
def list_uni_rides(
    status: Optional[str] = Query(None, description="active, booked, in_progress, completed, cancelled"),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_rides(
        db,
        current_admin=current_admin,
        status_filter=status,
        search=search,
        skip=skip,
        limit=limit,
    )


@router.get(
    "/campus",
    response_model=UniCampusOverview,
    summary="Campus Locations & Corridors",
    description="Returns campus locations, academic corridors, and operational routes for this university.",
)
def get_campus_overview(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_campus_overview(db, current_admin=current_admin)


@router.patch(
    "/campus/profile",
    summary="Update University Campus Branding",
    description="Allows University Administrator to customize branding colors and logo.",
)
def update_campus_profile(
    update_in: UniCampusUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.update_campus_profile(db, current_admin=current_admin, update_in=update_in)


@router.get(
    "/safety",
    response_model=List[UniSafetyIncidentItem],
    summary="University Safety & Incident Reports",
    description="Returns incident reports and safety disputes concerning commuters of this university.",
)
def list_safety_incidents(
    status: Optional[str] = Query(None, description="open, investigating, resolved, dismissed"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_safety_incidents(
        db,
        current_admin=current_admin,
        status_filter=status,
        skip=skip,
        limit=limit,
    )


@router.post(
    "/safety/{incident_id}/resolve",
    summary="Resolve University Safety Incident",
    description="Marks a safety report as resolved with administrator resolution notes.",
)
def resolve_safety_incident(
    incident_id: int,
    resolve_in: UniSafetyResolveRequest,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.resolve_incident(
        db,
        current_admin=current_admin,
        incident_id=incident_id,
        admin_notes=resolve_in.admin_notes,
    )


@router.get(
    "/announcements",
    response_model=List[UniAnnouncementItem],
    summary="List University Announcements",
    description="Returns active campus broadcasts and shuttle announcements for this university.",
)
def list_announcements(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_announcements(db, current_admin=current_admin)


@router.post(
    "/announcements",
    response_model=UniAnnouncementItem,
    status_code=status.HTTP_201_CREATED,
    summary="Broadcast University Announcement",
    description="Publishes a new campus-wide bulletin or safety notice.",
)
def create_announcement(
    ann_in: UniAnnouncementCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.create_announcement(db, current_admin=current_admin, data=ann_in)


@router.get(
    "/settings",
    response_model=UniSettingsData,
    summary="Get University Tenant Settings",
    description="Retrieves university-specific operational parameters, ride boundaries, and security rules.",
)
def get_uni_settings(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.get_settings(db, current_admin=current_admin)


@router.put(
    "/settings",
    response_model=UniSettingsData,
    summary="Update University Tenant Settings",
    description="Updates permitted university operational settings.",
)
def update_uni_settings(
    settings_in: UniSettingsUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    return UniAdminService.update_settings(db, current_admin=current_admin, update_in=settings_in)


@router.get(
    "/billing",
    summary="List Current University SaaS Subscription Invoices",
)
def list_uni_billing(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    uni_id = current_admin.university_id
    if not uni_id:
        return {"invoices": [], "total_paid_bdt": 0.0, "total_pending_bdt": 0.0}

    rows = db.scalars(
        select(UniversityBilling)
        .where(UniversityBilling.university_id == uni_id)
        .order_by(UniversityBilling.created_at.desc())
    ).all()

    return {
        "total_paid_bdt": sum(r.amount_bdt for r in rows if r.status == "Paid"),
        "total_pending_bdt": sum(r.amount_bdt for r in rows if r.status in ("Pending", "Overdue")),
        "invoices": [
            {
                "id": r.id,
                "invoice_no": r.invoice_no,
                "plan_name": r.plan_name,
                "billing_cycle": r.billing_cycle,
                "amount_bdt": r.amount_bdt,
                "status": r.status,
                "payment_method": r.payment_method or "Bank Transfer",
                "notes": r.notes or "",
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in rows
        ],
    }


@router.post(
    "/billing/subscribe",
    status_code=status.HTTP_201_CREATED,
    summary="Submit University SaaS Subscription Payment",
)
def submit_uni_subscription_payment(
    payload: Dict[str, Any] = Body(...),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    uni_id = current_admin.university_id
    if not uni_id:
        raise HTTPException(status_code=400, detail="No university assigned to this administrator.")
    uni = db.get(University, uni_id)
    if not uni:
        raise HTTPException(status_code=404, detail="University not found.")

    plan_name = str(payload.get("plan_name") or "Standard").strip()
    billing_cycle = str(payload.get("billing_cycle") or "Monthly").strip()
    plan_prices = {
        ("Starter", "Monthly"): 10000.0,
        ("Starter", "Yearly"): 100000.0,
        ("Standard", "Monthly"): 15000.0,
        ("Standard", "Yearly"): 150000.0,
        ("Enterprise", "Monthly"): 25000.0,
        ("Enterprise", "Yearly"): 150000.0,
    }
    amount_bdt = float(plan_prices.get((plan_name, billing_cycle), payload.get("amount_bdt") or 15000.0))
    payment_method = str(payload.get("payment_method") or "bKash Merchant").strip()
    trx_ref = str(payload.get("transaction_ref") or "").strip()
    notes = f"TrxID/Ref: {trx_ref}" if trx_ref else "Submitted by University Admin"

    now_utc = datetime.now(timezone.utc)
    slug_code = (uni.slug or "UNI").upper()[:6]
    inv_no = f"INV-{slug_code}-{now_utc.strftime('%y%m')}-{uuid.uuid4().hex[:4].upper()}"

    record = UniversityBilling(
        university_id=uni.id,
        invoice_no=inv_no,
        plan_name=plan_name,
        billing_cycle=billing_cycle,
        amount_bdt=amount_bdt,
        status="Pending",
        payment_method=payment_method,
        notes=notes,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return {"id": record.id, "invoice_no": record.invoice_no, "status": record.status, "amount_bdt": record.amount_bdt}


@router.patch(
    "/users/{user_id}",
    summary="Edit University User Details",
)
def update_uni_user(
    user_id: int,
    payload: Dict[str, Any] = Body(...),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    target = db.get(User, user_id)
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if current_admin.role != UserRole.SUPER_ADMIN and target.university_id != current_admin.university_id:
        raise HTTPException(status_code=403, detail="Cannot edit users outside your university")

    if "full_name" in payload and payload["full_name"] is not None:
        target.full_name = str(payload["full_name"]).strip()
    if "username" in payload and payload["username"]:
        new_uname = str(payload["username"]).strip()
        if new_uname != target.username:
            existing_u = db.scalar(select(User).where(User.username == new_uname, User.id != target.id))
            if existing_u:
                raise HTTPException(status_code=400, detail="Username is already taken")
            target.username = new_uname
    if "email" in payload and payload["email"] is not None:
        target.email = str(payload["email"]).strip()
    if "student_id" in payload and payload["student_id"] is not None:
        target.student_id = str(payload["student_id"]).strip()
    if "phone_number" in payload and payload["phone_number"] is not None:
        target.phone = str(payload["phone_number"]).strip()
    if payload.get("new_password"):
        pw = str(payload["new_password"])
        if len(pw) < 6:
            raise HTTPException(status_code=400, detail="New password must be at least 6 characters")
        target.password_hash = get_password_hash(pw)

    db.commit()
    db.refresh(target)
    return {
        "id": target.id,
        "full_name": target.full_name,
        "username": target.username,
        "email": target.email,
        "student_id": target.student_id,
        "phone": target.phone,
        "phone_number": target.phone,
        "is_active": target.is_active,
    }


@router.delete(
    "/users/{user_id}",
    summary="Remove University User",
)
def delete_uni_user(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    target = db.get(User, user_id)
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if target.id == current_admin.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    if current_admin.role != UserRole.SUPER_ADMIN:
        if target.university_id != current_admin.university_id or target.role == UserRole.SUPER_ADMIN:
            raise HTTPException(status_code=403, detail="Cannot remove this user")

    db.delete(target)
    db.commit()
    return {"deleted": True, "id": user_id}
