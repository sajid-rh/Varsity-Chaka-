import logging
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Tuple, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import select, and_, or_, desc

from app.models.ride import Ride
from app.models.user import User
from app.models.motorcycle import Motorcycle
from app.schemas.ride import SmartMatchItem, PublicRiderInfo
from app.schemas.motorcycle import MotorcycleResponse

logger = logging.getLogger("varsity_chaka.matching_service")


class MatchingService:
    """
    Phase 6: Authoritative Smart Matching System for Campus Commutes.
    Calculates dynamic Match Score (0 - 100), Match Level, and dynamic Match Reasons.
    Enforces multi-tenant same-university isolation and verified-rider filtering.
    """

    @staticmethod
    def calculate_score(
        ride: Ride,
        pickup: Optional[str] = None,
        destination: Optional[str] = None,
        preferred_date: Optional[str] = None,
        preferred_time: Optional[str] = None,
        corridor: Optional[str] = None,
    ) -> Tuple[int, str, str, List[str], Dict[str, int]]:
        """
        Calculates authoritative Match Score (0 - 100) based on:
        1. Pickup location proximity & landmark overlap (25 pts)
        2. Destination & route corridor alignment (25 pts)
        3. Departure time proximity (20 pts)
        4. Verified rider status & active motorcycle (15 pts)
        5. Seat availability & safety capacity guarantee (10 pts)
        6. Rider reliability & community trust (5 pts)
        """
        score_breakdown: Dict[str, int] = {}
        reasons: List[str] = []

        # =====================================================================
        # 1. Pickup Proximity & Landmark Matching (Max 25 pts)
        # =====================================================================
        pickup_score = 0
        r_origin = (ride.origin or "").strip().lower()

        if pickup and pickup.strip():
            p_clean = pickup.strip().lower()
            if p_clean == r_origin:
                pickup_score = 25
                reasons.append(f"Pickup spot directly matches '{ride.origin}'")
            elif p_clean in r_origin or r_origin in p_clean:
                pickup_score = 22
                reasons.append(f"Pickup location along '{ride.origin}'")
            else:
                p_words = set(w for w in p_clean.replace("-", " ").replace(",", " ").split() if len(w) > 2)
                o_words = set(w for w in r_origin.replace("-", " ").replace(",", " ").split() if len(w) > 2)
                common = p_words.intersection(o_words)
                if common:
                    pickup_score = 18
                    reasons.append(f"Shares pickup landmark ({', '.join(common).title()})")
                elif corridor and corridor.strip().lower() in ride.corridor.lower():
                    pickup_score = 12
                    reasons.append("Pickup spot falls along this travel corridor")
                else:
                    pickup_score = 6
        else:
            # Baseline when user didn't specify pickup
            pickup_score = 16

        score_breakdown["pickup_match"] = pickup_score

        # =====================================================================
        # 2. Destination & Route Matching (Max 25 pts)
        # =====================================================================
        dest_score = 0
        r_dest = (ride.destination or "").strip().lower()
        r_corridor = (ride.corridor or "").strip().lower()

        if destination and destination.strip():
            d_clean = destination.strip().lower()
            if d_clean == r_dest:
                dest_score = 25
                reasons.append(f"Destination directly matches '{ride.destination}'")
            elif d_clean in r_dest or r_dest in d_clean:
                dest_score = 22
                reasons.append(f"Drop-off aligns with '{ride.destination}'")
            else:
                d_words = set(w for w in d_clean.replace("-", " ").replace(",", " ").split() if len(w) > 2)
                dest_words = set(w for w in r_dest.replace("-", " ").replace(",", " ").split() if len(w) > 2)
                common_dest = d_words.intersection(dest_words)
                if common_dest:
                    dest_score = 18
                    reasons.append(f"Same campus destination zone ({', '.join(common_dest).title()})")
                elif "ashulia" in d_clean and ("ashulia" in r_dest or "ashulia" in r_corridor):
                    dest_score = 18
                    reasons.append("Direct route to DIU Ashulia Campus")
                elif corridor and corridor.strip().lower() in r_corridor:
                    dest_score = 14
                    reasons.append("Travels along your desired campus corridor")
                else:
                    dest_score = 6
        elif corridor and corridor.strip():
            if corridor.strip().lower() in r_corridor:
                dest_score = 23
                reasons.append(f"Follows your selected '{ride.corridor}' corridor")
            else:
                dest_score = 12
        else:
            dest_score = 16

        score_breakdown["destination_match"] = dest_score

        # =====================================================================
        # 3. Departure Time Matching (Max 20 pts)
        # =====================================================================
        time_score = 0
        ride_time = ride.departure_time

        # Ensure ride_time has timezone for safe comparison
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
                reasons.append(f"Departure is within {int(diff_mins)} mins of your preferred time")
            elif diff_mins <= 35:
                time_score = 16
                reasons.append(f"Departure is within ~{int(diff_mins)} mins of your schedule")
            elif diff_mins <= 65:
                time_score = 12
                reasons.append(f"Departure within ~{int(diff_mins)} mins of preferred time")
            elif diff_mins <= 120:
                time_score = 8
                reasons.append("Departs on your requested date with ~2h window")
            elif ride_time.date() == target_dt.date():
                time_score = 5
                reasons.append("Departs on your preferred day")
            else:
                time_score = 1
        elif target_dt:
            # Only date was specified
            if ride_time.date() == target_dt.date():
                time_score = 16
                reasons.append("Departs on your selected date")
            else:
                time_score = 4
        elif preferred_time and preferred_time.strip():
            try:
                t_pref = datetime.strptime(preferred_time.strip(), "%H:%M").time()
                mins_ride = ride_time.hour * 60 + ride_time.minute
                mins_pref = t_pref.hour * 60 + t_pref.minute
                time_diff = abs(mins_ride - mins_pref)
                if time_diff <= 30:
                    time_score = 16
                    reasons.append("Departs near your preferred time of day")
                elif time_diff <= 60:
                    time_score = 12
                else:
                    time_score = 6
            except (ValueError, TypeError):
                time_score = 10
        else:
            time_score = 12
            reasons.append("Upcoming scheduled campus commute")

        score_breakdown["time_match"] = time_score

        # =====================================================================
        # 4. Verified Rider Status & Active Vehicle (Max 15 pts)
        # =====================================================================
        rider = ride.rider
        bike = ride.motorcycle
        rider_score = 0

        if rider and getattr(rider, "is_rider", False) and getattr(rider, "rider_verification_status", "") == "approved":
            rider_score += 10
        if rider and getattr(rider, "student_id_verified", False):
            rider_score += 3
        if bike and getattr(bike, "is_active", False):
            rider_score += 2

        score_breakdown["verified_rider"] = rider_score
        reasons.append("Verified DIU student rider with active motorcycle")

        # =====================================================================
        # 5. Seat Availability & Safety Capacity (Max 10 pts)
        # =====================================================================
        seat_score = 0
        if ride.available_seats == 1:
            seat_score += 8
        elif ride.available_seats >= 2:
            seat_score += 6

        if ride.helmet_provided:
            seat_score += 2
            reasons.append("Strict 1:1 motorcycle safety with passenger helmet provided")

        score_breakdown["seat_safety"] = seat_score

        # =====================================================================
        # 6. Rider Reliability & Community Rating (Max 5 pts)
        # =====================================================================
        rel_score = 0
        if rider:
            rating = getattr(rider, "rating_avg", 5.0) or 5.0
            rating_count = getattr(rider, "rating_count", 0) or 0
            if rating >= 4.8:
                rel_score += 4
            elif rating >= 4.5:
                rel_score += 3
            elif rating >= 4.0:
                rel_score += 2
            else:
                rel_score += 1

            if rating_count > 0:
                rel_score += 1

            if rating >= 4.7 and rating_count > 0:
                reasons.append(f"Top-rated commuter ({rating:.1f}★ with {rating_count} reviews)")

        score_breakdown["reliability"] = rel_score

        # =====================================================================
        # Total Match Score Calculation (0 - 100)
        # =====================================================================
        total_score = sum(score_breakdown.values())
        total_score = min(100, max(0, total_score))

        # Categorization & Badges
        if total_score >= 80:
            match_level = "Excellent Match"
            badge_color = "#10b981"  # Emerald Green
        elif total_score >= 65:
            match_level = "Good Match"
            badge_color = "#3b82f6"  # Blue
        else:
            match_level = "Possible Match"
            badge_color = "#f59e0b"  # Amber

        # Deduplicate and trim reasons to top 4 most pertinent
        unique_reasons = []
        for r in reasons:
            if r not in unique_reasons:
                unique_reasons.append(r)

        return total_score, match_level, badge_color, unique_reasons[:4], score_breakdown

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
        university_id: Optional[int] = None,
        limit: int = 50,
        skip: int = 0,
    ) -> List[SmartMatchItem]:
        """
        Retrieves, filters, and ranks available rides using Smart Matching.
        Enforces Same-University Tenant Isolation and Verified-Rider security checks.
        """
        # 1. Authoritative University Context
        target_uni_id = None
        if current_user and current_user.role not in ("admin", "super_admin"):
            target_uni_id = current_user.university_id
        elif university_id is not None:
            target_uni_id = university_id

        # 2. Candidate Query with Strict Gates
        # - Ride must be active
        # - Available seats > 0
        # - Rider must be approved and active
        # - Upcoming rides (with small 15m leeway)
        now_threshold = datetime.now(timezone.utc) - timedelta(minutes=15)

        query = (
            select(Ride)
            .join(Ride.rider)
            .where(
                Ride.status == "active",
                Ride.available_seats > 0,
                User.is_rider == True,
                User.rider_verification_status == "approved",
                User.is_active == True,
                Ride.departure_time >= now_threshold,
            )
        )

        if target_uni_id is not None:
            query = query.where(Ride.university_id == target_uni_id)

        # Exclude self-rides for authenticated users
        if current_user:
            query = query.where(Ride.rider_id != current_user.id)

        if max_contribution is not None:
            query = query.where(Ride.contribution_bdt <= max_contribution)

        candidate_rides = db.scalars(query).all()

        if not candidate_rides:
            return []

        # 3. Calculate Smart Match Score for each candidate
        matched_results = []
        for ride in candidate_rides:
            score, level, color, reasons, breakdown = cls.calculate_score(
                ride=ride,
                pickup=pickup,
                destination=destination,
                preferred_date=preferred_date,
                preferred_time=preferred_time,
                corridor=corridor,
            )

            # Build safe public rider and motorcycle responses
            rider = ride.rider
            rider_info = None
            if rider:
                rider_info = PublicRiderInfo(
                    id=rider.id,
                    full_name=rider.full_name,
                    department=getattr(rider, "department", None),
                    rating_avg=getattr(rider, "rating_avg", 5.0) or 5.0,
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
                match_score=score,
                match_level=level,
                match_badge_color=color,
                match_reasons=reasons,
                is_best_match=False,
                score_breakdown=breakdown,
            )
            matched_results.append(item)

        # 4. Sort by Match Score (descending), then departure time (ascending)
        matched_results.sort(key=lambda x: (-x.match_score, x.departure_time))

        # 5. Mark the top item as Best Match
        if matched_results:
            matched_results[0].is_best_match = True

        # Paginate results
        return matched_results[skip : skip + limit]
