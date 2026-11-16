// test_phase7_lifecycle.js
// Automated verification suite for Phase 7 Trip Management & Lifecycle State Machine
const BASE_URL = "http://127.0.0.1:8000/api/v1";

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
  const data = await res.json();
  return data.access_token;
}

async function runTests() {
  console.log("==================================================");
  console.log("   VARSITY CHAKA - PHASE 7 LIFECYCLE TEST SUITE    ");
  console.log("==================================================");

  // 1. Authenticate Rider & Passenger
  const tokenRider = await login("student@diu.edu.bd", "tarek12345");
  const headersRider = {
    Authorization: `Bearer ${tokenRider}`,
    "Content-Type": "application/json",
  };
  console.log("[PASS] Rider authenticated");

  const tokenPassenger = await login("tarek12345", "tarek12345");
  const headersPassenger = {
    Authorization: `Bearer ${tokenPassenger}`,
    "Content-Type": "application/json",
  };
  console.log("[PASS] Passenger authenticated");

  // 2. Rider creates a test ride for the full lifecycle flow
  const depTime = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
  const createRideRes = await fetch(`${BASE_URL}/rides`, {
    method: "POST",
    headers: headersRider,
    body: JSON.stringify({
      origin: "Dhanmondi 27",
      destination: "DIU Smart City, Ashulia",
      corridor: "Dhanmondi-Ashulia",
      departure_time: depTime,
      contribution_bdt: 75,
      helmet_provided: true,
      notes: "Phase 7 Lifecycle Test Ride",
    }),
  });
  if (!createRideRes.ok) throw new Error(await createRideRes.text());
  const ride1 = await createRideRes.json();
  console.log(`[PASS] Ride created (ID: ${ride1.id}, Status: ${ride1.status}, Available Seats: ${ride1.available_seats})`);

  // 3. Passenger creates a ride request -> PENDING
  const reqRes = await fetch(`${BASE_URL}/rides/${ride1.id}/request`, {
    method: "POST",
    headers: headersPassenger,
    body: JSON.stringify({
      pickup_point: "Shukrabad Footbridge",
      note: "Looking forward to riding together!",
    }),
  });
  if (!reqRes.ok) throw new Error(await reqRes.text());
  let tripReq = await reqRes.json();
  console.log(`[PASS] Passenger submitted request (ID: ${tripReq.id}, Status: ${tripReq.status})`);
  if (tripReq.status !== "pending") throw new Error(`Expected pending, got ${tripReq.status}`);

  // 4. INVALID TRANSITION: Passenger tries to accept (must be rejected 403)
  const failAuthAccept = await fetch(`${BASE_URL}/ride-requests/${tripReq.id}/accept`, {
    method: "POST",
    headers: headersPassenger,
  });
  if (failAuthAccept.status === 403) {
    console.log("[PASS] Passenger cannot accept their own request (HTTP 403 Forbidden)");
  } else {
    throw new Error(`Expected 403 Forbidden, got ${failAuthAccept.status}`);
  }

  // 5. INVALID TRANSITION: Try to start from PENDING (must be rejected 400)
  const failStartPending = await fetch(`${BASE_URL}/ride-requests/${tripReq.id}/start`, {
    method: "POST",
    headers: headersRider,
  });
  if (failStartPending.status === 400) {
    console.log("[PASS] Cannot start trip from PENDING state (HTTP 400 Bad Request)");
  } else {
    throw new Error(`Expected 400, got ${failStartPending.status}`);
  }

  // 6. INVALID TRANSITION: Try to complete from PENDING (must be rejected 400)
  const failCompletePending = await fetch(`${BASE_URL}/ride-requests/${tripReq.id}/complete`, {
    method: "POST",
    headers: headersRider,
  });
  if (failCompletePending.status === 400) {
    console.log("[PASS] Cannot complete trip from PENDING state (HTTP 400 Bad Request)");
  } else {
    throw new Error(`Expected 400, got ${failCompletePending.status}`);
  }

  // 7. Rider accepts request: PENDING -> ACCEPTED
  const acceptRes = await fetch(`${BASE_URL}/ride-requests/${tripReq.id}/accept`, {
    method: "POST",
    headers: headersRider,
  });
  if (!acceptRes.ok) throw new Error(await acceptRes.text());
  tripReq = await acceptRes.json();
  console.log(`[PASS] Rider accepted request (Status: ${tripReq.status}, Ride Seats: ${tripReq.ride.available_seats}, Ride Status: ${tripReq.ride.status})`);
  if (tripReq.status !== "accepted") throw new Error("Expected status accepted");
  if (tripReq.ride.available_seats !== 0 || tripReq.ride.status !== "booked") {
    throw new Error("Expected ride available_seats=0 and status=booked");
  }

  // 8. INVALID TRANSITION: Rider tries to accept again (must be 400)
  const reAccept = await fetch(`${BASE_URL}/ride-requests/${tripReq.id}/accept`, {
    method: "POST",
    headers: headersRider,
  });
  if (reAccept.status === 400) {
    console.log("[PASS] Cannot re-accept already accepted request (HTTP 400 Bad Request)");
  } else {
    throw new Error(`Expected 400, got ${reAccept.status}`);
  }

  // 9. INVALID TRANSITION: Rider tries to confirm (only passenger can confirm -> 403)
  const riderConfirmFail = await fetch(`${BASE_URL}/ride-requests/${tripReq.id}/confirm`, {
    method: "POST",
    headers: headersRider,
  });
  if (riderConfirmFail.status === 403) {
    console.log("[PASS] Rider cannot confirm trip; passenger confirmation required (HTTP 403 Forbidden)");
  } else {
    throw new Error(`Expected 403, got ${riderConfirmFail.status}`);
  }

  // 10. Passenger confirms trip: ACCEPTED -> CONFIRMED
  const confirmRes = await fetch(`${BASE_URL}/ride-requests/${tripReq.id}/confirm`, {
    method: "POST",
    headers: headersPassenger,
  });
  if (!confirmRes.ok) throw new Error(await confirmRes.text());
  tripReq = await confirmRes.json();
  console.log(`[PASS] Passenger confirmed booking (Status: ${tripReq.status})`);
  if (tripReq.status !== "confirmed") throw new Error("Expected status confirmed");

  // 11. INVALID TRANSITION: Passenger tries to start trip (only rider can start -> 403)
  const passStartFail = await fetch(`${BASE_URL}/ride-requests/${tripReq.id}/start`, {
    method: "POST",
    headers: headersPassenger,
  });
  if (passStartFail.status === 403) {
    console.log("[PASS] Passenger cannot start trip (HTTP 403 Forbidden)");
  } else {
    throw new Error(`Expected 403, got ${passStartFail.status}`);
  }

  // 12. Rider starts trip: CONFIRMED -> STARTED
  const startRes = await fetch(`${BASE_URL}/ride-requests/${tripReq.id}/start`, {
    method: "POST",
    headers: headersRider,
  });
  if (!startRes.ok) throw new Error(await startRes.text());
  tripReq = await startRes.json();
  console.log(`[PASS] Rider started trip (Status: ${tripReq.status}, Started At: ${tripReq.started_at}, Ride Status: ${tripReq.ride.status})`);
  if (tripReq.status !== "started") throw new Error("Expected status started");
  if (!tripReq.started_at) throw new Error("Expected started_at timestamp to be populated");
  if (tripReq.ride.status !== "in_progress") throw new Error("Expected ride status in_progress");

  // 13. INVALID TRANSITION: Cannot cancel once STARTED (must be rejected 400)
  const cancelStartedFail = await fetch(`${BASE_URL}/ride-requests/${tripReq.id}/cancel`, {
    method: "POST",
    headers: headersPassenger,
    body: JSON.stringify({ reason: "Changed mind on highway" }),
  });
  if (cancelStartedFail.status === 400) {
    console.log("[PASS] Cannot cancel trip once STARTED (HTTP 400 Bad Request)");
  } else {
    throw new Error(`Expected 400, got ${cancelStartedFail.status}`);
  }

  // 14. Rider completes trip: STARTED -> COMPLETED
  const completeRes = await fetch(`${BASE_URL}/ride-requests/${tripReq.id}/complete`, {
    method: "POST",
    headers: headersRider,
  });
  if (!completeRes.ok) throw new Error(await completeRes.text());
  tripReq = await completeRes.json();
  console.log(`[PASS] Rider completed trip (Status: ${tripReq.status}, Completed At: ${tripReq.completed_at}, Ride Status: ${tripReq.ride.status})`);
  if (tripReq.status !== "completed") throw new Error("Expected status completed");
  if (!tripReq.completed_at) throw new Error("Expected completed_at timestamp to be populated");
  if (tripReq.ride.status !== "completed") throw new Error("Expected ride status completed");

  // 15. INVALID TERMINAL STATE: Cannot start or complete or cancel from COMPLETED
  const restartFail = await fetch(`${BASE_URL}/ride-requests/${tripReq.id}/start`, {
    method: "POST",
    headers: headersRider,
  });
  if (restartFail.status === 400) {
    console.log("[PASS] Cannot start an already COMPLETED trip (HTTP 400 Bad Request)");
  } else {
    throw new Error(`Expected 400, got ${restartFail.status}`);
  }

  const cancelCompletedFail = await fetch(`${BASE_URL}/ride-requests/${tripReq.id}/cancel`, {
    method: "POST",
    headers: headersPassenger,
  });
  if (cancelCompletedFail.status === 400) {
    console.log("[PASS] Cannot cancel an already COMPLETED trip (HTTP 400 Bad Request)");
  } else {
    throw new Error(`Expected 400, got ${cancelCompletedFail.status}`);
  }

  // 16. TEST CANCELLATION FLOW & SEAT RESTORATION
  console.log("\n--- Testing Cancellation & Seat Restoration Flow ---");
  const createRide2 = await fetch(`${BASE_URL}/rides`, {
    method: "POST",
    headers: headersRider,
    body: JSON.stringify({
      origin: "Uttara Sector 7",
      destination: "DIU Smart City, Ashulia",
      corridor: "Uttara-Ashulia",
      departure_time: depTime,
      contribution_bdt: 60,
      helmet_provided: true,
      notes: "Cancellation flow test ride",
    }),
  });
  const ride2 = await createRide2.json();

  const req2Res = await fetch(`${BASE_URL}/rides/${ride2.id}/request`, {
    method: "POST",
    headers: headersPassenger,
    body: JSON.stringify({ pickup_point: "House Building" }),
  });
  let req2 = await req2Res.json();

  // Rider accepts
  const acc2Res = await fetch(`${BASE_URL}/ride-requests/${req2.id}/accept`, {
    method: "POST",
    headers: headersRider,
  });
  req2 = await acc2Res.json();
  if (req2.ride.available_seats !== 0 || req2.ride.status !== "booked") {
    throw new Error("Ride 2 should be booked with 0 available seats");
  }

  // Passenger cancels with reason
  const cancelRes = await fetch(`${BASE_URL}/ride-requests/${req2.id}/cancel`, {
    method: "POST",
    headers: headersPassenger,
    body: JSON.stringify({ reason: "Class cancelled by instructor" }),
  });
  if (!cancelRes.ok) throw new Error(await cancelRes.text());
  const cancelledReq = await cancelRes.json();
  console.log(`[PASS] Passenger cancelled booking: Status=${cancelledReq.status}, Reason='${cancelledReq.cancellation_reason}', CancelledAt=${cancelledReq.cancelled_at}`);
  if (cancelledReq.status !== "cancelled") throw new Error("Expected status cancelled");
  if (cancelledReq.cancellation_reason !== "Class cancelled by instructor") throw new Error("Cancellation reason mismatch");

  // Verify seat restored on ride
  const checkRide2 = await (await fetch(`${BASE_URL}/rides/${ride2.id}`, { headers: headersRider })).json();
  console.log(`[PASS] Ride 2 seat restored: available_seats=${checkRide2.available_seats}, status=${checkRide2.status}`);
  if (checkRide2.available_seats !== 1 || checkRide2.status !== "active") {
    throw new Error(`Expected seat restored to 1 and active, got ${checkRide2.available_seats}, ${checkRide2.status}`);
  }

  // 17. Verify GET /api/v1/my-rides aggregates both offered and requested with Phase 7 fields
  console.log("\n--- Testing GET /api/v1/my-rides ---");
  const myRidesRes = await fetch(`${BASE_URL}/my-rides`, { headers: headersPassenger });
  if (!myRidesRes.ok) throw new Error(await myRidesRes.text());
  const myRidesData = await myRidesRes.json();
  console.log(`[PASS] Retrieved my-rides for passenger: ${myRidesData.passenger_requests.length} requested trips`);
  const foundCompleted = myRidesData.passenger_requests.some(r => r.status === "completed" && r.completed_at);
  const foundCancelled = myRidesData.passenger_requests.some(r => r.status === "cancelled" && r.cancellation_reason);
  if (!foundCompleted || !foundCancelled) {
    throw new Error("Expected completed and cancelled trips in passenger requests");
  }
  console.log("[PASS] Completed and cancelled trips properly reflected in /my-rides dashboard");

  console.log("\n==================================================");
  console.log("   ALL PHASE 7 LIFECYCLE TESTS PASSED (17/17)     ");
  console.log("==================================================");
}

runTests().catch((err) => {
  console.error("\n[TEST FAILED]:", err);
  process.exit(1);
});
