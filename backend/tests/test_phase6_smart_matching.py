import pytest
from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.db.base import Base
from app.db.session import get_db
from app.core.security import get_password_hash, create_access_token
from app.core.gis import (
    resolve_coordinates,
    haversine_distance,
    get_road_route,
    calculate_commute_detour,
)
from app.models.university import University
from app.models.user import User, UserRole
from app.models.motorcycle import Motorcycle
from app.models.ride import Ride
from app.models.user_block import UserBlock
from app.services.matching_service import MatchingService


SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()

    # 1. Universities
    uni_diu = University(
        name="Daffodil International University",
        slug="diu",
        email_domain="diu.edu.bd",
        primary_color="#16a34a",
        is_active=True,
    )
    uni_bracu = University(
        name="BRAC University",
        slug="bracu",
        email_domain="g.bracu.ac.bd",
        primary_color="#0284c7",
        is_active=True,
    )
    db.add_all([uni_diu, uni_bracu])
    db.commit()
    db.refresh(uni_diu)
    db.refresh(uni_bracu)

    valid_future_date = (datetime.now(timezone.utc) + timedelta(days=365)).strftime("%Y-%m-%d")
    expired_date = (datetime.now(timezone.utc) - timedelta(days=10)).strftime("%Y-%m-%d")

    # 2. DIU Verified Rider 1 (Top Rated)
    rider1 = User(
        university_id=uni_diu.id,
        full_name="Fahim Top Rider",
        username="fahim_top",
        email="fahim.top@diu.edu.bd",
        password_hash=get_password_hash("pass123"),
        student_id="201-15-7771",
        role=UserRole.STUDENT,
        is_rider=True,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="approved",
        student_id_verified=True,
        driving_license_number="DL-FAHIM-01",
        driving_license_expiry=valid_future_date,
        rating_avg=4.9,
        rating_count=12,
    )

    # 3. DIU Verified Rider 2 (Standard)
    rider2 = User(
        university_id=uni_diu.id,
        full_name="Shakil Rider",
        username="shakil_rider",
        email="shakil.rider@diu.edu.bd",
        password_hash=get_password_hash("pass123"),
        student_id="201-15-7772",
        role=UserRole.STUDENT,
        is_rider=True,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="approved",
        student_id_verified=True,
        driving_license_number="DL-SHAKIL-02",
        driving_license_expiry=valid_future_date,
        rating_avg=4.2,
        rating_count=3,
    )

    # 4. DIU Rider with Expired License
    rider_expired = User(
        university_id=uni_diu.id,
        full_name="Expired Rider",
        username="expired_rider",
        email="expired.rider@diu.edu.bd",
        password_hash=get_password_hash("pass123"),
        student_id="201-15-7773",
        role=UserRole.STUDENT,
        is_rider=True,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="approved",
        driving_license_number="DL-EXPIRED-03",
        driving_license_expiry=expired_date,
    )

    # 5. DIU Passenger (The Match Seeker)
    passenger = User(
        university_id=uni_diu.id,
        full_name="Amina Passenger",
        username="amina_pass",
        email="amina.pass@diu.edu.bd",
        password_hash=get_password_hash("pass123"),
        student_id="201-15-8888",
        role=UserRole.STUDENT,
        is_rider=False,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
    )

    # 6. BRACU Rider (Cross Tenant)
    rider_bracu = User(
        university_id=uni_bracu.id,
        full_name="BRACU Rider",
        username="bracu_rider",
        email="rider@g.bracu.ac.bd",
        password_hash=get_password_hash("pass123"),
        student_id="211-01-9999",
        role=UserRole.STUDENT,
        is_rider=True,
        is_passenger=True,
        is_email_verified=True,
        is_active=True,
        rider_verification_status="approved",
        driving_license_number="DL-BRACU-04",
        driving_license_expiry=valid_future_date,
    )

    db.add_all([rider1, rider2, rider_expired, passenger, rider_bracu])
    db.commit()
    for u in [rider1, rider2, rider_expired, passenger, rider_bracu]:
        db.refresh(u)

    # Seed motorcycles
    bike1 = Motorcycle(
        user_id=rider1.id,
        brand="Yamaha",
        model="FZS V3",
        license_plate="DHAKA-METRO-LA-11-2233",
        color="Matte Black",
        cc=150,
        is_active=True,
        is_verified=True,
    )
    bike2 = Motorcycle(
        user_id=rider2.id,
        brand="Honda",
        model="Hornet",
        license_plate="DHAKA-METRO-HA-44-5566",
        color="Red",
        cc=160,
        is_active=True,
        is_verified=True,
    )
    bike_exp = Motorcycle(
        user_id=rider_expired.id,
        brand="Suzuki",
        model="Gixxer",
        license_plate="DHAKA-METRO-LA-77-8899",
        color="Blue",
        cc=155,
        is_active=True,
        is_verified=True,
    )
    bike_bracu = Motorcycle(
        user_id=rider_bracu.id,
        brand="Bajaj",
        model="Pulsar",
        license_plate="DHAKA-METRO-LA-12-3456",
        color="Black",
        cc=150,
        is_active=True,
        is_verified=True,
    )
    db.add_all([bike1, bike2, bike_exp, bike_bracu])
    db.commit()

    # Seed active rides
    dep_soon = datetime.now(timezone.utc) + timedelta(minutes=45)
    dep_later = datetime.now(timezone.utc) + timedelta(hours=4)

    # Ride 1: Mirpur 10 -> DIU Ashulia (matches passenger near Mirpur 10 going to DIU Knowledge Tower)
    ride1 = Ride(
        rider_id=rider1.id,
        motorcycle_id=bike1.id,
        university_id=uni_diu.id,
        origin="Mirpur 10 Roundabout",
        destination="DIU Knowledge Tower Ashulia",
        corridor="Mirpur 10 - Ashulia",
        departure_time=dep_soon,
        available_seats=1,
        contribution_bdt=80,
        helmet_provided=True,
        status="active",
    )
    # Ride 2: Dhanmondi 27 -> DIU Ashulia
    ride2 = Ride(
        rider_id=rider2.id,
        motorcycle_id=bike2.id,
        university_id=uni_diu.id,
        origin="Dhanmondi 27",
        destination="DIU Smart City Gate 1",
        corridor="Dhanmondi - Ashulia",
        departure_time=dep_later,
        available_seats=1,
        contribution_bdt=95,
        helmet_provided=True,
        status="active",
    )
    # Ride 3: Ride offered by expired rider (should be excluded)
    ride3 = Ride(
        rider_id=rider_expired.id,
        motorcycle_id=bike_exp.id,
        university_id=uni_diu.id,
        origin="Mirpur 10 Roundabout",
        destination="DIU Knowledge Tower Ashulia",
        corridor="Mirpur 10 - Ashulia",
        departure_time=dep_soon,
        available_seats=1,
        contribution_bdt=70,
        helmet_provided=True,
        status="active",
    )
    # Ride 4: BRACU ride (cross-tenant)
    ride4 = Ride(
        rider_id=rider_bracu.id,
        motorcycle_id=bike_bracu.id,
        university_id=uni_bracu.id,
        origin="Mohakhali Wireless",
        destination="BRAC University Merul Badda",
        corridor="Mohakhali - Merul Badda",
        departure_time=dep_soon,
        available_seats=1,
        contribution_bdt=50,
        helmet_provided=True,
        status="active",
    )

    db.add_all([ride1, ride2, ride3, ride4])
    db.commit()
    for r in [ride1, ride2, ride3, ride4]:
        db.refresh(r)

    data = {
        "db": db,
        "uni_diu": uni_diu,
        "uni_bracu": uni_bracu,
        "rider1": rider1,
        "rider2": rider2,
        "rider_expired": rider_expired,
        "passenger": passenger,
        "rider_bracu": rider_bracu,
        "ride1": ride1,
        "ride2": ride2,
        "ride3": ride3,
        "ride4": ride4,
    }

    try:
        yield data
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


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


