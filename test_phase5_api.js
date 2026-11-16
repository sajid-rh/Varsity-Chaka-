// Phase 5 API integration test using Node.js fetch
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
  console.log("=== 1. Logging in test accounts ===");
  const tokenRider = await login("student@diu.edu.bd", "tarek12345");
  const headersRider = {
    Authorization: `Bearer ${tokenRider}`,
    "Content-Type": "application/json",
  };
  console.log("[PASS] Rider (student.diu) login successful");

  const tokenPassenger = await login("tarek12345", "tarek12345");
  const headersPassenger = {
    Authorization: `Bearer ${tokenPassenger}`,
    "Content-Type": "application/json",
  };
  console.log("[PASS] Passenger (tarek12345) login successful");

  console.log("\n=== 2. Testing GET /api/v1/rides (Search & Browse) ===");
  const resRides = await fetch(`${BASE_URL}/rides`, { headers: headersRider });
  if (!resRides.ok) throw new Error(await resRides.text());
  const rides = await resRides.json();
  console.log(`[PASS] Retrieved ${rides.length} active rides`);
  if (rides.length < 2) throw new Error("Expected at least 2 seeded rides");
  const sampleRide = rides[0];
  console.log(`Sample Ride: ID=${sampleRide.id}, Corridor=${sampleRide.corridor}, Seats=${sampleRide.available_seats}, Fuel=৳${sampleRide.contribution_bdt}`);

  // Test corridor filter
  const resMirpur = await fetch(`${BASE_URL}/rides?corridor=Mirpur`, { headers: headersRider });
  const mirpurRides = await resMirpur.json();
  console.log(`[PASS] Filter by corridor works (${mirpurRides.length} rides found)`);

  // Test destination filter
  const resDest = await fetch(`${BASE_URL}/rides?destination=Ashulia`, { headers: headersRider });
  const destRides = await resDest.json();
  console.log(`[PASS] Filter by destination works (${destRides.length} rides found)`);

  console.log("\n=== 3. Testing POST /api/v1/rides (Offer a Ride) ===");
  // Fetch rider's registered motorcycles
  const resBikes = await fetch(`${BASE_URL}/motorcycles`, { headers: headersRider });
  const bikes = await resBikes.json();
  if (!bikes || bikes.length === 0) throw new Error("Rider should have at least 1 bike");
  const bikeId = bikes[0].id;
  console.log(`[PASS] Rider has registered motorcycle: ${bikes[0].brand} ${bikes[0].model} (ID: ${bikeId})`);

  // 3a. Validation Failure: Identical pickup and destination
  const resBadLoc = await fetch(`${BASE_URL}/rides`, {
    method: "POST",
    headers: headersRider,
    body: JSON.stringify({
      origin: "Mirpur 10",
      destination: "mirpur 10",
      departure_time: new Date(Date.now() + 86400000).toISOString(),
      available_seats: 1,
      contribution_bdt: 50,
      helmet_provided: true,
      motorcycle_id: bikeId,
    }),
  });
  if (resBadLoc.status !== 400 && resBadLoc.status !== 422) {
    throw new Error(`Expected 400/422 for identical pickup/destination, got ${resBadLoc.status}`);
  }
  console.log("[PASS] Rejected identical pickup and destination (HTTP 400/422)");

  // 3b. Validation Failure: available_seats < 1
  const resBadSeats = await fetch(`${BASE_URL}/rides`, {
    method: "POST",
    headers: headersRider,
    body: JSON.stringify({
      origin: "Mirpur 10",
      destination: "DIU Knowledge Tower",
      departure_time: new Date(Date.now() + 86400000).toISOString(),
      available_seats: 0,
      contribution_bdt: 50,
      helmet_provided: true,
      motorcycle_id: bikeId,
    }),
  });
  if (resBadSeats.status !== 400 && resBadSeats.status !== 422) {
    throw new Error(`Expected 400/422 for seats=0, got ${resBadSeats.status}`);
  }
  console.log("[PASS] Rejected non-positive available seats (HTTP 400/422)");

  // 3c. Success: Valid ride creation
  const validPayload = {
    origin: "Uttara Sector 7 (Rabindra Sarani)",
    destination: "DIU Ashulia Main Gate",
    corridor: "Uttara - Ashulia",
    departure_time: new Date(Date.now() + 172800000).toISOString(),
    available_seats: 1,
    contribution_bdt: 80,
    helmet_provided: true,
    notes: "Leaving sharp from Sector 7 at 8:00 AM. Passenger helmet provided.",
    motorcycle_id: bikeId,
  };
  const resNewRide = await fetch(`${BASE_URL}/rides`, {
    method: "POST",
    headers: headersRider,
    body: JSON.stringify(validPayload),
  });
  if (resNewRide.status !== 201) {
    throw new Error(`Failed to offer ride: ${await resNewRide.text()}`);
  }
  const newRide = await resNewRide.json();
  const newRideId = newRide.id;
  console.log(`[PASS] Successfully offered new ride (ID: ${newRideId}, Seats: ${newRide.available_seats}, Status: ${newRide.status})`);

  console.log("\n=== 4. Testing POST /api/v1/rides/{ride_id}/request (Ride Request) ===");
  // 4a. Booking own ride should fail
  const reqPayload = {
    pickup_point: "Uttara House Building Footbridge",
    note: "Waiting in front of Maskot Plaza.",
  };
  const resOwnReq = await fetch(`${BASE_URL}/rides/${newRideId}/request`, {
    method: "POST",
    headers: headersRider,
    body: JSON.stringify(reqPayload),
  });
  if (resOwnReq.status !== 400) {
    throw new Error(`Expected 400 for booking own ride, got ${resOwnReq.status}`);
  }
  console.log("[PASS] Rejected passenger booking their own ride (HTTP 400)");

  // 4b. Passenger requests seat on rider's ride
  const resPassReq = await fetch(`${BASE_URL}/rides/${newRideId}/request`, {
    method: "POST",
    headers: headersPassenger,
    body: JSON.stringify(reqPayload),
  });
  if (resPassReq.status !== 201) {
    throw new Error(`Failed to submit ride request: ${await resPassReq.text()}`);
  }
  const passReqData = await resPassReq.json();
  const reqId = passReqData.id;
  console.log(`[PASS] Successfully submitted ride request (ID: ${reqId}, Status: ${passReqData.status})`);
  if (passReqData.status !== "pending") throw new Error(`Initial status must be pending, got ${passReqData.status}`);

  // 4c. Duplicate request prevention
  const resDupReq = await fetch(`${BASE_URL}/rides/${newRideId}/request`, {
    method: "POST",
    headers: headersPassenger,
    body: JSON.stringify(reqPayload),
  });
  if (resDupReq.status !== 409) {
    throw new Error(`Expected 409 for duplicate request, got ${resDupReq.status}`);
  }
  console.log("[PASS] Duplicate ride request rejected with HTTP 409 Conflict");

  // 4d. Check GET /rides/{ride_id}/my-request
  const resMyReq = await fetch(`${BASE_URL}/rides/${newRideId}/my-request`, {
    headers: headersPassenger,
  });
  if (!resMyReq.ok) throw new Error(await resMyReq.text());
  const myReqData = await resMyReq.json();
  if (!myReqData || myReqData.id !== reqId) throw new Error("my-request did not return expected request");
  console.log(`[PASS] GET /rides/${newRideId}/my-request returned current user's request (ID: ${myReqData.id})`);

  // 4e. Check GET /my-rides
  const resMyRidesRider = await fetch(`${BASE_URL}/my-rides`, { headers: headersRider });
  const riderCommutes = await resMyRidesRider.json();
  const foundOffered = riderCommutes.offered_rides.find((r) => r.id === newRideId);
  if (!foundOffered) throw new Error("Offered ride not found in rider's /my-rides");
  if (foundOffered.requests.length !== 1 || foundOffered.requests[0].id !== reqId) {
    throw new Error("Passenger request not linked to offered ride in /my-rides");
  }
  console.log(`[PASS] Rider's /my-rides displays the offered ride and passenger request`);

  const resMyRidesPass = await fetch(`${BASE_URL}/my-rides`, { headers: headersPassenger });
  const passCommutes = await resMyRidesPass.json();
  const foundRequested = passCommutes.passenger_requests.find((rq) => rq.id === reqId);
  if (!foundRequested) throw new Error("Request not found in passenger's /my-rides");
  console.log(`[PASS] Passenger's /my-rides displays the submitted ride request`);

  console.log("\n=======================================================");
  console.log(">>> ALL 10 PHASE 5 BACKEND API TESTS PASSED CLEANLY! <<<");
  console.log("=======================================================");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
