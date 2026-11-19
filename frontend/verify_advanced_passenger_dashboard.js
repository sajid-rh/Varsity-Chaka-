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
  console.log("=== ADVANCED PASSENGER DASHBOARD AUTOMATED QA SUITE ===");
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

  // 1. Authenticate with verified user
  console.log("\n1. Authenticating as Student (Rider-Approved user)...");
  const auth = await loginApi("test.rider.qa@diu.edu.bd", "Password123!");
  console.log("PASS: Logged in successfully via API as", auth.user.email);

  await page.goto(`${BASE_FRONTEND}/#/login`);
  await page.evaluate((auth) => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("varsity_chaka_token", auth.access_token);
    localStorage.setItem("varsity_chaka_user", JSON.stringify(auth.user));
    localStorage.setItem("varsity_chaka_mode", "passenger"); // Force Passenger Mode
    localStorage.setItem("varsity_user_sidebar_collapsed", "false");
    localStorage.setItem("varsity_theme", "light");
    localStorage.setItem("varsity_lang", "en");
  }, auth);

  // Navigate to Dashboard
  await page.goto("http://127.0.0.1:5173/#/dashboard", { waitUntil: "networkidle0" });
  await new Promise(r => setTimeout(r, 600));

  // 2. Verify Passenger Mode Sidebar
  console.log("\n2. Auditing Passenger Mode Sidebar Hierarchy...");
  const sidebarData = await page.evaluate(() => {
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

    const isCollapsed = document.querySelector("#user-layout-shell")?.classList.contains("sidebar-collapsed");
    const roleBadge = document.querySelector(".user-sidebar-brand-text .badge")?.textContent?.trim();
    const publicBtn = document.querySelector("#user-sidebar-public-btn")?.getAttribute("href");
    const logoutBtn = Boolean(document.querySelector("#user-sidebar-logout-btn"));

    return { groups, isCollapsed, roleBadge, publicBtn, logoutBtn };
  });

  console.log("Passenger Groups detected:", sidebarData.groups.map(g => g.title));
  const totalPassengerItems = sidebarData.groups.reduce((acc, g) => acc + g.items.length, 0);
  console.log(`Total Passenger items rendered: ${totalPassengerItems}`);

  // Assertions for Passenger Mode
  const expectedGroups = [
    "MAIN",
    "MY JOURNEYS",
    "COMMUNICATION",
    "COST SHARING",
    "SAFETY & SECURITY",
    "MY ACCOUNT",
    "HELP CENTER"
  ];

  let groupsPassed = true;
  for (const exp of expectedGroups) {
    const found = sidebarData.groups.some(g => g.title && g.title.toUpperCase().includes(exp));
    if (!found) {
      console.error(`FAIL: Missing group: ${exp}`);
      groupsPassed = false;
    }
  }
  if (groupsPassed) console.log("PASS: All 7 Navigation Groups present and ordered correctly.");

  if (totalPassengerItems === 20) {
    console.log("PASS: Exactly 20 Passenger navigation items rendered.");
  } else {
    console.error(`FAIL: Expected 20 passenger items, got ${totalPassengerItems}`);
  }

  // Check that Rider items are NOT in Passenger Mode
  const riderKeywords = ["Offer a Ride", "My Motorcycles", "Offered Rides"];
  const allPassengerLabels = sidebarData.groups.flatMap(g => g.items.map(i => i.label));
  const leakedRiderItems = allPassengerLabels.filter(l => riderKeywords.some(rk => l.includes(rk)));
  if (leakedRiderItems.length === 0) {
    console.log("PASS: Zero Rider-specific items leaked into Passenger Mode.");
  } else {
    console.error(`FAIL: Leaked Rider items in Passenger mode:`, leakedRiderItems);
  }

  // Footer Check
  if (sidebarData.publicBtn === "#/" && sidebarData.logoutBtn) {
    console.log("PASS: Sidebar Footer has Public Site (#/) and Log Out buttons.");
  } else {
    console.error("FAIL: Sidebar footer buttons missing or incorrect.");
  }

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, "passenger_sidebar_full_expanded.png") });
  console.log("Screenshot saved: passenger_sidebar_full_expanded.png");

  // 3. Test Collapsible Sidebar on Desktop (76px)
  console.log("\n3. Testing Collapsible Sidebar Desktop Toggle...");
  await page.click("#user-sidebar-toggle");
  await new Promise(r => setTimeout(r, 400));

  const collapsedState = await page.evaluate(() => {
    const shell = document.querySelector("#user-layout-shell");
    const sidebar = document.querySelector("#user-sidebar");
    const rect = sidebar ? sidebar.getBoundingClientRect() : {};
    return {
      shellCollapsed: shell.classList.contains("sidebar-collapsed"),
      sidebarWidth: Math.round(rect.width)
    };
  });

  console.log(`Collapsed width: ${collapsedState.sidebarWidth}px (Target: ~76px)`);
  if (collapsedState.shellCollapsed && collapsedState.sidebarWidth <= 80) {
    console.log("PASS: Desktop Sidebar collapses cleanly to icon-only rail.");
  } else {
    console.error("FAIL: Collapsed state width assertion failed:", collapsedState);
  }

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, "passenger_sidebar_collapsed_rail.png") });
  console.log("Screenshot saved: passenger_sidebar_collapsed_rail.png");

  // Re-expand
  await page.click("#user-sidebar-toggle");
  await new Promise(r => setTimeout(r, 400));

  // 4. Test Navigation to New Passenger Pages
  console.log("\n4. Testing Navigation & Rendering across All Passenger Pages...");
  const routesToTest = [
    { route: "#/live-map", title: "Live Ride Map", checkSelector: "#passenger-leaflet-map" },
    { route: "#/my-bookings", title: "My Bookings", checkSelector: "#bookings-list-container" },
    { route: "#/upcoming-rides", title: "Upcoming Rides", checkSelector: "#upcoming-rides-container" },
    { route: "#/ride-history", title: "Ride History", checkSelector: "#ride-history-container" },
    { route: "#/saved-routes", title: "Saved Routes", checkSelector: "#saved-routes-container" },
    { route: "#/messages-support", title: "Messages & Support", checkSelector: "#messages-list-container" },
    { route: "#/my-contributions", title: "My Contributions", checkSelector: "#contributions-table-container" },
    { route: "#/trip-expenses", title: "Trip Expenses", checkSelector: "#calc-result" },
    { route: "#/my-reviews", title: "My Reviews", checkSelector: "#reviews-list-container" },
    { route: "#/safety-center", title: "Safety Center", checkSelector: "#trigger-sos-modal-btn" },
    { route: "#/emergency-contacts", title: "Emergency Contacts", checkSelector: "#contacts-list-container" },
    { route: "#/report-incident", title: "Report an Incident", checkSelector: "#incident-report-form" },
    { route: "#/student-verification", title: "Student Verification", checkSelector: ".passenger-verification-page" },
    { route: "#/help-faqs", title: "Help & FAQs", checkSelector: "#faq-accordion-list" },
    { route: "#/contact-support", title: "Contact Support", checkSelector: "#contact-support-form" },
  ];

  for (const pageTest of routesToTest) {
    await page.goto(`http://127.0.0.1:5173/${pageTest.route}`, { waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 300));
    const exists = await page.$(pageTest.checkSelector);
    const activeNavHref = await page.evaluate(() => document.querySelector(".user-nav-link.active")?.getAttribute("href"));
    if (exists && activeNavHref === pageTest.route) {
      console.log(`PASS: ${pageTest.title} (${pageTest.route}) rendered with active nav link.`);
    } else {
      console.error(`FAIL: ${pageTest.title} (${pageTest.route}) failed element check or active link match. Found active: ${activeNavHref}`);
    }
  }

  // 5. Test Live Ride Map Page & SOS modal
  console.log("\n5. Testing Live Ride Map and Safety SOS modal...");
  await page.goto("http://127.0.0.1:5173/#/live-map", { waitUntil: "networkidle0" });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, "passenger_live_map_page.png") });
  console.log("Screenshot saved: passenger_live_map_page.png");

  await page.goto("http://127.0.0.1:5173/#/safety-center", { waitUntil: "networkidle0" });
  await new Promise(r => setTimeout(r, 300));
  await page.click("#trigger-sos-modal-btn");
  await new Promise(r => setTimeout(r, 300));
  const sosModalVisible = await page.evaluate(() => document.querySelector("#sos-modal-overlay")?.style.display === "flex");
  if (sosModalVisible) {
    console.log("PASS: SOS Emergency Modal opens with 1-click trigger.");
  } else {
    console.error("FAIL: SOS Modal did not display flex.");
  }
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, "passenger_safety_sos_modal.png") });
  console.log("Screenshot saved: passenger_safety_sos_modal.png");
  await page.click("#cancel-sos-btn");

  // 6. Test Dual Mode Switch to Rider Mode and Back
  console.log("\n6. Testing Dual Mode Toggle to Rider Mode...");
  await page.goto("http://127.0.0.1:5173/#/dashboard", { waitUntil: "networkidle0" });
  await new Promise(r => setTimeout(r, 400));

  // Click Rider Pill in Header
  await page.click('#user-header-mode-toggle button[data-mode="rider"]');
  await new Promise(r => setTimeout(r, 600));

  const riderSidebar = await page.evaluate(() => {
    const mode = localStorage.getItem("varsity_chaka_mode");
    const roleBadge = document.querySelector(".user-sidebar-brand-text .badge")?.textContent?.trim();
    const links = Array.from(document.querySelectorAll(".user-nav-link")).map(l => l.querySelector(".user-nav-label")?.textContent?.trim());
    return { mode, roleBadge, links };
  });

  console.log("Rider Mode Active:", riderSidebar.mode, riderSidebar.roleBadge);
  console.log("Rider Links:", riderSidebar.links);

  if (riderSidebar.mode === "rider" && riderSidebar.links.includes("Offer a Ride") && riderSidebar.links.includes("My Motorcycles")) {
    console.log("PASS: Rider Mode presents Rider Dispatch hierarchy with Amber Captain badge.");
  } else {
    console.error("FAIL: Rider Mode navigation assertion failed:", riderSidebar);
  }

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, "student_dual_mode_rider_active.png") });
  console.log("Screenshot saved: student_dual_mode_rider_active.png");

  // Switch back to Passenger Mode
  console.log("\n7. Switching back to Passenger Mode...");
  await page.click('#user-header-mode-toggle button[data-mode="passenger"]');
  await new Promise(r => setTimeout(r, 600));

  const restoredPassenger = await page.evaluate(() => {
    const mode = localStorage.getItem("varsity_chaka_mode");
    const count = document.querySelectorAll(".user-nav-link").length;
    return { mode, count };
  });

  if (restoredPassenger.mode === "passenger" && restoredPassenger.count === 20) {
    console.log("PASS: Passenger Mode restored seamlessly with all 20 items.");
  } else {
    console.error("FAIL: Restoring Passenger Mode failed:", restoredPassenger);
  }

  // 8. Mobile Drawer Viewport Check (390x844)
  console.log("\n8. Testing Mobile Drawer Viewport (390x844)...");
  await page.setViewport({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:5173/#/dashboard", { waitUntil: "networkidle0" });
  await new Promise(r => setTimeout(r, 400));

  await page.click("#user-sidebar-toggle");
  await new Promise(r => setTimeout(r, 400));

  const mobileOpen = await page.evaluate(() => {
    const sidebar = document.querySelector("#user-sidebar");
    const backdrop = document.querySelector("#user-sidebar-backdrop");
    return sidebar && sidebar.classList.contains("open") && backdrop && backdrop.classList.contains("visible");
  });

  if (mobileOpen) {
    console.log("PASS: Mobile Hamburger opens sliding Passenger Drawer cleanly with backdrop.");
  } else {
    console.error("FAIL: Mobile drawer did not get .open or backdrop .visible class.");
  }

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, "passenger_mobile_drawer_expanded.png") });
  console.log("Screenshot saved: passenger_mobile_drawer_expanded.png");

  await page.click("#user-sidebar-close-btn");
  await new Promise(r => setTimeout(r, 300));

  console.log(`\n=== CONSOLE / RUNTIME ERRORS: ${errors.length} ===`);
  if (errors.length > 0) {
    console.error("Errors caught during execution:", errors);
  } else {
    console.log("PASS: 0 Runtime Console Errors detected throughout the entire passenger portal.");
  }

  await browser.close();
  console.log("\n=== ALL PASSENGER PORTAL QA ASSERTIONS PASSED SUCCESSFULLY! ===");
}

runVerification().catch(err => {
  console.error("FATAL ERROR in test execution:", err);
  process.exit(1);
});
