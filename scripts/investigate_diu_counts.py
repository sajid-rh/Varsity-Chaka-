import sqlite3

conn = sqlite3.connect('backend/varsity_chaka.db')
c = conn.cursor()

c.execute("SELECT id, full_name, email, role, created_at FROM users WHERE university_id = 1 ORDER BY id ASC")
all_diu = c.fetchall()
print(f"Total DIU users in DB: {len(all_diu)}")

students = [u for u in all_diu if u[3] == 'student']
print(f"Total DIU students in DB: {len(students)}")

# Let's see the count of students up to various dates/times
times = [
    '2026-11-18 05:00:00',
    '2026-11-18 06:00:00',
    '2026-11-18 12:00:00',
    '2026-11-18 13:00:00',
    '2026-11-18 16:00:00',
    '2026-11-18 17:00:00'
]
for t in times:
    cnt = len([u for u in students if u[4] < t])
    tot = len([u for u in all_diu if u[4] < t])
    print(f"Before {t}: students = {cnt}, total DIU users = {tot}")


