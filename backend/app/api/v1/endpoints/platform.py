import json
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.db.session import get_db
from app.models.system_setting import SystemSetting
from app.models.user import User
from app.api.deps import get_current_super_admin

router = APIRouter()

DEFAULT_BRANDING = {
    "platform_name": "Varsity Chaka",
    "platform_logo_url": "/images/varsity-chaka-logo.svg",
    "platform_favicon_url": "/images/varsity-chaka-mark.svg",
    "primary_color": "#38b6ff",
    "tagline": "University Motorcycle Ride-Sharing Platform",
}

class PlatformBranding(BaseModel):
    platform_name: str
    platform_logo_url: str
    platform_favicon_url: str = "/images/varsity-chaka-mark.svg"
    primary_color: str
    tagline: str
    updated_at: Optional[str] = None

class PlatformBrandingUpdate(BaseModel):
    platform_name: Optional[str] = None
    platform_logo_url: Optional[str] = None
    platform_favicon_url: Optional[str] = None
    primary_color: Optional[str] = None
    tagline: Optional[str] = None

def get_branding_dict(db: Session) -> dict:
    row = db.scalars(select(SystemSetting).where(SystemSetting.key == "platform_branding")).first()
    if not row:
        return {**DEFAULT_BRANDING, "updated_at": None}
    try:
        data = json.loads(row.value)
        return {
            "platform_name": data.get("platform_name", DEFAULT_BRANDING["platform_name"]),
            "platform_logo_url": data.get("platform_logo_url", DEFAULT_BRANDING["platform_logo_url"]),
            "platform_favicon_url": data.get("platform_favicon_url", DEFAULT_BRANDING["platform_favicon_url"]),
            "primary_color": data.get("primary_color", DEFAULT_BRANDING["primary_color"]),
            "tagline": data.get("tagline", DEFAULT_BRANDING["tagline"]),
            "updated_at": row.updated_at.isoformat() if row.updated_at else None,
        }
    except Exception:
        return {**DEFAULT_BRANDING, "updated_at": None}

@router.get(
    "/branding",
    response_model=PlatformBranding,
    summary="Get Platform Global Branding",
    description="Public endpoint to fetch current global Varsity Chaka branding and logo.",
)
def get_platform_branding(db: Session = Depends(get_db)):
    return get_branding_dict(db)

@router.put(
    "/branding",
    response_model=PlatformBranding,
    summary="Update Platform Global Branding (Super Admin)",
    description="Allows Super Admin to dynamically update global platform logo, name, and branding.",
)
def update_platform_branding(
    update_in: PlatformBrandingUpdate,
    current_admin: User = Depends(get_current_super_admin),
    db: Session = Depends(get_db),
):
    row = db.scalars(select(SystemSetting).where(SystemSetting.key == "platform_branding")).first()
    current_data = get_branding_dict(db)

    if update_in.platform_name is not None:
        current_data["platform_name"] = update_in.platform_name.strip()
    if update_in.platform_logo_url is not None:
        current_data["platform_logo_url"] = update_in.platform_logo_url.strip()
    if update_in.platform_favicon_url is not None:
        current_data["platform_favicon_url"] = update_in.platform_favicon_url.strip()
    if update_in.primary_color is not None:
        current_data["primary_color"] = update_in.primary_color.strip()
    if update_in.tagline is not None:
        current_data["tagline"] = update_in.tagline.strip()

    payload_json = json.dumps({
        "platform_name": current_data["platform_name"],
        "platform_logo_url": current_data["platform_logo_url"],
        "platform_favicon_url": current_data["platform_favicon_url"],
        "primary_color": current_data["primary_color"],
        "tagline": current_data["tagline"],
    })

    if not row:
        row = SystemSetting(
            key="platform_branding",
            value=payload_json,
            description="Global platform logo, name, and theme branding managed by Super Admin",
            category="system",
            updated_by_id=current_admin.id,
        )
        db.add(row)
    else:
        row.value = payload_json
        row.updated_by_id = current_admin.id
        row.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(row)

    return get_branding_dict(db)
