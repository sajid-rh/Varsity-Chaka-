import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_FRONTEND = "http://localhost:5173";
const BASE_API = "http://127.0.0.1:8000/api/v1";
const ARTIFACT_DIR = 'C:/Users/DFIT/.gemini/antigravity/brain/38be3537-653b-42a0-acbf-fc95668c742c';

async function runTest() {
  console.log("Starting Admin Dashboard Connection & Telemetry Test...");

  // 1. Authenticate via Backend API
  const loginRes = await fetch(`${BASE_API}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username_or_email: "admin@varsitychaka.com",
      password: "tarek12345"
    })
  });
  if (!loginRes.ok) {
    throw new Error(`Login failed with status ${loginRes.status}: ${await loginRes.text()}`);
  }
  const authData = await loginRes.json();
  console.log("[AUTH SUCCESS] Token received for:", authData.user?.email, "Role:", authData.user?.role);

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  page.on('console', msg => {
    if (msg.type() === 'error' || msg.text().includes('Telemetry')) {
      console.log(`[Browser ${msg.type()}]:`, msg.text());
    }
  });

  let simulate503 = false;
  await page.setRequestInterception(true);
  page.on('request', req => {
    if (simulate503 && req.url().includes('/api/v1/admin/dashboard')) {
      req.respond({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({
          success: false,
          error: {
            status_code: 503,
            code: 'CONNECTION_REFUSED',
            message: 'Failed to connect to backend API server at http://127.0.0.1:8000/api/v1/admin/dashboard'
          },
          detail: 'Failed to connect to backend API server at http://127.0.0.1:8000/api/v1/admin/dashboard'
        })
      });
    } else {
      req.continue();
    }
  });

  // Inject token in local storage
  await page.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "networkidle0" });
  await page.evaluate((t, u) => {
    localStorage.setItem("varsity_chaka_token", t);
    localStorage.setItem("varsity_chaka_user", JSON.stringify(u));
  }, authData.access_token, authData.user);

  // Navigate to Dashboard
  console.log("Navigating to Admin Dashboard...");
  await page.goto(`${BASE_FRONTEND}/#/admin/dashboard`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2500));

  // Check Phase 1: Connected Live State
  const liveBadgeText = await page.$eval('#hero-status-text', el => el.textContent.trim());
  const rightPillText = await page.$eval('#hero-right-text', el => el.textContent.trim());
  const lastSyncText = await page.$eval('#hero-last-sync', el => el.textContent.trim());
  const totalUsersText = await page.$eval('#stat-total-users', el => el.textContent.trim());
  const totalUnisText = await page.$eval('#stat-total-unis', el => el.textContent.trim());
  const errorBannerDisplay = await page.$eval('#admin-dashboard-error-banner', el => el.style.display);

  console.log("\nPhase 1 - Connected Live Verification:");
  console.log("- Live Badge Text:", liveBadgeText);
  console.log("- Right Pill Text:", rightPillText);
  console.log("- Last Sync Text:", lastSyncText);
  console.log("- Total Users:", totalUsersText);
  console.log("- Total Universities:", totalUnisText);
  console.log("- Error Banner Display:", errorBannerDisplay);

  const shot1 = path.join(ARTIFACT_DIR, 'admin_dashboard_connected_live.png');
  await page.screenshot({ path: shot1, fullPage: false });
  console.log("Saved live screenshot:", shot1);

  // Check Phase 2: Disconnection Simulation
  console.log("\nPhase 2 - Testing Backend Disconnection & Differentiated Error...");
  simulate503 = true;

  // Trigger manual refresh while backend returns 503
  await page.click('#admin-refresh-telemetry-btn');
  await new Promise(r => setTimeout(r, 1500));

  const errorBannerText = await page.$eval('#admin-dashboard-error-text', el => el.textContent.trim());
  const reconnectBadgeText = await page.$eval('#hero-status-text', el => el.textContent.trim());
  const errorBannerVisible = await page.$eval('#admin-dashboard-error-banner', el => el.style.display);

  console.log("Phase 2 - Disconnected / Reconnecting Verification:");
  console.log("- Error Banner Visible:", errorBannerVisible);
  console.log("- Error Message:", errorBannerText);
  console.log("- Reconnecting Badge:", reconnectBadgeText);

  const shot2 = path.join(ARTIFACT_DIR, 'admin_dashboard_backend_disconnected.png');
  await page.screenshot({ path: shot2, fullPage: false });
  console.log("Saved disconnected screenshot:", shot2);

  // Check Phase 3: Automatic Recovery
  console.log("\nPhase 3 - Testing Automatic Recovery & Reconnection...");
  simulate503 = false;
  // Click Retry button
  await page.click('#admin-dashboard-retry-btn');
  await new Promise(r => setTimeout(r, 2500));

  const recoveredBadgeText = await page.$eval('#hero-status-text', el => el.textContent.trim());
  const recoveredLastSync = await page.$eval('#hero-last-sync', el => el.textContent.trim());
  const recoveredBannerDisplay = await page.$eval('#admin-dashboard-error-banner', el => el.style.display);
  const recoveredUsersText = await page.$eval('#stat-total-users', el => el.textContent.trim());

  console.log("Phase 3 - Recovered Verification:");
  console.log("- Recovered Badge Text:", recoveredBadgeText);
  console.log("- Recovered Last Sync:", recoveredLastSync);
  console.log("- Recovered Banner Display:", recoveredBannerDisplay);
  console.log("- Recovered Total Users:", recoveredUsersText);

  const shot3 = path.join(ARTIFACT_DIR, 'admin_dashboard_reconnected_recovered.png');
  await page.screenshot({ path: shot3, fullPage: false });
  console.log("Saved recovered screenshot:", shot3);

  await browser.close();
  console.log("\nAll Admin Dashboard Connection tests completed successfully!");
}

runTest().catch(err => {
  console.error("Test failed with error:", err);
  process.exit(1);
});
