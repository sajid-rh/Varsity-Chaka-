import sqlite3
import json

conn = sqlite3.connect('varsity_chaka.db')
cursor = conn.cursor()

cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = [r[0] for r in cursor.fetchall()]

results = {}
for t in tables:
    cursor.execute(f"SELECT count(*) FROM {t}")
    count = cursor.fetchone()[0]
    cursor.execute(f"PRAGMA table_info({t})")
    cols = [c[1] for c in cursor.fetchall()]
    cursor.execute(f"PRAGMA foreign_key_list({t})")
    fks = cursor.fetchall()
    results[t] = {
        "count": count,
        "columns": cols,
        "foreign_keys": fks
    }

print("=== TABLE COUNTS AND SCHEMAS ===")
for t, data in results.items():
    print(f"Table: {t:<22} | Rows: {data['count']:<6} | Columns: {len(data['columns'])}")

# Check foreign key integrity
cursor.execute("PRAGMA foreign_key_check;")
fk_violations = cursor.fetchall()
print("\n=== FOREIGN KEY VIOLATIONS ===")
print(fk_violations if fk_violations else "Zero foreign key violations detected!")

# Check User breakdown by role
cursor.execute("SELECT role, count(*) FROM users GROUP BY role;")
print("\n=== USERS BY ROLE ===")
for role, cnt in cursor.fetchall():
    print(f"{role}: {cnt}")

# Check Universities breakdown
cursor.execute("SELECT is_active, count(*) FROM universities GROUP BY is_active;")
print("\n=== UNIVERSITIES BY ACTIVE STATUS ===")
for status, cnt in cursor.fetchall():
    print(f"Active={status}: {cnt}")

# Check Rides breakdown
cursor.execute("SELECT status, count(*) FROM rides GROUP BY status;")
print("\n=== RIDES BY STATUS ===")
for status, cnt in cursor.fetchall():
    print(f"{status}: {cnt}")

# Check Ride Requests breakdown
cursor.execute("SELECT status, count(*) FROM ride_requests GROUP BY status;")
print("\n=== RIDE REQUESTS BY STATUS ===")
for status, cnt in cursor.fetchall():
    print(f"{status}: {cnt}")
