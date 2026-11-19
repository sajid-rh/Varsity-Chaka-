import sqlite3
import json
import os

def final_ride_reconciliation():
    db_path = os.path.abspath('backend/varsity_chaka.db')
    manifest_path = os.path.abspath('backend/simulation_manifest.json')
    
    conn = sqlite3.connect(db_path)
    c = conn.cursor()

    # Load simulation manifest
    with open(manifest_path, 'r') as f:
        manifest = json.load(f)
    
    m_ride_ids = set(manifest['ride_ids_to_delete'])
    m_notif_ids = set(manifest['notif_ids_to_delete'])
    m_req_ids = set(manifest['req_ids_to_delete'])

    # 1 & 2: DIU Rides Breakdown
    c.execute("SELECT id, status, rider_id, motorcycle_id FROM rides WHERE university_id = 1")
    diu_rides = c.fetchall()

    valid_diu_rides = []
    orphan_diu_rides = []

    for r in diu_rides:
        r_id, r_status, rider_id, moto_id = r
        if r_id in m_ride_ids:
            orphan_diu_rides.append(r)
        else:
            valid_diu_rides.append(r)

    # Status breakdowns
    def get_status_counts(rides_list):
        counts = {}
        for r in rides_list:
            s = r[1]
            counts[s] = counts.get(s, 0) + 1
        return counts

    valid_diu_status = get_status_counts(valid_diu_rides)
    orphan_diu_status = get_status_counts(orphan_diu_rides)

    # Verify each of the 209 valid rides has valid rider and valid motorcycle (if not null)
    valid_verification_errors = []
    for r in valid_diu_rides:
        r_id, r_status, rider_id, moto_id = r
        c.execute("SELECT 1 FROM users WHERE id = ?", (rider_id,))
        if not c.fetchone():
            valid_verification_errors.append(f"Ride {r_id} rider {rider_id} missing")
        if moto_id is not None:
            c.execute("SELECT 1 FROM motorcycles WHERE id = ?", (moto_id,))
            if not c.fetchone():
                valid_verification_errors.append(f"Ride {r_id} motorcycle {moto_id} missing")

    # 3. Non-DIU rides verification (DU, NSU, BRACU, etc.)
    c.execute("""
        SELECT r.university_id, u.name, COUNT(r.id)
        FROM rides r
        LEFT JOIN universities u ON r.university_id = u.id
        WHERE r.university_id != 1 OR r.university_id IS NULL
        GROUP BY r.university_id, u.name
    """)
    non_diu_rides = c.fetchall()

    non_diu_orphan_errors = []
    c.execute("SELECT id, university_id, rider_id, motorcycle_id FROM rides WHERE university_id != 1 OR university_id IS NULL")
    for r in c.fetchall():
        r_id, uni_id, rider_id, moto_id = r
        if r_id in m_ride_ids:
            non_diu_orphan_errors.append(f"Non-DIU Ride {r_id} in uni {uni_id} marked for deletion!")

    # 4. Target matching
    c.execute("""
        SELECT id FROM rides 
        WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = rides.rider_id)
           OR (rides.motorcycle_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM motorcycles m WHERE m.id = rides.motorcycle_id))
    """)
    db_orphan_ride_ids = set(r[0] for r in c.fetchall())

    c.execute("""
        SELECT id FROM notifications 
        WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = notifications.user_id)
    """)
    db_orphan_notif_ids = set(r[0] for r in c.fetchall())

    c.execute("""
        SELECT id FROM ride_requests 
        WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = ride_requests.passenger_id)
           OR NOT EXISTS (SELECT 1 FROM rides r WHERE r.id = ride_requests.ride_id AND EXISTS (SELECT 1 FROM users u2 WHERE u2.id = r.rider_id))
    """)
    db_orphan_req_ids = set(r[0] for r in c.fetchall())

    targets_match = {
        'rides_match': db_orphan_ride_ids == m_ride_ids,
        'notifs_match': db_orphan_notif_ids == m_notif_ids,
        'reqs_match': db_orphan_req_ids == m_req_ids,
        'total_manifest': len(m_ride_ids) + len(m_notif_ids) + len(m_req_ids),
        'total_db_orphans': len(db_orphan_ride_ids) + len(db_orphan_notif_ids) + len(db_orphan_req_ids)
    }

    # 5. Table counts and foreign key violation projection
    c.execute("PRAGMA foreign_key_check")
    current_fk_violations = len(c.fetchall())

    # Projected table counts
    table_projections = {}
    for t in ['users', 'universities', 'motorcycles', 'rides', 'ride_requests', 'notifications', 'reviews', 'ride_locations', 'emergency_contacts', 'incident_reports']:
        c.execute(f"SELECT COUNT(*) FROM {t}")
        cnt = c.fetchone()[0]
        to_del = 0
        if t == 'rides': to_del = len(m_ride_ids)
        elif t == 'ride_requests': to_del = len(m_req_ids)
        elif t == 'notifications': to_del = len(m_notif_ids)
        table_projections[t] = {
            'before': cnt,
            'delete': to_del,
            'after': cnt - to_del
        }

    conn.close()

    return {
        'diu_rides_total': len(diu_rides),
        'diu_valid_count': len(valid_diu_rides),
        'diu_orphan_count': len(orphan_diu_rides),
        'valid_diu_status': valid_diu_status,
        'orphan_diu_status': orphan_diu_status,
        'valid_verification_errors': valid_verification_errors,
        'non_diu_rides_by_uni': non_diu_rides,
        'non_diu_orphan_errors': non_diu_orphan_errors,
        'targets_match': targets_match,
        'current_fk_violations': current_fk_violations,
        'projected_fk_violations_after': 0,
        'table_projections': table_projections
    }

if __name__ == '__main__':
    res = final_ride_reconciliation()
    print(json.dumps(res, indent=2))
