import sqlite3
import json

conn = sqlite3.connect('varsity_chaka.db')
c = conn.cursor()

c.execute("PRAGMA foreign_key_check;")
all_violations = c.fetchall()

print(f"Total PRAGMA foreign_key_check rows returned: {len(all_violations)}")

by_table = {}
for table_name, rowid, parent_table, fkid in all_violations:
    if table_name not in by_table:
        by_table[table_name] = []
    by_table[table_name].append({
        "rowid": rowid,
        "parent_table": parent_table,
        "fkid": fkid
    })

print("\n--- Breakdown by Table ---")
for t, viols in by_table.items():
    distinct_rows = set(v["rowid"] for v in viols)
    print(f"Table: {t:<15} | Total Violations: {len(viols):<4} | Distinct Rows: {len(distinct_rows)}")
    fk_counts = {}
    for v in viols:
        fk_counts[v["fkid"]] = fk_counts.get(v["fkid"], 0) + 1
    for fkid, count in fk_counts.items():
        print(f"   -> fkid {fkid}: {count} violations")

# Check rides rows specifically
rides_fkid_1 = set(v["rowid"] for v in by_table["rides"] if v["fkid"] == 1)
rides_fkid_2 = set(v["rowid"] for v in by_table["rides"] if v["fkid"] == 2)
print("\n--- Rides Cross-Check ---")
print(f"Rides violating FK 1 (motorcycle_id -> motorcycles): {len(rides_fkid_1)}")
print(f"Rides violating FK 2 (rider_id -> users): {len(rides_fkid_2)}")
print(f"Are they exactly identical 82 rows?: {rides_fkid_1 == rides_fkid_2}")
print(f"Unique ride rowids: {len(rides_fkid_1 | rides_fkid_2)}")

# Check what columns each fkid refers to in SQLite:
def get_fk_info(table):
    c.execute(f"PRAGMA foreign_key_list({table});")
    # returns: (id, seq, table, from, to, on_update, on_delete, match)
    return {row[0]: {"parent_table": row[2], "from_col": row[3], "to_col": row[4]} for row in c.fetchall()}

print("\n--- FK Column Mappings ---")
for t in by_table.keys():
    mapping = get_fk_info(t)
    print(f"Table '{t}':")
    for fkid, info in mapping.items():
        print(f"   fkid {fkid}: {info['from_col']} -> {info['parent_table']}.{info['to_col']}")
