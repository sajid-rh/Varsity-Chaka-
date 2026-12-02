import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select, desc

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.models.notification import Notification
from app.schemas.notification import NotificationResponse
from app.schemas.common import MessageResponse

logger = logging.getLogger("varsity_chaka.notifications_endpoint")
router = APIRouter()


@router.get("", response_model=List[NotificationResponse], summary="Get Notifications")
def get_user_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Fetches user notifications sorted from newest to oldest."""
    notifs = db.scalars(
        select(Notification)
        .where(Notification.user_id == current_user.id)
        .order_by(desc(Notification.created_at), desc(Notification.id))
        .limit(50)
    ).all()
    return notifs


@router.post("/{notif_id}/read", response_model=NotificationResponse, summary="Mark Notification Read")
def mark_notification_read(
    notif_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Marks a single notification as read."""
    notif = db.get(Notification, notif_id)
    if not notif or notif.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found.")

    notif.is_read = True
    db.commit()
    db.refresh(notif)
    return notif


@router.post("/read-all", response_model=MessageResponse, summary="Mark All Notifications Read")
def mark_all_notifications_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Marks all notifications for current user as read."""
    notifs = db.scalars(
        select(Notification).where(
            Notification.user_id == current_user.id,
            Notification.is_read == False
        )
    ).all()
    for n in notifs:
        n.is_read = True
    db.commit()
    return MessageResponse(message="All notifications marked as read.")


@router.delete("/{notif_id}", response_model=MessageResponse, summary="Delete Notification")
def delete_notification(
    notif_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Deletes a single notification for the authenticated user."""
    notif = db.get(Notification, notif_id)
    if not notif or notif.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found.")

    db.delete(notif)
    db.commit()
    return MessageResponse(message="Notification deleted successfully.")


@router.delete("", response_model=MessageResponse, summary="Clear Read Notifications")
def clear_read_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Deletes all read notifications for current user."""
    read_notifs = db.scalars(
        select(Notification).where(
            Notification.user_id == current_user.id,
            Notification.is_read == True
        )
    ).all()
    count = len(read_notifs)
    for n in read_notifs:
        db.delete(n)
    db.commit()
    return MessageResponse(message=f"Cleared {count} read notifications.")

