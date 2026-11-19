import sqlite3
import shutil
import json
from pathlib import Path

# Paths
ORIGINAL_DB = Path("varsity_chaka.db")
SANDBOX_DB = Path("simulation_sandbox.db")

# 1. Create sandbox copy
if SANDBOX_DB.exists():
    SANDBOX_DB.unlink()

shutil.copy2(ORIGINAL_DB, SANDBOX_DB)
print("Created simulation sandbox database at:", SANDBOX_DB)

conn = sqlite3.connect(SANDBOX_DB)
c = conn.cursor()

# Enable FKs in sandbox
c.execute("PRAGMA foreign_keys = ON;")

# Baseline verification
c.execute("PRAGMA foreign_key_check;")
initial_violations = c.fetchall()
print(f"Initial Foreign Key Violations in Sandbox: {len(initial_violations)}")

# Baseline table counts
def get_counts():
    counts = {}
    for t in ["users", "universities", "rides", "ride_requests", "notifications", "motorcycles"]:
        c.execute(f"SELECT count(*) FROM {t}")
        counts[t] = c.fetchone()[0]
    return counts

initial_counts = get_counts()
print("Initial Table Counts:", initial_counts)

# Check DIU baseline
c.execute("SELECT id, name, slug FROM universities WHERE id = 1")
diu_uni = c.fetchone()
c.execute("SELECT count(*) FROM users WHERE university_id = 1")
diu_users = c.fetchone()[0]
c.execute("SELECT count(*) FROM rides WHERE university_id = 1 AND rider_id IN (SELECT id FROM users)")
diu_valid_rides = c.fetchone()[0]
c.execute("SELECT count(*) FROM notifications WHERE user_id IN (SELECT id FROM users WHERE university_id = 1)")
diu_valid_notifs = c.fetchone()[0]

print(f"DIU Baseline: University={diu_uni[1]}, Users={diu_users}, Valid Rides={diu_valid_rides}, Valid Notifications={diu_valid_notifs}")

# --- Proposed Safe Deletion Queries (Step-by-step transaction) ---
# Query 1: Extract candidate IDs
c.execute("""
    SELECT id FROM notifications n
    WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = n.user_id)
    ORDER BY id ASC
""")
notif_ids_to_delete = [r[0] for r in c.fetchall()]

c.execute("""
    SELECT id FROM ride_requests rq
    WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = rq.passenger_id)
       OR NOT EXISTS (SELECT 1 FROM rides r WHERE r.id = rq.ride_id AND EXISTS (SELECT 1 FROM users u2 WHERE u2.id = r.rider_id))
    ORDER BY id ASC
""")
req_ids_to_delete = [r[0] for r in c.fetchall()]

c.execute("""
    SELECT id FROM rides r
    WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = r.rider_id)
       OR (r.motorcycle_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM motorcycles m WHERE m.id = r.motorcycle_id))
    ORDER BY id ASC
""")
ride_ids_to_delete = [r[0] for r in c.fetchall()]

print("\n--- Candidate Deletion Counts ---")
print(f"Target Notifications to delete: {len(notif_ids_to_delete)}")
print(f"Target Ride Requests to delete: {len(req_ids_to_delete)}")
print(f"Target Rides to delete: {len(ride_ids_to_delete)}")
print(f"Total distinct records to delete: {len(notif_ids_to_delete) + len(req_ids_to_delete) + len(ride_ids_to_delete)}")

# Execute Deletions in strict dependency order:
# Order:
# 1. ride_requests (child records of rides and passengers)
# 2. rides (parent of ride_requests, child of riders/motorcycles)
# 3. notifications (child of users)

c.execute("BEGIN TRANSACTION;")

# 1. Delete orphan ride_requests
c.execute("""
    DELETE FROM ride_requests
    WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = ride_requests.passenger_id)
       OR NOT EXISTS (SELECT 1 FROM rides r WHERE r.id = ride_requests.ride_id AND EXISTS (SELECT 1 FROM users u2 WHERE u2.id = r.rider_id))
""")
deleted_requests = c.rowcount

# 2. Delete orphan rides
c.execute("""
    DELETE FROM rides
    WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = rides.rider_id)
       OR (rides.motorcycle_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM motorcycles m WHERE m.id = rides.motorcycle_id))
""")
deleted_rides = c.rowcount

# 3. Delete orphan notifications
c.execute("""
    DELETE FROM notifications
    WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = notifications.user_id)
""")
deleted_notifs = c.rowcount

conn.commit()

print(f"\nExecution Result in Sandbox:")
print(f"Deleted Ride Requests: {deleted_requests}")
print(f"Deleted Rides: {deleted_rides}")
print(f"Deleted Notifications: {deleted_notifs}")

# Post-cleanup validation
c.execute("PRAGMA foreign_key_check;")
post_violations = c.fetchall()
print(f"\nPost-Cleanup Foreign Key Violations in Sandbox: {len(post_violations)}")

c.execute("PRAGMA integrity_check;")
integrity = c.fetchone()[0]
print(f"Post-Cleanup SQLite Integrity Check: {integrity}")

post_counts = get_counts()
print("\nPost-Cleanup Table Counts:", post_counts)

# Check DIU data preservation
c.execute("SELECT count(*) FROM users WHERE university_id = 1")
diu_users_post = c.fetchone()[0]
c.execute("SELECT count(*) FROM rides WHERE university_id = 1")
diu_rides_post = c.fetchone()[0]
c.execute("SELECT count(*) FROM notifications WHERE user_id IN (SELECT id FROM users WHERE university_id = 1)")
diu_notifs_post = c.fetchone()[0]

print(f"\nDIU Preservation Check:")
print(f"DIU Users: Before={diu_users}, After={diu_users_post} (Diff: {diu_users_post - diu_users})")
print(f"DIU Valid Rides: Before={diu_valid_rides}, After={diu_rides_post} (Diff: {diu_rides_post - diu_valid_rides})")
print(f"DIU Valid Notifications: Before={diu_valid_notifs}, After={diu_notifs_post} (Diff: {diu_notifs_post - diu_valid_notifs})")

# Save detailed simulation manifest
manifest = {
    "dry_run_summary": {
        "initial_violations": len(initial_violations),
        "post_violations": len(post_violations),
        "deleted_notifications_count": deleted_notifs,
        "deleted_rides_count": deleted_rides,
        "deleted_requests_count": deleted_requests,
        "total_deleted_records": deleted_notifs + deleted_rides + deleted_requests,
        "initial_counts": initial_counts,
        "post_counts": post_counts,
        "diu_users_preserved": diu_users == diu_users_post,
        "diu_valid_rides_preserved": diu_valid_rides == diu_rides_post,
    },
    "notif_ids_to_delete": notif_ids_to_delete,
    "ride_ids_to_delete": ride_ids_to_delete,
    "req_ids_to_delete": req_ids_to_delete
}

with open("simulation_manifest.json", "w", encoding="utf-8") as f:
    json.dump(manifest, f, indent=2)

print("\nSimulation manifest saved to simulation_manifest.json")
conn.close()
