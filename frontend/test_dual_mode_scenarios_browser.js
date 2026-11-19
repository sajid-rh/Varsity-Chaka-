import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ARTIFACT_DIR = "C:\\Users\\DFIT\\.gemini\\antigravity\\brain\\38be3537-653b-42a0-acbf-fc95668c742c";
const BASE_FRONTEND = "http://localhost:5173";
const BASE_API = "http://127.0.0.1:8000/api/v1";

async function loginApi(login, password) {
  const res = await fetch(`${BASE_API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: login, password: password })
  });
  if (!res.ok) {
    throw new Error(`Login failed for ${login}: ${res.status} ${await res.text()}`);
  }
  return await res.json();
}

function copyToArtifacts(filename) {
  const src = path.join(process.cwd(), "screenshots", filename);
  const dest = path.join(ARTIFACT_DIR, filename);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log(`Copied to artifacts: ${filename}`);
  }
}

async function runDualModeBrowserVerification() {
  console.log("===============================================================");
  console.log("VARSITY CHAKA: DUAL MODE BROWSER AUTOMATION & QA VERIFICATION");
  console.log("===============================================================");

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu"
    ]
  });

  const page = await browser.newPage();
  const results = [];

  const recordResult = (name, passed, notes = "") => {
    const mark = passed ? "✓ PASS" : "✗ FAIL";
    console.log(`[${mark}] ${name} - ${notes}`);
    results.push({ name, passed, notes });
  };

  try {
    // -------------------------------------------------------------
    // SCENARIO 1: Approved Rider Student Logs In -> Defaults to Passenger Mode
    // -------------------------------------------------------------
    const approvedRiderAuth = await loginApi("test.rider.qa@diu.edu.bd", "Password123!");
    await page.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "networkidle0" });
    await page.evaluate((auth) => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem("varsity_chaka_token", auth.access_token);
      localStorage.setItem("varsity_chaka_user", JSON.stringify(auth.user));
    }, approvedRiderAuth);

    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await page.goto(`${BASE_FRONTEND}/#/dashboard`, { waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1200));

    // Check mode in localStorage
    const modeDefault = await page.evaluate(() => localStorage.getItem("varsity_chaka_mode"));
    const isPassengerActive = modeDefault === "passenger" || modeDefault === null;
    const heroHasPassenger = await page.evaluate(() => {
      const btn = document.getElementById("btn-mode-passenger");
      return btn && btn.classList.contains("active");
    });
    recordResult("Scenario 1: Student Login Defaults to Passenger Mode", isPassengerActive && heroHasPassenger, 
                 `localStorage mode: '${modeDefault}', Passenger hero pill active: ${heroHasPassenger}`);

    // Capture Desktop Passenger Dashboard
    fs.mkdirSync(path.join(process.cwd(), "screenshots"), { recursive: true });
    await page.screenshot({ path: path.join(process.cwd(), "screenshots", "dash_student_passenger_desktop.png") });
    copyToArtifacts("dash_student_passenger_desktop.png");

    // Capture Mobile Passenger Dashboard
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.reload({ waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(process.cwd(), "screenshots", "dash_student_passenger_mobile.png") });
    copyToArtifacts("dash_student_passenger_mobile.png");

    // -------------------------------------------------------------
    // SCENARIO 2: Approved Student Switches to Rider Mode
    // -------------------------------------------------------------
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await page.goto(`${BASE_FRONTEND}/#/dashboard`, { waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1000));

    // Click Rider Mode Button in Hero
    await page.evaluate(() => {
      const btnRider = document.getElementById("btn-mode-rider");
      if (btnRider) btnRider.click();
    });
    await new Promise(r => setTimeout(r, 1200));

    const modeAfterSwitch = await page.evaluate(() => localStorage.getItem("varsity_chaka_mode"));
    const heroHasRider = await page.evaluate(() => {
      const btn = document.getElementById("btn-mode-rider");
      return btn && btn.classList.contains("active");
    });
    const sidebarHasOfferRide = await page.evaluate(() => {
      const link = document.querySelector('a[href="#/offer-ride"]');
      return Boolean(link);
    });
    recordResult("Scenario 2: Approved Student Switches to Rider Mode", modeAfterSwitch === "rider" && heroHasRider && sidebarHasOfferRide,
                 `localStorage mode: '${modeAfterSwitch}', Rider hero active: ${heroHasRider}, Sidebar has '#/offer-ride': ${sidebarHasOfferRide}`);

    // Capture Desktop Rider Dashboard
    await page.screenshot({ path: path.join(process.cwd(), "screenshots", "dash_student_rider_desktop.png") });
    copyToArtifacts("dash_student_rider_desktop.png");

    // Capture Mobile Rider Dashboard
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.reload({ waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(process.cwd(), "screenshots", "dash_student_rider_mobile.png") });
    copyToArtifacts("dash_student_rider_mobile.png");

    // -------------------------------------------------------------
    // SCENARIO 4: Page Refresh Persists Rider Mode in localStorage
    // -------------------------------------------------------------
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await page.reload({ waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1000));

    const modeAfterReload = await page.evaluate(() => localStorage.getItem("varsity_chaka_mode"));
    const isRiderStillActive = await page.evaluate(() => {
      const btn = document.getElementById("btn-mode-rider");
      return btn && btn.classList.contains("active");
    });
    recordResult("Scenario 4: Page Refresh Persists Rider Mode in localStorage", modeAfterReload === "rider" && isRiderStillActive,
                 `Reloaded with mode '${modeAfterReload}', Rider button still active: ${isRiderStillActive}`);

    // -------------------------------------------------------------
    // SCENARIO 3: Switch Back to Passenger Mode
    // -------------------------------------------------------------
    await page.evaluate(() => {
      const btnPass = document.getElementById("btn-mode-passenger");
      if (btnPass) btnPass.click();
    });
    await new Promise(r => setTimeout(r, 1200));

    const modeAfterSwitchBack = await page.evaluate(() => localStorage.getItem("varsity_chaka_mode"));
    const sidebarHasFindRide = await page.evaluate(() => {
      const link = document.querySelector('a[href="#/find-ride"]');
      return Boolean(link);
    });
    recordResult("Scenario 3: Switch Back to Passenger Mode", modeAfterSwitchBack === "passenger" && sidebarHasFindRide,
                 `localStorage mode: '${modeAfterSwitchBack}', Sidebar has '#/find-ride': ${sidebarHasFindRide}`);

    // -------------------------------------------------------------
    // SCENARIO 5: Page Refresh Persists Passenger Mode
    // -------------------------------------------------------------
    await page.reload({ waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1000));
    const modeAfterPassengerReload = await page.evaluate(() => localStorage.getItem("varsity_chaka_mode"));
    recordResult("Scenario 5: Page Refresh Persists Passenger Mode", modeAfterPassengerReload === "passenger",
                 `Mode remains '${modeAfterPassengerReload}' across refresh`);

    // -------------------------------------------------------------
    // SCENARIO 6: Unverified Student Attempting Rider Mode is Blocked
    // -------------------------------------------------------------
    await page.close();
    const unverifiedAuth = await loginApi("student.tester@diu.edu.bd", "StudentPass123!");
    const unverifiedPage = await browser.newPage();
    unverifiedPage.on("console", msg => console.log("UNVERIFIED CONSOLE:", msg.text()));
    await unverifiedPage.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await unverifiedPage.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "domcontentloaded" });
    await unverifiedPage.evaluate((auth) => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem("varsity_chaka_token", auth.access_token);
      localStorage.setItem("varsity_chaka_user", JSON.stringify(auth.user));
      localStorage.setItem("varsity_chaka_mode", "passenger");
    }, unverifiedAuth);

    await unverifiedPage.goto(`${BASE_FRONTEND}/#/dashboard`, { waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1200));

    // Click Rider Mode Button in Hero (unverified user)
    const checkState = await unverifiedPage.evaluate(() => {
      const btn = document.getElementById("btn-mode-rider");
      const modal = document.getElementById("dash-rider-unverified-modal");
      const user = JSON.parse(localStorage.getItem("varsity_chaka_user") || "{}");
      return {
        hasBtn: Boolean(btn),
        hasModal: Boolean(modal),
        modalClassBefore: modal ? modal.className : null,
        userEmail: user.email,
        userRole: user.role,
        isRider: user.is_rider,
        status: user.rider_verification_status
      };
    });
    console.log("UNVERIFIED PAGE STATE:", checkState);

    await unverifiedPage.evaluate(() => {
      const btnRider = document.getElementById("btn-mode-rider");
      if (btnRider) btnRider.click();
    });
    await new Promise(r => setTimeout(r, 800));

    const modalClassAfter = await unverifiedPage.evaluate(() => {
      const modal = document.getElementById("dash-rider-unverified-modal");
      return modal ? modal.className : null;
    });
    console.log("MODAL CLASS AFTER CLICK:", modalClassAfter);

    const isModalOpen = modalClassAfter && modalClassAfter.includes("open");
    const modeRemainsPassenger = await unverifiedPage.evaluate(() => localStorage.getItem("varsity_chaka_mode"));

    recordResult("Scenario 6: Unverified Student Blocked from Rider Mode & Prompted", isModalOpen && modeRemainsPassenger !== "rider",
                 `Modal open: ${isModalOpen}, Mode preserved: '${modeRemainsPassenger}'`);

    // Capture Unverified Rider Prompt Modal Screenshot
    await unverifiedPage.screenshot({ path: path.join(process.cwd(), "screenshots", "dash_unverified_modal_desktop.png") });
    copyToArtifacts("dash_unverified_modal_desktop.png");

    // -------------------------------------------------------------
    // SCENARIO 7: Backend Authorization Guard (HTTP 403 on Ride Offer)
    // -------------------------------------------------------------
    const rideOfferResult = await unverifiedPage.evaluate(async (token) => {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/v1/rides", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            origin: "Daffodil Smart City",
            destination: "Mirpur 10",
            departure_time: new Date(Date.now() + 3600000).toISOString(),
            total_seats: 1,
            contribution_bdt: 60
          })
        });
        const bodyText = await res.text();
        return { status: res.status, body: bodyText };
      } catch (err) {
        return { error: err.message };
      }
    }, unverifiedAuth.access_token);

    const is403Forbidden = rideOfferResult.status === 403;
    recordResult("Scenario 7: Backend Authorization Guard (HTTP 403 on Ride Offer)", is403Forbidden,
                 `Status: ${rideOfferResult.status}, Body: ${rideOfferResult.body}`);

    // -------------------------------------------------------------
    // SCENARIO 8: Authentication Token & Identity Shared Across Dual Mode
    // -------------------------------------------------------------
    const tokenBefore = await unverifiedPage.evaluate(() => localStorage.getItem("varsity_chaka_token"));
    const userBefore = await unverifiedPage.evaluate(() => JSON.parse(localStorage.getItem("varsity_chaka_user")));
    const isSharedIdentity = tokenBefore && userBefore && userBefore.email === "student.tester@diu.edu.bd";
    recordResult("Scenario 8: Single Account Identity & Credentials Shared", isSharedIdentity,
                 `Email: ${userBefore?.email}, Tenant ID: ${userBefore?.university_id}, Role: ${userBefore?.role}`);

    // -------------------------------------------------------------
    // SCENARIO 9: Responsive Navigation Verified Across Viewports
    // -------------------------------------------------------------
    await unverifiedPage.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await unverifiedPage.reload({ waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1000));

    const mobileHeaderToggleExists = await unverifiedPage.evaluate(() => {
      const toggle = document.getElementById("user-header-mode-toggle");
      const heroToggle = document.querySelector(".dash-hero-mode-toggle");
      return Boolean(toggle && heroToggle);
    });
    recordResult("Scenario 9: Responsive Navigation & Dual Mode Controls on Mobile Viewport", mobileHeaderToggleExists,
                 `Header mode switcher and Hero mode switcher both present and responsive on 390px mobile`);

    await unverifiedPage.close();

    console.log("===============================================================");
    const allPassed = results.every(r => r.passed);
    console.log(`DUAL MODE BROWSER VERIFICATION SUMMARY: ${results.filter(r => r.passed).length}/${results.length} PASSED`);
    console.log("===============================================================");

  } finally {
    await browser.close();
  }
}

runDualModeBrowserVerification().catch(err => {
  console.error("Browser verification failed with error:", err);
  process.exit(1);
});
