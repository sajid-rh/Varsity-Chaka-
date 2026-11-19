import os
import io
import pytest
from datetime import datetime, timezone, timedelta, date
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.db.base import Base
from app.db.session import get_db
from app.core.security import get_password_hash, create_access_token
from app.core.storage import (
    save_document,
    resolve_storage_path,
    ensure_storage_directories,
)
from app.models.university import University
from app.models.user import User, UserRole
from app.models.motorcycle import Motorcycle
from app.models.ride import Ride
from app.models.activity_log import ActivityLog
from app.models.notification import Notification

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
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()
    ensure_storage_directories()

    # 1. Seed universities
    uni1 = University(
        name="Daffodil International University",
        slug="diu",
        email_domain="diu.edu.bd",
        primary_color="#16a34a",
        is_active=True,
    )
    uni2 = University(
        name="Dhaka University",
        slug="du",
        email_domain="du.ac.bd",
        primary_color="#1e3a8a",
        is_active=True,
    )
    db.add_all([uni1, uni2])
    db.commit()
    db.refresh(uni1)
    db.refresh(uni2)

    # 2. Seed Super Admin (platform-wide)
    super_admin = User(
        university_id=uni1.id,
        full_name="Platform Super Admin",
        username="superadmin",
        email="superadmin@platform.gov.bd",
        password_hash=get_password_hash("password123"),
        role=UserRole.SUPER_ADMIN,
        is_active=True,
        is_email_verified=True,
    )

    # 3. Seed Platform Admin (tarek style)
    platform_admin = User(
        university_id=uni1.id,
        full_name="Tarek System Admin",
        username="tarek_admin",
        email="tarek@varsitychaka.com",
        password_hash=get_password_hash("password123"),
        role=UserRole.ADMIN,
        is_active=True,
        is_email_verified=True,
    )

    # 4. Seed University Admins
    uni1_admin = User(
        university_id=uni1.id,
        full_name="DIU Campus Admin",
        username="diu_admin",
        email="admin@diu.edu.bd",
        password_hash=get_password_hash("password123"),
        role=UserRole.UNIVERSITY_ADMIN,
        is_active=True,
        is_email_verified=True,
    )
    uni2_admin = User(
        university_id=uni2.id,
        full_name="DU Campus Admin",
        username="du_admin",
        email="admin@du.ac.bd",
        password_hash=get_password_hash("password123"),
        role=UserRole.UNIVERSITY_ADMIN,
        is_active=True,
        is_email_verified=True,
    )

    # 5. Seed Real Documents into Storage for Uni 1 Applicant
    key_front1 = save_document(SAMPLE_JPEG, "dl_front.jpg", "licenses")
    key_back1 = save_document(SAMPLE_JPEG, "dl_back.jpg", "licenses")
    key_id1 = save_document(SAMPLE_PNG, "student_id.png", "student_ids")
    key_reg1 = save_document(SAMPLE_PDF, "reg_doc.pdf", "motorcycle_registrations")
    key_photo1 = save_document(SAMPLE_JPEG, "bike.jpg", "motorcycle_photos")

    future_expiry = (datetime.now(timezone.utc) + timedelta(days=365)).strftime("%Y-%m-%d")
    past_expiry = (datetime.now(timezone.utc) - timedelta(days=30)).strftime("%Y-%m-%d")

    # 6. Seed Pending Applicant in Uni 1
    pending_student_uni1 = User(
        university_id=uni1.id,
        full_name="Asif Pending DIU",
        username="asif_diu",
        email="asif@diu.edu.bd",
        password_hash=get_password_hash("password123"),
        student_id="0242220005101010",
        phone="+8801711223344",
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="pending",
        driving_license_number="DL-DIU-12345",
        driving_license_expiry=future_expiry,
        license_front_url=key_front1,
        license_back_url=key_back1,
        student_id_card_url=key_id1,
        rider_applied_at=datetime.now(timezone.utc),
    )

    # 7. Seed Pending Applicant with Expired License in Uni 1
    expired_license_student = User(
        university_id=uni1.id,
        full_name="Kamal Expired License",
        username="kamal_expired",
        email="kamal.expired@diu.edu.bd",
        password_hash=get_password_hash("password123"),
        student_id="0242220005101011",
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="pending",
        driving_license_number="DL-EXPIRED-999",
        driving_license_expiry=past_expiry,
        license_front_url=key_front1,
        license_back_url=key_back1,
        student_id_card_url=key_id1,
        rider_applied_at=datetime.now(timezone.utc),
    )

    # 8. Seed Pending Applicant in Uni 2
    key_front2 = save_document(SAMPLE_JPEG, "dl_front2.jpg", "licenses")
    key_back2 = save_document(SAMPLE_JPEG, "dl_back2.jpg", "licenses")
    key_id2 = save_document(SAMPLE_PNG, "student_id2.png", "student_ids")

    pending_student_uni2 = User(
        university_id=uni2.id,
        full_name="Farhan Pending DU",
        username="farhan_du",
        email="farhan@du.ac.bd",
        password_hash=get_password_hash("password123"),
        student_id="DU-MATH-099",
        phone="+8801811223344",
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="pending",
        driving_license_number="DL-DU-67890",
        driving_license_expiry=future_expiry,
        license_front_url=key_front2,
        license_back_url=key_back2,
        student_id_card_url=key_id2,
        rider_applied_at=datetime.now(timezone.utc),
    )

    # 9. Seed Approved Rider in Uni 1 (for Revocation Test)
    approved_rider_uni1 = User(
        university_id=uni1.id,
        full_name="Tanvir Verified Rider",
        username="tanvir_verified",
        email="tanvir.verified@diu.edu.bd",
        password_hash=get_password_hash("password123"),
        student_id="0242220005101099",
        role=UserRole.STUDENT,
        is_rider=True,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="approved",
        driving_license_number="DL-APPROVED-555",
        driving_license_expiry=future_expiry,
        license_front_url=key_front1,
        license_back_url=key_back1,
        student_id_card_url=key_id1,
        rider_verified_at=datetime.now(timezone.utc),
    )

    # 10. Seed Standard Student (Non-Admin, Non-Rider)
    normal_student = User(
        university_id=uni1.id,
        full_name="Normal Student",
        username="normal_student",
        email="normal.student@diu.edu.bd",
        password_hash=get_password_hash("password123"),
        student_id="0242220005101050",
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="unverified",
    )

    db.add_all([
        super_admin,
        platform_admin,
        uni1_admin,
        uni2_admin,
        pending_student_uni1,
        expired_license_student,
        pending_student_uni2,
        approved_rider_uni1,
        normal_student,
    ])
    db.commit()

    for u in [
        super_admin, platform_admin, uni1_admin, uni2_admin,
        pending_student_uni1, expired_license_student, pending_student_uni2,
        approved_rider_uni1, normal_student
    ]:
        db.refresh(u)

    # Seed Motorcycles
    bike_pending = Motorcycle(
        user_id=pending_student_uni1.id,
        brand="Yamaha",
        model="FZS V3",
        license_plate="DHAKA METRO-LA 11-2233",
        color="Midnight Black",
        cc=150,
        registration_number="REG-YAM-001",
        registration_doc_url=key_reg1,
        motorcycle_photo_url=key_photo1,
        is_active=True,
        is_verified=False,
    )
    db.add(bike_pending)

    # Seed an active ride for approved rider (to test cancellation on revoke)
    active_ride = Ride(
        rider_id=approved_rider_uni1.id,
        university_id=uni1.id,
        origin="Mirpur 10",
        destination="DIU Smart City Ashulia",
        departure_time=datetime.now(timezone.utc) + timedelta(hours=2),
        available_seats=1,
        contribution_bdt=80,
        corridor="Mirpur 10 - Ashulia",
        status="active",
    )
    completed_ride = Ride(
        rider_id=approved_rider_uni1.id,
        university_id=uni1.id,
        origin="Mirpur 10",
        destination="DIU Smart City Ashulia",
        departure_time=datetime.now(timezone.utc) - timedelta(days=1),
        available_seats=0,
        contribution_bdt=80,
        corridor="Mirpur 10 - Ashulia",
        status="completed",
    )
    db.add_all([active_ride, completed_ride])
    db.commit()
    db.refresh(bike_pending)
    db.refresh(active_ride)
    db.refresh(completed_ride)

    yield {
        "db": db,
        "uni1": uni1,
        "uni2": uni2,
        "super_admin": super_admin,
        "platform_admin": platform_admin,
        "uni1_admin": uni1_admin,
        "uni2_admin": uni2_admin,
        "pending_student_uni1": pending_student_uni1,
        "expired_license_student": expired_license_student,
        "pending_student_uni2": pending_student_uni2,
        "approved_rider_uni1": approved_rider_uni1,
        "normal_student": normal_student,
        "bike_pending": bike_pending,
        "active_ride": active_ride,
        "completed_ride": completed_ride,
        "key_front1": key_front1,
        "key_front2": key_front2,
        "key_reg1": key_reg1,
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


# =========================================================================
# 1. Verification Queue: Super Admin & Multi-Tenant Scoping
# =========================================================================
def test_super_admin_queue_access_all_universities(client, db_session):
    super_admin = db_session["super_admin"]
    headers = make_auth_header(super_admin.id)

    res = client.get("/api/v1/admin/verification/riders/queue", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "items" in data
    assert data["total"] >= 2
    # Verify that applicants from both universities are present
    uni_ids = {item["university_id"] for item in data["items"]}
    assert db_session["uni1"].id in uni_ids
    assert db_session["uni2"].id in uni_ids


def test_super_admin_queue_filter_by_university(client, db_session):
    super_admin = db_session["super_admin"]
    uni1 = db_session["uni1"]
    headers = make_auth_header(super_admin.id)

    res = client.get(f"/api/v1/admin/verification/riders/queue?university_id={uni1.id}", headers=headers)
    assert res.status_code == 200
    data = res.json()
    for item in data["items"]:
        assert item["university_id"] == uni1.id


def test_university_admin_queue_access_scoped_to_own_tenant(client, db_session):
    uni1_admin = db_session["uni1_admin"]
    uni1 = db_session["uni1"]
    headers = make_auth_header(uni1_admin.id)

    res = client.get("/api/v1/admin/verification/riders/queue", headers=headers)
    assert res.status_code == 200
    data = res.json()
    for item in data["items"]:
        assert item["university_id"] == uni1.id
        assert item["university_id"] != db_session["uni2"].id


def test_university_admin_cross_tenant_queue_access_rejected(client, db_session):
    uni1_admin = db_session["uni1_admin"]
    uni2 = db_session["uni2"]
    headers = make_auth_header(uni1_admin.id)

    # Uni 1 Admin trying to access Uni 2 queue
    res = client.get(f"/api/v1/admin/verification/riders/queue?university_id={uni2.id}", headers=headers)
    assert res.status_code == 403
    assert "assigned institution" in res.json()["detail"].lower()


def test_unauthorized_student_queue_access_rejected(client, db_session):
    normal_student = db_session["normal_student"]
    headers = make_auth_header(normal_student.id)

    res = client.get("/api/v1/admin/verification/riders/queue", headers=headers)
    assert res.status_code == 403


def test_unauthenticated_queue_access_rejected(client):
    res = client.get("/api/v1/admin/verification/riders/queue")
    assert res.status_code == 401


# =========================================================================
# 2. Secure Document Streaming API & Tenant Isolation
# =========================================================================
def test_secure_document_streaming_by_applicant_owner(client, db_session):
    pending_student = db_session["pending_student_uni1"]
    key_front1 = db_session["key_front1"]  # e.g. "documents/licenses/<uuid>.jpg"
    doc_path = key_front1.replace("documents/", "") if key_front1.startswith("documents/") else key_front1
    headers = make_auth_header(pending_student.id)

    res = client.get(f"/api/v1/documents/{doc_path}", headers=headers)
    assert res.status_code == 200
    assert res.headers.get("x-content-type-options") == "nosniff"
    assert "inline" in res.headers.get("content-disposition", "")
    assert res.headers.get("content-type") == "image/jpeg"
    assert len(res.content) > 0


def test_secure_document_streaming_by_super_admin(client, db_session):
    super_admin = db_session["super_admin"]
    key_front1 = db_session["key_front1"]
    doc_path = key_front1.replace("documents/", "") if key_front1.startswith("documents/") else key_front1
    headers = make_auth_header(super_admin.id)

    res = client.get(f"/api/v1/documents/{doc_path}", headers=headers)
    assert res.status_code == 200
    assert len(res.content) > 0


def test_secure_document_streaming_by_university_admin_own_tenant(client, db_session):
    uni1_admin = db_session["uni1_admin"]
    key_front1 = db_session["key_front1"]
    doc_path = key_front1.replace("documents/", "") if key_front1.startswith("documents/") else key_front1
    headers = make_auth_header(uni1_admin.id)

    res = client.get(f"/api/v1/documents/{doc_path}", headers=headers)
    assert res.status_code == 200


def test_secure_document_streaming_by_university_admin_cross_tenant_rejected(client, db_session):
    uni2_admin = db_session["uni2_admin"]  # Belongs to Uni 2
    key_front1 = db_session["key_front1"]  # Belongs to Uni 1 student
    doc_path = key_front1.replace("documents/", "") if key_front1.startswith("documents/") else key_front1
    headers = make_auth_header(uni2_admin.id)

    res = client.get(f"/api/v1/documents/{doc_path}", headers=headers)
    assert res.status_code == 403
    assert "different university tenant" in res.json()["detail"].lower()


def test_secure_document_streaming_by_other_student_rejected(client, db_session):
    normal_student = db_session["normal_student"]
    key_front1 = db_session["key_front1"]
    doc_path = key_front1.replace("documents/", "") if key_front1.startswith("documents/") else key_front1
    headers = make_auth_header(normal_student.id)

    res = client.get(f"/api/v1/documents/{doc_path}", headers=headers)
    assert res.status_code == 403
    assert "do not have permission" in res.json()["detail"].lower()


def test_secure_document_streaming_path_traversal_rejected(client, db_session):
    super_admin = db_session["super_admin"]
    headers = make_auth_header(super_admin.id)

    # Attempt directory traversal in filename
    res = client.get("/api/v1/documents/licenses/..%2f..%2fapp%2fmain.py", headers=headers)
    assert res.status_code in (400, 404)


def test_secure_document_streaming_missing_file_returns_404(client, db_session):
    super_admin = db_session["super_admin"]
    headers = make_auth_header(super_admin.id)

    res = client.get("/api/v1/documents/licenses/non_existent_file_000.jpg", headers=headers)
    assert res.status_code == 404


# =========================================================================
# 3. Approve Rider API & Edge Cases
# =========================================================================
def test_valid_rider_approval_workflow(client, db_session):
    uni1_admin = db_session["uni1_admin"]
    student = db_session["pending_student_uni1"]
    bike = db_session["bike_pending"]
    headers = make_auth_header(uni1_admin.id)

    res = client.patch(
        f"/api/v1/admin/users/{student.id}/verify-rider",
        json={"status": "approved", "note": "Documents verified by campus security."},
        headers=headers
    )
    assert res.status_code == 200
    data = res.json()
    assert data["rider_verification_status"] == "approved"
    assert data["is_rider"] is True
    assert data["rider_verified_at"] is not None

    # Check database state
    db = db_session["db"]
    db.refresh(student)
    db.refresh(bike)
    assert student.rider_verification_status == "approved"
    assert student.is_rider is True
    assert bike.is_verified is True

    # Verify ActivityLog created
    log = db.query(ActivityLog).filter(
        ActivityLog.user_id == student.id,
        ActivityLog.event_type == "rider_verified"
    ).first()
    assert log is not None
    assert uni1_admin.email in log.description

    # Verify Notification created
    notif = db.query(Notification).filter(
        Notification.user_id == student.id,
        Notification.title == "Rider Application Approved"
    ).first()
    assert notif is not None


def test_rider_approval_fails_if_not_pending(client, db_session):
    uni1_admin = db_session["uni1_admin"]
    approved_rider = db_session["approved_rider_uni1"]
    headers = make_auth_header(uni1_admin.id)

    res = client.patch(f"/api/v1/admin/users/{approved_rider.id}/verify-rider", headers=headers)
    assert res.status_code == 400
    assert "only pending rider applications can be approved" in res.json()["detail"].lower()


def test_rider_approval_fails_if_driving_license_expired(client, db_session):
    uni1_admin = db_session["uni1_admin"]
    expired_student = db_session["expired_license_student"]
    headers = make_auth_header(uni1_admin.id)

    res = client.patch(f"/api/v1/admin/users/{expired_student.id}/verify-rider", headers=headers)
    assert res.status_code == 400
    assert "driving license expired" in res.json()["detail"].lower()


def test_rider_approval_fails_if_documents_missing_from_disk(client, db_session):
    uni1_admin = db_session["uni1_admin"]
    student = db_session["pending_student_uni1"]
    # Point document to non-existent file
    student.license_front_url = "licenses/missing_file_000.jpg"
    db_session["db"].commit()

    headers = make_auth_header(uni1_admin.id)
    res = client.patch(f"/api/v1/admin/users/{student.id}/verify-rider", headers=headers)
    assert res.status_code == 400
    assert "missing from secure storage" in res.json()["detail"].lower()


def test_cross_tenant_rider_approval_rejected(client, db_session):
    uni2_admin = db_session["uni2_admin"]  # Uni 2 Admin
    student = db_session["pending_student_uni1"]  # Uni 1 Student
    headers = make_auth_header(uni2_admin.id)

    res = client.patch(f"/api/v1/admin/users/{student.id}/verify-rider", headers=headers)
    assert res.status_code == 403
    assert "assigned institution" in res.json()["detail"].lower()


# =========================================================================
# 4. Reject Rider API & Edge Cases
# =========================================================================
def test_valid_rider_rejection_workflow(client, db_session):
    uni1_admin = db_session["uni1_admin"]
    student = db_session["pending_student_uni1"]
    headers = make_auth_header(uni1_admin.id)

    rejection_reason = "Driving license photo is blurry and illegible."
    res = client.patch(
        f"/api/v1/admin/users/{student.id}/reject-rider",
        json={"reason": rejection_reason},
        headers=headers
    )
    assert res.status_code == 200
    data = res.json()
    assert data["rider_verification_status"] == "rejected"
    assert data["is_rider"] is False
    assert data["rider_rejection_reason"] == rejection_reason

    # Ensure documents remain intact on disk
    p = resolve_storage_path(student.license_front_url)
    assert p.exists()

    # Verify ActivityLog and Notification
    db = db_session["db"]
    log = db.query(ActivityLog).filter(
        ActivityLog.user_id == student.id,
        ActivityLog.event_type == "rider_rejected"
    ).first()
    assert log is not None
    assert rejection_reason in log.description

    notif = db.query(Notification).filter(
        Notification.user_id == student.id,
        Notification.title == "Rider Application Rejected"
    ).first()
    assert notif is not None
    assert rejection_reason in notif.message


def test_rider_rejection_fails_without_mandatory_reason(client, db_session):
    uni1_admin = db_session["uni1_admin"]
    student = db_session["pending_student_uni1"]
    headers = make_auth_header(uni1_admin.id)

    # Empty reason
    res = client.patch(f"/api/v1/admin/users/{student.id}/reject-rider", json={"reason": ""}, headers=headers)
    assert res.status_code in (400, 422)

    # Whitespace reason
    res2 = client.patch(f"/api/v1/admin/users/{student.id}/reject-rider", json={"reason": "   "}, headers=headers)
    assert res2.status_code in (400, 422)


def test_cross_tenant_rider_rejection_rejected(client, db_session):
    uni2_admin = db_session["uni2_admin"]
    student = db_session["pending_student_uni1"]
    headers = make_auth_header(uni2_admin.id)

    res = client.patch(
        f"/api/v1/admin/users/{student.id}/reject-rider",
        json={"reason": "Test cross-tenant rejection"},
        headers=headers
    )
    assert res.status_code == 403


# =========================================================================
# 5. Revoke Rider API & Edge Cases
# =========================================================================
def test_valid_rider_revocation_workflow(client, db_session):
    uni1_admin = db_session["uni1_admin"]
    approved_rider = db_session["approved_rider_uni1"]
    active_ride = db_session["active_ride"]
    completed_ride = db_session["completed_ride"]
    headers = make_auth_header(uni1_admin.id)

    revoke_reason = "Multiple reckless driving complaints submitted by passengers."
    res = client.post(
        f"/api/v1/admin/users/{approved_rider.id}/revoke-rider",
        json={"reason": revoke_reason},
        headers=headers
    )
    assert res.status_code == 200
    data = res.json()
    assert data["rider_verification_status"] == "revoked"
    assert data["is_rider"] is False

    # Check that active ride was cancelled
    db = db_session["db"]
    db.refresh(active_ride)
    db.refresh(completed_ride)
    assert active_ride.status == "cancelled"
    # Check that historical completed ride was preserved
    assert completed_ride.status == "completed"

    # Verify ActivityLog and Notification
    log = db.query(ActivityLog).filter(
        ActivityLog.user_id == approved_rider.id,
        ActivityLog.event_type == "rider_revoked"
    ).first()
    assert log is not None
    assert revoke_reason in log.description

    notif = db.query(Notification).filter(
        Notification.user_id == approved_rider.id,
        Notification.title == "Rider Privileges Revoked"
    ).first()
    assert notif is not None


def test_rider_revocation_fails_for_non_rider(client, db_session):
    uni1_admin = db_session["uni1_admin"]
    normal_student = db_session["normal_student"]
    headers = make_auth_header(uni1_admin.id)

    res = client.post(
        f"/api/v1/admin/users/{normal_student.id}/revoke-rider",
        json={"reason": "Not an approved rider"},
        headers=headers
    )
    assert res.status_code == 400
    assert "not currently an active or approved rider" in res.json()["detail"].lower()


# =========================================================================
# 6. Motorcycle Verification APIs
# =========================================================================
def test_motorcycle_verification_approval(client, db_session):
    uni1_admin = db_session["uni1_admin"]
    bike = db_session["bike_pending"]
    headers = make_auth_header(uni1_admin.id)

    res = client.patch(f"/api/v1/admin/motorcycles/{bike.id}/verify", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert data["is_verified"] is True

    db = db_session["db"]
    db.refresh(bike)
    assert bike.is_verified is True
    assert bike.rejection_reason is None

    # Verify ActivityLog and Notification
    log = db.query(ActivityLog).filter(
        ActivityLog.user_id == bike.user_id,
        ActivityLog.event_type == "motorcycle_verified"
    ).first()
    assert log is not None


def test_motorcycle_verification_rejection(client, db_session):
    uni1_admin = db_session["uni1_admin"]
    bike = db_session["bike_pending"]
    headers = make_auth_header(uni1_admin.id)

    reject_reason = "BRTA registration document is expired or does not match license plate."
    res = client.patch(
        f"/api/v1/admin/motorcycles/{bike.id}/reject",
        json={"reason": reject_reason},
        headers=headers
    )
    assert res.status_code == 200
    data = res.json()
    assert data["is_verified"] is False
    assert data["rejection_reason"] == reject_reason

    db = db_session["db"]
    db.refresh(bike)
    assert bike.is_verified is False
    assert bike.rejection_reason == reject_reason


def test_cross_tenant_motorcycle_verification_rejected(client, db_session):
    uni2_admin = db_session["uni2_admin"]  # Uni 2 Admin
    bike = db_session["bike_pending"]  # Uni 1 Student Bike
    headers = make_auth_header(uni2_admin.id)

    res = client.patch(f"/api/v1/admin/motorcycles/{bike.id}/verify", headers=headers)
    assert res.status_code == 403
