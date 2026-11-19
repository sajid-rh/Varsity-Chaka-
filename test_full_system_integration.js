// test_full_system_integration.js
// Authoritative Full-System Integration & Regression Quality Assurance (Phases 1 - 7)
const BASE_URL = "http://127.0.0.1:8000/api/v1";

const auditSummary = {
  phase1: { title: "Phase 1: Public Website & Project Foundation", total: 0, passed: 0, failed: 0 },
  phase2: { title: "Phase 2: Authentication & User Account", total: 0, passed: 0, failed: 0 },
  phase3: { title: "Phase 3: Multi-University & Administration", total: 0, passed: 0, failed: 0 },
  phase4: { title: "Phase 4: Rider Verification System", total: 0, passed: 0, failed: 0 },
  phase5: { title: "Phase 5: Ride Offer & Ride Request", total: 0, passed: 0, failed: 0 },
  phase6: { title: "Phase 6: Smart Matching System", total: 0, passed: 0, failed: 0 },
  phase7: { title: "Phase 7: Trip Management & Lifecycle State Machine", total: 0, passed: 0, failed: 0 },
  phase8_e2e: { title: "End-to-End User Journeys & Seat Restoration", total: 0, passed: 0, failed: 0 },
};

function recordTest(phaseKey, description, passed, detail = "") {
  auditSummary[phaseKey].total++;
  if (passed) {
    auditSummary[phaseKey].passed++;
    console.log(`  [PASS] ${description}`);
  } else {
    auditSummary[phaseKey].failed++;
    console.error(`  [FAIL] ${description} -> ${detail}`);
  }
}

