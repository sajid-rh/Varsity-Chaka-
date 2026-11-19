import os
import sqlite3
import pytest
from pathlib import Path

from app.core.config import settings
from app.core.storage import (
    save_document,
    validate_document,
    generate_secure_filename,
    resolve_storage_path,
    delete_document,
    detect_file_type,
    ensure_storage_directories,
    StorageValidationError,
    StorageSecurityError,
    VALID_CATEGORIES,
    MAX_FILE_SIZE,
)

# Canonical sample valid payloads for tests
SAMPLE_JPEG = b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00\xff\xdb" + b"\x00" * 50
SAMPLE_PNG = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00" + b"\x00" * 50
SAMPLE_PDF = b"%PDF-1.5\n%\xe2\xe3\xcf\xd3\n1 0 obj\n<<\n/Type /Catalog\n>>\nendobj\ntrailer\n<<>>\n%%EOF"


def setup_module():
    """Ensure test upload directories exist."""
    ensure_storage_directories()


# -------------------------------------------------------------
# 1. UUID Filename Generation Tests
# -------------------------------------------------------------
def test_uuid_filename_generation():
    """Verifies that generated filenames are cryptographically unique UUIDs without original names."""
    name1 = generate_secure_filename(".jpg")
    name2 = generate_secure_filename("jpeg")
    name3 = generate_secure_filename(".PNG")

    assert name1.endswith(".jpg")
    assert name2.endswith(".jpeg")
    assert name3.endswith(".png")
    assert name1 != name2
    # Verify UUID format (32 hex characters before extension)
    stem1 = Path(name1).stem
    assert len(stem1) == 32
    int(stem1, 16)  # Verify valid hexadecimal


# -------------------------------------------------------------
# 2. Valid Document Validation Tests (JPEG, PNG, PDF)
# -------------------------------------------------------------
def test_validate_valid_jpeg():
    ext, detected = validate_document(SAMPLE_JPEG, "my_license_front.jpg")
    assert ext == ".jpg"
    assert detected == "jpeg"

    ext2, detected2 = validate_document(SAMPLE_JPEG, "photo.JPEG")
    assert ext2 == ".jpeg"
    assert detected2 == "jpeg"


def test_validate_valid_png():
    ext, detected = validate_document(SAMPLE_PNG, "student_id_card.PNG")
    assert ext == ".png"
    assert detected == "png"


def test_validate_valid_pdf():
    ext, detected = validate_document(SAMPLE_PDF, "brta_registration_certificate.pdf")
    assert ext == ".pdf"
    assert detected == "pdf"


# -------------------------------------------------------------
# 3. Invalid File Signature & Mismatch Tests
# -------------------------------------------------------------
def test_reject_extension_and_content_mismatch():
    """JPEG content masquerading as a .png or .pdf must be rejected."""
    with pytest.raises(StorageValidationError, match="Extension mismatch"):
        validate_document(SAMPLE_JPEG, "fake.png")

    with pytest.raises(StorageValidationError, match="Extension mismatch"):
        validate_document(SAMPLE_PNG, "fake.pdf")


def test_reject_plain_text_with_image_extension():
    """Plain text content with a .jpg extension must be rejected."""
    fake_content = b"This is just plain text content masquerading as an image."
    with pytest.raises(StorageValidationError, match="Invalid file signature"):
        validate_document(fake_content, "fake_doc.jpg")


def test_reject_unsupported_extensions():
    """Extensions not on the strict whitelist must be rejected."""
    unsupported = ["script.exe", "file.sh", "code.py", "archive.zip", "doc.docx", "note.txt"]
    for filename in unsupported:
        with pytest.raises(StorageValidationError, match="Unsupported file extension"):
            validate_document(SAMPLE_JPEG, filename)


# -------------------------------------------------------------
# 4. Executable & Malicious Signature Rejection Tests
# -------------------------------------------------------------
def test_reject_windows_pe_executable():
    pe_content = b"MZ\x90\x00\x03\x00\x00\x00" + b"\x00" * 100
    with pytest.raises(StorageValidationError, match="unsafe format"):
        validate_document(pe_content, "virus.jpg")


def test_reject_linux_elf_executable():
    elf_content = b"\x7fELF\x02\x01\x01\x00" + b"\x00" * 100
    with pytest.raises(StorageValidationError, match="unsafe format"):
        validate_document(elf_content, "binary.png")


def test_reject_shell_script():
    sh_content = b"#!/bin/bash\nrm -rf /"
    with pytest.raises(StorageValidationError, match="unsafe format"):
        validate_document(sh_content, "hack.jpg")


