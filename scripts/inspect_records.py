import sqlite3

conn = sqlite3.connect('varsity_chaka.db')
c = conn.cursor()

# 1. Inspect test / dummy users
c.execute("SELECT id, username, email, full_name, role, university_id FROM users WHERE username LIKE '%test%' OR email LIKE '%test%' OR username LIKE '%qa%' OR email LIKE '%example%' LIMIT 20")
test_users = c.fetchall()
print(f"Test/QA Users count found: {len(test_users)}")
for u in test_users[:5]:
    print(" ", u)

# 2. Inspect duplicate emails / usernames
c.execute("SELECT email, count(*) FROM users GROUP BY email HAVING count(*) > 1")
dup_emails = c.fetchall()
print(f"Duplicate emails: {dup_emails}")

c.execute("SELECT username, count(*) FROM users GROUP BY username HAVING count(*) > 1")
dup_usernames = c.fetchall()
print(f"Duplicate usernames: {dup_usernames}")

# 3. Super Admins
c.execute("SELECT id, username, email, full_name, role, is_active FROM users WHERE role='super_admin'")
super_admins = c.fetchall()
print(f"Total Super Admins: {len(super_admins)}")
for sa in super_admins[:10]:
    print(" ", sa)

# 4. University Admins
c.execute("SELECT id, username, email, full_name, role, university_id FROM users WHERE role='university_admin'")
uni_admins = c.fetchall()
print(f"Total University Admins: {len(uni_admins)}")
for ua in uni_admins[:10]:
    print(" ", ua)

# 5. Universities inspection
c.execute("SELECT count(DISTINCT name), count(DISTINCT slug), count(DISTINCT email_domain), count(*) FROM universities")
uni_counts = c.fetchone()
print(f"Universities: distinct names={uni_counts[0]}, distinct slugs={uni_counts[1]}, distinct domains={uni_counts[2]}, total={uni_counts[3]}")

# 6. Orphan checks
# Notifications with non-existent user_id
c.execute("SELECT count(*) FROM notifications WHERE user_id NOT IN (SELECT id FROM users)")
orphan_notifs = c.fetchone()[0]

# Rides with non-existent rider_id
c.execute("SELECT count(*) FROM rides WHERE rider_id NOT IN (SELECT id FROM users)")
orphan_rides = c.fetchone()[0]

# Rides with non-existent motorcycle_id
c.execute("SELECT count(*) FROM rides WHERE motorcycle_id IS NOT NULL AND motorcycle_id NOT IN (SELECT id FROM motorcycles)")
orphan_rides_moto = c.fetchone()[0]

# Ride requests with non-existent passenger_id
c.execute("SELECT count(*) FROM ride_requests WHERE passenger_id NOT IN (SELECT id FROM users)")
orphan_req_passenger = c.fetchone()[0]

# Ride requests with non-existent ride_id
c.execute("SELECT count(*) FROM ride_requests WHERE ride_id NOT IN (SELECT id FROM rides)")
orphan_req_ride = c.fetchone()[0]

print("\n--- ORPHAN DATA AUDIT ---")
print(f"Orphan Notifications (user_id not in users): {orphan_notifs}")
print(f"Orphan Rides (rider_id not in users): {orphan_rides}")
print(f"Orphan Rides (motorcycle_id not in motorcycles): {orphan_rides_moto}")
print(f"Orphan Ride Requests (passenger_id not in users): {orphan_req_passenger}")
print(f"Orphan Ride Requests (ride_id not in rides): {orphan_req_ride}")
