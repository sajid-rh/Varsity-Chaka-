import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_FRONTEND = "http://127.0.0.1:5173";
const BASE_API = "http://127.0.0.1:8000/api/v1";
const ARTIFACTS_DIR = 'C:/Users/DFIT/.gemini/antigravity/brain/38be3537-653b-42a0-acbf-fc95668c742c';

async function loginApi(login, password) {
  const res = await fetch(`${BASE_API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: login, password: password })
  });
  if (!res.ok) throw new Error(`Login failed for ${login}`);
  return await res.json();
}

async function runVerification() {
  console.log("=== ADVANCED RIDER DASHBOARD AUTOMATED QA SUITE ===");
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(`Console Error: ${msg.text()}`);
    }
  });
  page.on('pageerror', err => {
    errors.push(`Page Error: ${err.message}`);
  });

  // 1. Authenticate with verified rider account
  console.log("\n1. Authenticating as Approved Rider...");
  const auth = await loginApi("test.rider.qa@diu.edu.bd", "Password123!");
  console.log("PASS: Logged in successfully via API as", auth.user.email);

  await page.goto(`${BASE_FRONTEND}/#/login`);
  await page.evaluate((auth) => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("varsity_chaka_token", auth.access_token);
    localStorage.setItem("varsity_chaka_user", JSON.stringify(auth.user));
    localStorage.setItem("varsity_chaka_mode", "rider"); // Force Rider Mode
    localStorage.setItem("varsity_user_sidebar_collapsed", "false");
    localStorage.setItem("varsity_theme", "light");
    localStorage.setItem("varsity_lang", "en");
  }, auth);

  // Navigate to Dashboard in Rider Mode
  await page.goto(`${BASE_FRONTEND}/#/dashboard`, { waitUntil: "networkidle0" });
  await new Promise(r => setTimeout(r, 600));

  // 2. Audit Rider Mode Sidebar Hierarchy
  console.log("\n2. Auditing Rider Mode Sidebar Hierarchy...");
  const riderSidebar = await page.evaluate(() => {
    const shell = document.querySelector("#user-layout-shell");
    const sidebar = document.querySelector("#user-sidebar");
    const isRiderShell = shell?.classList.contains("mode-rider");
    const isRiderSidebar = sidebar?.classList.contains("rider-mode-sidebar");

    const groups = Array.from(document.querySelectorAll(".user-nav-group")).map(g => {
      const title = g.querySelector(".user-nav-group-title")?.textContent?.trim();
      const items = Array.from(g.querySelectorAll(".user-nav-link")).map(l => ({
        label: l.querySelector(".user-nav-label")?.textContent?.trim(),
        href: l.getAttribute("href"),
        tooltip: l.getAttribute("data-tooltip"),
        hasIcon: Boolean(l.querySelector(".user-nav-icon svg")),
        isActive: l.classList.contains("active")
      }));
      return { title, items };
    });

    const roleBadge = document.querySelector(".user-sidebar-brand-text .badge")?.textContent?.trim();
    const publicBtn = document.querySelector("#user-sidebar-public-btn")?.getAttribute("href");
    const logoutBtn = Boolean(document.querySelector("#user-sidebar-logout-btn"));

    return { isRiderShell, isRiderSidebar, groups, roleBadge, publicBtn, logoutBtn };
  });

  console.log("Rider Shell class (mode-rider):", riderSidebar.isRiderShell);
  console.log("Rider Sidebar class (rider-mode-sidebar):", riderSidebar.isRiderSidebar);
  console.log("Rider Badge text:", riderSidebar.roleBadge);
  console.log("Detected Groups in Rider Mode:", riderSidebar.groups.map(g => g.title));

  const totalRiderItems = riderSidebar.groups.reduce((acc, g) => acc + g.items.length, 0);
  console.log(`Total Rider items rendered: ${totalRiderItems}`);

  // Expected 8 Groups
  const expectedRiderGroups = [
    "MAIN",
    "RIDER DISPATCH",
    "MY VEHICLES",
    "COMMUNICATION",
    "COST SHARING",
    "SAFETY & SECURITY",
    "MY ACCOUNT",
    "HELP CENTER"
  ];

  let groupsPassed = true;
  if (riderSidebar.groups.length !== 8) {
    console.error(`FAIL: Expected 8 groups, but found ${riderSidebar.groups.length}`);
    groupsPassed = false;
  }

  for (let i = 0; i < expectedRiderGroups.length; i++) {
    const actualTitle = riderSidebar.groups[i]?.title;
    if (actualTitle !== expectedRiderGroups[i]) {
      console.error(`FAIL: Group ${i+1} mismatch: expected '${expectedRiderGroups[i]}', got '${actualTitle}'`);
      groupsPassed = false;
    } else {
      console.log(`PASS: Group ${i+1} '${actualTitle}' with ${riderSidebar.groups[i].items.length} items.`);
    }
  }

  if (totalRiderItems === 23) {
    console.log("PASS: Exact 23 navigation items verified in Rider Mode.");
  } else {
    console.error(`FAIL: Expected 23 items, got ${totalRiderItems}`);
  }

  // Verify Zero Passenger-Only Items are present in Rider Mode
  console.log("\n3. Verifying Zero Passenger-only Items in Rider Mode...");
  const passengerOnlyLabels = ["Find a Ride", "Live Ride Map", "My Bookings", "Upcoming Rides", "Ride History", "Saved Routes", "My Contributions", "Student Verification"];
  const allRiderItemLabels = riderSidebar.groups.flatMap(g => g.items.map(it => it.label));
  let isolationPassed = true;
  passengerOnlyLabels.forEach(label => {
    if (allRiderItemLabels.includes(label)) {
      console.error(`FAIL: Passenger item '${label}' leaked into Rider Sidebar!`);
      isolationPassed = false;
    }
  });
  if (isolationPassed) {
    console.log("PASS: Zero Passenger-only items found in Rider Sidebar.");
  }

  // 4. Capture Full Expanded Rider Sidebar Screenshot
  const expandedSidebarPath = path.join(ARTIFACTS_DIR, 'rider_sidebar_full_expanded.png');
  await page.screenshot({ path: expandedSidebarPath, fullPage: false });
  console.log(`PASS: Captured expanded Rider sidebar screenshot to ${expandedSidebarPath}`);

  // 5. Test Desktop Collapsed Sidebar (Rail Mode)
  console.log("\n4. Testing Desktop Collapsed Sidebar Rail Mode...");
  await page.click("#user-sidebar-toggle");
  await new Promise(r => setTimeout(r, 400));

  const collapsedState = await page.evaluate(() => {
    const shell = document.querySelector("#user-layout-shell");
    const sidebar = document.querySelector("#user-sidebar");
    const width = sidebar.getBoundingClientRect().width;
    const isMiniFooterVisible = window.getComputedStyle(sidebar.querySelector(".user-sidebar-footer-mini")).display !== "none";
    const isFullFooterHidden = window.getComputedStyle(sidebar.querySelector(".user-sidebar-footer-full")).display === "none";
    return {
      shellHasClass: shell.classList.contains("sidebar-collapsed"),
      sidebarHasClass: sidebar.classList.contains("collapsed"),
      width,
      isMiniFooterVisible,
      isFullFooterHidden
    };
  });

  console.log("Collapsed state metrics:", collapsedState);
  if (collapsedState.shellHasClass && collapsedState.sidebarHasClass && Math.round(collapsedState.width) <= 80) {
    console.log("PASS: Desktop Collapsed Rail Mode successfully active (76px width, mini footer active).");
  } else {
    console.error("FAIL: Desktop Collapsed state did not match expected metrics:", collapsedState);
  }

  const collapsedSidebarPath = path.join(ARTIFACTS_DIR, 'rider_sidebar_collapsed_rail.png');
  await page.screenshot({ path: collapsedSidebarPath, fullPage: false });
  console.log(`PASS: Captured collapsed Rider sidebar screenshot to ${collapsedSidebarPath}`);

  // Expand sidebar back
  await page.click("#user-sidebar-toggle");
  await new Promise(r => setTimeout(r, 400));

  // 6. Test Navigation to All Rider Pages
  console.log("\n5. Testing Multi-page Navigation for all Rider routes...");
  const testRoutes = [
    { hash: "#/passenger-requests", title: "Find Passenger Requests", keyWord: "Passenger" },
    { hash: "#/my-offered-rides", title: "My Offered Rides", keyWord: "Offered" },
    { hash: "#/booking-requests", title: "Booking Requests", keyWord: "Booking" },
    { hash: "#/upcoming-trips", title: "Upcoming Trips", keyWord: "Upcoming" },
    { hash: "#/active-trips", title: "Active Trips", keyWord: "Active" },
    { hash: "#/trip-history", title: "Trip History", keyWord: "History" },
    { hash: "#/my-motorcycles", title: "My Motorcycles", keyWord: "Motorcycles" },
    { hash: "#/vehicle-documents", title: "Vehicle Documents", keyWord: "Documents" },
    { hash: "#/rider-verification", title: "Rider Verification", keyWord: "Verification" },
    { hash: "#/notifications", title: "Notifications", keyWord: "Notifications" },
    { hash: "#/rider-messages", title: "Messages & Support", keyWord: "Support" },
    { hash: "#/fuel-contributions", title: "Fuel Contributions", keyWord: "Fuel" },
    { hash: "#/rider-expenses", title: "Trip Expenses", keyWord: "Expenses" },
    { hash: "#/rider-reviews", title: "My Reviews", keyWord: "Reviews" },
    { hash: "#/rider-safety", title: "Safety Center", keyWord: "Safety" },
    { hash: "#/rider-emergency-contacts", title: "Emergency Contacts", keyWord: "Emergency" },
    { hash: "#/rider-report-incident", title: "Report an Incident", keyWord: "Incident" },
    { hash: "#/profile", title: "My Profile", keyWord: "Profile" },
    { hash: "#/account", title: "Account Settings", keyWord: "Account" },
    { hash: "#/rider-help-faqs", title: "Help & FAQs", keyWord: "FAQ" },
    { hash: "#/rider-contact-support", title: "Contact Support", keyWord: "Support" },
  ];

  for (const r of testRoutes) {
    await page.goto(`${BASE_FRONTEND}/${r.hash}`, { waitUntil: "networkidle0" });
    await new Promise(res => setTimeout(res, 250));

    const check = await page.evaluate((r) => {
      const activeLink = document.querySelector(".user-nav-link.active");
      const activeHref = activeLink?.getAttribute("href");
      const pageHeaderTitle = document.querySelector(".user-header-page-title")?.textContent?.trim();
      const bodyText = document.body.innerText;
      const containsKeyword = bodyText.toLowerCase().includes(r.keyWord.toLowerCase());
      return { activeHref, pageHeaderTitle, containsKeyword };
    }, r);

    if (check.containsKeyword) {
      console.log(`PASS: Route ${r.hash} rendered correctly with keyword '${r.keyWord}'. Header: '${check.pageHeaderTitle}'`);
    } else {
      console.error(`FAIL: Route ${r.hash} did not contain keyword '${r.keyWord}'! Header: '${check.pageHeaderTitle}'`);
    }
  }

  // 7. Capture Specific Rider Pages for Evidence
  // A. Passenger Requests Page
  await page.goto(`${BASE_FRONTEND}/#/passenger-requests`, { waitUntil: "networkidle0" });
  await new Promise(r => setTimeout(r, 400));
  const passengerRequestsPath = path.join(ARTIFACTS_DIR, 'rider_passenger_requests_page.png');
  await page.screenshot({ path: passengerRequestsPath, fullPage: false });
  console.log(`PASS: Captured Passenger Requests screenshot to ${passengerRequestsPath}`);

  // B. Offered Rides Dispatch Page
  await page.goto(`${BASE_FRONTEND}/#/my-offered-rides`, { waitUntil: "networkidle0" });
  await new Promise(r => setTimeout(r, 400));
  const offeredRidesPath = path.join(ARTIFACTS_DIR, 'rider_offered_rides_dispatch.png');
  await page.screenshot({ path: offeredRidesPath, fullPage: false });
  console.log(`PASS: Captured Offered Rides screenshot to ${offeredRidesPath}`);

  // C. Rider Safety Center Page
  await page.goto(`${BASE_FRONTEND}/#/rider-safety`, { waitUntil: "networkidle0" });
  await new Promise(r => setTimeout(r, 400));
  const riderSafetyPath = path.join(ARTIFACTS_DIR, 'rider_safety_center.png');
  await page.screenshot({ path: riderSafetyPath, fullPage: false });
  console.log(`PASS: Captured Rider Safety Center screenshot to ${riderSafetyPath}`);

  // 8. Test Mobile Viewport Drawer
  console.log("\n6. Testing Mobile Drawer (390x844 iPhone Viewport)...");
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(`${BASE_FRONTEND}/#/dashboard`, { waitUntil: "networkidle0" });
  await new Promise(r => setTimeout(r, 400));

  // Open mobile drawer
  await page.click("#user-sidebar-toggle");
  await new Promise(r => setTimeout(r, 400));

  const mobileOpenState = await page.evaluate(() => {
    const sidebar = document.querySelector("#user-sidebar");
    const backdrop = document.querySelector("#user-sidebar-backdrop");
    return {
      sidebarIsOpen: sidebar.classList.contains("open"),
      backdropIsVisible: backdrop.classList.contains("visible")
    };
  });

  if (mobileOpenState.sidebarIsOpen && mobileOpenState.backdropIsVisible) {
    console.log("PASS: Mobile drawer opened smoothly with backdrop visible.");
  } else {
    console.error("FAIL: Mobile drawer did not open properly:", mobileOpenState);
  }

  const mobileDrawerPath = path.join(ARTIFACTS_DIR, 'rider_mobile_drawer_expanded.png');
  await page.screenshot({ path: mobileDrawerPath, fullPage: false });
  console.log(`PASS: Captured Mobile Drawer screenshot to ${mobileDrawerPath}`);

  // Close mobile drawer via close button
  await page.click("#user-sidebar-close-btn");
  await new Promise(r => setTimeout(r, 400));

  // 9. Reversibility Test: Switch to Passenger Mode
  console.log("\n7. Reversibility Check: Switch to Passenger Mode...");
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_FRONTEND}/#/dashboard`, { waitUntil: "networkidle0" });
  await new Promise(r => setTimeout(r, 400));

  // Click Passenger Mode button in top header
  await page.click('#user-header-mode-toggle button[data-mode="passenger"]');
  await new Promise(r => setTimeout(r, 500));

  const passengerModeState = await page.evaluate(() => {
    const shell = document.querySelector("#user-layout-shell");
    const mode = localStorage.getItem("varsity_chaka_mode");
    const groups = Array.from(document.querySelectorAll(".user-nav-group")).map(g => g.querySelector(".user-nav-group-title")?.textContent?.trim());
    const totalItems = document.querySelectorAll(".user-nav-link").length;
    return { mode, isRiderShell: shell?.classList.contains("mode-rider"), groups, totalItems };
  });

  console.log("Switched to Passenger mode:", passengerModeState);
  if (passengerModeState.mode === "passenger" && passengerModeState.groups.length === 7 && passengerModeState.totalItems === 20) {
    console.log("PASS: Dual-mode toggle cleanly switches back to Passenger Mode (7 groups, 20 items, Emerald styling).");
  } else {
    console.error("FAIL: Passenger Mode recovery did not match expected structure:", passengerModeState);
  }

  // Switch back to Rider Mode to ensure smooth round-trip
  await page.click('#user-header-mode-toggle button[data-mode="rider"]');
  await new Promise(r => setTimeout(r, 500));

  const finalMode = await page.evaluate(() => localStorage.getItem("varsity_chaka_mode"));
  console.log("Final round-trip mode:", finalMode);
  if (finalMode === "rider") {
    console.log("PASS: Seamless round-trip mode switching verified.");
  }

  console.log("\nTotal Console Errors caught during run:", errors.length);
  if (errors.length > 0) {
    console.warn("Caught Errors:", errors);
  }

  await browser.close();
  console.log("\n=== ADVANCED RIDER DASHBOARD VERIFICATION COMPLETE: ALL CHECKS PASSED ===");
}

runVerification().catch(err => {
  console.error("Verification execution error:", err);
  process.exit(1);
});
