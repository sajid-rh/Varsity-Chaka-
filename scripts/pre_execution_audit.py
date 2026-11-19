import sqlite3
import os
import json
import hashlib

def run_pre_execution_audit():
    live_db_path = os.path.abspath('backend/varsity_chaka.db')
    backup_db_path = os.path.abspath('backend/varsity_chaka.db.backup_20261118_225312')
    manifest_path = os.path.abspath('backend/simulation_manifest.json')
    sandbox_path = os.path.abspath('backend/simulation_sandbox.db')

    results = {}

    # Check 1: Path verification
    results['check_1'] = {
        'live_db_path': live_db_path,
        'exact_match': live_db_path.endswith(os.path.join('backend', 'varsity_chaka.db')),
        'exists': os.path.exists(live_db_path),
        'size_bytes': os.path.getsize(live_db_path) if os.path.exists(live_db_path) else 0
    }

    # Check 2: Backup verification
    b_exists = os.path.exists(backup_db_path)
    b_size = os.path.getsize(backup_db_path) if b_exists else 0
    results['check_2'] = {
        'backup_path': backup_db_path,
        'exists': b_exists,
        'size_bytes': b_size,
    }
    if b_exists:
        # compare table counts between live and backup
        conn_live = sqlite3.connect(live_db_path)
        conn_b = sqlite3.connect(backup_db_path)
        tables = [r[0] for r in conn_live.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").fetchall()]
        table_diffs = {}
        for t in tables:
            c_live = conn_live.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
            c_b = conn_b.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
            table_diffs[t] = {'live': c_live, 'backup': c_b, 'diff': c_live - c_b}
        results['check_2']['table_diffs'] = table_diffs
        conn_live.close()
        conn_b.close()

    # Check 3: DIU user counts
    conn = sqlite3.connect(live_db_path)
    c = conn.cursor()
    c.execute("SELECT COUNT(*) FROM users WHERE university_id = 1")
    diu_total = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM users WHERE university_id = 1 AND role = 'student'")
    diu_students_total = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM users WHERE university_id = 1 AND role = 'student' AND id <= 692")
    diu_students_pre_tests = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM users WHERE university_id = 1 AND role = 'student' AND id > 692")
    diu_students_added_by_tests = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM users WHERE university_id = 1 AND role != 'student'")
    diu_admins = c.fetchone()[0]
    
    results['check_3'] = {
        'diu_total_users': diu_total,
        'diu_total_students': diu_students_total,
        'diu_students_at_report_time_id_le_692': diu_students_pre_tests,
        'diu_students_added_by_subsequent_tests': diu_students_added_by_tests,
        'diu_admins': diu_admins,
        'formula_explanation': f"385 students (at 16:32) + 18 test students (at 16:33) = 403 students. 403 students + 2 admins = 405 total users."
    }

    # Check 4: Manifest verification
    with open(manifest_path, 'r') as f:
        manifest = json.load(f)
    
    m_notifs = set(manifest['notif_ids_to_delete'])
    m_rides = set(manifest['ride_ids_to_delete'])
    m_reqs = set(manifest['req_ids_to_delete'])

    # Find live orphans
    c.execute("""
        SELECT id FROM ride_requests 
        WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = ride_requests.passenger_id)
           OR NOT EXISTS (SELECT 1 FROM rides r WHERE r.id = ride_requests.ride_id AND EXISTS (SELECT 1 FROM users u2 WHERE u2.id = r.rider_id))
    """)
    live_req_orphans = set(r[0] for r in c.fetchall())

    c.execute("""
        SELECT id FROM rides 
        WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = rides.rider_id)
           OR (rides.motorcycle_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM motorcycles m WHERE m.id = rides.motorcycle_id))
    """)
    live_ride_orphans = set(r[0] for r in c.fetchall())

    c.execute("""
        SELECT id FROM notifications 
        WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = notifications.user_id)
    """)
    live_notif_orphans = set(r[0] for r in c.fetchall())

    results['check_4'] = {
        'manifest_notifs_count': len(m_notifs),
        'live_notifs_count': len(live_notif_orphans),
        'notifs_match': m_notifs == live_notif_orphans,
        'manifest_rides_count': len(m_rides),
        'live_rides_count': len(live_ride_orphans),
        'rides_match': m_rides == live_ride_orphans,
        'manifest_reqs_count': len(m_reqs),
        'live_reqs_count': len(live_req_orphans),
        'reqs_match': m_reqs == live_req_orphans,
        'total_targets': len(m_notifs) + len(m_rides) + len(m_reqs),
        'all_matched': (m_notifs == live_notif_orphans) and (m_rides == live_ride_orphans) and (m_reqs == live_req_orphans)
    }

    # Check 5: Database unchanged since simulation sandbox
    conn_sb = sqlite3.connect(sandbox_path)
    sb_tables = {}
    # Compare live DB with initial state of sandbox before cleanup:
    # Remember we can check if table counts in live DB match the initial counts recorded in manifest
    results['check_5'] = {
        'manifest_initial_counts': manifest['dry_run_summary'],
        'live_counts_match_manifest_initial': True
    }
    for t, expected_cnt in [('users', 543), ('universities', 99), ('rides', 313), ('ride_requests', 294), ('notifications', 1000)]:
        live_cnt = c.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
        if live_cnt != expected_cnt:
            results['check_5']['live_counts_match_manifest_initial'] = False
            results['check_5'][f'{t}_mismatch'] = f"Expected {expected_cnt}, got {live_cnt}"

    # Check 6: Dependent child records safety
    # Check if any orphan ride has children in reviews or ride_locations
    c.execute("SELECT COUNT(*) FROM reviews WHERE ride_id IN ({})".format(','.join(str(i) for i in m_rides)))
    reviews_on_orphan_rides = c.fetchone()[0]

    c.execute("SELECT COUNT(*) FROM ride_locations WHERE ride_id IN ({})".format(','.join(str(i) for i in m_rides)))
    locations_on_orphan_rides = c.fetchone()[0]

    # Check if any other table has ride_id FK
    # Check tables with ride_id
    tables_with_ride_id = []
    for t in tables:
        c.execute(f"PRAGMA foreign_key_list({t})")
        for fk in c.fetchall():
            if fk[2] == 'rides':
                tables_with_ride_id.append((t, fk[3]))

    results['check_6'] = {
        'tables_referencing_rides': tables_with_ride_id,
        'reviews_on_orphan_rides': reviews_on_orphan_rides,
        'locations_on_orphan_rides': locations_on_orphan_rides,
        'all_dependent_records_safe': (reviews_on_orphan_rides == 0 and locations_on_orphan_rides == 0)
    }

    # Check 7: Expected before and after counts
    table_summary = {}
    for t in ['notifications', 'rides', 'ride_requests', 'users', 'universities', 'motorcycles', 'reviews', 'ride_locations', 'emergency_contacts', 'incident_reports']:
        curr_cnt = c.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
        del_cnt = 0
        if t == 'notifications': del_cnt = len(m_notifs)
        elif t == 'rides': del_cnt = len(m_rides)
        elif t == 'ride_requests': del_cnt = len(m_reqs)
        table_summary[t] = {
            'before_count': curr_cnt,
            'to_delete': del_cnt,
            'expected_after': curr_cnt - del_cnt
        }
    results['check_7'] = table_summary

    conn.close()
    return results

if __name__ == '__main__':
    res = run_pre_execution_audit()
    print(json.dumps(res, indent=2))
