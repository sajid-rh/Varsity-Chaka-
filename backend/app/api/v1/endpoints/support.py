import logging
import random
from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import select, desc

from app.api.deps import get_current_user, get_current_admin
from app.db.session import get_db
from app.models.user import User
from app.models.support_ticket import SupportTicket
from app.models.notification import Notification
from app.models.activity_log import ActivityLog
from app.schemas.support import SupportTicketCreate, SupportTicketResponse

logger = logging.getLogger("varsity_chaka.support")
router = APIRouter()


class SupportTicketRespondRequest(BaseModel):
    response: str = Field(..., min_length=2, max_length=2000)
    status: Optional[str] = Field("resolved", max_length=20)


@router.post("/tickets", response_model=SupportTicketResponse, status_code=status.HTTP_201_CREATED, summary="Create Support Ticket")
def create_support_ticket(
    req: SupportTicketCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Creates a persistent support ticket for commuter assistance.
    """
    ticket_num = f"VC-{datetime.now(timezone.utc).year}-{random.randint(1000, 9999)}"

    ticket = SupportTicket(
        user_id=current_user.id,
        ticket_number=ticket_num,
        category=req.category.strip().lower(),
        subject=req.subject.strip(),
        description=req.description.strip(),
        status="open",
    )
    db.add(ticket)

    # Activity log
    log = ActivityLog(
        event_type="support_ticket_created",
        title=f"Support Ticket: {ticket_num}",
        description=f"{current_user.full_name} submitted inquiry [{ticket.category}]: {ticket.subject}",
        severity="info",
        user_id=current_user.id,
    )
    db.add(log)

    db.commit()
    db.refresh(ticket)

    logger.info(f"[SUPPORT_TICKET_CREATED] User: {current_user.email} | Ticket: {ticket.ticket_number}")
    return ticket


@router.get("/tickets/my", response_model=List[SupportTicketResponse], summary="List Current User's Support Tickets")
def list_my_support_tickets(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Returns all support tickets submitted by authenticated commuter."""
    tickets = db.scalars(
        select(SupportTicket)
        .where(SupportTicket.user_id == current_user.id)
        .order_by(desc(SupportTicket.created_at))
    ).all()
    return tickets


@router.get("/tickets", response_model=List[SupportTicketResponse], summary="List All Support Tickets (Admin Only)")
def list_all_support_tickets(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Returns all support inquiries across campus for administrative review."""
    tickets = db.scalars(
        select(SupportTicket).order_by(desc(SupportTicket.created_at))
    ).all()
    return tickets


@router.patch("/tickets/{ticket_id}/respond", response_model=SupportTicketResponse, summary="Respond to Support Ticket (Admin Only)")
def respond_support_ticket(
    ticket_id: int,
    req: SupportTicketRespondRequest,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Allows administrators to resolve and provide feedback on a student support inquiry."""
    ticket = db.get(SupportTicket, ticket_id)
    if not ticket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Support ticket not found.")

    ticket.admin_response = req.response.strip()
    ticket.status = req.status or "resolved"

    # Notify student
    notif = Notification(
        user_id=ticket.user_id,
        title=f"Support Update: Ticket {ticket.ticket_number}",
        message=f"Campus support desk responded to your inquiry: {req.response[:120]}...",
        type="support",
        link="#/messages-support",
    )
    db.add(notif)
    db.commit()
    db.refresh(ticket)

    return ticket
