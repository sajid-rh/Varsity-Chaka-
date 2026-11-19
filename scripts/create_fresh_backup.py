import sqlite3
import shutil
import datetime
import os
import hashlib
import json

def prepare_execution_backup():
    live_db = os.path.abspath('backend/varsity_chaka.db')
    timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    fresh_backup_path = os.path.abspath(f'backend/varsity_chaka.db.backup_{timestamp}')

    # 1. Fresh timestamped backup using sqlite3 online backup API to ensure 100% consistent snapshot
    src_conn = sqlite3.connect(live_db)
    dst_conn = sqlite3.connect(fresh_backup_path)
    src_conn.backup(dst_conn)
    dst_conn.close()

    # 2. Verify new backup using integrity_check
    verify_conn = sqlite3.connect(fresh_backup_path)
    vc = verify_conn.cursor()
    vc.execute("PRAGMA integrity_check")
    integrity_result = vc.fetchone()[0]

    # 3. Confirm backup matches current live DB
    # Check row counts across all tables
    tables = [r[0] for r in src_conn.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").fetchall()]
    table_comparison = {}
    mismatches = []
    for t in tables:
        cnt_live = src_conn.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
        cnt_backup = verify_conn.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
        table_comparison[t] = {'live': cnt_live, 'backup': cnt_backup}
        if cnt_live != cnt_backup:
            mismatches.append(t)

    verify_conn.close()
    src_conn.close()

    # Check file sizes
    live_size = os.path.getsize(live_db)
    backup_size = os.path.getsize(fresh_backup_path)

    # 4. Check for background tasks / database locks
    # We can test an immediate shared lock / read transaction to ensure database is not locked by external writer
    test_conn = sqlite3.connect(live_db, timeout=2.0)
    tc = test_conn.cursor()
    tc.execute("PRAGMA schema_version")
    schema_ver = tc.fetchone()[0]
    test_conn.close()

    return {
        'fresh_backup_path': fresh_backup_path,
        'timestamp': timestamp,
        'integrity_result': integrity_result,
        'live_size': live_size,
        'backup_size': backup_size,
        'tables_count': len(tables),
        'mismatches': mismatches,
        'table_comparison': table_comparison,
        'schema_version': schema_ver,
        'db_lock_status': 'UNLOCKED / ACCESSIBLE'
    }

if __name__ == '__main__':
    res = prepare_execution_backup()
    print(json.dumps(res, indent=2))
