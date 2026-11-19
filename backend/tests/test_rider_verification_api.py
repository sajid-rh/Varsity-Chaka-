import os
import io
import pytest
from datetime import datetime, timezone
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.db.base import Base
from app.db.session import get_db
from app.core.security import get_password_hash, create_access_token
from app.core.storage import (
    resolve_storage_path,
    delete_document,
    ensure_storage_directories,
    MAX_FILE_SIZE,
)
from app.models.university import University
from app.models.user import User, UserRole
from app.models.motorcycle import Motorcycle
from app.models.activity_log import ActivityLog

# Setup In-memory SQLite for testing
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

test_engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

SAMPLE_JPEG = b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00\xff\xdb" + b"\x00" * 100
SAMPLE_PNG = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00" + b"\x00" * 100
SAMPLE_PDF = b"%PDF-1.5\n%\xe2\xe3\xcf\xd3\n1 0 obj\n<<\n/Type /Catalog\n>>\nendobj\ntrailer\n<<>>\n%%EOF"


@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()
    ensure_storage_directories()

    # Seed primary university
    uni = University(
        name="Daffodil International University",
        slug="diu",
        email_domain="diu.edu.bd",
        primary_color="#16a34a",
        is_active=True,
    )
    # Seed inactive university for cross-tenant / invalid tenant test
    inactive_uni = University(
        name="Suspended University",
        slug="suspended_uni",
        email_domain="suspended.edu",
        primary_color="#64748b",
        is_active=False,
    )
    db.add_all([uni, inactive_uni])
    db.commit()
    db.refresh(uni)
    db.refresh(inactive_uni)

    # Seed standard student (eligible to apply)
    student = User(
        university_id=uni.id,
        full_name="Mahmudul Hasan",
        username="mahmudul_student",
        email="mahmudul.student@diu.edu.bd",
        password_hash=get_password_hash("password123"),
        student_id="0242220005101001",
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="unverified",
    )

    # Seed approved rider
    approved_rider = User(
        university_id=uni.id,
        full_name="Tanvir Approved Rider",
        username="tanvir_approved",
        email="tanvir.approved@diu.edu.bd",
        password_hash=get_password_hash("password123"),
        student_id="0242220005101002",
        role=UserRole.STUDENT,
        is_rider=True,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="approved",
    )

    # Seed rejected applicant
    rejected_applicant = User(
        university_id=uni.id,
        full_name="Sabbir Ahmed",
        username="sabbir_rejected",
        email="sabbir.rejected@diu.edu.bd",
        password_hash=get_password_hash("password123"),
        student_id="0242220005101003",
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="rejected",
        rider_rejection_reason="Blurry driving license scan.",
    )

    # Seed student with inactive university
    inactive_uni_student = User(
        university_id=inactive_uni.id,
        full_name="Inactive Uni Student",
        username="inactive_student",
        email="student@suspended.edu",
        password_hash=get_password_hash("password123"),
        student_id="999-00-1111",
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="unverified",
    )

    db.add_all([student, approved_rider, rejected_applicant, inactive_uni_student])
    db.commit()
    db.refresh(student)
    db.refresh(approved_rider)
    db.refresh(rejected_applicant)
    db.refresh(inactive_uni_student)

    # Seed existing verified motorcycle for approved rider
    existing_bike = Motorcycle(
        user_id=approved_rider.id,
        brand="Yamaha",
        model="FZS V3",
        license_plate="DHAKA METRO-LA 55-6677",
        color="Matte Black",
        cc=150,
        is_active=True,
        is_verified=True,
    )
    db.add(existing_bike)
    db.commit()
    db.refresh(existing_bike)

    yield {
        "db": db,
        "uni": uni,
        "student": student,
        "approved_rider": approved_rider,
        "rejected_applicant": rejected_applicant,
        "inactive_uni_student": inactive_uni_student,
        "existing_bike": existing_bike,
    }

    db.close()
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture(scope="function")
def client(db_session):
    def override_get_db():
        try:
            yield db_session["db"]
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def make_auth_header(user_id: int) -> dict:
    token = create_access_token(subject=user_id)
    return {"Authorization": f"Bearer {token}"}


