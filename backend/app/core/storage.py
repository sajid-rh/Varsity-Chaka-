import os
import uuid
from pathlib import Path
from typing import Optional, Set, Tuple
import logging
from fastapi import UploadFile

from app.core.config import settings

logger = logging.getLogger("varsity_chaka.storage")


class StorageError(Exception):
    """Base exception for all document storage operations."""
    pass


class StorageValidationError(StorageError):
    """Raised when an uploaded document fails validation (format, size, or signature)."""
    pass


class StorageSecurityError(StorageError):
    """Raised when an operation attempts path traversal or malicious behavior."""
    pass


# Magic byte signatures for supported document types
MAGIC_SIGNATURES = {
    "jpeg": [b"\xff\xd8\xff"],
    "png": [b"\x89PNG\r\n\x1a\n"],
    "pdf": [b"%PDF-"],
}

# Signatures for dangerous/executable files that must be rejected immediately
DANGEROUS_SIGNATURES = [
    (b"MZ", "Executable (PE / Windows binary)"),
    (b"\x7fELF", "Executable (ELF / Linux binary)"),
    (b"#!", "Shell script"),
    (b"<?php", "PHP script"),
    (b"<?", "Server-side script"),
    (b"<script", "HTML / JavaScript file"),
    (b"<SCRIPT", "HTML / JavaScript file"),
    (b"<!DOCTYPE html", "HTML web page"),
    (b"<!doctype html", "HTML web page"),
    (b"<html", "HTML document"),
    (b"<HTML", "HTML document"),
    (b"\xca\xfe\xba\xbe", "Compiled Java class"),
]

# Whitelist of allowed verification document categories
VALID_CATEGORIES: Set[str] = {
    "licenses",
    "student_ids",
    "motorcycle_registrations",
    "motorcycle_photos",
}

# Whitelist of allowed document file extensions
ALLOWED_EXTENSIONS: Set[str] = {".jpg", ".jpeg", ".png", ".pdf"}

# 5 MB maximum file size
MAX_FILE_SIZE: int = settings.MAX_UPLOAD_SIZE_BYTES


def _get_storage_root() -> Path:
    """Returns the canonical absolute root path for private document storage."""
    # settings.UPLOAD_DIR defaults to backend/uploads/documents
    root = settings.UPLOAD_DIR.resolve()
    return root


def ensure_storage_directories() -> None:
    """Creates the base documents storage directory and category subdirectories."""
    root = _get_storage_root()
    root.mkdir(parents=True, exist_ok=True)
    for category in VALID_CATEGORIES:
        cat_dir = root / category
        cat_dir.mkdir(parents=True, exist_ok=True)


def detect_file_type(content: bytes) -> Optional[str]:
    """
    Detects the file type based purely on actual file magic bytes (file signature),
    ignoring any user-supplied MIME or extension claims.
    """
    if not content:
        return None

    # Check for dangerous/executable signatures first
    prefix_lower = content[:64].lower()
    for sig, desc in DANGEROUS_SIGNATURES:
        if content.startswith(sig) or prefix_lower.startswith(sig.lower()):
            logger.warning("Rejected file with dangerous signature: %s", desc)
            raise StorageValidationError(f"File rejected: Detected unsafe format ({desc}).")

    # Match supported document signatures
    for sig in MAGIC_SIGNATURES["jpeg"]:
        if content.startswith(sig):
            return "jpeg"

    for sig in MAGIC_SIGNATURES["png"]:
        if content.startswith(sig):
            return "png"

    for sig in MAGIC_SIGNATURES["pdf"]:
        if content.startswith(sig):
            return "pdf"

    return None