# =============================================================================
# 1. GIS & GEOGRAPHIC CALCULATION TESTS
# =============================================================================
def test_gis_landmark_coordinate_resolution():
    coords_mirpur = resolve_coordinates("Mirpur 10 Roundabout")
    assert coords_mirpur is not None
    assert abs(coords_mirpur[0] - 23.8071) < 0.01
    assert abs(coords_mirpur[1] - 90.3686) < 0.01

    coords_diu = resolve_coordinates("DIU Knowledge Tower Ashulia")
    assert coords_diu is not None
    assert abs(coords_diu[0] - 23.8769) < 0.01

    # Coordinate direct string
    coords_direct = resolve_coordinates("23.8103, 90.4125")
    assert coords_direct == (23.8103, 90.4125)


def test_gis_haversine_and_road_route_calculation():
    c_m10 = resolve_coordinates("Mirpur 10 Roundabout")
    c_diu = resolve_coordinates("DIU Knowledge Tower Ashulia")
    assert c_m10 and c_diu

    h_dist = haversine_distance(c_m10, c_diu)
    assert 7.0 < h_dist < 12.0  # Approx 9.2 km geodesic

    # Test get_road_route
    route = get_road_route(c_m10, c_diu)
    assert route["distance_km"] > h_dist  # Road distance must exceed straight-line
    assert route["duration_minutes"] > 0
    assert route["routing_source"] in ("osrm_road_network", "estimated_road_network")


def test_gis_commute_detour_calculation():
    # Rider travelling Mirpur 10 -> DIU Ashulia
    # Passenger pickup Mirpur 10 Bus Stand -> DIU Knowledge Tower
    detour = calculate_commute_detour(
        rider_origin="Mirpur 10 Roundabout",
        rider_dest="DIU Knowledge Tower Ashulia",
        passenger_pickup="Mirpur 10 Bus Stand",
        passenger_dest="DIU Knowledge Tower Ashulia",
    )
    # Since pickup is right at Mirpur 10 and dest is identical, detour should be minimal
    assert detour["detour_km"] <= 1.5
    assert detour["base_distance_km"] > 0
    assert detour["joint_distance_km"] >= detour["base_distance_km"]