def get_valid_application_form_data() -> dict:
    return {
        "driving_license_number": "DK-0987654321",
        "driving_license_expiry": "2028-12-31",
        "motorcycle_brand": "Honda",
        "motorcycle_model": "CB Hornet 160R",
        "license_plate": "DHAKA METRO-LA 99-8877",
        "motorcycle_color": "Striking Green & Black",
        "motorcycle_cc": "160",
        "registration_number": "REG-HONDA-2026",
    }


def get_valid_application_files() -> dict:
    return {
        "license_front": ("license_front.jpg", io.BytesIO(SAMPLE_JPEG), "image/jpeg"),
        "license_back": ("license_back.jpg", io.BytesIO(SAMPLE_JPEG), "image/jpeg"),
        "student_id_card": ("student_id.png", io.BytesIO(SAMPLE_PNG), "image/png"),
    }


# =========================================================================
# 1. Successful Rider Application Test
# =========================================================================
def test_successful_rider_application(client, db_session):
    student = db_session["student"]
    headers = make_auth_header(student.id)
    form_data = get_valid_application_form_data()
    files = get_valid_application_files()

    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files, headers=headers)
    assert res.status_code == 200, res.text
    data = res.json()

    # 1. Status MUST enter pending
    assert data["rider_verification_status"] == "pending"
    # 2. is_rider MUST remain False until admin approves
    assert data["is_rider"] is False
    # 3. Documents MUST be saved with private relative storage keys
    assert data["license_front_url"] is not None
    assert data["license_front_url"].startswith("documents/licenses/")
    assert data["license_back_url"].startswith("documents/licenses/")
    assert data["student_id_card_url"].startswith("documents/student_ids/")
    # 4. Expiry and number saved
    assert data["driving_license_number"] == "DK-0987654321"
    assert data["driving_license_expiry"] == "2028-12-31"

    # 5. Verify physical files exist on disk
    front_path = resolve_storage_path(data["license_front_url"])
    assert front_path.is_file()
    back_path = resolve_storage_path(data["license_back_url"])
    assert back_path.is_file()
    id_path = resolve_storage_path(data["student_id_card_url"])
    assert id_path.is_file()

    # 6. Verify newly registered motorcycle defaults to is_verified = False
    db = db_session["db"]
    bike = db.query(Motorcycle).filter(Motorcycle.user_id == student.id).first()
    assert bike is not None
    assert bike.brand == "Honda"
    assert bike.is_verified is False  # Must not auto-verify
    assert bike.is_active is True

    # 7. Verify activity log entry
    log = db.query(ActivityLog).filter(
        ActivityLog.user_id == student.id,
        ActivityLog.event_type == "rider_application_submitted"
    ).first()
    assert log is not None
    assert "Submitted" in log.title

    # Cleanup test files
    delete_document(data["license_front_url"])
    delete_document(data["license_back_url"])
    delete_document(data["student_id_card_url"])


# =========================================================================
# 2. Missing Driving License Front
# =========================================================================
def test_missing_driving_license_front(client, db_session):
    student = db_session["student"]
    headers = make_auth_header(student.id)
    form_data = get_valid_application_form_data()
    files = {
        "license_back": ("license_back.jpg", io.BytesIO(SAMPLE_JPEG), "image/jpeg"),
        "student_id_card": ("student_id.png", io.BytesIO(SAMPLE_PNG), "image/png"),
    }
    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files, headers=headers)
    assert res.status_code == 422  # FastAPI validation rejects missing required file


# =========================================================================
# 3. Missing Driving License Back
# =========================================================================
def test_missing_driving_license_back(client, db_session):
    student = db_session["student"]
    headers = make_auth_header(student.id)
    form_data = get_valid_application_form_data()
    files = {
        "license_front": ("license_front.jpg", io.BytesIO(SAMPLE_JPEG), "image/jpeg"),
        "student_id_card": ("student_id.png", io.BytesIO(SAMPLE_PNG), "image/png"),
    }
    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files, headers=headers)
    assert res.status_code == 422


