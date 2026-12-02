from datetime import datetime, timedelta, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import select, or_, and_, func

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import User, UserRole
from app.models.university import University
from app.models.direct_message import DirectMessage

router = APIRouter()


class SendMessageBody(BaseModel):
    recipient_id: int
    content: str = Field(..., min_length=1, max_length=2000)


def _ensure_table_and_seed(db: Session) -> None:
    """Create direct_messages table if needed and seed demo chats for existing accounts."""
    DirectMessage.__table__.create(bind=db.get_bind(), checkfirst=True)
    existing_count = db.scalar(select(func.count(DirectMessage.id))) or 0
    if existing_count > 0:
        return

    users = db.scalars(
        select(User).where(
            User.is_active == True,
            User.role == UserRole.STUDENT,
        ).order_by(User.id.asc())
    ).all()

    if len(users) < 2:
        return

    def find_user(keyword: str) -> Optional[User]:
        kw = keyword.lower()
        for u in users:
            if kw in (u.full_name or "").lower() or kw in (u.email or "").lower():
                return u
        return None

    saidu = find_user("saidur")
    sindid = find_user("sindid")
    anik = find_user("anik")
    kamrul = find_user("kamrul")
    sakib = find_user("sakib")

    now = datetime.now(timezone.utc)
    demo_rows = []

    def add_msg(sender: Optional[User], recipient: Optional[User], text: str, mins_ago: int, read: bool = True):
        if not sender or not recipient or sender.id == recipient.id:
            return
        demo_rows.append(
            DirectMessage(
                sender_id=sender.id,
                recipient_id=recipient.id,
                content=text,
                is_read=read,
                created_at=now - timedelta(minutes=mins_ago),
            )
        )

    # Conversation 1: Sindid (Passenger) <-> MD SAIDUR RAHAMAN (Rider)
    if sindid and saidu:
        add_msg(saidu, sindid, "Assalamu Alaikum! I am heading to DIU Ashulia campus in 10 mins.", 45, True)
        add_msg(saidu, sindid, "[LOCATION:23.8767,90.3204|DIU Smart City Main Gate (ETA: 5 min)]", 42, True)
        add_msg(sindid, saidu, "Walaikum Assalam! Waiting near the main gate.", 38, True)
        add_msg(saidu, sindid, "Great, I have an extra helmet ready for you.", 30, True)
        add_msg(sindid, saidu, "Thanks bhai, see you in 5 minutes!", 12, False)

    # Conversation 2: Sindid (Passenger) <-> Kamrul (Rider)
    if sindid and kamrul:
        add_msg(kamrul, sindid, "Hey Sindid, my Uttara -> DIU ride is confirmed for tomorrow 8:30 AM.", 120, True)
        add_msg(sindid, kamrul, "Awesome! Pickup at House Building bus stop?", 115, True)
        add_msg(kamrul, sindid, "Yes, House Building. I will ping you 10 mins before.", 95, False)

    # Conversation 3: Sindid (Passenger) <-> Anik (Rider)
    if sindid and anik:
        add_msg(anik, sindid, "Ride request accepted! Let me know your exact pickup gate.", 210, True)
        add_msg(sindid, anik, "Daffodil Smart City Gate 2 please.", 200, True)

    # Conversation 4: MD SAIDUR RAHAMAN (Rider) <-> Kamrul (Rider) & Anik (Rider)
    if saidu and kamrul:
        add_msg(kamrul, saidu, "Bro, how is the traffic on Ashulia road today?", 75, True)
        add_msg(saidu, kamrul, "Smooth near Birulia bridge, a bit slow at Bazaar.", 68, True)

    if saidu and anik:
        add_msg(anik, saidu, "Are you doing the 4 PM return trip to Uttara?", 150, True)
        add_msg(saidu, anik, "Yes! Leaving Knowledge Tower at 4:10 PM.", 140, False)

    if sakib and saidu:
        add_msg(sakib, saidu, "Hi, is a seat still available for Savar -> DIU?", 55, False)

    if demo_rows:
        db.add_all(demo_rows)
        db.commit()


def _serialize_peer(u: User, uni_map: dict) -> dict:
    uni = uni_map.get(u.university_id)
    uni_code = uni.slug.upper() if uni and getattr(uni, "slug", None) else "DIU"
    is_rider = bool(u.is_rider)
    raw_photo = u.profile_photo.strip() if isinstance(u.profile_photo, str) else u.profile_photo
    return {
        "user_id": u.id,
        "full_name": u.full_name or "Student",
        "email": u.email,
        "phone": u.phone,
        "is_rider": is_rider,
        "role_label": "Rider" if is_rider else "Passenger",
        "university_code": uni_code,
        "profile_photo": raw_photo or None,
        "rating_avg": round(float(u.rating_avg or 5.0), 1),
    }


