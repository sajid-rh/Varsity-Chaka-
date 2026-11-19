import logging
from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.activity_log import ActivityLog
from app.models.notification import Notification
from app.models.incident_report import IncidentReport

logger = logging.getLogger("varsity_chaka.trip_lifecycle_service")


class TripLifecycleService:
    @staticmethod
    def auto_complete_stale_trips(db: Session, grace_hours: float = 2.0) -> Dict[str, Any]:
        """
        Idempotent background worker to automatically complete in-progress trips
        that have exceeded their estimated travel duration plus a safety grace period.
        
        Rules:
        - Only completes trips that have genuinely started ('in_progress').
        - Never touches cancelled or already completed trips.
        - Excludes any trip with an active unresolved incident report or dispute.
        - Updates ride and all associated participant requests consistently.
        - Records an administrative audit trail in activity_logs.
        - Dispatches completion notifications to participants.
        """
        now = datetime.now(timezone.utc)
        cutoff_time = now - timedelta(hours=grace_hours)

        # Query all active in_progress rides
        active_rides = db.scalars(
            select(Ride).where(Ride.status == "in_progress")
        ).all()

        completed_rides_count = 0
        completed_requests_count = 0

        for ride in active_rides:
            # Check departure time (ensure timezone aware)
            dep_time = ride.departure_time
            if dep_time is not None and dep_time.tzinfo is None:
                dep_time = dep_time.replace(tzinfo=timezone.utc)

            # Check if any associated request started before the cutoff time
            started_requests = [r for r in ride.requests if r.status == "started"]
            earliest_start = None
            for req in started_requests:
                s_at = req.started_at
                if s_at is not None:
                    if s_at.tzinfo is None:
                        s_at = s_at.replace(tzinfo=timezone.utc)
                    if earliest_start is None or s_at < earliest_start:
                        earliest_start = s_at

            # Criteria: started before cutoff OR departure_time before cutoff
            is_stale = False
            if earliest_start and earliest_start <= cutoff_time:
                is_stale = True
            elif dep_time and dep_time <= cutoff_time:
                is_stale = True

            if not is_stale:
                continue

            # Safety check: Is there an active unresolved incident or dispute on this ride?
            has_unresolved_incident = db.scalars(
                select(IncidentReport).where(
                    IncidentReport.ride_id == ride.id,
                    IncidentReport.status != "resolved"
                )
            ).first() is not None

            if has_unresolved_incident:
                logger.warning(
                    "Ride #%d is stale but has unresolved incident. Skipping automated completion.",
                    ride.id
                )
                continue

            # Transition ride to completed
            ride.status = "completed"
            ride.available_seats = 0
            completed_rides_count += 1

            # Transition all active requests for this ride
            for req in ride.requests:
                if req.status in ("started", "confirmed", "accepted"):
                    req.status = "completed"
                    req.completed_at = now
                    completed_requests_count += 1

                    # Notify passenger
                    notif = Notification(
                        user_id=req.passenger_id,
                        title="Trip Completed",
                        message=f"Your ride along corridor '{ride.corridor}' has been marked completed. Please leave feedback for your rider!",
                        type="trip",
                        link="#/my-rides",
                    )
                    db.add(notif)

            # Notify rider
            rider_notif = Notification(
                user_id=ride.rider_id,
                title="Trip Completed",
                message=f"Your ride offer on corridor '{ride.corridor}' has completed after elapsed schedule.",
                type="trip",
                link="#/my-rides",
            )
            db.add(rider_notif)

            # Record in activity log
            log = ActivityLog(
                event_type="trip_completed",
                title=f"Auto-Completed Ride #{ride.id}",
                description=f"Automated completion triggered after {grace_hours}h elapsed schedule without incident on corridor {ride.corridor}.",
                severity="info",
                user_id=ride.rider_id,
                university_id=ride.university_id,
            )
            db.add(log)

        if completed_rides_count > 0:
            db.commit()
            logger.info(
                "Automated lifecycle sweep: %d rides and %d requests auto-completed.",
                completed_rides_count,
                completed_requests_count
            )

        return {
            "completed_rides": completed_rides_count,
            "completed_requests": completed_requests_count,
            "sweep_timestamp": now.isoformat(),
        }
