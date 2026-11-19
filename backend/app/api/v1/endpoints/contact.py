import logging
from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from sqlalchemy import select, desc

from app.api.deps import get_current_admin
from app.db.session import get_db
from app.models.user import User
from app.models.contact_message import ContactMessage
from app.models.activity_log import ActivityLog
from app.schemas.contact import ContactMessageCreate, ContactMessageResponse

logger = logging.getLogger("varsity_chaka.contact")
router = APIRouter()


@router.post("", response_model=ContactMessageResponse, status_code=status.HTTP_201_CREATED, summary="Submit Public Contact Form")
def submit_contact_message(
    req: ContactMessageCreate,
    db: Session = Depends(get_db),
):
    """
    Submits a contact inquiry from a student, campus visitor, or university faculty.
    Persists message to database and logs administrative telemetry.
    """
    msg = ContactMessage(
        name=req.name.strip(),
        email=req.email.strip().lower(),
        role=req.role.strip().lower(),
        subject=req.subject.strip(),
        message=req.message.strip(),
    )
    db.add(msg)

    # Telemetry log
    log = ActivityLog(
        event_type="contact_message_received",
        title=f"Contact Inquiry: {msg.subject[:50]}",
        description=f"Received contact submission from {msg.name} ({msg.email}) - Role: {msg.role}",
        severity="info",
    )
    db.add(log)
    db.commit()
    db.refresh(msg)

    logger.info(f"[CONTACT_SUBMITTED] ID: {msg.id} | From: {msg.email} | Subject: {msg.subject}")
    return msg


@router.get("", response_model=List[ContactMessageResponse], summary="List Contact Submissions (Admin Only)")
def list_contact_messages(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Returns all contact inquiries for super administrators."""
    messages = db.scalars(
        select(ContactMessage).order_by(desc(ContactMessage.created_at))
    ).all()
    return messages
