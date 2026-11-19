import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ARTIFACT_DIR = "C:\\Users\\DFIT\\.gemini\\antigravity\\brain\\38be3537-653b-42a0-acbf-fc95668c742c";
const BASE_FRONTEND = "http://localhost:5173";
const BASE_API = "http://127.0.0.1:8000/api/v1";

const testResults = {
  suite: "Phase B Super Admin Functional QA",
  timestamp: new Date().toISOString(),
  tests: []
};

function recordTest(name, passed, details = "") {
  testResults.tests.push({ name, passed, details });
  console.log(`[${passed ? "PASS" : "FAIL"}] ${name} ${details ? "- " + details : ""}`);
}

async function loginApi(login, password) {
  const res = await fetch(`${BASE_API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username_or_email: login, password: password })
  });
  if (!res.ok) throw new Error(`Login failed for ${login}: ${res.status}`);
  return await res.json();
}

async function runFunctionalSuite() {
  console.log("=== STARTING PHASE B COMPREHENSIVE FUNCTIONAL QA SUITE ===");

  const authData = await loginApi("admin@varsitychaka.com", "tarek12345");
  const token = authData.access_token;
  const adminHeaders = {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json"
  };

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu"]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // Authenticate in browser localStorage
  await page.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "domcontentloaded" });
  await page.evaluate((tok, u) => {
    localStorage.setItem("varsity_chaka_token", tok);
    localStorage.setItem("varsity_chaka_user", JSON.stringify(u));
    localStorage.setItem("varsity_chaka_mode", "admin");
  }, token, authData.user);

  // -------------------------------------------------------------
  // TEST 1: Search & Filter Rides (AdminRidesMatching)
  // -------------------------------------------------------------
  console.log("\n--- TEST 1: Search & Filter Rides ---");
  try {
    await page.goto(`${BASE_FRONTEND}/#/admin/rides`, { waitUntil: "networkidle2" });
    await new Promise(r => setTimeout(r, 1500));

    // Type search
    const searchInput = await page.$("#ride-search-input");
    if (!searchInput) throw new Error("Search input #ride-search-input not found");

    await searchInput.type("Mirpur");
    await new Promise(r => setTimeout(r, 800));

    // Verify filtered rows contain Mirpur
    const rows = await page.$$eval("#admin-rides-tbody tr", trs =>
      trs.map(tr => tr.innerText).filter(txt => !txt.includes("Loading"))
    );

    const allMatch = rows.length > 0 && rows.every(txt => txt.toLowerCase().includes("mirpur"));
    recordTest("Rides Search Filter", allMatch, `Found ${rows.length} matching rows for query 'Mirpur'`);

    // Tab filter test: Click "Completed"
    const completedTab = await page.$("a[href='#/admin/rides/completed']");
    if (completedTab) {
      await completedTab.click();
      await new Promise(r => setTimeout(r, 1200));
      const compRows = await page.$$eval("#admin-rides-tbody tr", trs =>
        trs.map(tr => tr.innerText).filter(txt => !txt.includes("Loading"))
      );
      const allCompleted = compRows.length > 0 && compRows.every(txt => txt.includes("COMPLETED"));
      recordTest("Rides Status Tab Filter (Completed)", allCompleted, `Found ${compRows.length} completed rides`);
    } else {
      recordTest("Rides Status Tab Filter (Completed)", false, "Completed tab not found");
    }
  } catch (err) {
    recordTest("Search & Filter Rides", false, err.message);
  }

  // -------------------------------------------------------------
  // TEST 2: Open Ride Details / Dossier Modal
  // -------------------------------------------------------------
  console.log("\n--- TEST 2: Open Ride Details Dossier ---");
  try {
    await page.goto(`${BASE_FRONTEND}/#/admin/rides`, { waitUntil: "networkidle2" });
    await new Promise(r => setTimeout(r, 1500));

    const dossierBtn = await page.$(".view-ride-detail-btn");
    if (!dossierBtn) throw new Error("No .view-ride-detail-btn found");

    await dossierBtn.click();
    await new Promise(r => setTimeout(r, 1000));

    const modalTitle = await page.$eval("#ride-detail-backdrop h3, .admin-modal-card h3", el => el.innerText);
    const hasDossier = modalTitle.includes("Ride Dossier");

    // Close modal
    const closeBtn = await page.$("#close-ride-modal-btn");
    if (closeBtn) await closeBtn.click();
    await new Promise(r => setTimeout(r, 500));

    recordTest("Ride Dossier Modal Interactive Inspection", hasDossier, `Modal Title: "${modalTitle}"`);
  } catch (err) {
    recordTest("Ride Dossier Modal Interactive Inspection", false, err.message);
  }

  // -------------------------------------------------------------
  // TEST 3: Safe Isolated Ride Cancellation Test
  // -------------------------------------------------------------
  console.log("\n--- TEST 3: Safe Isolated Ride Cancellation Test ---");
  try {
    const { execSync } = await import("child_process");
    const rawOutput = execSync("..\\backend\\venv\\Scripts\\python.exe ..\\backend\\qa_helpers.py", { encoding: "utf-8" });
    const match = rawOutput.match(/CREATED_RIDE_ID:(\d+)/);
    if (!match) throw new Error("Failed to parse CREATED_RIDE_ID from output: " + rawOutput);
    const testRideId = parseInt(match[1], 10);
    console.log(`[QA] Created isolated test ride #${testRideId}`);

    const cancelRes = await fetch(`${BASE_API}/admin/rides/${testRideId}/cancel`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify({
        reason: "QA Test Administrative Override Safety Inspection",
        notify_users: false
      })
    });

    const cancelData = await cancelRes.json();
    const cancelSuccess = cancelRes.status === 200 && cancelData.new_status === "cancelled";
    recordTest(
      "Administrative Ride Cancellation",
      cancelSuccess,
      `Ride #${testRideId} cancelled. Status: ${cancelData.new_status}, Msg: ${cancelData.message}`
    );

    // Clean up isolated test ride
    execSync("..\\backend\\venv\\Scripts\\python.exe ..\\backend\\qa_helpers.py cleanup " + testRideId, { encoding: "utf-8" });
    console.log(`[QA] Cleaned up isolated test ride #${testRideId}.`);
  } catch (err) {
    recordTest("Administrative Ride Cancellation", false, err.message);
  }

  // -------------------------------------------------------------
  // TEST 4: Controlled Notification Dispatch (Single Test Recipient)
  // -------------------------------------------------------------
  console.log("\n--- TEST 4: Controlled Notification Dispatch ---");
  try {
    const broadcastPayload = {
      title: "QA Controlled Target Verification Alert",
      message: "End-to-end verification of database persistence for notifications.",
      notification_type: "system",
      target_audience: "unverified", // Isolated test audience filter
      university_id: 99
    };

    const notifRes = await fetch(`${BASE_API}/admin/notifications/broadcast`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify(broadcastPayload)
    });

    const notifData = await notifRes.json();
    const notifSuccess = notifRes.status === 200 && "delivered_count" in notifData;
    recordTest(
      "Controlled Notification Dispatch",
      notifSuccess,
      `Delivered: ${notifData.delivered_count} recipients, Status: ${notifRes.status}`
    );

    // Verify notification list endpoint
    const listRes = await fetch(`${BASE_API}/admin/notifications?limit=5`, { headers: adminHeaders });
    const listData = await listRes.json();
    const listSuccess = listRes.status === 200 && Array.isArray(listData.notifications);
    recordTest("Notifications List Endpoint", listSuccess, `Total notifications in DB: ${listData.total}`);
  } catch (err) {
    recordTest("Controlled Notification Dispatch", false, err.message);
  }

  // -------------------------------------------------------------
  // TEST 5: Create & Delete Announcement
  // -------------------------------------------------------------
  console.log("\n--- TEST 5: Create & Delete Announcement ---");
  try {
    const annPayload = {
      title: "QA Test Official Bulletin - Transit Protocol",
      content: "Automated verification announcement ensuring database persistence.",
      category: "policy",
      university_id: 1
    };

    // 1. Create
    const createRes = await fetch(`${BASE_API}/admin/announcements`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify(annPayload)
    });
    const createData = await createRes.json();
    const annId = createData.id;
    const createOk = createRes.status === 201 && createData.title === annPayload.title;
    recordTest("Create Platform Announcement", createOk, `Created Announcement ID #${annId}`);

    // 2. List & Verify existence
    const listAnnRes = await fetch(`${BASE_API}/admin/announcements`, { headers: adminHeaders });
    const listAnnData = await listAnnRes.json();
    const exists = listAnnData.some(a => a.id === annId);
    recordTest("Verify Announcement In Database", exists, `Found ID #${annId} in announcements`);

    // 3. Delete
    const delRes = await fetch(`${BASE_API}/admin/announcements/${annId}`, {
      method: "DELETE",
      headers: adminHeaders
    });
    const delOk = delRes.status === 200;
    recordTest("Delete Platform Announcement", delOk, `Deleted ID #${annId} with HTTP 200`);
  } catch (err) {
    recordTest("Create & Delete Announcement", false, err.message);
  }

  // -------------------------------------------------------------
  // TEST 6: Create, Toggle & Delete Promotion Voucher
  // -------------------------------------------------------------
  console.log("\n--- TEST 6: Create, Toggle & Delete Promotion ---");
  try {
    const promoCode = `QATEST${Math.floor(Math.random() * 8999 + 1000)}`;
    const promoPayload = {
      code: promoCode,
      description: "QA Automated Testing Fuel Subsidy Voucher",
      discount_bdt: 45.0,
      valid_until: "Dec 31, 2026",
      max_uses: 100
    };

    // 1. Create
    const createRes = await fetch(`${BASE_API}/admin/promotions`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify(promoPayload)
    });
    const createData = await createRes.json();
    const promoId = createData.id;
    const createOk = createRes.status === 201 && createData.code === promoCode;
    recordTest("Create Promotion Voucher", createOk, `Created ${promoCode} (ID: ${promoId})`);

    // 2. Toggle Status (Deactivate)
    const toggleRes = await fetch(`${BASE_API}/admin/promotions/${promoCode}/status?is_active=false`, {
      method: "PATCH",
      headers: adminHeaders
    });
    const toggleData = await toggleRes.json();
    const toggleOk = toggleRes.status === 200 && toggleData.is_active === false;
    recordTest("Toggle Promotion Status (Deactivate)", toggleOk, `Voucher is_active: ${toggleData.is_active}`);

    // 3. Toggle Status (Re-activate)
    const toggleRes2 = await fetch(`${BASE_API}/admin/promotions/${promoCode}/status?is_active=true`, {
      method: "PATCH",
      headers: adminHeaders
    });
    const toggleData2 = await toggleRes2.json();
    const toggleOk2 = toggleRes2.status === 200 && toggleData2.is_active === true;
    recordTest("Toggle Promotion Status (Reactivate)", toggleOk2, `Voucher is_active: ${toggleData2.is_active}`);

    // 4. Duplicate Code Protection Check
    const dupRes = await fetch(`${BASE_API}/admin/promotions`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify(promoPayload)
    });
    const dupBlocked = dupRes.status === 400;
    recordTest("Duplicate Promotion Code Guard", dupBlocked, `Duplicate code rejected with HTTP 400`);

    // 5. Delete Promotion
    const delRes = await fetch(`${BASE_API}/admin/promotions/${promoCode}`, {
      method: "DELETE",
      headers: adminHeaders
    });
    const delOk = delRes.status === 200;
    recordTest("Delete Promotion Voucher", delOk, `Deleted voucher ${promoCode}`);
  } catch (err) {
    recordTest("Create, Toggle & Delete Promotion", false, err.message);
  }

  // -------------------------------------------------------------
  // TEST 7: Financial Transaction Data & Gateways
  // -------------------------------------------------------------
  console.log("\n--- TEST 7: Financial Transaction Data ---");
  try {
    const finRes = await fetch(`${BASE_API}/admin/finance/overview`, { headers: adminHeaders });
    const finData = await finRes.json();
    const hasFuelTotal = "total_fuel_contributions_bdt" in finData;
    const gatewayList = Object.values(finData.mfs_gateways || {});
    const hasGateways = gatewayList.length >= 3;
    recordTest(
      "Financial Overview & MFS Gateways",
      hasFuelTotal && hasGateways,
      `Total Fuel: BDT ${finData.total_fuel_contributions_bdt}, Gateways: ${gatewayList.map(g => g.name).join(", ")}`
    );

    const txRes = await fetch(`${BASE_API}/admin/finance/transactions?limit=10`, { headers: adminHeaders });
    const txData = await txRes.json();
    const hasTx = txRes.status === 200 && Array.isArray(txData.transactions);
    recordTest("Cost-Sharing Transactions Feed", hasTx, `Loaded ${txData.transactions.length} recent transactions`);
  } catch (err) {
    recordTest("Financial Transaction Data", false, err.message);
  }

  // -------------------------------------------------------------
  // TEST 8: Analytics Date Range Switching
  // -------------------------------------------------------------
  console.log("\n--- TEST 8: Analytics Date Range Switching ---");
  try {
    const ranges = ["7d", "30d", "90d", "all"];
    let allRangesValid = true;
    const details = [];

    for (const r of ranges) {
      const aRes = await fetch(`${BASE_API}/admin/analytics/overview?range=${r}`, { headers: adminHeaders });
      if (aRes.status !== 200) {
        allRangesValid = false;
        break;
      }
      const aData = await aRes.json();
      details.push(`${r}: ${aData.rides_completed} completed / ${aData.total_users} users`);
    }

    recordTest("Analytics Date Range Switching", allRangesValid, details.join(" | "));

    const uniRes = await fetch(`${BASE_API}/admin/analytics/universities`, { headers: adminHeaders });
    const uniData = await uniRes.json();
    const uniSuccess = uniRes.status === 200 && Array.isArray(uniData) && uniData.length > 0;
    recordTest("University Institutional Adoption Metrics", uniSuccess, `Loaded metrics for ${uniData.length} universities`);
  } catch (err) {
    recordTest("Analytics Date Range Switching", false, err.message);
  }

  // -------------------------------------------------------------
  // TEST 9: Real CSV Exports & Inspection
  // -------------------------------------------------------------
  console.log("\n--- TEST 9: Real CSV Exports Inspection ---");
  try {
    const exportTypes = ["rides", "users", "universities", "finance"];
    for (const type of exportTypes) {
      const expRes = await fetch(`${BASE_API}/admin/analytics/export?report_type=${type}&range=all`, {
        headers: adminHeaders
      });

      if (expRes.status !== 200) {
        recordTest(`CSV Export (${type})`, false, `HTTP ${expRes.status}`);
        continue;
      }

      const csvText = await expRes.text();
      const lines = csvText.trim().split("\n");
      const header = lines[0];
      const rowCount = lines.length - 1;
      const contentType = expRes.headers.get("content-type");
      const contentDisp = expRes.headers.get("content-disposition");

      const validCsv = lines.length >= 2 && contentType.includes("text/csv") && contentDisp.includes("attachment");
      recordTest(
        `CSV Export (${type})`,
        validCsv,
        `Rows: ${rowCount}, Bytes: ${csvText.length}, Header: "${header.substring(0, 40)}..."`
      );

      // Save sample CSV to artifact directory
      fs.writeFileSync(path.join(ARTIFACT_DIR, `qa_export_${type}.csv`), csvText);
    }
  } catch (err) {
    recordTest("Real CSV Exports Inspection", false, err.message);
  }

  await browser.close();

  // Save full test results JSON
  fs.writeFileSync(
    path.join(ARTIFACT_DIR, "qa_functional_test_results.json"),
    JSON.stringify(testResults, null, 2)
  );

  console.log("\n=== FUNCTIONAL QA SUITE COMPLETED ===");
  const passedCount = testResults.tests.filter(t => t.passed).length;
  const totalCount = testResults.tests.length;
  console.log(`Summary: ${passedCount}/${totalCount} tests passed (${Math.round((passedCount/totalCount)*100)}%)`);
}

runFunctionalSuite().catch(err => {
  console.error("Functional suite error:", err);
  process.exit(1);
});
