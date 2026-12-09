import logging
from typing import Optional
from mimetypes import guess_type
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import FileResponse
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.api.deps import security
from app.core.security import decode_access_token
from app.services.user_service import UserService
from app.core.storage import (
    ALLOWED_EXTENSIONS,
    VALID_CATEGORIES,
    StorageSecurityError,
    resolve_storage_path,
)
from app.db.session import get_db
from app.models.motorcycle import Motorcycle
from app.models.user import User, UserRole

logger = logging.getLogger("varsity_chaka.documents")

router = APIRouter()


def get_document_viewer_user(
    token: Optional[str] = Query(None, description="Optional bearer token for media/iframe streaming"),
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db),
) -> User:
    """
    Authenticates document viewers via Authorization Bearer header OR ?token= query parameter.
    Enables secure streaming to browser <img>, <object>, and <iframe> elements without
    exposing private verification documents publicly.
    """
    auth_token = None
    if credentials and credentials.credentials:
        auth_token = credentials.credentials
    elif token and token.strip():
        auth_token = token.strip()

    if not auth_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token is missing. Please log in.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = decode_access_token(auth_token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token is invalid or has expired.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token payload is missing subject identifier.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        user_id_int = int(user_id)
    except (ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid subject format in token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = UserService.get_by_id(db, user_id_int)
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="The user associated with this token is invalid or inactive.",
        )

    return user


@router.get(
    "/{category}/{filename}",
    summary="Secure Document Streaming",
    description="Streams private verification documents to authorized users with strict multi-tenant access controls and anti-sniff headers.",
)
def stream_document(
    category: str,
    filename: str,
    current_user: User = Depends(get_document_viewer_user),
    db: Session = Depends(get_db),
):
    """
    Streams a private document securely.
    Ensures that only the document owner, authorized university admin (within tenant),
    or platform super administrator can access the file.
    """
    # 1. Validate category against whitelist
    if category not in VALID_CATEGORIES:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Invalid document category '{category}'.",
        )

    # 2. Prevent path traversal and validate extension
    clean_filename = Path(filename).name
    if clean_filename != filename or ".." in filename or "/" in filename or "\\" in filename or "\x00" in filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Path traversal characters are prohibited.",
        )

    ext = Path(clean_filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file extension '{ext}'.",
        )

    key_with_prefix = f"documents/{category}/{clean_filename}"
    key_without_prefix = f"{category}/{clean_filename}"

    # 3. Resolve path via storage security boundary check
    try:
        file_path = resolve_storage_path(key_with_prefix)
    except StorageSecurityError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Path traversal characters are prohibited.",
        )

    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="The requested document was not found.",
        )

    # 4. Resolve document ownership in database
    doc_owner = db.scalars(
        select(User).where(
            or_(
                User.license_front_url.in_([key_with_prefix, key_without_prefix]),
                User.license_back_url.in_([key_with_prefix, key_without_prefix]),
                User.student_id_card_url.in_([key_with_prefix, key_without_prefix]),
                User.nid_card_url.in_([key_with_prefix, key_without_prefix]),
            )
        )
    ).first()

    if not doc_owner:
        bike = db.scalars(
            select(Motorcycle).where(
                or_(
                    Motorcycle.registration_doc_url.in_([key_with_prefix, key_without_prefix]),
                    Motorcycle.motorcycle_photo_url.in_([key_with_prefix, key_without_prefix]),
                )
            )
        ).first()
        if bike:
            doc_owner = db.get(User, bike.user_id)

    if not doc_owner:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="The requested document is not associated with an active record.",
        )

    # 5. Multi-Tenant Authorization Check
    is_owner = current_user.id == doc_owner.id
    is_super_admin = current_user.role in (UserRole.SUPER_ADMIN, UserRole.ADMIN)
    is_uni_admin = current_user.role == UserRole.UNIVERSITY_ADMIN

    if is_owner or is_super_admin:
        allowed = True
    elif is_uni_admin:
        if current_user.university_id == doc_owner.university_id:
            allowed = True
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden: Document belongs to a different university tenant.",
            )
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden: You do not have permission to view this document.",
        )

    # 6. Content-Type and Anti-Sniffing
    mime_type, _ = guess_type(clean_filename)
    if not mime_type or mime_type in (
        "text/html",
        "application/xhtml+xml",
        "text/javascript",
        "application/x-javascript",
    ):
        mime_type = "application/octet-stream"

    headers = {
        "Content-Disposition": f'inline; filename="{clean_filename}"',
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-cache, no-store, must-revalidate",
    }

    return FileResponse(path=file_path, media_type=mime_type, headers=headers)