def validate_document(
    content: bytes,
    original_filename: str,
    max_size: int = MAX_FILE_SIZE,
) -> Tuple[str, str]:
    """
    Validates document payload:
    1. Size bounds (non-empty, up to max_size).
    2. Extension against whitelist.
    3. Actual magic byte signature.
    4. Cross-checks extension against detected signature.

    Returns:
        Tuple[str, str]: (sanitized_extension, detected_type)
    """
    if not content or len(content) == 0:
        raise StorageValidationError("File content is empty.")

    if len(content) > max_size:
        raise StorageValidationError(
            f"File size ({len(content)} bytes) exceeds the maximum allowed limit of {max_size} bytes (5 MB)."
        )

    if not original_filename or not original_filename.strip():
        raise StorageValidationError("Original filename cannot be empty.")

    # Extract and normalize extension
    raw_ext = Path(original_filename.strip()).suffix.lower()
    if not raw_ext:
        raise StorageValidationError("File has no extension. A valid document format (.jpg, .jpeg, .png, .pdf) is required.")

    if raw_ext not in ALLOWED_EXTENSIONS:
        allowed_list = ", ".join(sorted(ALLOWED_EXTENSIONS))
        raise StorageValidationError(f"Unsupported file extension '{raw_ext}'. Allowed extensions: {allowed_list}.")

    # Inspect magic bytes
    detected_type = detect_file_type(content)
    if not detected_type:
        raise StorageValidationError("Invalid file signature: Content does not match a supported document format (JPEG, PNG, or PDF).")

    # Verify that the declared extension matches the actual magic byte type
    if detected_type == "jpeg" and raw_ext not in {".jpg", ".jpeg"}:
        raise StorageValidationError(f"Extension mismatch: Declared '{raw_ext}' but file content is JPEG.")
    elif detected_type == "png" and raw_ext != ".png":
        raise StorageValidationError(f"Extension mismatch: Declared '{raw_ext}' but file content is PNG.")
    elif detected_type == "pdf" and raw_ext != ".pdf":
        raise StorageValidationError(f"Extension mismatch: Declared '{raw_ext}' but file content is PDF.")

    return raw_ext, detected_type


def generate_secure_filename(extension: str) -> str:
    """
    Generates a cryptographically random UUIDv4 filename with the given extension.
    Completely discards original filename to eliminate path traversal and collisions.
    """
    clean_ext = extension.lower().strip()
    if not clean_ext.startswith("."):
        clean_ext = f".{clean_ext}"
    return f"{uuid.uuid4().hex}{clean_ext}"


def get_category_dir(category: str) -> Path:
    """
    Resolves and verifies the subdirectory for a document category.
    Prevents path traversal and rejects unknown categories.
    """
    clean_cat = (category or "").strip().lower()
    if not clean_cat or clean_cat not in VALID_CATEGORIES:
        valid_list = ", ".join(sorted(VALID_CATEGORIES))
        raise StorageSecurityError(f"Invalid document category '{category}'. Must be one of: {valid_list}.")

    # Check for path traversal characters
    if ".." in clean_cat or "/" in clean_cat or "\\" in clean_cat or "\x00" in clean_cat:
        raise StorageSecurityError("Path traversal attempt detected in document category.")

    storage_root = _get_storage_root()
    cat_dir = (storage_root / clean_cat).resolve()

    # Verify the category directory remains inside storage root
    if not str(cat_dir).startswith(str(storage_root)):
        raise StorageSecurityError("Category directory escapes storage root.")

    cat_dir.mkdir(parents=True, exist_ok=True)
    return cat_dir


def save_document(
    content: bytes,
    original_filename: str,
    category: str,
) -> str:
    """
    Validates and securely persists a document to private storage.

    Args:
        content: Binary document bytes.
        original_filename: User-provided filename for extension extraction.
        category: Subdirectory category (e.g. 'licenses', 'student_ids').

    Returns:
        str: Relative storage key (e.g. 'documents/licenses/a1b2c3d4...jpg').
             Never returns an absolute server filesystem path.
    """
    # 1. Validate content and extension
    clean_ext, _ = validate_document(content, original_filename)

    # 2. Resolve safe category directory
    cat_dir = get_category_dir(category)

    # 3. Generate random UUID filename
    secure_filename = generate_secure_filename(clean_ext)
    target_path = cat_dir / secure_filename

    # 4. Atomic / binary write
    try:
        with open(target_path, "wb") as f:
            f.write(content)
    except Exception as exc:
        logger.error("Failed to write document to storage: %s", exc)
        raise StorageError("Failed to persist document to storage.") from exc

    # 5. Return relative storage key with forward slashes
    relative_key = f"documents/{category.strip().lower()}/{secure_filename}"
    logger.info("Securely saved document in category '%s'", category)
    return relative_key


