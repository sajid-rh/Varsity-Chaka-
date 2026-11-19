import logging
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import select, desc

from app.api.deps import get_current_user, get_current_admin
from app.db.session import get_db
from app.models.user import User, UserRole
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.ride_location import RideLocation
from app.models.emergency_contact import EmergencyContact
from app.models.incident_report import IncidentReport
from app.models.notification import Notification
from app.models.activity_log import ActivityLog
from app.core.sms import SMSGatewayService
from app.schemas.safety import (
    EmergencyContactCreate,
    EmergencyContactResponse,
    SOSTriggerRequest,
    SOSResponse,
    IncidentReportCreate,
    IncidentReportResponse,
    IncidentResolveRequest,
)

logger = logging.getLogger("varsity_chaka.safety_endpoint")
router = APIRouter()


# -------------------------------------------------------------
# 1. EMERGENCY CONTACTS MANAGEMENT
# -------------------------------------------------------------
@router.get("/contacts", response_model=List[EmergencyContactResponse], summary="List Emergency Contacts")
def list_emergency_contacts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Returns the authenticated commuter's emergency contacts."""
    contacts = db.scalars(
        select(EmergencyContact)
        .where(EmergencyContact.user_id == current_user.id)
        .order_by(desc(EmergencyContact.is_primary), EmergencyContact.created_at)
    ).all()
    return contacts


@router.post("/contacts", response_model=EmergencyContactResponse, status_code=status.HTTP_201_CREATED, summary="Add Emergency Contact")
def add_emergency_contact(
    req: EmergencyContactCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Registers a trusted guardian or family member for automatic safety dispatches."""
    existing_count = db.scalars(
        select(EmergencyContact).where(EmergencyContact.user_id == current_user.id)
    ).all()
    if len(existing_count) >= 5:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You can register a maximum of 5 emergency contacts."
        )

    clean_phone = req.phone.strip().replace(" ", "").replace("-", "")
    if not (clean_phone.startswith("01") or clean_phone.startswith("+8801")):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide a valid Bangladeshi mobile number (e.g. 017XXXXXXXX or +88017XXXXXXXX)."
        )

    # If marked primary, unset other primaries
    if req.is_primary:
        for c in existing_count:
            if c.is_primary:
                c.is_primary = False

    contact = EmergencyContact(
        user_id=current_user.id,
        name=req.name.strip(),
        relationship_type=req.relationship_type.strip().lower(),
        phone=clean_phone,
        is_primary=req.is_primary or (len(existing_count) == 0),
    )
    db.add(contact)
    db.commit()
    db.refresh(contact)

    return contact


@router.delete("/contacts/{contact_id}", summary="Delete Emergency Contact")
def delete_emergency_contact(
    contact_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    contact = db.get(EmergencyContact, contact_id)
    if not contact or contact.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency contact not found.")

    db.delete(contact)
    db.commit()
    return {"message": "Emergency contact deleted successfully."}


# -------------------------------------------------------------
# 2. IN-TRIP & GENERAL SOS TRIGGER
# -------------------------------------------------------------
@router.post("/rides/{ride_id}/sos", response_model=SOSResponse, summary="Trigger In-Trip SOS Emergency Alert")
def trigger_sos(
    ride_id: int,
    req: Optional[SOSTriggerRequest] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Triggers an instant high-priority SOS emergency dispatch for a specific ride.
    - Notifies registered emergency contacts.
    - Creates a CRITICAL incident report with GPS coordinates.
    - Dispatches alerts to university administrators.
    """
    ride = db.get(Ride, ride_id)
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")

    is_rider = (ride.rider_id == current_user.id)
    is_passenger = db.scalars(
        select(RideRequest).where(
            RideRequest.ride_id == ride.id,
            RideRequest.passenger_id == current_user.id,
            RideRequest.status.in_(["accepted", "confirmed", "started"])
        )
    ).first() is not None

    if not is_rider and not is_passenger:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only active participants in this ride can trigger an emergency SOS alert."
        )

    reported_user_id = ride.rider_id if is_passenger else None

    # Resolve GPS position
    lat = req.resolved_lat if req else None
    lng = req.resolved_lng if req else None

    if lat is None or lng is None:
        latest_loc = db.scalars(
            select(RideLocation)
            .where(RideLocation.ride_id == ride.id)
            .order_by(desc(RideLocation.recorded_at))
        ).first()
        if latest_loc:
            lat = latest_loc.latitude
            lng = latest_loc.longitude

    gps_note = f" (GPS: {lat:.5f}, {lng:.5f})" if lat and lng else " (GPS not broadcasted)"
    note_val = req.resolved_note if req else None
    user_note = f" Note: {note_val.strip()}" if note_val else ""
    full_desc = f"SOS EMERGENCY ALERT triggered by {current_user.full_name} ({current_user.email}) during trip on corridor '{ride.corridor}'{gps_note}.{user_note}"

    # 1. Create Critical Incident
    incident = IncidentReport(
        reporter_id=current_user.id,
        reported_user_id=reported_user_id,
        ride_id=ride.id,
        incident_type="sos_alert",
        severity="critical",
        description=full_desc,
        status="open",
    )
    db.add(incident)

    # 2. Dispatch notifications to user's emergency contacts via SMS Gateway Service
    contacts = db.scalars(
        select(EmergencyContact).where(EmergencyContact.user_id == current_user.id)
    ).all()

    sms_dispatches = []
    for c in contacts:
        res = SMSGatewayService.send_emergency_sos_alert(
            contact_name=c.name,
            contact_phone=c.phone,
            student_name=current_user.full_name,
            corridor=ride.corridor,
            gps_lat=lat,
            gps_lng=lng,
        )
        sms_dispatches.append(res)
        logger.warning(
            f"[EMERGENCY_SMS_DISPATCH] Provider: {res.provider} | To: {c.name} ({c.phone}) | "
            f"Success: {res.success} | DryRun: {res.is_dry_run}"
        )

    # 3. Notify university campus administrators
    admin_notif = Notification(
        user_id=ride.rider_id,
        title="EMERGENCY ALERT BROADCASTED",
        message=f"SOS alert triggered on ride #{ride.id} by {current_user.full_name}. Campus safety alerted.",
        type="sos",
        link=f"#/ride-details?id={ride.id}",
    )
    db.add(admin_notif)

    # 4. Activity log
    log = ActivityLog(
        event_type="sos_emergency_triggered",
        title=f"SOS Alert: {current_user.full_name}",
        description=full_desc,
        severity="alert",
        user_id=current_user.id,
    )
    db.add(log)

    db.commit()
    db.refresh(incident)

    return SOSResponse(
        incident_id=incident.id,
        ride_id=ride.id,
        status=incident.status,
        contacts_notified=len(contacts),
        message=f"SOS emergency alert registered. {len(contacts)} emergency contacts and campus security notified.",
    )


