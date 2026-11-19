import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.main import app
from app.db.session import SessionLocal
from app.core.security import create_access_token
from app.models.user import User, UserRole
from app.models.contact_message import ContactMessage
from app.models.support_ticket import SupportTicket
from app.models.saved_route import SavedRoute
from app.models.incident_report import IncidentReport

client = TestClient(app)


@pytest.fixture
def db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture
def test_student(db_session: Session):
    student = db_session.scalars(
        select(User).where(User.role == UserRole.STUDENT, User.is_active == True)
    ).first()
    assert student is not None, "Test requires at least one student."
    return student


@pytest.fixture
def student_auth_headers(test_student: User):
    token = create_access_token(str(test_student.id))
    return {"Authorization": f"Bearer {token}"}


# =========================================================================
# 1. CONTACT FORM ENDPOINT TESTS
# =========================================================================
def test_contact_form_submission_success(db_session: Session):
    payload = {
        "name": "Tanvir Rahman",
        "email": "tanvir.test@diu.edu.bd",
        "role": "student",
        "subject": "Inquiry regarding campus gate pickup",
        "message": "Hello, I wanted to ask about the official pickup location near DIU Gate 2."
    }
    response = client.post("/api/v1/contact", json=payload)
    assert response.status_code == 201, f"Failed: {response.text}"
    data = response.json()
    assert data["name"] == payload["name"]
    assert data["email"] == payload["email"]
    assert data["is_resolved"] is False

    # Verify persistence
    saved = db_session.get(ContactMessage, data["id"])
    assert saved is not None
    assert saved.subject == payload["subject"]

    # Cleanup
    db_session.delete(saved)
    db_session.commit()


def test_contact_form_validation_failure():
    # Invalid email & too short message
    payload = {
        "name": "T",
        "email": "invalid-email",
        "role": "student",
        "subject": "",
        "message": "short"
    }
    response = client.post("/api/v1/contact", json=payload)
    assert response.status_code == 422


# =========================================================================
# 2. SUPPORT TICKETS ENDPOINT TESTS
# =========================================================================
def test_create_and_list_support_tickets(
    test_student: User,
    student_auth_headers: dict,
    db_session: Session
):
    payload = {
        "category": "lost_found",
        "subject": "Lost student ID card during commute",
        "description": "I believe I dropped my student ID card near the main campus parking lot yesterday."
    }
    # 1. Create ticket
    create_res = client.post(
        "/api/v1/support/tickets",
        json=payload,
        headers=student_auth_headers
    )
    assert create_res.status_code == 201, f"Failed: {create_res.text}"
    ticket_data = create_res.json()
    assert ticket_data["ticket_number"].startswith("VC-")
    assert ticket_data["category"] == "lost_found"
    assert ticket_data["status"] == "open"
    ticket_id = ticket_data["id"]

    # 2. List user tickets
    list_res = client.get("/api/v1/support/tickets/my", headers=student_auth_headers)
    assert list_res.status_code == 200
    my_tickets = list_res.json()
    matching = [t for t in my_tickets if t["id"] == ticket_id]
    assert len(matching) == 1
    assert matching[0]["subject"] == payload["subject"]

    # Cleanup
    ticket = db_session.get(SupportTicket, ticket_id)
    if ticket:
        db_session.delete(ticket)
        db_session.commit()


# =========================================================================
# 3. SAVED ROUTES ENDPOINT TESTS
# =========================================================================
def test_saved_routes_lifecycle(
    test_student: User,
    student_auth_headers: dict,
    db_session: Session
):
    # 1. Create a saved route
    payload = {
        "name": "Mirpur 10 to DIU Smart City",
        "origin": "Mirpur 10 Roundabout",
        "destination": "DIU Knowledge Tower",
        "corridor": "Mirpur - Ashulia"
    }
    create_res = client.post(
        "/api/v1/users/saved-routes",
        json=payload,
        headers=student_auth_headers
    )
    assert create_res.status_code == 201, f"Failed: {create_res.text}"
    route_data = create_res.json()
    assert route_data["name"] == payload["name"]
    route_id = route_data["id"]

    # 2. List saved routes
    list_res = client.get("/api/v1/users/saved-routes", headers=student_auth_headers)
    assert list_res.status_code == 200
    routes = list_res.json()
    found = [r for r in routes if r["id"] == route_id]
    assert len(found) == 1

    # 3. Delete saved route
    del_res = client.delete(f"/api/v1/users/saved-routes/{route_id}", headers=student_auth_headers)
    assert del_res.status_code == 200

    # 4. Confirm deleted
    post_del_res = client.get("/api/v1/users/saved-routes", headers=student_auth_headers)
    remaining = [r for r in post_del_res.json() if r["id"] == route_id]
    assert len(remaining) == 0


# =========================================================================
# 4. CAMPUS SOS EMERGENCY ALERT TESTS
# =========================================================================
def test_trigger_general_campus_sos(
    test_student: User,
    student_auth_headers: dict,
    db_session: Session
):
    payload = {
        "current_lat": 23.8768,
        "current_lng": 90.3201,
        "note": "Test emergency trigger from QA suite"
    }
    sos_res = client.post("/api/v1/safety/sos", json=payload, headers=student_auth_headers)
    assert sos_res.status_code == 200, f"Failed: {sos_res.text}"
    sos_data = sos_res.json()
    assert "incident_id" in sos_data
    assert sos_data["status"] == "open"
    incident_id = sos_data["incident_id"]

    # Verify incident report created in DB
    incident = db_session.get(IncidentReport, incident_id)
    assert incident is not None
    assert incident.severity == "critical"
    assert incident.reporter_id == test_student.id

    # Cleanup test incident
    db_session.delete(incident)
    db_session.commit()