def resolve_storage_path(relative_key: str) -> Path:
    """
    Resolves a relative storage key to an absolute filesystem Path,
    strictly verifying that the resolved path is within the storage root.

    Args:
        relative_key: Relative storage key (e.g. 'documents/licenses/uuid.jpg')

    Returns:
        Path: Absolute resolved filesystem path.

    Raises:
        StorageSecurityError: If path traversal or boundary escape is detected.
    """
    if not relative_key or not relative_key.strip():
        raise StorageSecurityError("Relative storage key cannot be empty.")

    clean_key = relative_key.strip().replace("\\", "/")

    # Check for traversal attempts
    if ".." in clean_key or "\x00" in clean_key or clean_key.startswith("/"):
        raise StorageSecurityError(f"Path traversal attempt detected in storage key: '{relative_key}'")

    storage_root = _get_storage_root()
    if clean_key.startswith("documents/"):
        upload_root = storage_root.parent.resolve()
        target_path = (upload_root / clean_key).resolve()
    else:
        target_path = (storage_root / clean_key).resolve()

    # Enforce boundary: target must be inside storage_root
    if not str(target_path).startswith(str(storage_root)):
        raise StorageSecurityError("Access denied: Resolved path escapes document storage root.")

    return target_path


def delete_document(relative_key: str) -> bool:
    """
    Safely removes a stored document given its relative storage key.

    Returns:
        bool: True if file was deleted, False if file did not exist.
    """
    try:
        target_path = resolve_storage_path(relative_key)
        if target_path.is_file():
            target_path.unlink()
            logger.info("Deleted document with key: %s", relative_key)
            return True
        return False
    except StorageSecurityError:
        raise
    except Exception as exc:
        logger.error("Error during document deletion (%s): %s", relative_key, exc)
        return False


async def read_and_validate_upload(
    upload_file: UploadFile,
    field_label: str = "Document",
    max_size: int = MAX_FILE_SIZE,
) -> Tuple[bytes, str]:
    """
    Stream-reads an UploadFile in 64 KB chunks, stopping immediately if max_size is exceeded.
    Validates document structure, extension whitelist, and magic bytes.

    Args:
        upload_file: FastAPI UploadFile object
        field_label: Human-readable field name for error reporting
        max_size: Maximum allowed size in bytes (defaults to 5 MB)

    Returns:
        Tuple[bytes, str]: (content_bytes, original_filename)

    Raises:
        StorageValidationError: If file is missing, empty, oversized, or of invalid format.
    """
    if not upload_file or not upload_file.filename or not upload_file.filename.strip():
        raise StorageValidationError(f"{field_label} is required.")

    filename = upload_file.filename.strip()
    chunk_size = 64 * 1024  # 64 KB
    total_size = 0
    chunks = []

    while True:
        chunk = await upload_file.read(chunk_size)
        if not chunk:
            break
        total_size += len(chunk)
        if total_size > max_size:
            raise StorageValidationError(
                f"{field_label} exceeds the maximum allowed file size of {max_size // (1024 * 1024)} MB."
            )
        chunks.append(chunk)

    content = b"".join(chunks)
    if len(content) == 0:
        raise StorageValidationError(f"{field_label} file is empty.")

    # Validate against extension whitelist, magic bytes, and unsafe signatures
    validate_document(content, filename, max_size=max_size)
    return content, filename