# =========================================================================
# 4. Missing Student ID
# =========================================================================
def test_missing_student_id(client, db_session):
    student = db_session["student"]
    headers = make_auth_header(student.id)
    form_data = get_valid_application_form_data()
    files = {
        "license_front": ("license_front.jpg", io.BytesIO(SAMPLE_JPEG), "image/jpeg"),
        "license_back": ("license_back.jpg", io.BytesIO(SAMPLE_JPEG), "image/jpeg"),
    }
    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files, headers=headers)
    assert res.status_code == 422


# =========================================================================
# 5. Invalid File Signature Rejection
# =========================================================================
def test_invalid_file_signature_rejected(client, db_session):
    student = db_session["student"]
    headers = make_auth_header(student.id)
    form_data = get_valid_application_form_data()
    # license_front has .jpg extension but content is plain ASCII text
    fake_front = b"This is fake plain text masquerading as a JPEG driving license."
    files = {
        "license_front": ("license_front.jpg", io.BytesIO(fake_front), "image/jpeg"),
        "license_back": ("license_back.jpg", io.BytesIO(SAMPLE_JPEG), "image/jpeg"),
        "student_id_card": ("student_id.png", io.BytesIO(SAMPLE_PNG), "image/png"),
    }
    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files, headers=headers)
    assert res.status_code == 400
    assert "Invalid file signature" in res.json()["detail"]


# =========================================================================
# 6. Unsupported Extension Rejection
# =========================================================================
def test_unsupported_extension_rejected(client, db_session):
    student = db_session["student"]
    headers = make_auth_header(student.id)
    form_data = get_valid_application_form_data()
    files = {
        "license_front": ("malicious_payload.exe", io.BytesIO(b"MZ\x00\x00" + b"\x00" * 50), "application/octet-stream"),
        "license_back": ("license_back.jpg", io.BytesIO(SAMPLE_JPEG), "image/jpeg"),
        "student_id_card": ("student_id.png", io.BytesIO(SAMPLE_PNG), "image/png"),
    }
    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files, headers=headers)
    assert res.status_code == 400
    assert "Unsupported file extension" in res.json()["detail"] or "unsafe format" in res.json()["detail"]


# =========================================================================
# 7. Oversized Document Rejection
# =========================================================================
def test_oversized_document_rejected(client, db_session):
    student = db_session["student"]
    headers = make_auth_header(student.id)
    form_data = get_valid_application_form_data()
    # Create payload that exceeds 5MB
    huge_jpeg = SAMPLE_JPEG + b"\x00" * (MAX_FILE_SIZE - len(SAMPLE_JPEG) + 1024)
    files = {
        "license_front": ("oversized.jpg", io.BytesIO(huge_jpeg), "image/jpeg"),
        "license_back": ("license_back.jpg", io.BytesIO(SAMPLE_JPEG), "image/jpeg"),
        "student_id_card": ("student_id.png", io.BytesIO(SAMPLE_PNG), "image/png"),
    }
    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files, headers=headers)
    assert res.status_code == 400
    assert "exceeds the maximum allowed file size" in res.json()["detail"]


# =========================================================================
# 8. Duplicate Pending Application Prevention
# =========================================================================
def test_duplicate_pending_application_prevented(client, db_session):
    student = db_session["student"]
    student.rider_verification_status = "pending"
    db_session["db"].commit()

    headers = make_auth_header(student.id)
    form_data = get_valid_application_form_data()
    files = get_valid_application_files()

    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files, headers=headers)
    assert res.status_code == 400
    assert "already have a pending rider verification application" in res.json()["detail"]


# =========================================================================
# 9. Rejected Applicant Resubmission Allowed
# =========================================================================
def test_rejected_applicant_resubmission_allowed(client, db_session):
    rejected_user = db_session["rejected_applicant"]
    assert rejected_user.rider_verification_status == "rejected"
    assert rejected_user.rider_rejection_reason is not None

    headers = make_auth_header(rejected_user.id)
    form_data = get_valid_application_form_data()
    files = get_valid_application_files()

    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files, headers=headers)
    assert res.status_code == 200, res.text
    data = res.json()

    # Verify status changed from rejected to pending
    assert data["rider_verification_status"] == "pending"
    assert data["rider_rejection_reason"] is None  # Rejection reason cleared
    assert data["is_rider"] is False

    # Verify audit log was recorded as resubmitted
    db = db_session["db"]
    log = db.query(ActivityLog).filter(
        ActivityLog.user_id == rejected_user.id,
        ActivityLog.event_type == "rider_application_resubmitted"
    ).first()
    assert log is not None
    assert "Resubmitted" in log.title

    # Cleanup
    delete_document(data["license_front_url"])
    delete_document(data["license_back_url"])
    delete_document(data["student_id_card_url"])


