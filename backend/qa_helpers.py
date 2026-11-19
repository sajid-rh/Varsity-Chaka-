import sys
from datetime import datetime, timezone
from app.db.session import SessionLocal
from app.models.ride import Ride
from app.models.notification import Notification

def create_test_ride():
    db = SessionLocal()
    r = Ride(
        rider_id=708,
        motorcycle_id=202,
        university_id=1,
        origin="QA Test Campus Gate",
        destination="Ashulia Permanent Campus",
        corridor="Ashulia Test Corridor",
        departure_time=datetime.now(timezone.utc),
        available_seats=1,
        contribution_bdt=50.0,
        status="in_progress",
        notes="Temporary QA test ride"
    )
    db.add(r)
    db.commit()
    db.refresh(r)
    ride_id = r.id
    db.close()
    print(f"CREATED_RIDE_ID:{ride_id}")
    return ride_id

def cleanup_test_ride(ride_id: int):
    db = SessionLocal()
    r = db.get(Ride, ride_id)
    if r:
        db.delete(r)
    db.query(Notification).filter(Notification.message.like(f"%{ride_id}%")).delete(synchronize_session=False)
    db.commit()
    db.close()
    print(f"CLEANED_RIDE_ID:{ride_id}")

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "cleanup":
        cleanup_test_ride(int(sys.argv[2]))
    else:
        create_test_ride()
