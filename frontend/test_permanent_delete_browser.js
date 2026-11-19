import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ARTIFACT_DIR = "C:\\Users\\DFIT\\.gemini\\antigravity\\brain\\38be3537-653b-42a0-acbf-fc95668c742c";
const BASE_FRONTEND = "http://localhost:5173";
const BASE_API = "http://127.0.0.1:8000/api/v1";

async function loginAdmin() {
  const res = await fetch(`${BASE_API}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username_or_email: "admin@varsitychaka.com",
      password: "tarek12345"
    })
  });
  if (!res.ok) {
    throw new Error(`Admin login failed: ${res.status} ${await res.text()}`);
  }
  return await res.json();
}

async function createTestUniversity(token) {
  const ts = Date.now();
  const res = await fetch(`${BASE_API}/admin/universities`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({
      name: `QA Purge Uni ${ts}`,
      slug: `qa_purge_${ts}`,
      email_domain: `qapurge${ts}.edu.bd`,
      primary_color: "#ef4444",
      is_active: false // Inactive so it is immediately eligible for permanent deletion
    })
  });
  if (!res.ok) {
    throw new Error(`Failed to create test university: ${res.status} ${await res.text()}`);
  }
  return await res.json();
}

async function run() {
  console.log("=== VARSITY CHAKA UNIVERSITY PERMANENT DELETION SYSTEM BROWSER QA ===");

  const authData = await loginAdmin();
  const token = authData.access_token;
  const user = authData.user;
  console.log(`[AUTH] Successfully authenticated as Super Admin: ${user.email}`);

  // Create a dedicated inactive test university for deletion verification
  const testUni = await createTestUniversity(token);
  console.log(`[SETUP] Created test university for permanent deletion: ${testUni.name} (ID: ${testUni.id})`);

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu", "--window-size=1440,900"]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  page.on("console", msg => console.log("[BROWSER CONSOLE]", msg.type(), msg.text()));
  page.on("response", async (res) => {
    if (res.url().includes("/permanent")) {
      console.log(`[PERM DELETE API RESPONSE] ${res.status()} ${res.url()} => ${await res.text()}`);
    }
  });

  // Inject token and navigate to Universities Directory
  await page.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "networkidle0" });
  await page.evaluate((t, u) => {
    localStorage.setItem("varsity_chaka_token", t);
    localStorage.setItem("varsity_chaka_user", JSON.stringify(u));
  }, token, user);

  console.log("[NAV] Navigating to http://localhost:5173/#/admin/universities...");
  await page.goto(`${BASE_FRONTEND}/#/admin/universities`, { waitUntil: "networkidle0" });

  // Wait for table to load
  await page.waitForSelector("#admin-unis-tbody", { timeout: 15000 });
  await new Promise(r => setTimeout(r, 2000));

  // Check action buttons in the rows
  const buttonsAnalysis = await page.evaluate(() => {
    const rows = document.querySelectorAll("#admin-unis-tbody tr");
    let hasPermanentDeleteBtn = false;
    let hasArchiveBtn = false;
    let sampleRowButtons = [];

    rows.forEach(r => {
      const permBtn = r.querySelector(".permanent-delete-uni-btn");
      const archBtn = r.querySelector(".archive-uni-btn");
      if (permBtn) hasPermanentDeleteBtn = true;
      if (archBtn) hasArchiveBtn = true;
      if (sampleRowButtons.length === 0 && r.querySelectorAll("button").length > 0) {
        sampleRowButtons = Array.from(r.querySelectorAll("button")).map(b => b.title || b.textContent.trim());
      }
    });

    return { rowCount: rows.length, hasPermanentDeleteBtn, hasArchiveBtn, sampleRowButtons };
  });

  console.log("[TABLE QA]", JSON.stringify(buttonsAnalysis, null, 2));

  // Search or locate the test university in table
  console.log(`[SEARCH] Typing '${testUni.name}' into search filter...`);
  await page.type("#uni-search-input", testUni.name);
  await new Promise(r => setTimeout(r, 1000));

  // Find the permanent delete button for the test university and click it
  const clicked = await page.evaluate((uniId) => {
    const btn = document.querySelector(`.permanent-delete-uni-btn[data-id="${uniId}"]`);
    if (btn) {
      btn.click();
      return true;
    }
    // Fallback: click first visible permanent delete button
    const firstBtn = document.querySelector(".permanent-delete-uni-btn");
    if (firstBtn) {
      firstBtn.click();
      return true;
    }
    return false;
  }, testUni.id);

  console.log(`[CLICK ACTION] Clicked permanent delete button: ${clicked}`);

  // Wait for Permanent Delete Modal
  await page.waitForSelector("#perm-delete-backdrop", { timeout: 10000 });
  await new Promise(r => setTimeout(r, 1500));

  // Inspect modal fields to confirm NO undefined values
  const modalInspection = await page.evaluate(() => {
    const backdrop = document.getElementById("perm-delete-backdrop");
    if (!backdrop) return null;

    const modalTitle = backdrop.querySelector("h3")?.textContent?.trim();
    const hasUndefined = backdrop.innerHTML.includes("undefined");
    const nameInput = !!document.getElementById("confirm-delete-name-input");
    const phraseInput = !!document.getElementById("confirm-delete-phrase-input");
    const checkbox = !!document.getElementById("confirm-delete-ack-checkbox");
    const deleteBtn = document.getElementById("submit-perm-delete-btn");

    return {
      modalTitle,
      hasUndefined,
      nameInput,
      phraseInput,
      checkbox,
      deleteBtnDisabled: deleteBtn ? deleteBtn.disabled : null
    };
  });

  console.log("[MODAL INSPECTION]", JSON.stringify(modalInspection, null, 2));

  // Capture screenshot of opened modal
  const modalScreenshotPath = path.join(ARTIFACT_DIR, "university_permanent_delete_modal_opened.png");
  await page.screenshot({ path: modalScreenshotPath, fullPage: false });
  console.log(`[SCREENSHOT] Saved modal screenshot to ${modalScreenshotPath}`);

  // Test form filling and deletion execution
  console.log("[FLOW] Filling permanent deletion confirmation fields...");
  await page.type("#confirm-delete-name-input", testUni.name);
  await page.type("#confirm-delete-phrase-input", "DELETE PERMANENTLY");
  await page.click("#confirm-delete-ack-checkbox");

  await new Promise(r => setTimeout(r, 600));

  const btnStatusAfterFill = await page.evaluate(() => {
    const btn = document.getElementById("submit-perm-delete-btn");
    return { disabled: btn ? btn.disabled : true };
  });
  console.log("[CONFIRMATION BTN READY]", btnStatusAfterFill);

  // Click delete button
  console.log("[ACTION] Submitting permanent deletion...");
  await page.click("#submit-perm-delete-btn");

  // Wait for modal to disappear and directory table to refresh
  await page.waitForFunction(() => !document.getElementById("perm-delete-backdrop"), { timeout: 10000 });
  await new Promise(r => setTimeout(r, 2000));

  // Clear search input to see refreshed list
  await page.evaluate(() => {
    const input = document.getElementById("uni-search-input");
    if (input) {
      input.value = "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  await new Promise(r => setTimeout(r, 1000));

  // Verify test uni is no longer in the table
  const tableCheckAfterDelete = await page.evaluate((uniId) => {
    const row = document.querySelector(`button[data-id="${uniId}"]`);
    const allRows = document.querySelectorAll("#admin-unis-tbody tr").length;
    return { testUniRowExists: !!row, totalRows: allRows };
  }, testUni.id);
  console.log("[AFTER DELETE QA]", tableCheckAfterDelete);

  // Capture screenshot of refreshed directory table
  const directoryScreenshotPath = path.join(ARTIFACT_DIR, "university_directory_after_permanent_delete.png");
  await page.screenshot({ path: directoryScreenshotPath, fullPage: false });
  console.log(`[SCREENSHOT] Saved refreshed directory screenshot to ${directoryScreenshotPath}`);

  await browser.close();

  // Database verification: confirm university is deleted from SQLite
  const dbCheckRes = await fetch(`${BASE_API}/admin/universities/${testUni.id}`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  console.log(`[DB VERIFICATION] Querying deleted university ID #${testUni.id} returned status: ${dbCheckRes.status} (Expected: 404)`);

  if (dbCheckRes.status === 404 && !modalInspection.hasUndefined) {
    console.log("=== PERMANENT DELETION SYSTEM QA COMPLETED SUCCESSFULLY! ===");
  } else {
    throw new Error(`QA check failed: status=${dbCheckRes.status}, hasUndefined=${modalInspection?.hasUndefined}`);
  }
}

run().catch(err => {
  console.error("[FATAL ERROR]", err);
  process.exit(1);
});