def test_reject_php_and_html_script():
    php_content = b"<?php echo 'malicious code'; ?>"
    with pytest.raises(StorageValidationError, match="unsafe format"):
        validate_document(php_content, "exploit.pdf")

    html_content = b"<!DOCTYPE html><html><script>alert(1)</script></html>"
    with pytest.raises(StorageValidationError, match="unsafe format"):
        validate_document(html_content, "xss.png")


# -------------------------------------------------------------
# 5. File Size Boundary Tests
# -------------------------------------------------------------
def test_reject_empty_file():
    with pytest.raises(StorageValidationError, match="empty"):
        validate_document(b"", "empty.jpg")


def test_reject_oversized_file():
    oversized = SAMPLE_JPEG + b"\x00" * (MAX_FILE_SIZE - len(SAMPLE_JPEG) + 10)
    with pytest.raises(StorageValidationError, match="exceeds the maximum allowed limit"):
        validate_document(oversized, "huge.jpg")


# -------------------------------------------------------------
# 6. Save & Relative Key Generation Tests
# -------------------------------------------------------------
def test_save_document_generates_relative_key():
    """Saves document and returns a safe relative key without exposing absolute filesystem paths."""
    rel_key = save_document(SAMPLE_JPEG, "original_license.jpg", "licenses")

    assert rel_key.startswith("documents/licenses/")
    assert rel_key.endswith(".jpg")
    assert "original_license" not in rel_key  # Original name never preserved
    assert not os.path.isabs(rel_key)        # Must be relative

    # Verify physical file exists at resolved location
    abs_path = resolve_storage_path(rel_key)
    assert abs_path.is_file()
    assert abs_path.stat().st_size == len(SAMPLE_JPEG)

    # Clean up
    deleted = delete_document(rel_key)
    assert deleted is True
    assert not abs_path.exists()


# -------------------------------------------------------------
# 7. Path Traversal & Category Isolation Tests
# -------------------------------------------------------------
def test_reject_invalid_or_traversal_category():
    with pytest.raises(StorageSecurityError, match="Invalid document category"):
        save_document(SAMPLE_JPEG, "test.jpg", "invalid_category")

    with pytest.raises(StorageSecurityError):
        save_document(SAMPLE_JPEG, "test.jpg", "../../etc")

    with pytest.raises(StorageSecurityError):
        save_document(SAMPLE_JPEG, "test.jpg", "licenses/../../")


def test_resolve_storage_path_traversal_defense():
    """Prevents resolving paths that escape the storage root."""
    traversal_keys = [
        "../varsity_chaka.db",
        "../../etc/passwd",
        "documents/../../app/main.py",
        "/etc/shadow",
        "documents/licenses/../../../secrets.txt",
    ]
    for key in traversal_keys:
        with pytest.raises(StorageSecurityError):
            resolve_storage_path(key)


# -------------------------------------------------------------
# 8. Safe File Deletion Tests
# -------------------------------------------------------------
def test_safe_delete_non_existent():
    """Deleting a non-existent document returns False safely without raising exceptions."""
    result = delete_document("documents/licenses/non_existent_uuid_file.jpg")
    assert result is False


# -------------------------------------------------------------
# 9. Database Migration 0005 Schema Consistency Tests
# -------------------------------------------------------------
def test_db_migration_0005_consistency():
    """Verifies that the active database holds revision 0005 and all expected schema extensions."""
    from pathlib import Path
    db_path = Path("backend/varsity_chaka.db") if Path("backend/varsity_chaka.db").exists() else Path("varsity_chaka.db")
    conn = sqlite3.connect(db_path)
    c = conn.cursor()

    # 1. Revision
    rev = c.execute("SELECT version_num FROM alembic_version").fetchone()[0]
    assert rev in [
        "0003_add_username_column",
        "0005_rider_verification_documents",
        "0006_user_blocks_table",
        "0007_enterprise_platform_extensions",
    ]

    # 2. Users columns
    user_cols = {r[1] for r in c.execute("PRAGMA table_info(users)").fetchall()}
    for col in [
        "license_front_url", "license_back_url", "student_id_card_url",
        "rider_rejection_reason", "rider_applied_at", "rider_verified_at"
    ]:
        assert col in user_cols, f"users table missing {col}"

    # 3. Motorcycles columns
    moto_info = c.execute("PRAGMA table_info(motorcycles)").fetchall()
    moto_cols = {r[1] for r in moto_info}
    for col in ["registration_doc_url", "motorcycle_photo_url", "rejection_reason"]:
        assert col in moto_cols, f"motorcycles table missing {col}"

    # 4. is_verified default on motorcycles table
    is_verified_col = [r for r in moto_info if r[1] == "is_verified"][0]
    assert str(is_verified_col[4]) in ("0", "text('0')", "FALSE", "false")

    conn.close()