# =============================================================================
# 2. MATCHING SCORING & EXPLANATION ALGORITHM TESTS
# =============================================================================
def test_smart_matching_high_score_for_aligned_route(db_session):
    ride1 = db_session["ride1"]
    dep_str = ride1.departure_time.strftime("%H:%M")
    date_str = ride1.departure_time.strftime("%Y-%m-%d")

    score, level, color, reasons, breakdown, detour = MatchingService.calculate_score(
        ride=ride1,
        pickup="Mirpur 10",
        destination="DIU Knowledge Tower",
        preferred_date=date_str,
        preferred_time=dep_str,
        corridor="Mirpur 10 - Ashulia",
    )
    assert 80 <= score <= 100
    assert level == "Excellent Match"
    assert color == "#10b981"
    assert len(reasons) >= 2
    assert "pickup_proximity_and_detour" in breakdown
    assert "destination_and_corridor" in breakdown
    assert "departure_schedule" in breakdown
    assert "rider_and_bike_vetting" in breakdown
    assert "reliability_and_safety" in breakdown


# =============================================================================
# 3. SAME-UNIVERSITY & EXPIRED RIDER FILTERING TESTS
# =============================================================================
def test_matching_endpoint_same_university_isolation(client, db_session):
    passenger = db_session["passenger"]  # DIU student
    headers = make_auth_header(passenger.id)

    res = client.get("/api/v1/rides/matches?pickup=Mirpur", headers=headers)
    assert res.status_code == 200
    matches = res.json()

    assert len(matches) >= 1
    # All matches MUST belong to DIU (uni_id == 1)
    for m in matches:
        assert m["university_id"] == passenger.university_id
        assert m["rider_id"] != passenger.id  # Excludes self


def test_matching_excludes_expired_driving_license_riders(client, db_session):
    passenger = db_session["passenger"]
    headers = make_auth_header(passenger.id)

    res = client.get("/api/v1/rides/matches", headers=headers)
    assert res.status_code == 200
    matches = res.json()

    # Confirm ride3 (offered by expired rider) is NOT present
    ride3_id = db_session["ride3"].id
    matched_ids = [m["id"] for m in matches]
    assert ride3_id not in matched_ids


# =============================================================================
# 4. BLOCKED USER EXCLUSION TESTS
# =============================================================================
def test_user_blocking_and_matching_exclusion(client, db_session):
    passenger = db_session["passenger"]
    rider1 = db_session["rider1"]
    p_headers = make_auth_header(passenger.id)
    r1_headers = make_auth_header(rider1.id)

    # Initially, ride1 is in matches
    res_before = client.get("/api/v1/rides/matches", headers=p_headers)
    assert res_before.status_code == 200
    ids_before = [m["id"] for m in res_before.json()]
    assert db_session["ride1"].id in ids_before

    # Passenger blocks rider1
    block_res = client.post(
        f"/api/v1/users/blocks/{rider1.id}",
        json={"reason": "Safety preference"},
        headers=p_headers,
    )
    assert block_res.status_code == 201

    # Now ride1 MUST be excluded from passenger's matches
    res_after = client.get("/api/v1/rides/matches", headers=p_headers)
    assert res_after.status_code == 200
    ids_after = [m["id"] for m in res_after.json()]
    assert db_session["ride1"].id not in ids_after

    # Also test reverse: Rider searching passenger or vice-versa
    # Unblock rider1
    unblock_res = client.delete(f"/api/v1/users/blocks/{rider1.id}", headers=p_headers)
    assert unblock_res.status_code == 200

    # After unblocking, ride1 reappears
    res_restored = client.get("/api/v1/rides/matches", headers=p_headers)
    assert res_restored.status_code == 200
    ids_restored = [m["id"] for m in res_restored.json()]
    assert db_session["ride1"].id in ids_restored


# =============================================================================
# 5. MATCH SORTING AND FILTERING TESTS
# =============================================================================
def test_match_sorting_and_filtering(client, db_session):
    passenger = db_session["passenger"]
    headers = make_auth_header(passenger.id)

    # Sort by match_score
    res_score = client.get("/api/v1/rides/matches?sort_by=match_score", headers=headers)
    assert res_score.status_code == 200
    matches_score = res_score.json()
    if len(matches_score) >= 2:
        assert matches_score[0]["match_score"] >= matches_score[1]["match_score"]
        assert matches_score[0]["is_best_match"] is True

    # Sort by cost
    res_cost = client.get("/api/v1/rides/matches?sort_by=cost", headers=headers)
    assert res_cost.status_code == 200
    matches_cost = res_cost.json()
    if len(matches_cost) >= 2:
        assert matches_cost[0]["contribution_bdt"] <= matches_cost[1]["contribution_bdt"]

    # Filter by min_match_score
    res_filter = client.get("/api/v1/rides/matches?min_match_score=95", headers=headers)
    assert res_filter.status_code == 200
    matches_filter = res_filter.json()
    for m in matches_filter:
        assert m["match_score"] >= 95