# =========================================================================
# 10. Approved Rider Duplicate Application Prevention
# =========================================================================
def test_approved_rider_duplicate_application_prevented(client, db_session):
    rider = db_session["approved_rider"]
    headers = make_auth_header(rider.id)
    form_data = get_valid_application_form_data()
    files = get_valid_application_files()

    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files, headers=headers)
    assert res.status_code == 400
    assert "already an approved campus rider" in res.json()["detail"]


# =========================================================================
# 11. Unauthorized Application Submission
# =========================================================================
def test_unauthorized_application_rejected(client):
    form_data = get_valid_application_form_data()
    files = get_valid_application_files()

    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files)
    assert res.status_code == 401  # No bearer token


# =========================================================================
# 12. Cross-University / Inactive University Tenant Access Prevention
# =========================================================================
def test_inactive_university_application_prevented(client, db_session):
    bad_student = db_session["inactive_uni_student"]
    headers = make_auth_header(bad_student.id)
    form_data = get_valid_application_form_data()
    files = get_valid_application_files()

    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files, headers=headers)
    assert res.status_code == 400
    assert "university tenant is inactive" in res.json()["detail"]


# =========================================================================
# 13. Successful Motorcycle Document Upload
# =========================================================================
def test_successful_motorcycle_document_upload(client, db_session):
    student = db_session["student"]
    db = db_session["db"]

    # Create motorcycle for student
    bike = Motorcycle(
        user_id=student.id,
        brand="Bajaj",
        model="Pulsar NS 160",
        license_plate="DHAKA METRO-LA 11-2233",
        color="Ebony Black",
        cc=160,
        is_active=True,
        is_verified=False,
    )
    db.add(bike)
    db.commit()
    db.refresh(bike)

    headers = make_auth_header(student.id)
    files = {
        "registration_doc": ("blue_book.pdf", io.BytesIO(SAMPLE_PDF), "application/pdf"),
        "motorcycle_photo": ("bike_front.jpg", io.BytesIO(SAMPLE_JPEG), "image/jpeg"),
    }

    res = client.post(f"/api/v1/motorcycles/{bike.id}/documents", files=files, headers=headers)
    assert res.status_code == 200, res.text
    data = res.json()

    assert data["registration_doc_url"] is not None
    assert data["registration_doc_url"].startswith("documents/motorcycle_registrations/")
    assert data["motorcycle_photo_url"].startswith("documents/motorcycle_photos/")
    assert data["is_verified"] is False  # Must remain unverified until admin review

    # Verify physical file existence
    reg_path = resolve_storage_path(data["registration_doc_url"])
    assert reg_path.is_file()
    photo_path = resolve_storage_path(data["motorcycle_photo_url"])
    assert photo_path.is_file()

    # Cleanup
    delete_document(data["registration_doc_url"])
    delete_document(data["motorcycle_photo_url"])


# =========================================================================
# 14. Invalid Motorcycle Document Rejection
# =========================================================================
def test_invalid_motorcycle_document_rejection(client, db_session):
    student = db_session["student"]
    db = db_session["db"]
    bike = Motorcycle(
        user_id=student.id,
        brand="Suzuki",
        model="Gixxer 155",
        license_plate="DHAKA METRO-LA 44-5566",
        color="Metallic Triton Blue",
        cc=155,
        is_active=True,
        is_verified=False,
    )
    db.add(bike)
    db.commit()
    db.refresh(bike)

    headers = make_auth_header(student.id)
    # Invalid extension (.sh shell script)
    files = {
        "registration_doc": ("evil.sh", io.BytesIO(b"#!/bin/sh\necho hack"), "text/x-shellscript"),
    }

    res = client.post(f"/api/v1/motorcycles/{bike.id}/documents", files=files, headers=headers)
    assert res.status_code == 400
    assert "Unsupported file extension" in res.json()["detail"] or "unsafe format" in res.json()["detail"]


