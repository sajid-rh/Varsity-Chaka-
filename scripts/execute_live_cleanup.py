import sqlite3
import json
import os
import sys

def execute_live_cleanup():
    db_path = os.path.abspath('backend/varsity_chaka.db')
    backup_path = os.path.abspath('backend/varsity_chaka.db.backup_20261118_232754')
    manifest_path = os.path.abspath('backend/simulation_manifest.json')

    # Step 1: Verify latest backup
    if not os.path.exists(backup_path):
        raise FileNotFoundError(f"Required backup not found: {backup_path}")
    
    b_conn = sqlite3.connect(backup_path)
    b_integrity = b_conn.execute("PRAGMA integrity_check").fetchone()[0]
    b_conn.close()
    if b_integrity != 'ok':
        raise RuntimeError(f"Backup integrity check failed: {b_integrity}")
    print(f"[STEP 1] Verified backup: {backup_path} (integrity: {b_integrity})")

    # Step 2: Load manifest
    with open(manifest_path, 'r') as f:
        manifest = json.load(f)
    
    req_ids = manifest['req_ids_to_delete']
    ride_ids = manifest['ride_ids_to_delete']
    notif_ids = manifest['notif_ids_to_delete']

    assert len(req_ids) == 54, f"Expected 54 request IDs, got {len(req_ids)}"
    assert len(ride_ids) == 82, f"Expected 82 ride IDs, got {len(ride_ids)}"
    assert len(notif_ids) == 189, f"Expected 189 notif IDs, got {len(notif_ids)}"
    print(f"[STEP 2] Loaded manifest targets: {len(req_ids)} requests, {len(ride_ids)} rides, {len(notif_ids)} notifications (Total: 325)")

    # Step 3: Connect to live database
    conn = sqlite3.connect(db_path, isolation_level=None) # Autocommit mode so we can explicitly manage transactions
    c = conn.cursor()
    c.execute("PRAGMA foreign_keys = ON;")
    fk_enabled = c.execute("PRAGMA foreign_keys;").fetchone()[0]
    print(f"[STEP 3] Connected to live DB: {db_path} (PRAGMA foreign_keys={fk_enabled})")

    # Record initial counts
    c.execute("SELECT COUNT(*) FROM ride_requests")
    req_before = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM rides")
    ride_before = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM notifications")
    notif_before = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM users")
    users_before = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM universities")
    unis_before = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM motorcycles")
    motos_before = c.fetchone()[0]

    # Pre-checks
    c.execute("SELECT COUNT(*) FROM users WHERE university_id = 1")
    diu_users_before = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM rides WHERE university_id = 1")
    diu_rides_before = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM notifications WHERE user_id IN (SELECT id FROM users WHERE university_id = 1)")
    diu_notifs_before = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM rides WHERE university_id != 1 OR university_id IS NULL")
    non_diu_rides_before = c.fetchone()[0]

    print(f"[INITIAL AUDIT] Requests: {req_before}, Rides: {ride_before}, Notifications: {notif_before}")
    print(f"[INITIAL AUDIT] DIU Users: {diu_users_before}, DIU Rides: {diu_rides_before}, DIU Notifs: {diu_notifs_before}, Non-DIU Rides: {non_diu_rides_before}")

    # Begin atomic transaction
    c.execute("BEGIN IMMEDIATE TRANSACTION;")
    try:
        # 1. Delete ride_requests
        req_placeholders = ','.join('?' for _ in req_ids)
        c.execute(f"DELETE FROM ride_requests WHERE id IN ({req_placeholders})", req_ids)
        req_deleted = c.rowcount
        print(f"[TX STEP 1] Deleted ride_requests: {req_deleted}")
        if req_deleted != 54:
            raise RuntimeError(f"Expected to delete 54 ride_requests, actually deleted {req_deleted}")

        # 2. Delete rides
        ride_placeholders = ','.join('?' for _ in ride_ids)
        c.execute(f"DELETE FROM rides WHERE id IN ({ride_placeholders})", ride_ids)
        ride_deleted = c.rowcount
        print(f"[TX STEP 2] Deleted rides: {ride_deleted}")
        if ride_deleted != 82:
            raise RuntimeError(f"Expected to delete 82 rides, actually deleted {ride_deleted}")

        # 3. Delete notifications
        notif_placeholders = ','.join('?' for _ in notif_ids)
        c.execute(f"DELETE FROM notifications WHERE id IN ({notif_placeholders})", notif_ids)
        notif_deleted = c.rowcount
        print(f"[TX STEP 3] Deleted notifications: {notif_deleted}")
        if notif_deleted != 189:
            raise RuntimeError(f"Expected to delete 189 notifications, actually deleted {notif_deleted}")

        # Post-delete in-transaction validations
        c.execute("PRAGMA foreign_key_check;")
        fk_violations = c.fetchall()
        if len(fk_violations) > 0:
            raise RuntimeError(f"PRAGMA foreign_key_check failed with {len(fk_violations)} violations: {fk_violations}")
        print(f"[TX VALIDATION 1] PRAGMA foreign_key_check: 0 violations")

        # Validate DIU data
        c.execute("SELECT COUNT(*) FROM users WHERE university_id = 1")
        diu_users_after = c.fetchone()[0]
        if diu_users_after != 405:
            raise RuntimeError(f"DIU users mismatch: expected 405, got {diu_users_after}")

        c.execute("SELECT COUNT(*) FROM rides WHERE university_id = 1")
        diu_rides_after = c.fetchone()[0]
        if diu_rides_after != 209:
            raise RuntimeError(f"DIU valid rides mismatch: expected 209, got {diu_rides_after}")

        c.execute("SELECT COUNT(*) FROM notifications WHERE user_id IN (SELECT id FROM users WHERE university_id = 1)")
        diu_notifs_after = c.fetchone()[0]
        if diu_notifs_after != 811:
            raise RuntimeError(f"DIU valid notifications mismatch: expected 811, got {diu_notifs_after}")

        c.execute("SELECT COUNT(*) FROM rides WHERE university_id != 1 OR university_id IS NULL")
        non_diu_rides_after = c.fetchone()[0]
        if non_diu_rides_after != 22:
            raise RuntimeError(f"Non-DIU rides mismatch: expected 22, got {non_diu_rides_after}")

        print(f"[TX VALIDATION 2] DIU Users preserved: {diu_users_after}/405")
        print(f"[TX VALIDATION 3] DIU Valid Rides preserved: {diu_rides_after}/209")
        print(f"[TX VALIDATION 4] DIU Valid Notifs preserved: {diu_notifs_after}/811")
        print(f"[TX VALIDATION 5] Non-DIU Valid Rides preserved: {non_diu_rides_after}/22")

        # All checks passed! Commit transaction.
        c.execute("COMMIT;")
        print("[SUCCESS] Transaction COMMITTED successfully.")

    except Exception as e:
        c.execute("ROLLBACK;")
        print(f"[ROLLBACK] Error occurred, transaction rolled back: {e}", file=sys.stderr)
        conn.close()
        raise

    # Post-commit verification
    c.execute("PRAGMA integrity_check;")
    final_integrity = c.fetchone()[0]
    print(f"[POST-COMMIT] PRAGMA integrity_check: {final_integrity}")

    c.execute("PRAGMA foreign_key_check;")
    final_fk_violations = c.fetchall()
    print(f"[POST-COMMIT] PRAGMA foreign_key_check: {len(final_fk_violations)} violations")

    # Table counts
    final_counts = {}
    for t in ['users', 'universities', 'motorcycles', 'rides', 'ride_requests', 'notifications', 'reviews', 'ride_locations', 'emergency_contacts', 'incident_reports', 'activity_logs', 'system_settings', 'admin_invitations', 'user_blocks', 'alembic_version']:
        c.execute(f"SELECT COUNT(*) FROM {t}")
        final_counts[t] = c.fetchone()[0]

    conn.close()

    result = {
        'status': 'SUCCESS',
        'backup_verified': backup_path,
        'deleted_counts': {
            'ride_requests': req_deleted,
            'rides': ride_deleted,
            'notifications': notif_deleted,
            'total': req_deleted + ride_deleted + notif_deleted
        },
        'diu_preservation': {
            'users': diu_users_after,
            'rides': diu_rides_after,
            'notifications': diu_notifs_after
        },
        'non_diu_preservation': {
            'rides': non_diu_rides_after
        },
        'integrity_check': final_integrity,
        'foreign_key_violations': len(final_fk_violations),
        'final_counts': final_counts
    }
    return result

if __name__ == '__main__':
    res = execute_live_cleanup()
    print("\n--- FINAL JSON RESULT ---")
    print(json.dumps(res, indent=2))
