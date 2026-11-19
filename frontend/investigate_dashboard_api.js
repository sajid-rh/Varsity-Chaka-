import puppeteer from "puppeteer-core";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_FRONTEND = "http://localhost:5173";
const BASE_API = "http://127.0.0.1:8000/api/v1";

async function run() {
  console.log("=== INVESTIGATING ADMIN DASHBOARD API REQUESTS & STATE ===");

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
    console.error("Login failed:", loginRes.status, await loginRes.text());
    return;
  }
  const authData = await loginRes.json();
  console.log("[AUTH SUCCESS] Token received for:", authData.user?.email, "Role:", authData.user?.role);

  // 2. Launch Browser
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu", "--window-size=1440,900"]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const networkLogs = [];

  page.on("request", req => {
    if (req.url().includes("/api/")) {
      networkLogs.push({ type: "REQ", url: req.url(), method: req.method() });
    }
  });

  page.on("response", async res => {
    if (res.url().includes("/api/")) {
      let bodyText = "";
      try {
        bodyText = await res.text();
      } catch (e) {
        bodyText = `<read-error: ${e.message}>`;
      }
      networkLogs.push({
        type: "RES",
        url: res.url(),
        status: res.status(),
        statusText: res.statusText(),
        bodyPreview: bodyText.slice(0, 200)
      });
    }
  });

  page.on("console", msg => {
    console.log(`[BROWSER CONSOLE ${msg.type().toUpperCase()}]`, msg.text());
  });

  page.on("pageerror", err => {
    console.error("[BROWSER PAGE ERROR]", err.message);
  });

  // Inject token in local storage
  await page.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "networkidle0" });
  await page.evaluate((t, u) => {
    localStorage.setItem("varsity_chaka_token", t);
    localStorage.setItem("varsity_chaka_user", JSON.stringify(u));
  }, authData.access_token, authData.user);

  console.log("[NAV] Navigating to http://localhost:5173/#/admin/dashboard...");
  await page.goto(`${BASE_FRONTEND}/#/admin/dashboard`, { waitUntil: "networkidle0" });

  // Wait 4 seconds for all promises and telemetry to settle
  await new Promise(r => setTimeout(r, 4000));

  // Inspect DOM state
  const domState = await page.evaluate(() => {
    return {
      statusText: document.getElementById("hero-status-text")?.textContent?.trim(),
      rightStatusText: document.getElementById("hero-right-text")?.textContent?.trim(),
      errorBannerDisplay: document.getElementById("admin-dashboard-error-banner")?.style.display,
      errorBannerText: document.getElementById("admin-dashboard-error-text")?.textContent?.trim(),
      statTotalUsers: document.getElementById("stat-total-users")?.textContent?.trim(),
      statVerifiedUsers: document.getElementById("stat-verified-users")?.textContent?.trim(),
      statTotalUnis: document.getElementById("stat-total-unis")?.textContent?.trim(),
      statTotalRiders: document.getElementById("stat-total-riders")?.textContent?.trim(),
      statTotalRides: document.getElementById("stat-total-rides")?.textContent?.trim(),
      statGmvVolume: document.getElementById("stat-gmv-volume")?.textContent?.trim(),
      statPendingUsers: document.getElementById("stat-pending-users")?.textContent?.trim(),
      statComplianceRate: document.getElementById("stat-compliance-rate")?.textContent?.trim(),
      pillNetworkHealth: document.getElementById("pill-network-health")?.textContent?.trim(),
      pillPeakWindow: document.getElementById("pill-peak-window")?.textContent?.trim(),
      pillMatchTime: document.getElementById("pill-match-time")?.textContent?.trim(),
      pillHighDemand: document.getElementById("pill-high-demand")?.textContent?.trim(),
      pillCompletionRate: document.getElementById("pill-completion-rate")?.textContent?.trim(),
    };
  });

  console.log("\n--- DOM STATE INSPECTION ---");
  console.log(JSON.stringify(domState, null, 2));

  console.log("\n--- API NETWORK LOGS ---");
  console.log(JSON.stringify(networkLogs, null, 2));

  await browser.close();
}

run().catch(console.error);