# =========================================================================
# 15. New Motorcycle Defaults to Unverified
# =========================================================================
def test_new_motorcycle_defaults_to_unverified(client, db_session):
    student = db_session["student"]
    headers = make_auth_header(student.id)
    payload = {
        "brand": "TVS",
        "model": "Apache RTR 160 4V",
        "license_plate": "DHAKA METRO-HA 77-8899",
        "color": "Racing Red",
        "cc": 160,
    }

    res = client.post("/api/v1/motorcycles", json=payload, headers=headers)
    assert res.status_code == 201, res.text
    data = res.json()
    assert data["is_verified"] is False  # Must be False by default


# =========================================================================
# 16. Database Failure Triggers Uploaded-File Cleanup
# =========================================================================
def test_database_failure_triggers_file_cleanup(client, db_session, monkeypatch):
    student = db_session["student"]
    headers = make_auth_header(student.id)
    form_data = get_valid_application_form_data()
    files = get_valid_application_files()

    # Track files written to disk
    created_files = []
    original_save = app.dependency_overrides.get("save_document")

    from app.core import storage as storage_mod
    from app.api.v1.endpoints import users as users_mod
    real_save = storage_mod.save_document

    def tracking_save(content, filename, category):
        key = real_save(content, filename, category)
        created_files.append(key)
        return key

    monkeypatch.setattr(storage_mod, "save_document", tracking_save)
    monkeypatch.setattr(users_mod, "save_document", tracking_save)

    # Force database commit failure
    db = db_session["db"]
    def failing_commit():
        raise RuntimeError("Simulated Database Transaction Crash")

    monkeypatch.setattr(db, "commit", failing_commit)

    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files, headers=headers)
    assert res.status_code == 500

    # Verify that all tracked files written during the failed attempt were cleaned up
    assert len(created_files) >= 3
    for key in created_files:
        path = resolve_storage_path(key)
        assert not path.exists(), f"File {key} was orphaned after DB failure!"


# =========================================================================
# 17. Partial Upload Failure Leaves No Orphaned Files
# =========================================================================
def test_partial_upload_failure_leaves_no_orphaned_files(client, db_session):
    student = db_session["student"]
    headers = make_auth_header(student.id)
    form_data = get_valid_application_form_data()
    # license_front is valid, but license_back is invalid plain text
    files = {
        "license_front": ("license_front.jpg", io.BytesIO(SAMPLE_JPEG), "image/jpeg"),
        "license_back": ("license_back.jpg", io.BytesIO(b"corrupted signature"), "image/jpeg"),
        "student_id_card": ("student_id.png", io.BytesIO(SAMPLE_PNG), "image/png"),
    }

    # Count files before test in licenses directory
    from app.core.storage import _get_storage_root
    license_dir = _get_storage_root() / "licenses"
    before_files = set(license_dir.glob("*"))

    res = client.post("/api/v1/users/apply-rider", data=form_data, files=files, headers=headers)
    assert res.status_code == 400

    after_files = set(license_dir.glob("*"))
    # No new files must exist
    new_files = after_files - before_files
    assert len(new_files) == 0, f"Found orphaned files after validation failure: {new_files}"


# =========================================================================
# 18. Existing Verified Motorcycle Status Remains Unchanged
# =========================================================================
def test_existing_verified_motorcycle_status_remains_unchanged(client, db_session):
    existing_bike = db_session["existing_bike"]
    assert existing_bike.is_verified is True

    # Call GET /api/v1/motorcycles as the approved rider
    rider = db_session["approved_rider"]
    headers = make_auth_header(rider.id)
    res = client.get("/api/v1/motorcycles", headers=headers)
    assert res.status_code == 200
    bikes = res.json()
    assert len(bikes) >= 1
    found_bike = [b for b in bikes if b["id"] == existing_bike.id][0]
    assert found_bike["is_verified"] is True  # Pre-existing verified state is preserved

