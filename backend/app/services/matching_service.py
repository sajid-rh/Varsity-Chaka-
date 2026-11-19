import logging
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Tuple, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import select, and_, or_, desc

from app.models.ride import Ride
from app.models.user import User
from app.models.motorcycle import Motorcycle
from app.models.user_block import UserBlock
from app.schemas.ride import SmartMatchItem, PublicRiderInfo
from app.schemas.motorcycle import MotorcycleResponse
from app.core.gis import (
    resolve_coordinates,
    haversine_distance,
    get_road_route,
    calculate_commute_detour,
)

logger = logging.getLogger("varsity_chaka.matching_service")


class MatchingService:
    """
    Phase 6: Authoritative Smart Matching System for University Commuters.
    Calculates dynamic Match Score (0 - 100), Detour Distance, Travel Time,
    and natural match explanations.
    Enforces multi-tenant same-university isolation, verified-rider filtering,
    and bi-directional blocked user exclusion.
    """

    @staticmethod
    def calculate_score(
        ride: Ride,
        pickup: Optional[str] = None,
        destination: Optional[str] = None,
        preferred_date: Optional[str] = None,
        preferred_time: Optional[str] = None,
        corridor: Optional[str] = None,
    ) -> Tuple[int, str, str, List[str], Dict[str, int], Dict[str, Any]]:
        """
        Calculates authoritative Match Score (0 - 100) based on:
        1. Pickup proximity & road network detour (30 pts)
        2. Destination & campus corridor overlap (25 pts)
        3. Departure schedule compatibility (20 pts)
        4. Verified rider & active motorcycle guarantees (15 pts)
        5. Rider reliability, safety & rating (10 pts)
        """
        score_breakdown: Dict[str, int] = {}
        reasons: List[str] = []

        rider_origin = ride.origin or ""
        rider_dest = ride.destination or ""
        p_pickup = (pickup or "").strip()
        p_dest = (destination or "").strip()

        # =====================================================================
        # 1. GIS Road Detour & Pickup Proximity (Max 30 pts)
        # =====================================================================
        detour_info = {
            "detour_km": 0.0,
            "detour_minutes": 0,
            "routing_source": "identical_corridor",
            "pickup_distance_km": 0.0,
            "dest_distance_km": 0.0,
        }

        if p_pickup and p_dest:
            detour_info = calculate_commute_detour(
                rider_origin=rider_origin,
                rider_dest=rider_dest,
                passenger_pickup=p_pickup,
                passenger_dest=p_dest,
            )
            detour_km = detour_info["detour_km"]
            p_dist_km = detour_info["pickup_distance_km"]

            # Detour scoring curve
            if detour_km <= 0.8:
                pickup_score = 30
                reasons.append(f"Minimal detour (+{detour_km:.1f} km, ~{detour_info['detour_minutes']} mins)")
            elif detour_km <= 2.0:
                pickup_score = 26
                reasons.append(f"Low detour (+{detour_km:.1f} km along primary route)")
            elif detour_km <= 4.0:
                pickup_score = 20
                reasons.append(f"Convenient corridor detour (+{detour_km:.1f} km)")
            elif detour_km <= 7.0:
                pickup_score = 14
                reasons.append(f"Moderate route detour (+{detour_km:.1f} km)")
            else:
                pickup_score = 8
                reasons.append(f"Significant detour (+{detour_km:.1f} km)")

            if p_dist_km <= 1.0:
                reasons.append(f"Pickup point is within walking distance ({p_dist_km:.1f} km of origin)")
        elif p_pickup:
            c_ro = resolve_coordinates(rider_origin)
            c_pp = resolve_coordinates(p_pickup)
            if c_ro and c_pp:
                route = get_road_route(c_ro, c_pp)
                dist_km = route["distance_km"]
                detour_info["pickup_distance_km"] = dist_km
                detour_info["detour_km"] = round(dist_km * 0.8, 1)
                detour_info["detour_minutes"] = route["duration_minutes"]
                detour_info["routing_source"] = route["routing_source"]

                if dist_km <= 1.5:
                    pickup_score = 28
                    reasons.append(f"Pickup is {dist_km:.1f} km from rider's departure point")
                elif dist_km <= 3.5:
                    pickup_score = 22
                    reasons.append(f"Pickup is {dist_km:.1f} km away along travel route")
                else:
                    pickup_score = 14
            else:
                # Textual fallback
                r_o_lower = rider_origin.lower()
                p_p_lower = p_pickup.lower()
                if p_p_lower in r_o_lower or r_o_lower in p_p_lower:
                    pickup_score = 25
                    reasons.append(f"Pickup spot aligns with '{ride.origin}'")
                else:
                    pickup_score = 15
        else:
            # Baseline when passenger did not specify pickup
            pickup_score = 20
            reasons.append("Available along active campus route")

        score_breakdown["pickup_proximity_and_detour"] = pickup_score

        # =====================================================================
        # 2. Destination & Route Corridor Overlap (Max 25 pts)
        # =====================================================================
        dest_score = 0
        r_dest_clean = rider_dest.strip().lower()
        r_corridor = (ride.corridor or "").strip().lower()

        if p_dest:
            d_clean = p_dest.lower()
            if d_clean == r_dest_clean:
                dest_score = 25
                reasons.append(f"Destination directly matches '{ride.destination}'")
            elif d_clean in r_dest_clean or r_dest_clean in d_clean:
                dest_score = 22
                reasons.append(f"Drop-off aligns with '{ride.destination}'")
            else:
                c_rd = resolve_coordinates(rider_dest)
                c_pd = resolve_coordinates(p_dest)
                if c_rd and c_pd:
                    d_route = get_road_route(c_pd, c_rd)
                    d_dist_km = d_route["distance_km"]
                    detour_info["dest_distance_km"] = d_dist_km
                    if d_dist_km <= 1.5:
                        dest_score = 22
                        reasons.append(f"Drop-off zone is within {d_dist_km:.1f} km of campus destination")
                    elif d_dist_km <= 3.5:
                        dest_score = 17
                        reasons.append(f"Drop-off zone within {d_dist_km:.1f} km of campus destination")
                    else:
                        dest_score = 10
                else:
                    d_words = set(w for w in d_clean.replace("-", " ").replace(",", " ").split() if len(w) > 2)
                    dest_words = set(w for w in r_dest_clean.replace("-", " ").replace(",", " ").split() if len(w) > 2)
                    common = d_words.intersection(dest_words)
                    if common:
                        dest_score = 18
                        reasons.append(f"Shares destination hub ({', '.join(common).title()})")
                    elif corridor and corridor.strip().lower() in r_corridor:
                        dest_score = 15
                        reasons.append(f"Follows your selected '{ride.corridor}' corridor")
                    else:
                        dest_score = 8
        elif corridor and corridor.strip():
            if corridor.strip().lower() in r_corridor:
                dest_score = 24
                reasons.append(f"Follows your requested '{ride.corridor}' corridor")
            else:
                dest_score = 12
        else:
            dest_score = 18

        score_breakdown["destination_and_corridor"] = dest_score

        # =====================================================================
        # 3. Departure Schedule Compatibility (Max 20 pts)
        # =====================================================================
        time_score = 0
        ride_time = ride.departure_time
        if ride_time.tzinfo is None:
            ride_time = ride_time.replace(tzinfo=timezone.utc)

        target_dt = None
        if preferred_date and preferred_date.strip():
            try:
                date_part = datetime.strptime(preferred_date.strip(), "%Y-%m-%d").date()
                if preferred_time and preferred_time.strip():
                    time_part = datetime.strptime(preferred_time.strip(), "%H:%M").time()
                    target_dt = datetime.combine(date_part, time_part).replace(tzinfo=timezone.utc)
                else:
                    target_dt = datetime.combine(date_part, datetime.min.time()).replace(tzinfo=timezone.utc)
            except (ValueError, TypeError):
                target_dt = None

        if target_dt and preferred_time and preferred_time.strip():
            diff_mins = abs((ride_time - target_dt).total_seconds()) / 60.0
            if diff_mins <= 15:
                time_score = 20
                reasons.append(f"Departs within {int(diff_mins)} mins of your requested time")
            elif diff_mins <= 35:
                time_score = 16
                reasons.append(f"Departs within ~{int(diff_mins)} mins of schedule")
            elif diff_mins <= 65:
                time_score = 12
                reasons.append(f"Departure within ~{int(diff_mins)} mins of schedule")
            elif diff_mins <= 120:
                time_score = 8
                reasons.append("Departs on your requested date with ~2h window")
            elif ride_time.date() == target_dt.date():
                time_score = 5
                reasons.append("Departs on your preferred day")
            else:
                time_score = 2
        elif target_dt:
            if ride_time.date() == target_dt.date():
                time_score = 18
                reasons.append("Departs on your selected travel date")
            else:
                time_score = 5
        elif preferred_time and preferred_time.strip():
            try:
                t_pref = datetime.strptime(preferred_time.strip(), "%H:%M").time()
                mins_ride = ride_time.hour * 60 + ride_time.minute
                mins_pref = t_pref.hour * 60 + t_pref.minute
                time_diff = abs(mins_ride - mins_pref)
                if time_diff <= 30:
                    time_score = 18
                    reasons.append("Departs near your preferred commute time")
                elif time_diff <= 60:
                    time_score = 14
                else:
                    time_score = 8
            except (ValueError, TypeError):
                time_score = 12
        else:
            time_score = 14
            reasons.append("Upcoming scheduled commute departure")

        score_breakdown["departure_schedule"] = time_score

        # =====================================================================
        # 4. Verified Rider & Active Motorcycle Guarantee (Max 15 pts)
        # =====================================================================
        rider = ride.rider
        bike = ride.motorcycle
        vetting_score = 0

        if rider and getattr(rider, "is_rider", False) and getattr(rider, "rider_verification_status", "") == "approved":
            vetting_score += 9
        if rider and getattr(rider, "student_id_verified", False):
            vetting_score += 3
        if bike and getattr(bike, "is_verified", False):
            vetting_score += 3

        score_breakdown["rider_and_bike_vetting"] = vetting_score
        reasons.append("Verified campus student rider with verified motorcycle")

        # =====================================================================
        # 5. Reliability Score & Safety Amenities (Max 10 pts)
        # =====================================================================
        rel_score = 0
        if rider:
            rating = getattr(rider, "rating_avg", 5.0) or 5.0
            rating_count = getattr(rider, "rating_count", 0) or 0
            if rating >= 4.8:
                rel_score += 5
            elif rating >= 4.5:
                rel_score += 4
            elif rating >= 4.0:
                rel_score += 3
            else:
                rel_score += 2

            if rating_count >= 5:
                rel_score += 2
            elif rating_count > 0:
                rel_score += 1

            if rating >= 4.8 and rating_count > 0:
                reasons.append(f"Top-rated commuter ({rating:.1f}★ with {rating_count} reviews)")

        if ride.helmet_provided:
            rel_score += 2
            reasons.append("Strict 1:1 motorcycle safety with passenger helmet provided")

        if ride.available_seats == 1:
            rel_score += 1

        score_breakdown["reliability_and_safety"] = min(10, rel_score)

        # =====================================================================
        # Total Match Score Calculation (0 - 100)
        # =====================================================================
        total_score = sum(score_breakdown.values())
        total_score = min(100, max(0, total_score))

        # Categorization
        if total_score >= 82:
            match_level = "Excellent Match"
            badge_color = "#10b981"  # Emerald
        elif total_score >= 68:
            match_level = "Good Match"
            badge_color = "#3b82f6"  # Blue
        elif total_score >= 50:
            match_level = "Fair Match"
            badge_color = "#f59e0b"  # Amber
        else:
            match_level = "Possible Match"
            badge_color = "#94a3b8"  # Slate

        # Deduplicate reasons
        unique_reasons: List[str] = []
        for r in reasons:
            if r not in unique_reasons:
                unique_reasons.append(r)

        return total_score, match_level, badge_color, unique_reasons[:4], score_breakdown, detour_info

    @classmethod
    def find_matches(
        cls,
        db: Session,
        current_user: Optional[User] = None,
        pickup: Optional[str] = None,
        destination: Optional[str] = None,
        preferred_date: Optional[str] = None,
        preferred_time: Optional[str] = None,
        corridor: Optional[str] = None,
        max_contribution: Optional[int] = None,
        min_match_score: Optional[int] = None,
        university_id: Optional[int] = None,
        sort_by: str = "match_score",  # match_score, detour, departure_time, cost
        limit: int = 50,
        skip: int = 0,
    ) -> List[SmartMatchItem]:
        """
        Retrieves, filters, scores, and ranks candidate rides.
        Enforces:
        - Multi-tenant Same-University Isolation
        - Verified-Rider & Active Motorcycle security gates
        - License Expiry hard safeguard
        - Bi-directional Blocked User Exclusion
        - Road-network detour and proximity scoring
        """
        # 1. Authoritative University Context
        target_uni_id = None
        if current_user and current_user.role not in ("admin", "super_admin"):
            target_uni_id = current_user.university_id
        elif university_id is not None:
            target_uni_id = university_id

        # 2. Blocked User Identification (Bi-directional)
        excluded_rider_ids = set()
        if current_user:
            # Users blocked by current_user
            blocked_by_caller = db.scalars(
                select(UserBlock.blocked_id).where(UserBlock.blocker_id == current_user.id)
            ).all()
            excluded_rider_ids.update(blocked_by_caller)

            # Users who blocked current_user
            callers_blockers = db.scalars(
                select(UserBlock.blocker_id).where(UserBlock.blocked_id == current_user.id)
            ).all()
            excluded_rider_ids.update(callers_blockers)

            # Exclude current user's own rides
            excluded_rider_ids.add(current_user.id)

        # 3. Candidate Query with Strict Security & Operational Gates
        now_threshold = datetime.now(timezone.utc) - timedelta(minutes=15)
        today_date = datetime.now(timezone.utc).date()

        query = (
            select(Ride)
            .join(Ride.rider)
            .join(Ride.motorcycle)
            .where(
                Ride.status == "active",
                Ride.available_seats > 0,
                User.is_rider.is_(True),
                User.rider_verification_status == "approved",
                User.is_active.is_(True),
                Motorcycle.is_active.is_(True),
                Motorcycle.is_verified.is_(True),
                Ride.departure_time >= now_threshold,
            )
        )

        if target_uni_id is not None:
            query = query.where(Ride.university_id == target_uni_id)

        if excluded_rider_ids:
            query = query.where(Ride.rider_id.not_in(list(excluded_rider_ids)))

        if max_contribution is not None:
            query = query.where(Ride.contribution_bdt <= max_contribution)

        candidate_rides = db.scalars(query).all()

        if not candidate_rides:
            return []

        # 4. Filter out any riders whose driving license has expired
        valid_candidates: List[Ride] = []
        for ride in candidate_rides:
            rider = ride.rider
            if rider and rider.driving_license_expiry:
                try:
                    exp_date = datetime.strptime(rider.driving_license_expiry, "%Y-%m-%d").date()
                    if exp_date < today_date:
                        continue  # Exclude expired rider
                except ValueError:
                    pass
            valid_candidates.append(ride)

        if not valid_candidates:
            return []

        # 5. Calculate Multi-Factor Smart Match Score & Detour
        matched_results: List[SmartMatchItem] = []
        for ride in valid_candidates:
            score, level, color, reasons, breakdown, detour = cls.calculate_score(
                ride=ride,
                pickup=pickup,
                destination=destination,
                preferred_date=preferred_date,
                preferred_time=preferred_time,
                corridor=corridor,
            )

            # Apply min_match_score filter if supplied
            if min_match_score is not None and score < min_match_score:
                continue

            rider = ride.rider
            rider_info = None
            reliability_val = 5.0
            if rider:
                reliability_val = getattr(rider, "rating_avg", 5.0) or 5.0
                rider_info = PublicRiderInfo(
                    id=rider.id,
                    full_name=rider.full_name,
                    department=getattr(rider, "department", None),
                    rating_avg=reliability_val,
                    rating_count=getattr(rider, "rating_count", 0) or 0,
                    is_verified_student=getattr(rider, "is_email_verified", True),
                    profile_photo=getattr(rider, "profile_photo", None),
                )

            moto_info = None
            if ride.motorcycle:
                moto_info = MotorcycleResponse(
                    id=ride.motorcycle.id,
                    user_id=ride.motorcycle.user_id,
                    brand=ride.motorcycle.brand,
                    model=ride.motorcycle.model,
                    license_plate=ride.motorcycle.license_plate,
                    color=ride.motorcycle.color,
                    cc=ride.motorcycle.cc,
                    registration_number=ride.motorcycle.registration_number,
                    is_active=ride.motorcycle.is_active,
                    is_verified=ride.motorcycle.is_verified,
                    created_at=ride.motorcycle.created_at,
                    updated_at=ride.motorcycle.updated_at,
                )

            item = SmartMatchItem(
                id=ride.id,
                ride_id=ride.id,
                rider_id=ride.rider_id,
                motorcycle_id=ride.motorcycle_id,
                university_id=ride.university_id,
                origin=ride.origin,
                destination=ride.destination,
                corridor=ride.corridor,
                departure_time=ride.departure_time,
                available_seats=ride.available_seats,
                contribution_bdt=ride.contribution_bdt,
                helmet_provided=ride.helmet_provided,
                notes=ride.notes,
                status=ride.status,
                created_at=ride.created_at,
                updated_at=ride.updated_at,
                rider=rider_info,
                motorcycle=moto_info,
                estimated_fare=ride.contribution_bdt,
                match_score=score,
                match_level=level,
                match_badge_color=color,
                match_reasons=reasons,
                is_best_match=False,
                score_breakdown=breakdown,
                detour_km=detour.get("detour_km", 0.0),
                detour_minutes=detour.get("detour_minutes", 0),
                routing_source=detour.get("routing_source", "road_network"),
                pickup_distance_km=detour.get("pickup_distance_km", 0.0),
                dest_distance_km=detour.get("dest_distance_km", 0.0),
                reliability_score=reliability_val,
            )
            matched_results.append(item)

        # 6. Sorting
        clean_sort = (sort_by or "match_score").strip().lower()
        if clean_sort == "detour":
            matched_results.sort(key=lambda x: (x.detour_km or 0.0, -x.match_score))
        elif clean_sort == "departure_time":
            matched_results.sort(key=lambda x: (x.departure_time, -x.match_score))
        elif clean_sort == "cost":
            matched_results.sort(key=lambda x: (x.contribution_bdt, -x.match_score))
        else:
            # Default: Highest Match Score, then earliest departure
            matched_results.sort(key=lambda x: (-x.match_score, x.departure_time))

        # 7. Highlight Best Match
        if matched_results:
            matched_results[0].is_best_match = True

        return matched_results[skip : skip + limit]
