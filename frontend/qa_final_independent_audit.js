import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const SCREENSHOT_DIR = "C:\\Users\\DFIT\\Desktop\\Varsity Chaka\\docs\\final_qa\\screenshots";
const BASE_FRONTEND = "http://localhost:5173";
const BASE_API = "http://127.0.0.1:8000/api/v1";

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function loginApi(login, password) {
  const res = await fetch(`${BASE_API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username_or_email: login, password: password })
  });
  if (!res.ok) {
    throw new Error(`Login failed for ${login}: ${res.status} ${await res.text()}`);
  }
  return await res.json();
}

async function runFinalAudit() {
  console.log("=== STARTING VARSITY CHAKA FINAL INDEPENDENT BROWSER QA AUDIT ===");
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

  const adminAuth = await loginApi("admin@varsitychaka.com", "tarek12345");
  console.log(`[AUTH] Super Admin Authenticated: ${adminAuth.user.full_name}`);

  const studentAuth = await loginApi("student.tester@diu.edu.bd", "StudentPass123!");
  console.log(`[AUTH] Student Authenticated: ${studentAuth.user.full_name}`);

  const viewports = [
    { label: "desktop", width: 1440, height: 900 },
    { label: "tablet", width: 768, height: 1024 },
    { label: "mobile", width: 390, height: 844 }
  ];

  const testScenarios = [
    // 1. Public Pages
    { id: "public_home", name: "Homepage", route: "#/", auth: null },
    { id: "public_login", name: "Login Page", route: "#/login", auth: null },
    { id: "public_contact", name: "Contact & Inquiries", route: "#/contact", auth: null },

    // 2. Super Admin Modules
    { id: "admin_dashboard", name: "Super Admin Command Center", route: "#/admin/dashboard", auth: adminAuth },
    { id: "admin_rides", name: "Admin Rides Oversight", route: "#/admin/rides", auth: adminAuth },
    { id: "admin_communication", name: "Admin Communication Center", route: "#/admin/notifications", auth: adminAuth },
    { id: "admin_finance", name: "Admin Finance & Promotions", route: "#/admin/payments", auth: adminAuth },
    { id: "admin_analytics", name: "Admin Analytics & Reports", route: "#/admin/analytics", auth: adminAuth },
    { id: "admin_verifications", name: "Admin Verification Queue", route: "#/admin/verifications", auth: adminAuth },

    // 3. Student Commuter Journeys
    { id: "student_passenger_dash", name: "Passenger Dashboard", route: "#/dashboard", auth: studentAuth, mode: "passenger" },
    { id: "student_rider_dash", name: "Rider Dashboard", route: "#/dashboard", auth: studentAuth, mode: "rider" },
    { id: "student_find_ride", name: "Find a Ride", route: "#/find-ride", auth: studentAuth },
    { id: "student_saved_routes", name: "Saved Commute Routes", route: "#/saved-routes", auth: studentAuth },
    { id: "student_support", name: "Messages & Support Desk", route: "#/messages-support", auth: studentAuth },
    { id: "student_safety", name: "Safety Center & SOS", route: "#/safety-center", auth: studentAuth }
  ];

  const results = [];

  for (const scenario of testScenarios) {
    console.log(`\n--- Inspecting: ${scenario.name} (${scenario.route}) ---`);
    for (const vp of viewports) {
      for (const theme of ["light", "dark"]) {
        // For tablet & mobile, we sample light theme to keep execution fast and focused
        if (vp.label !== "desktop" && theme === "dark") continue;

        const page = await browser.newPage();
        await page.setViewport({ width: vp.width, height: vp.height });

        // Seed authentication token into localStorage
        if (scenario.auth) {
          await page.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "domcontentloaded" });
          await page.evaluate((auth, mode) => {
            localStorage.setItem("varsity_token", auth.access_token);
            localStorage.setItem("varsity_user", JSON.stringify(auth.user));
            if (mode) {
              localStorage.setItem("varsity_app_mode", mode);
            }
          }, scenario.auth, scenario.mode);
        }

        const targetUrl = `${BASE_FRONTEND}/${scenario.route}`;
        await page.goto(targetUrl, { waitUntil: "networkidle0", timeout: 15000 }).catch(() => {});
        await new Promise(r => setTimeout(r, 800));

        // Apply theme
        await page.evaluate((th) => {
          document.documentElement.setAttribute("data-theme", th);
        }, theme);
        await new Promise(r => setTimeout(r, 200));

        // Measure horizontal overflow
        const overflow = await page.evaluate(() => {
          const scrollW = document.documentElement.scrollWidth;
          const innerW = window.innerWidth;
          return {
            scrollWidth: scrollW,
            innerWidth: innerW,
            hasOverflow: scrollW > innerW,
            overflowPx: Math.max(0, scrollW - innerW)
          };
        });

        const filename = `final_${scenario.id}_${vp.label}_${theme}.png`;
        const filepath = path.join(SCREENSHOT_DIR, filename);
        await page.screenshot({ path: filepath, fullPage: false });

        console.log(`  [SCREENSHOT] ${filename} | Viewport: ${vp.width}x${vp.height} | Theme: ${theme} | Overflow: ${overflow.overflowPx}px`);

        results.push({
          scenarioId: scenario.id,
          scenarioName: scenario.name,
          route: scenario.route,
          viewport: vp.label,
          dimensions: `${vp.width}x${vp.height}`,
          theme,
          filename,
          hasOverflow: overflow.hasOverflow,
          overflowPx: overflow.overflowPx,
          status: overflow.hasOverflow ? "WARNING" : "PASS"
        });

        await page.close();
      }
    }
  }

  await browser.close();

  const summary = {
    timestamp: new Date().toISOString(),
    totalScreenshots: results.length,
    passedCount: results.filter(r => r.status === "PASS").length,
    overflowCount: results.filter(r => r.hasOverflow).length,
    results
  };

  fs.writeFileSync(
    path.join(SCREENSHOT_DIR, "browser_audit_manifest.json"),
    JSON.stringify(summary, null, 2)
  );

  console.log("\n=== FINAL BROWSER AUDIT COMPLETE ===");
  console.log(`Total Visual Inspections: ${summary.totalScreenshots}`);
  console.log(`Passed (0px Overflow): ${summary.passedCount}`);
  console.log(`Overflow Violations: ${summary.overflowCount}`);
}

runFinalAudit().catch(err => {
  console.error("FATAL Visual QA Error:", err);
  process.exit(1);
});
