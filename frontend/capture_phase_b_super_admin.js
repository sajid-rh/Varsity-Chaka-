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
    body: JSON.stringify({ username_or_email: login, password: password })
  });
  if (!res.ok) {
    throw new Error(`Login failed for ${login}: ${res.status} ${await res.text()}`);
  }
  return await res.json();
}

async function run() {
  console.log("Starting Chrome via puppeteer-core...");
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

  const authData = await loginApi("admin@varsitychaka.com", "tarek12345");
  console.log(`[AUTH] Logged in as ${authData.user.full_name} (${authData.user.role})`);

  const modules = [
    {
      name: "Module 1 - Ride Management & Matching Oversight",
      route: "#/admin/rides",
      filename: "phase_b_super_admin_module1_rides.png"
    },
    {
      name: "Module 2 - Communication Center",
      route: "#/admin/notifications",
      filename: "phase_b_super_admin_module2_communication.png"
    },
    {
      name: "Module 3 - Finance & Promotions",
      route: "#/admin/payments",
      filename: "phase_b_super_admin_module3_finance.png"
    },
    {
      name: "Module 4 - Analytics & Reports",
      route: "#/admin/analytics",
      filename: "phase_b_super_admin_module4_analytics.png"
    }
  ];

  for (const mod of modules) {
    console.log(`\nCapturing: ${mod.name} (${mod.route})...`);
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

    await page.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "domcontentloaded" });

    await page.evaluate((token, user) => {
      localStorage.setItem("varsity_chaka_token", token);
      localStorage.setItem("varsity_chaka_user", JSON.stringify(user));
      localStorage.setItem("varsity_chaka_mode", "admin");
    }, authData.access_token, authData.user);

    const targetUrl = `${BASE_FRONTEND}/${mod.route}`;
    await page.goto(targetUrl, { waitUntil: "networkidle2" });
    await new Promise(r => setTimeout(r, 2000));

    const outPath = path.join(ARTIFACT_DIR, mod.filename);
    await page.screenshot({ path: outPath, fullPage: false });
    console.log(`[SAVED] ${outPath}`);
    await page.close();
  }

  await browser.close();
  console.log("\nAll 4 Phase B Super Admin screenshots captured successfully!");
}

run().catch(err => {
  console.error("Capture script failed:", err);
  process.exit(1);
});