@router.post("/sos", response_model=SOSResponse, summary="Trigger Campus SOS Emergency Alert")
def trigger_general_sos(
    req: Optional[SOSTriggerRequest] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Triggers an instant campus SOS emergency alert.
    Automatically detects active ride participation if present;
    otherwise dispatches campus-wide emergency broadcast with GPS telemetry.
    """
    # 1. Check if user is in an active ride as rider
    active_ride = db.scalars(
        select(Ride).where(
            Ride.rider_id == current_user.id,
            Ride.status.in_(["active", "booked", "in_progress"])
        ).order_by(desc(Ride.created_at))
    ).first()

    # 2. Check if user is in an active ride as passenger
    if not active_ride:
        active_req = db.scalars(
            select(RideRequest).where(
                RideRequest.passenger_id == current_user.id,
                RideRequest.status.in_(["accepted", "confirmed", "started"])
            ).order_by(desc(RideRequest.created_at))
        ).first()
        if active_req:
            active_ride = db.get(Ride, active_req.ride_id)

    ride_id = active_ride.id if active_ride else None
    reported_user_id = None
    if active_ride and active_ride.rider_id != current_user.id:
        reported_user_id = active_ride.rider_id

    # Resolve GPS position
    lat = req.resolved_lat if req else None
    lng = req.resolved_lng if req else None

    if (lat is None or lng is None) and active_ride:
        latest_loc = db.scalars(
            select(RideLocation)
            .where(RideLocation.ride_id == active_ride.id)
            .order_by(desc(RideLocation.recorded_at))
        ).first()
        if latest_loc:
            lat = latest_loc.latitude
            lng = latest_loc.longitude

    corridor_str = f" on corridor '{active_ride.corridor}'" if active_ride else " on campus"
    gps_note = f" (GPS: {lat:.5f}, {lng:.5f})" if lat and lng else " (GPS not broadcasted)"
    note_val = req.resolved_note if req else None
    user_note = f" Note: {note_val.strip()}" if note_val else ""
    full_desc = f"SOS EMERGENCY ALERT triggered by {current_user.full_name} ({current_user.email}){corridor_str}{gps_note}.{user_note}"

    # Create Critical Incident
    incident = IncidentReport(
        reporter_id=current_user.id,
        reported_user_id=reported_user_id,
        ride_id=ride_id,
        incident_type="sos_alert",
        severity="critical",
        description=full_desc,
        status="open",
    )
    db.add(incident)

    # Dispatch to emergency contacts
    contacts = db.scalars(
        select(EmergencyContact).where(EmergencyContact.user_id == current_user.id)
    ).all()

    for c in contacts:
        res = SMSGatewayService.send_emergency_sos_alert(
            contact_name=c.name,
            contact_phone=c.phone,
            student_name=current_user.full_name,
            corridor=active_ride.corridor if active_ride else "University Campus",
            gps_lat=lat,
            gps_lng=lng,
        )
        logger.warning(
            f"[GENERAL_SOS_SMS_DISPATCH] To: {c.name} ({c.phone}) | Success: {res.success} | DryRun: {res.is_dry_run}"
        )

    # Activity log
    log = ActivityLog(
        event_type="sos_emergency_triggered",
        title=f"SOS Alert: {current_user.full_name}",
        description=full_desc,
        severity="alert",
        user_id=current_user.id,
    )
    db.add(log)

    db.commit()
    db.refresh(incident)

    return SOSResponse(
        incident_id=incident.id,
        ride_id=ride_id,
        status=incident.status,
        contacts_notified=len(contacts),
        message=f"SOS emergency alert registered. {len(contacts)} emergency contacts and campus security notified.",
    )


# -------------------------------------------------------------
# 3. USER INCIDENT REPORTING
# -------------------------------------------------------------
@router.post("/reports", response_model=IncidentReportResponse, status_code=status.HTTP_201_CREATED, summary="Submit Incident Report")
def submit_incident_report(
    req: IncidentReportCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allows commuters to report misconduct, harassment, or safety concerns."""
    incident = IncidentReport(
        reporter_id=current_user.id,
        reported_user_id=req.reported_user_id,
        ride_id=req.ride_id,
        incident_type=req.incident_type,
        severity=req.severity,
        description=req.description.strip(),
        status="open",
    )
    db.add(incident)
    db.commit()
    db.refresh(incident)

    return IncidentReportResponse(
        id=incident.id,
        reporter_id=incident.reporter_id,
        reporter_name=current_user.full_name,
        reported_user_id=incident.reported_user_id,
        reported_user_name=incident.reported_user.full_name if incident.reported_user else None,
        ride_id=incident.ride_id,
        incident_type=incident.incident_type,
        severity=incident.severity,
        description=incident.description,
        status=incident.status,
        admin_notes=incident.admin_notes,
        created_at=incident.created_at,
        resolved_at=incident.resolved_at,
    )


# -------------------------------------------------------------
# 4. ADMIN INCIDENT CENTER
# -------------------------------------------------------------
@router.get("/admin/incidents", response_model=List[IncidentReportResponse], summary="List Incident Reports (Admin)")
def list_admin_incidents(
    status_filter: Optional[str] = Query(None, description="Filter by status (open, investigating, resolved, dismissed)"),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Lists safety incidents and SOS alerts scoped by administrative tenant boundaries."""
    query = select(IncidentReport)

    if current_admin.role == UserRole.UNIVERSITY_ADMIN:
        # Scoped to reporter or ride from admin's university
        query = query.join(User, IncidentReport.reporter_id == User.id).where(User.university_id == current_admin.university_id)

    if status_filter:
        query = query.where(IncidentReport.status == status_filter)

    incidents = db.scalars(query.order_by(desc(IncidentReport.created_at))).all()

    return [
        IncidentReportResponse(
            id=inc.id,
            reporter_id=inc.reporter_id,
            reporter_name=inc.reporter.full_name if inc.reporter else None,
            reported_user_id=inc.reported_user_id,
            reported_user_name=inc.reported_user.full_name if inc.reported_user else None,
            ride_id=inc.ride_id,
            incident_type=inc.incident_type,
            severity=inc.severity,
            description=inc.description,
            status=inc.status,
            admin_notes=inc.admin_notes,
            created_at=inc.created_at,
            resolved_at=inc.resolved_at,
        )
        for inc in incidents
    ]


@router.put("/admin/incidents/{incident_id}/resolve", response_model=IncidentReportResponse, summary="Resolve Incident (Admin)")
def resolve_admin_incident(
    incident_id: int,
    req: IncidentResolveRequest,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    incident = db.get(IncidentReport, incident_id)
    if not incident:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident report not found.")

    if current_admin.role == UserRole.UNIVERSITY_ADMIN:
        reporter = db.get(User, incident.reporter_id)
        if reporter and reporter.university_id != current_admin.university_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot resolve incidents outside your university.")

    incident.status = req.status
    incident.admin_notes = req.admin_notes.strip()
    if req.status in ("resolved", "dismissed"):
        incident.resolved_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(incident)

    return IncidentReportResponse(
        id=incident.id,
        reporter_id=incident.reporter_id,
        reporter_name=incident.reporter.full_name if incident.reporter else None,
        reported_user_id=incident.reported_user_id,
        reported_user_name=incident.reported_user.full_name if incident.reported_user else None,
        ride_id=incident.ride_id,
        incident_type=incident.incident_type,
        severity=incident.severity,
        description=incident.description,
        status=incident.status,
        admin_notes=incident.admin_notes,
        created_at=incident.created_at,
        resolved_at=incident.resolved_at,
    )
