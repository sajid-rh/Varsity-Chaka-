import sqlite3
import json

conn = sqlite3.connect('varsity_chaka.db')
c = conn.cursor()

# 1. Investigate Orphan Notifications
c.execute("""
    SELECT n.id, n.user_id, n.title, n.message, n.type, n.is_read, n.created_at
    FROM notifications n
    WHERE n.user_id NOT IN (SELECT id FROM users)
    ORDER BY n.id ASC
""")
orphan_notifs = c.fetchall()
print(f"Total Orphan Notifications found: {len(orphan_notifs)}")

# Check distinct non-existent user_ids referenced by notifications
c.execute("""
    SELECT DISTINCT n.user_id, count(n.id)
    FROM notifications n
    WHERE n.user_id NOT IN (SELECT id FROM users)
    GROUP BY n.user_id
""")
orphan_notif_users = c.fetchall()
print(f"Distinct missing user_ids in notifications: {len(orphan_notif_users)}")

# 2. Investigate Orphan Rides
c.execute("""
    SELECT r.id, r.rider_id, r.motorcycle_id, r.origin, r.destination, r.departure_time, r.status, r.available_seats, r.contribution_bdt, r.created_at
    FROM rides r
    WHERE r.rider_id NOT IN (SELECT id FROM users)
    ORDER BY r.id ASC
""")
orphan_rides_by_rider = c.fetchall()
print(f"Total Orphan Rides (missing rider_id in users): {len(orphan_rides_by_rider)}")

c.execute("""
    SELECT r.id, r.rider_id, r.motorcycle_id, r.origin, r.destination, r.status
    FROM rides r
    WHERE r.motorcycle_id IS NOT NULL AND r.motorcycle_id NOT IN (SELECT id FROM motorcycles)
    ORDER BY r.id ASC
""")
orphan_rides_by_motorcycle = c.fetchall()
print(f"Total Orphan Rides (missing motorcycle_id in motorcycles): {len(orphan_rides_by_motorcycle)}")

# Check if orphan rides have child records in ride_requests or ride_locations
orphan_ride_ids = [r[0] for r in orphan_rides_by_rider]
if orphan_ride_ids:
    placeholders = ",".join("?" * len(orphan_ride_ids))
    c.execute(f"SELECT id, ride_id, passenger_id, status FROM ride_requests WHERE ride_id IN ({placeholders})", orphan_ride_ids)
    child_requests = c.fetchall()
    c.execute(f"SELECT id, ride_id, rider_id FROM ride_locations WHERE ride_id IN ({placeholders})", orphan_ride_ids)
    child_locations = c.fetchall()
    print(f"Child ride_requests pointing to orphan rides: {len(child_requests)}")
    print(f"Child ride_locations pointing to orphan rides: {len(child_locations)}")
else:
    child_requests = []
    child_locations = []

# 3. Investigate Orphan Ride Requests
c.execute("""
    SELECT rq.id, rq.ride_id, rq.passenger_id, rq.status, rq.pickup_point, rq.created_at
    FROM ride_requests rq
    WHERE rq.passenger_id NOT IN (SELECT id FROM users)
    ORDER BY rq.id ASC
""")
orphan_requests_by_passenger = c.fetchall()
print(f"Total Orphan Ride Requests (missing passenger_id in users): {len(orphan_requests_by_passenger)}")

# Analyze WHY these records are orphans:
# Are the IDs and titles associated with test suites (e.g. test_university_archive_restore, test_rider_verification)?
sample_notifs = orphan_notifs[:10]
sample_rides = orphan_rides_by_rider[:10]
sample_reqs = orphan_requests_by_passenger[:10]

output = {
    "summary": {
        "orphan_notifications_count": len(orphan_notifs),
        "orphan_rides_count": len(orphan_rides_by_rider),
        "orphan_ride_requests_count": len(orphan_requests_by_passenger),
        "child_requests_on_orphan_rides": len(child_requests),
        "child_locations_on_orphan_rides": len(child_locations),
    },
    "orphan_notifications_pks": [n[0] for n in orphan_notifs],
    "orphan_rides_pks": [r[0] for r in orphan_rides_by_rider],
    "orphan_ride_requests_pks": [rq[0] for rq in orphan_requests_by_passenger],
    "missing_user_ids_in_notifications": orphan_notif_users[:20],
    "sample_orphan_notifications": [
        {"id": n[0], "user_id": n[1], "title": n[2], "type": n[4], "created_at": str(n[6])}
        for n in sample_notifs
    ],
    "sample_orphan_rides": [
        {"id": r[0], "rider_id": r[1], "motorcycle_id": r[2], "route": f"{r[3]} -> {r[4]}", "status": r[6], "created_at": str(r[9])}
        for r in sample_rides
    ],
    "sample_orphan_requests": [
        {"id": rq[0], "ride_id": rq[1], "passenger_id": rq[2], "status": rq[3], "pickup": rq[4], "created_at": str(rq[5])}
        for rq in sample_reqs
    ]
}

with open("orphan_investigation.json", "w", encoding="utf-8") as f:
    json.dump(output, f, indent=2)

print("\nDetailed investigation saved to orphan_investigation.json")