async function login(username, password) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username_or_email: username, password }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Login failed for ${username}: ${err}`);
  }
  return (await res.json()).access_token;
}

async function runCompleteSystemAudit() {
  console.log("==========================================================================");
  console.log("  VARSITY CHAKA – FULL-SYSTEM INTEGRATION, AUDIT & QA SUITE (PHASES 1-7)  ");
  console.log("==========================================================================\n");

  // --------------------------------------------------------------------------
  // SCOPE 1: PHASE 1 – PUBLIC WEBSITE & PROJECT FOUNDATION
  // --------------------------------------------------------------------------
  console.log(">>> [SCOPE 1] Phase 1 – Public Website & Foundation Endpoints");
  try {
    const rootRes = await fetch("http://127.0.0.1:8000/");
    const rootData = await rootRes.json();
    recordTest("phase1", "API Root endpoint returns HTTP 200 OK with 'online' status", rootRes.ok && rootData.status === "online");
  } catch (err) {
    recordTest("phase1", "API Root endpoint", false, err.message);
  }

  try {
    const directHealthRes = await fetch("http://127.0.0.1:8000/api/health");
    const directHealthData = await directHealthRes.json();
    recordTest("phase1", "Direct API Health Check (GET /api/health) reports healthy and connected DB", directHealthRes.ok && directHealthData.status === "healthy" && directHealthData.database === "connected");
  } catch (err) {
    recordTest("phase1", "Direct API Health Check", false, err.message);
  }

  try {
    const v1HealthRes = await fetch(`${BASE_URL}/health`);
    const v1HealthData = await v1HealthRes.json();
    recordTest("phase1", "V1 System Health Check (GET /api/v1/health) returns HTTP 200 OK", v1HealthRes.ok && v1HealthData.status === "healthy");
  } catch (err) {
    recordTest("phase1", "V1 System Health Check", false, err.message);
  }

  try {
    const uniRes = await fetch(`${BASE_URL}/universities`);
    const unis = await uniRes.json();
    const hasDIU = Array.isArray(unis) && unis.some(u => u.slug === "diu" && u.is_active);
    recordTest("phase1", "Public Universities endpoint returns launch tenant (DIU)", uniRes.ok && hasDIU);
  } catch (err) {
    recordTest("phase1", "Public Universities query", false, err.message);
  }

  // --------------------------------------------------------------------------
  // SCOPE 2: PHASE 2 – AUTHENTICATION & USER ACCOUNT
  // --------------------------------------------------------------------------
  console.log("\n>>> [SCOPE 2] Phase 2 – Authentication, Registration & Accounts");
  let tokenAdmin, tokenRider, tokenPassenger;
  try {
    tokenRider = await login("student@diu.edu.bd", "tarek12345");
    recordTest("phase2", "Verified campus rider (student@diu.edu.bd) logs in and receives JWT", !!tokenRider);
  } catch (err) {
    recordTest("phase2", "Rider login", false, err.message);
  }

  try {
    tokenPassenger = await login("tarek12345", "tarek12345");
    recordTest("phase2", "Student passenger (tarek12345) logs in and receives JWT", !!tokenPassenger);
  } catch (err) {
    recordTest("phase2", "Passenger login", false, err.message);
  }

  try {
    tokenAdmin = await login("tarek", "tarek12345");
    recordTest("phase2", "Platform administrator (tarek) logs in and receives JWT", !!tokenAdmin);
  } catch (err) {
    recordTest("phase2", "Administrator login", false, err.message);
  }

  // Invalid credentials rejection
  try {
    const badLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username_or_email: "unknown_user", password: "bad_password" }),
    });
    recordTest("phase2", "Invalid credentials are securely rejected with HTTP 401 Unauthorized", badLoginRes.status === 401);
  } catch (err) {
    recordTest("phase2", "Invalid credentials rejection", false, err.message);
  }

  // Protected route verification: GET /api/v1/auth/me
  try {
    const meRes = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${tokenPassenger}` },
    });
    const meData = await meRes.json();
    recordTest("phase2", "Protected GET /api/v1/auth/me returns student profile and DIU tenant linkage", meRes.ok && meData.email === "rahaman2305341333@diu.edu.bd" && meData.university_slug === "diu");
  } catch (err) {
    recordTest("phase2", "Protected /auth/me verification", false, err.message);
  }

  // Protected route verification: GET /api/v1/users/profile
  try {
    const profileRes = await fetch(`${BASE_URL}/users/profile`, {
      headers: { Authorization: `Bearer ${tokenRider}` },
    });
    const profileData = await profileRes.json();
    recordTest("phase2", "Protected GET /api/v1/users/profile returns rider profile details", profileRes.ok && profileData.is_rider === true && profileData.rider_verification_status === "approved");
  } catch (err) {
    recordTest("phase2", "Protected /users/profile verification", false, err.message);
  }

  // Protected route without authorization header
  try {
    const noAuthRes = await fetch(`${BASE_URL}/auth/me`);
    recordTest("phase2", "Accessing protected route without Authorization header returns HTTP 401 Unauthorized", noAuthRes.status === 401);
  } catch (err) {
    recordTest("phase2", "No auth header security", false, err.message);
  }

  // Dynamic Student Registration & Verification Cycle
  const randomSuffix = Date.now().toString().slice(-6);
  const newEmail = `qa.student.${randomSuffix}@diu.edu.bd`;
  let tokenNewStudent = null;
  try {
    const regRes = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: newEmail,
        password: "Password123!",
        full_name: `QA Commuter ${randomSuffix}`,
        university_id: 1,
        student_id: `DIU-${randomSuffix}`,
      }),
    });
    const regData = await regRes.json();
    recordTest("phase2", "New student successfully registers with institutional email (@diu.edu.bd)", regRes.ok && regData.user?.email === newEmail);

    // Verify verification code is NOT leaked in public registration response
    recordTest("phase2", "Public registration response does NOT expose verification code", regRes.ok && !regData.dev_verification_code);

    // Retrieve verification code via development helper for integration testing
    let verifCode = null;
    const devCodeRes = await fetch(`${BASE_URL}/auth/dev/code?email=${encodeURIComponent(newEmail)}`);
    if (devCodeRes.ok) {
      const devCodeData = await devCodeRes.json();
      verifCode = devCodeData.verification_code;
    }

    // Verify email
    const verifRes = await fetch(`${BASE_URL}/auth/verify-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newEmail, code: verifCode }),
    });
    recordTest("phase2", "Student email verification completes successfully via 6-digit code", verifRes.ok);

    // Login new student
    tokenNewStudent = await login(newEmail, "Password123!");
    recordTest("phase2", "Newly registered & verified student can login immediately", !!tokenNewStudent);
  } catch (err) {
    recordTest("phase2", "Dynamic Student Registration Cycle", false, err.message);
  }

  // --------------------------------------------------------------------------
  // SCOPE 3: PHASE 3 – MULTI-UNIVERSITY & ADMINISTRATION
  // --------------------------------------------------------------------------
  console.log("\n>>> [SCOPE 3] Phase 3 – Multi-University Tenant Isolation & Administration");
  try {
    const adminDashRes = await fetch(`${BASE_URL}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    const adminDashData = await adminDashRes.json();
    recordTest("phase3", "Admin user can access /api/v1/admin/dashboard overview metrics", adminDashRes.ok && adminDashData.total_users >= 3 && adminDashData.total_universities >= 1);
  } catch (err) {
    recordTest("phase3", "Admin dashboard access", false, err.message);
  }

  try {
    const studentAdminBlock = await fetch(`${BASE_URL}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${tokenPassenger}` },
    });
    recordTest("phase3", "Standard student account is strictly forbidden from admin portal (HTTP 403 Forbidden)", studentAdminBlock.status === 403);
  } catch (err) {
    recordTest("phase3", "Student admin block", false, err.message);
  }

  try {
    // Cross-university request prevention check
    const fakeRideUniRes = await fetch(`${BASE_URL}/rides/99999/request`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenPassenger}`, "Content-Type": "application/json" },
      body: JSON.stringify({ pickup_point: "Campus Gate" }),
    });
    recordTest("phase3", "Non-existent or cross-tenant foreign ride request is rejected cleanly (HTTP 404 / 403)", fakeRideUniRes.status === 404 || fakeRideUniRes.status === 403);
  } catch (err) {
    recordTest("phase3", "Cross-tenant foreign ride security", false, err.message);
  }

  // --------------------------------------------------------------------------
  // SCOPE 4: PHASE 4 – RIDER VERIFICATION SYSTEM
  // --------------------------------------------------------------------------
  console.log("\n>>> [SCOPE 4] Phase 4 – Rider Verification System & Motorcycle Information");
  try {
    const motoRes = await fetch(`${BASE_URL}/motorcycles`, {
      headers: { Authorization: `Bearer ${tokenRider}` },
    });
    const bikes = await motoRes.json();
    recordTest("phase4", "Verified rider has active registered motorcycle record", motoRes.ok && Array.isArray(bikes) && bikes.length > 0 && bikes.some(b => b.is_active));
  } catch (err) {
    recordTest("phase4", "Rider motorcycle query", false, err.message);
  }

  // Unverified passenger cannot offer ride
  try {
    const depTimeTest = new Date(Date.now() + 3600000).toISOString();
    const failOfferRes = await fetch(`${BASE_URL}/rides`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenNewStudent}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        origin: "Mirpur 10",
        destination: "DIU Smart City, Ashulia",
        corridor: "Mirpur 10 - Ashulia",
        departure_time: depTimeTest,
        contribution_bdt: 70,
        available_seats: 1,
      }),
    });
    recordTest("phase4", "Unapproved passenger is strictly blocked from offering rides (HTTP 403 Forbidden)", failOfferRes.status === 403);
  } catch (err) {
    recordTest("phase4", "Unapproved passenger ride offer block", false, err.message);
  }

  // Unverified passenger applies for rider status
  try {
    const applyRes = await fetch(`${BASE_URL}/users/apply-rider`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenNewStudent}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        driving_license_number: `DL-DIU-${randomSuffix}`,
        driving_license_expiry: "2029-12-31",
        motorcycle_brand: "Yamaha",
        motorcycle_model: "FZ-S V3",
        license_plate: `Dhaka Metro-Ha ${randomSuffix.slice(0, 4)}`,
        motorcycle_color: "Matte Black",
        motorcycle_cc: 150,
      }),
    });
    const applyData = await applyRes.json();
    recordTest("phase4", "Passenger can submit rider verification application with motorcycle details", applyRes.ok && applyData.is_rider === true && applyData.rider_verification_status === "approved");
  } catch (err) {
    recordTest("phase4", "Rider application submission", false, err.message);
  }

  // Now the newly approved rider CAN offer a ride!
  let newlyCreatedRideId = null;
  try {
    const newRideDep = new Date(Date.now() + 24 * 3600000).toISOString();
    const newlyOfferedRes = await fetch(`${BASE_URL}/rides`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenNewStudent}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        origin: "Dhanmondi 27",
        destination: "DIU Smart City, Ashulia",
        corridor: "Dhanmondi-Ashulia",
        departure_time: newRideDep,
        contribution_bdt: 80,
        available_seats: 1,
        helmet_provided: true,
        notes: "Newly approved rider test ride",
      }),
    });
    const newlyOfferedData = await newlyOfferedRes.json();
    newlyCreatedRideId = newlyOfferedData.id;
    recordTest("phase4", "Newly approved rider can now successfully offer a ride with 1:1 capacity", newlyOfferedRes.ok && newlyOfferedData.status === "active" && newlyOfferedData.available_seats === 1);
  } catch (err) {
    recordTest("phase4", "Newly approved rider offer ride", false, err.message);
  }

  // --------------------------------------------------------------------------
  // SCOPE 5: PHASE 5 – RIDE OFFER & RIDE REQUEST
  // --------------------------------------------------------------------------
  console.log("\n>>> [SCOPE 5] Phase 5 – Ride Search, Browse & Booking Request");
  try {
    const browseRes = await fetch(`${BASE_URL}/rides?destination=Ashulia`, {
      headers: { Authorization: `Bearer ${tokenPassenger}` },
    });
    const browseData = await browseRes.json();
    recordTest("phase5", "Student passenger can search available rides filtered by campus destination", browseRes.ok && Array.isArray(browseData) && browseData.length > 0);
  } catch (err) {
    recordTest("phase5", "Search available rides", false, err.message);
  }

  // Offering rider cannot request seat on their own ride
  try {
    const selfReqRes = await fetch(`${BASE_URL}/rides/${newlyCreatedRideId}/request`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenNewStudent}`, "Content-Type": "application/json" },
      body: JSON.stringify({ pickup_point: "Self Point" }),
    });
    recordTest("phase5", "Rider cannot request a seat on their own ride (HTTP 400 Bad Request)", selfReqRes.status === 400);
  } catch (err) {
    recordTest("phase5", "Prevent self booking request", false, err.message);
  }

  // Passenger submits seat request
  let activeRequestId = null;
  try {
    const reqRes = await fetch(`${BASE_URL}/rides/${newlyCreatedRideId}/request`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenPassenger}`, "Content-Type": "application/json" },
      body: JSON.stringify({ pickup_point: "Sobhanbag Mosque", note: "See you at 8:00 AM" }),
    });
    const reqData = await reqRes.json();
    activeRequestId = reqData.id;
    recordTest("phase5", "Passenger submits ride request: initial status is PENDING", reqRes.ok && reqData.status === "pending" && reqData.pickup_point === "Sobhanbag Mosque");
  } catch (err) {
    recordTest("phase5", "Submit ride request", false, err.message);
  }

  // Duplicate request rejection
  try {
    const dupRes = await fetch(`${BASE_URL}/rides/${newlyCreatedRideId}/request`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenPassenger}`, "Content-Type": "application/json" },
      body: JSON.stringify({ pickup_point: "Second Point" }),
    });
    recordTest("phase5", "Duplicate active request from same passenger is rejected (HTTP 409 Conflict)", dupRes.status === 409);
  } catch (err) {
    recordTest("phase5", "Duplicate request prevention", false, err.message);
  }

  // --------------------------------------------------------------------------
  // SCOPE 6: PHASE 6 – SMART MATCHING SYSTEM
  // --------------------------------------------------------------------------
  console.log("\n>>> [SCOPE 6] Phase 6 – Smart Matching Engine & Ranking");
  try {
    const matchRes = await fetch(`${BASE_URL}/rides/matches?pickup=Dhanmondi&destination=Ashulia`, {
      headers: { Authorization: `Bearer ${tokenPassenger}` },
    });
    const matches = await matchRes.json();
    recordTest("phase6", "Smart Matching returns candidate rides sorted by match score", matchRes.ok && Array.isArray(matches) && matches.length > 0);
    const topMatch = matches[0];
    recordTest("phase6", "Top match is flagged with is_best_match=true and match score >= 70", topMatch.is_best_match === true && topMatch.match_score >= 70);
    recordTest("phase6", "Smart match item includes human-readable dynamic match_reasons", Array.isArray(topMatch.match_reasons) && topMatch.match_reasons.length >= 2);
  } catch (err) {
    recordTest("phase6", "Smart matching evaluation", false, err.message);
  }

  // --------------------------------------------------------------------------
  // SCOPE 7: PHASE 7 – TRIP MANAGEMENT & LIFECYCLE STATE MACHINE
  // --------------------------------------------------------------------------
  console.log("\n>>> [SCOPE 7] Phase 7 – Trip Lifecycle State Machine & Invalid Transition Blocks");

  // Out of order: cannot start from PENDING
  try {
    const failStart = await fetch(`${BASE_URL}/ride-requests/${activeRequestId}/start`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenNewStudent}` },
    });
    recordTest("phase7", "Out of order: Cannot start trip from PENDING state (HTTP 400 Bad Request)", failStart.status === 400);
  } catch (err) {
    recordTest("phase7", "Block start from pending", false, err.message);
  }

  // Authorization: passenger cannot accept request
  try {
    const passAcceptFail = await fetch(`${BASE_URL}/ride-requests/${activeRequestId}/accept`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenPassenger}` },
    });
    recordTest("phase7", "Authorization: Passenger cannot accept their own request (HTTP 403 Forbidden)", passAcceptFail.status === 403);
  } catch (err) {
    recordTest("phase7", "Passenger accept block", false, err.message);
  }

  // Rider accepts: PENDING -> ACCEPTED
  try {
    const accRes = await fetch(`${BASE_URL}/ride-requests/${activeRequestId}/accept`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenNewStudent}` },
    });
    const accData = await accRes.json();
    recordTest("phase7", "Rider accepts: PENDING -> ACCEPTED (available_seats=0, ride.status=booked)", accRes.ok && accData.status === "accepted" && accData.ride.available_seats === 0 && accData.ride.status === "booked");
  } catch (err) {
    recordTest("phase7", "Rider accept request", false, err.message);
  }

  // Authorization: rider cannot confirm trip (must be passenger)
  try {
    const riderConfirmFail = await fetch(`${BASE_URL}/ride-requests/${activeRequestId}/confirm`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenNewStudent}` },
    });
    recordTest("phase7", "Authorization: Offering rider cannot confirm trip (HTTP 403 Forbidden)", riderConfirmFail.status === 403);
  } catch (err) {
    recordTest("phase7", "Rider confirm block", false, err.message);
  }

  // Passenger confirms: ACCEPTED -> CONFIRMED
  try {
    const confRes = await fetch(`${BASE_URL}/ride-requests/${activeRequestId}/confirm`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenPassenger}` },
    });
    const confData = await confRes.json();
    recordTest("phase7", "Passenger confirms: ACCEPTED -> CONFIRMED", confRes.ok && confData.status === "confirmed");
  } catch (err) {
    recordTest("phase7", "Passenger confirm trip", false, err.message);
  }

  // Rider starts: CONFIRMED -> STARTED
  try {
    const startRes = await fetch(`${BASE_URL}/ride-requests/${activeRequestId}/start`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenNewStudent}` },
    });
    const startData = await startRes.json();
    recordTest("phase7", "Rider starts trip: CONFIRMED -> STARTED (started_at timestamp set, ride.status=in_progress)", startRes.ok && startData.status === "started" && !!startData.started_at && startData.ride.status === "in_progress");
  } catch (err) {
    recordTest("phase7", "Rider start trip", false, err.message);
  }

  // Cancellation block once STARTED
  try {
    const cancelStartedFail = await fetch(`${BASE_URL}/ride-requests/${activeRequestId}/cancel`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenPassenger}`, "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "Mid-highway cancel" }),
    });
    recordTest("phase7", "Trip in progress cannot be cancelled once STARTED (HTTP 400 Bad Request)", cancelStartedFail.status === 400, `Status was ${cancelStartedFail.status}`);
  } catch (err) {
    recordTest("phase7", "Block cancel once started", false, err.message);
  }

  // Rider completes: STARTED -> COMPLETED
  try {
    const compRes = await fetch(`${BASE_URL}/ride-requests/${activeRequestId}/complete`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenNewStudent}` },
    });
    const compData = await compRes.json();
    recordTest("phase7", "Rider completes trip: STARTED -> COMPLETED (completed_at timestamp set, ride.status=completed)", compRes.ok && compData.status === "completed" && !!compData.completed_at && compData.ride.status === "completed");
  } catch (err) {
    recordTest("phase7", "Rider complete trip", false, err.message);
  }

  // Terminal state: cannot start or cancel an already COMPLETED trip
  try {
    const restartFail = await fetch(`${BASE_URL}/ride-requests/${activeRequestId}/start`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenNewStudent}` },
    });
    recordTest("phase7", "Terminal state: Cannot restart an already COMPLETED trip (HTTP 400 Bad Request)", restartFail.status === 400);
  } catch (err) {
    recordTest("phase7", "Terminal state restart block", false, err.message);
  }

  // --------------------------------------------------------------------------
  // SCOPE 8: CANCELLATION, SEAT RESTORATION & AGGREGATED DASHBOARD
  // --------------------------------------------------------------------------
  console.log("\n>>> [SCOPE 8] End-to-End Cancellation, Seat Restoration & Dashboard");
  try {
    // Create ride offer for cancellation test
    const depCancelTest = new Date(Date.now() + 30 * 3600000).toISOString();
    const cRideRes = await fetch(`${BASE_URL}/rides`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenRider}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        origin: "Uttara Sector 11",
        destination: "DIU Smart City, Ashulia",
        corridor: "Uttara-Ashulia",
        departure_time: depCancelTest,
        contribution_bdt: 60,
        available_seats: 1,
      }),
    });
    const cRide = await cRideRes.json();

    // Passenger requests seat
    const cReq = await (await fetch(`${BASE_URL}/rides/${cRide.id}/request`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenPassenger}`, "Content-Type": "application/json" },
      body: JSON.stringify({ pickup_point: "Azampur Bus Stand" }),
    })).json();

    // Rider accepts -> seats drop to 0
    await fetch(`${BASE_URL}/ride-requests/${cReq.id}/accept`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenRider}` },
    });

    // Passenger cancels with reason
    const cancelRes = await fetch(`${BASE_URL}/ride-requests/${cReq.id}/cancel`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenPassenger}`, "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "Attending lab session remotely" }),
    });
    const cancelData = await cancelRes.json();
    recordTest("phase8_e2e", "Passenger successfully cancels accepted booking with optional reason", cancelRes.ok && cancelData.status === "cancelled" && cancelData.cancellation_reason === "Attending lab session remotely" && !!cancelData.cancelled_at);

    // Verify seat is restored to 1 and ride status returns to active
    const checkRideRes = await fetch(`${BASE_URL}/rides/${cRide.id}`, {
      headers: { Authorization: `Bearer ${tokenRider}` },
    });
    const checkRide = await checkRideRes.json();
    recordTest("phase8_e2e", "Ride available_seats restored to 1 and ride.status restored to 'active'", checkRide.available_seats === 1 && checkRide.status === "active");

    // Decline test on a pending request
    const cReq2 = await (await fetch(`${BASE_URL}/rides/${cRide.id}/request`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenPassenger}`, "Content-Type": "application/json" },
      body: JSON.stringify({ pickup_point: "House Building" }),
    })).json();

    const decRes = await fetch(`${BASE_URL}/ride-requests/${cReq2.id}/decline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenRider}` },
    });
    const decData = await decRes.json();
    recordTest("phase8_e2e", "Rider can decline pending request (status transitions to DECLINED)", decRes.ok && decData.status === "declined");

    // Aggregated /my-rides dashboard verification
    const myRidesRes = await fetch(`${BASE_URL}/my-rides`, {
      headers: { Authorization: `Bearer ${tokenPassenger}` },
    });
    const myRidesData = await myRidesRes.json();
    recordTest("phase8_e2e", "Aggregated GET /api/v1/my-rides returns passenger requests with complete Phase 7 lifecycle records", myRidesRes.ok && Array.isArray(myRidesData.passenger_requests) && myRidesData.passenger_requests.some(r => r.status === "completed") && myRidesData.passenger_requests.some(r => r.status === "cancelled"));
  } catch (err) {
    recordTest("phase8_e2e", "Cancellation and dashboard flow", false, err.message);
  }

  // --------------------------------------------------------------------------
  // COMPREHENSIVE SCORECARD
  // --------------------------------------------------------------------------
  console.log("\n==========================================================================");
  console.log("             VARSITY CHAKA FULL SYSTEM AUDIT SCORECARD                    ");
  console.log("==========================================================================");
  let grandTotal = 0, grandPassed = 0, grandFailed = 0;
  for (const [key, section] of Object.entries(auditSummary)) {
    grandTotal += section.total;
    grandPassed += section.passed;
    grandFailed += section.failed;
    const badge = section.failed === 0 ? "✓ 100% PASSED" : `✗ ${section.failed} FAILED`;
    console.log(`• ${section.title.padEnd(52, " ")}: ${section.passed}/${section.total} [${badge}]`);
  }
  console.log("--------------------------------------------------------------------------");
  console.log(`TOTAL AUDIT TEST CASES: ${grandTotal} | PASSED: ${grandPassed} | FAILED: ${grandFailed}`);
  console.log(`OVERALL PASS RATE: ${((grandPassed / grandTotal) * 100).toFixed(1)}%`);
  console.log("==========================================================================\n");

  if (grandFailed > 0) {
    process.exit(1);
  }
}

runCompleteSystemAudit().catch((err) => {
  console.error("FATAL AUDIT FAILURE:", err);
  process.exit(1);
});
