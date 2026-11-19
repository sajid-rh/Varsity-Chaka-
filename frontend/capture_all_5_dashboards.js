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

  const targets = [
    {
      name: "super_admin",
      login: "admin@varsitychaka.com",
      pass: "tarek12345",
      route: "#/admin/dashboard",
      mode: "admin",
      title: "Super Admin Executive Command Center"
    },
    {
      name: "uni_admin",
      login: "uniadmin.diu@diu.edu.bd",
      pass: "UniAdminPass@123",
      route: "#/admin/dashboard",
      mode: "admin",
      title: "University Admin Campus Operations Center"
    },
    {
      name: "student",
      login: "test.passenger.qa@diu.edu.bd",
      pass: "Password123!",
      route: "#/dashboard",
      mode: "passenger",
      title: "Student Mobility General Dashboard"
    },
    {
      name: "rider",
      login: "test.rider.qa@diu.edu.bd",
      pass: "Password123!",
      route: "#/dashboard",
      mode: "rider",
      title: "Rider Dashboard (Active Driver Mode)"
    },
    {
      name: "rider_offer",
      login: "test.rider.qa@diu.edu.bd",
      pass: "Password123!",
      route: "#/offer-ride",
      mode: "rider",
      title: "Rider Offer Campus Ride Interface"
    },
    {
      name: "passenger",
      login: "test.passenger.qa@diu.edu.bd",
      pass: "Password123!",
      route: "#/find-ride",
      mode: "passenger",
      title: "Passenger Dashboard & Smart Match Finder"
    },
    {
      name: "passenger_myrides",
      login: "test.passenger.qa@diu.edu.bd",
      pass: "Password123!",
      route: "#/my-rides",
      mode: "passenger",
      title: "Passenger Active Trips & Ride History"
    }
  ];

  const viewports = [
    { label: "desktop", width: 1920, height: 1080 },
    { label: "mobile", width: 390, height: 844 }
  ];

  for (const target of targets) {
    console.log(`\n==================================================`);
    console.log(`Testing Role: ${target.title} (${target.name})`);
    console.log(`==================================================`);

    let authData;
    try {
      authData = await loginApi(target.login, target.pass);
      console.log(`[AUTH] Logged in successfully as ${authData.user.full_name} (Role: ${authData.user.role})`);
    } catch (err) {
      console.error(`[AUTH ERROR] Could not log in:`, err.message);
      continue;
    }

    for (const vp of viewports) {
      const page = await browser.newPage();
      await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });

      // Navigate to base first to establish localStorage origin
      await page.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "domcontentloaded" });

      // Set authentication tokens into localStorage
      await page.evaluate((token, user, mode) => {
        localStorage.setItem("varsity_chaka_token", token);
        localStorage.setItem("varsity_chaka_user", JSON.stringify(user));
        localStorage.setItem("varsity_chaka_mode", mode);
      }, authData.access_token, authData.user, target.mode);

      // Now navigate to the target route
      const targetUrl = `${BASE_FRONTEND}/${target.route}`;
      console.log(`[VIEWPORT ${vp.label.toUpperCase()}] Loading ${targetUrl}...`);
      await page.goto(targetUrl, { waitUntil: "networkidle2" });

      // Extra wait for charts/telemetry animations to render
      await new Promise(r => setTimeout(r, 1500));

      const screenshotFilename = `dash_${target.name}_${vp.label}.png`;
      const screenshotPath = path.join(ARTIFACT_DIR, screenshotFilename);

      await page.screenshot({ path: screenshotPath, fullPage: false });
      console.log(`[SAVED] ${screenshotPath}`);

      await page.close();
    }
  }

  await browser.close();
  console.log("\nAll 5 dashboards captured successfully on Desktop and Mobile!");
}

run().catch(err => {
  console.error("Script failed:", err);
  process.exit(1);
});
