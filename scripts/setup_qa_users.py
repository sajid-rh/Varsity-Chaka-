import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))
from app.db.session import SessionLocal
from app.models.user import User, UserRole
from app.core.security import get_password_hash

db = SessionLocal()

# 1. Dedicated University Admin (DIU)
uni_admin = db.query(User).filter(User.email == "uniadmin.diu@diu.edu.bd").first()
if not uni_admin:
    uni_admin = User(
        full_name="DIU Campus Administrator",
        username="uniadmin_diu",
        email="uniadmin.diu@diu.edu.bd",
        password_hash=get_password_hash("UniAdminPass@123"),
        student_id="ADM-DIU-001",
        phone="+8801700999888",
        university_id=1,
        role="university_admin",
        is_email_verified=True,
        is_active=True,
        is_passenger=True,
        is_rider=False
    )
    db.add(uni_admin)
    db.commit()
    print("Created uniadmin.diu@diu.edu.bd")
else:
    uni_admin.role = "university_admin"
    uni_admin.university_id = 1
    uni_admin.password_hash = get_password_hash("UniAdminPass@123")
    uni_admin.is_active = True
    uni_admin.is_email_verified = True
    db.commit()
    print("Updated uniadmin.diu@diu.edu.bd")

# 2. Revert student.tester to regular student
st = db.query(User).filter(User.email == "student.tester@diu.edu.bd").first()
if st:
    st.role = UserRole.STUDENT
    st.password_hash = get_password_hash("StudentPass123!")
    st.is_active = True
    st.is_email_verified = True
    db.commit()
    print("Reverted student.tester@diu.edu.bd to regular student")

# 3. Ensure test passenger exists
p_user = db.query(User).filter(User.email == "test.passenger.qa@diu.edu.bd").first()
if not p_user:
    p_user = User(
        full_name="QA Passenger Student",
        username="passenger_qa_student",
        email="test.passenger.qa@diu.edu.bd",
        password_hash=get_password_hash("Password123!"),
        student_id="DIU-QA-PASS-01",
        phone="+8801700112233",
        university_id=1,
        role="student",
        is_email_verified=True,
        is_active=True,
        is_passenger=True,
        is_rider=False
    )
    db.add(p_user)
    db.commit()
    print("Created test.passenger.qa@diu.edu.bd")
else:
    p_user.password_hash = get_password_hash("Password123!")
    p_user.is_active = True
    p_user.is_email_verified = True
    db.commit()
    print("Updated test.passenger.qa@diu.edu.bd")

# 4. Ensure test rider exists
r_user = db.query(User).filter(User.email == "test.rider.qa@diu.edu.bd").first()
if not r_user:
    r_user = User(
        full_name="QA Rider Student",
        username="rider_qa_student",
        email="test.rider.qa@diu.edu.bd",
        password_hash=get_password_hash("Password123!"),
        student_id="DIU-QA-RIDE-01",
        phone="+8801700223344",
        university_id=1,
        role="student",
        is_email_verified=True,
        is_active=True,
        is_passenger=True,
        is_rider=True,
        rider_verification_status="approved",
        driving_license_number="DL-QA-99999"
    )
    db.add(r_user)
    db.commit()
    print("Created test.rider.qa@diu.edu.bd")
else:
    r_user.password_hash = get_password_hash("Password123!")
    r_user.is_active = True
    r_user.is_email_verified = True
    r_user.is_rider = True
    r_user.rider_verification_status = "approved"
    db.commit()
    print("Updated test.rider.qa@diu.edu.bd")

db.close()
print("All QA users configured successfully.")