@router.get("/conversations", summary="List Direct Message Conversations & Contacts")
def list_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _ensure_table_and_seed(db)

    unis = db.scalars(select(University)).all()
    uni_map = {u.id: u for u in unis}

    # Fetch all messages involving current_user
    msgs = db.scalars(
        select(DirectMessage)
        .where(
            or_(
                DirectMessage.sender_id == current_user.id,
                DirectMessage.recipient_id == current_user.id,
            )
        )
        .order_by(DirectMessage.created_at.desc(), DirectMessage.id.desc())
    ).all()

    conv_map = {}
    for m in msgs:
        peer_id = m.recipient_id if m.sender_id == current_user.id else m.sender_id
        if peer_id not in conv_map:
            conv_map[peer_id] = {
                "last_message": m.content,
                "last_message_at": m.created_at.isoformat() if m.created_at else None,
                "last_sender_id": m.sender_id,
                "unread_count": 0,
            }
        if m.recipient_id == current_user.id and not m.is_read:
            conv_map[peer_id]["unread_count"] += 1

    # Fetch all active student users (excluding self)
    all_students = db.scalars(
        select(User)
        .where(
            User.id != current_user.id,
            User.is_active == True,
            User.role == UserRole.STUDENT,
        )
        .order_by(User.full_name.asc())
    ).all()
    user_map = {u.id: u for u in all_students}

    conversations = []
    for peer_id, meta in conv_map.items():
        peer = user_map.get(peer_id) or db.get(User, peer_id)
        if not peer:
            continue
        info = _serialize_peer(peer, uni_map)
        info.update(meta)
        conversations.append(info)

    contacts = [_serialize_peer(u, uni_map) for u in all_students]

    return {
        "current_user_id": current_user.id,
        "current_user": _serialize_peer(current_user, uni_map),
        "conversations": conversations,
        "contacts": contacts,
    }


@router.get("/thread/{peer_id}", summary="Get Message Thread with a User")
def get_message_thread(
    peer_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _ensure_table_and_seed(db)

    peer = db.get(User, peer_id)
    if not peer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    # Mark incoming unread messages from peer as read
    unread = db.scalars(
        select(DirectMessage).where(
            DirectMessage.sender_id == peer_id,
            DirectMessage.recipient_id == current_user.id,
            DirectMessage.is_read == False,
        )
    ).all()
    if unread:
        for u_msg in unread:
            u_msg.is_read = True
        db.commit()

    msgs = db.scalars(
        select(DirectMessage)
        .where(
            or_(
                and_(DirectMessage.sender_id == current_user.id, DirectMessage.recipient_id == peer_id),
                and_(DirectMessage.sender_id == peer_id, DirectMessage.recipient_id == current_user.id),
            )
        )
        .order_by(DirectMessage.created_at.asc(), DirectMessage.id.asc())
    ).all()

    unis = db.scalars(select(University)).all()
    uni_map = {u.id: u for u in unis}

    return {
        "current_user": _serialize_peer(current_user, uni_map),
        "peer": _serialize_peer(peer, uni_map),
        "messages": [
            {
                "id": m.id,
                "sender_id": m.sender_id,
                "recipient_id": m.recipient_id,
                "content": m.content,
                "is_read": m.is_read,
                "created_at": m.created_at.isoformat() if m.created_at else None,
            }
            for m in msgs
        ],
    }


@router.post("/send", status_code=status.HTTP_201_CREATED, summary="Send a Direct Message")
def send_direct_message(
    body: SendMessageBody,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _ensure_table_and_seed(db)

    if body.recipient_id == current_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot message yourself.")

    recipient = db.get(User, body.recipient_id)
    if not recipient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipient not found.")

    clean_text = body.content.strip()
    if not clean_text:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Message cannot be empty.")

    msg = DirectMessage(
        sender_id=current_user.id,
        recipient_id=body.recipient_id,
        content=clean_text,
        is_read=False,
        created_at=datetime.now(timezone.utc),
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)

    return {
        "id": msg.id,
        "sender_id": msg.sender_id,
        "recipient_id": msg.recipient_id,
        "content": msg.content,
        "is_read": msg.is_read,
        "created_at": msg.created_at.isoformat() if msg.created_at else None,
    }
