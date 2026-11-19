import sqlite3
import os
import shutil
import json

def verify_tenant_details():
    live_db = os.path.abspath('backend/varsity_chaka.db')
    backup_db = os.path.abspath('backend/varsity_chaka.db.backup_20261118_225312')
    temp_restore_db = os.path.abspath('backend/temp_restore_verify.db')

    conn = sqlite3.connect(live_db)
    c = conn.cursor()

    # 1. Check all 811 remaining notifications: which universities do their users belong to?
    c.execute("""
        SELECT u.university_id, un.name, COUNT(n.id)
        FROM notifications n
        JOIN users u ON n.user_id = u.id
        LEFT JOIN universities un ON u.university_id = un.id
        GROUP BY u.university_id, un.name
    """)
    notif_by_uni = c.fetchall()

    # 2. Inspect the 189 notifications to be deleted: do any of them have a valid user_id or valid university?
    c.execute("""
        SELECT n.id, n.user_id
        FROM notifications n
        WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = n.user_id)
    """)
    orphan_notifs = c.fetchall()
    
    # Are there ANY notifications to be deleted where user_id actually exists in users table?
    c.execute("""
        SELECT n.id, n.user_id
        FROM notifications n
        WHERE EXISTS (SELECT 1 FROM users u WHERE u.id = n.user_id)
          AND n.id IN (
              SELECT id FROM notifications WHERE NOT EXISTS (SELECT 1 FROM users u2 WHERE u2.id = notifications.user_id)
          )
    """)
    false_positives_notifs = c.fetchall()

    # 3. Verify DIU accounts (405) and DIU rides (209)
    # DIU Users
    c.execute("SELECT COUNT(*) FROM users WHERE university_id = 1")
    diu_users_count = c.fetchone()[0]

    c.execute("SELECT role, COUNT(*) FROM users WHERE university_id = 1 GROUP BY role")
    diu_users_by_role = c.fetchall()

    # DIU Rides
    c.execute("SELECT COUNT(*) FROM rides WHERE university_id = 1")
    diu_rides_count = c.fetchone()[0]

    c.execute("SELECT status, COUNT(*) FROM rides WHERE university_id = 1 GROUP BY status")
    diu_rides_by_status = c.fetchall()

    # Check whether any DIU ride is an orphan
    c.execute("""
        SELECT r.id, r.rider_id, r.motorcycle_id
        FROM rides r
        WHERE r.university_id = 1
          AND (
              NOT EXISTS (SELECT 1 FROM users u WHERE u.id = r.rider_id)
              OR (r.motorcycle_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM motorcycles m WHERE m.id = r.motorcycle_id))
          )
    """)
    diu_orphan_rides = c.fetchall()

    # Check non-DIU rides in DB
    c.execute("SELECT university_id, COUNT(*) FROM rides GROUP BY university_id")
    rides_by_uni = c.fetchall()

    # 4. Confirm backup restoration in temporary database
    if os.path.exists(temp_restore_db):
        os.remove(temp_restore_db)
    
    shutil.copy2(backup_db, temp_restore_db)
    
    conn_restored = sqlite3.connect(temp_restore_db)
    cr = conn_restored.cursor()
    
    # Check integrity of restored db
    cr.execute("PRAGMA integrity_check")
    integrity = cr.fetchone()[0]

    # Count rows across all tables in restored db
    cr.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
    tables = [r[0] for r in cr.fetchall()]
    restored_counts = {}
    for t in tables:
        cr.execute(f"SELECT COUNT(*) FROM {t}")
        restored_counts[t] = cr.fetchone()[0]
    
    conn_restored.close()
    if os.path.exists(temp_restore_db):
        os.remove(temp_restore_db)

    conn.close()

    return {
        'notif_by_uni': notif_by_uni,
        'total_valid_notifs': sum(r[2] for r in notif_by_uni),
        'orphan_notifs_count': len(orphan_notifs),
        'false_positives_notifs': len(false_positives_notifs),
        'diu_users_count': diu_users_count,
        'diu_users_by_role': diu_users_by_role,
        'diu_rides_count': diu_rides_count,
        'diu_rides_by_status': diu_rides_by_status,
        'diu_orphan_rides_count': len(diu_orphan_rides),
        'rides_by_uni': rides_by_uni,
        'restored_db_integrity': integrity,
        'restored_counts': restored_counts
    }

if __name__ == '__main__':
    result = verify_tenant_details()
    print(json.dumps(result, indent=2))
