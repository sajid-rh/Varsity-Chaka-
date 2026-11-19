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

async function runVisualSuite() {
  console.log("=== STARTING PHASE B COMPREHENSIVE VISUAL QA SUITE ===");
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
  console.log(`[AUTH] Authenticated as Super Admin: ${authData.user.full_name}`);

  const viewports = [
    { label: "desktop", width: 1440, height: 900 },
    { label: "tablet", width: 768, height: 1024 },
    { label: "mobile", width: 390, height: 844 }
  ];

  const pages = [
    { id: "mod1_rides", name: "Ride Management & Matching Oversight", route: "#/admin/rides" },
    { id: "mod2_comm", name: "Communication & Notifications", route: "#/admin/notifications" },
    { id: "mod3_finance", name: "Financial & Cost-Sharing Oversight", route: "#/admin/payments" },
    { id: "mod4_analytics", name: "Mobility Analytics & Reports", route: "#/admin/analytics" }
  ];

  const themes = ["dark", "light"];
  const overflowResults = [];

  for (const p of pages) {
    for (const vp of viewports) {
      for (const th of themes) {
        const page = await browser.newPage();
        await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });

        await page.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "domcontentloaded" });
        await page.evaluate((token, user, theme) => {
          localStorage.setItem("varsity_chaka_token", token);
          localStorage.setItem("varsity_chaka_user", JSON.stringify(user));
          localStorage.setItem("varsity_chaka_mode", "admin");
          localStorage.setItem("varsity_chaka_theme", theme);
          document.documentElement.setAttribute("data-theme", theme);
        }, authData.access_token, authData.user, th);

        const targetUrl = `${BASE_FRONTEND}/${p.route}`;
        await page.goto(targetUrl, { waitUntil: "networkidle2" });
        await new Promise(r => setTimeout(r, 1500));

        // Theme enforcement check
        await page.evaluate((theme) => {
          document.documentElement.setAttribute("data-theme", theme);
        }, th);
        await new Promise(r => setTimeout(r, 300));

        // Overflow detection
        const hasHorizontalOverflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > window.innerWidth;
        });

        overflowResults.push({
          page: p.id,
          viewport: vp.label,
          theme: th,
          overflow: hasHorizontalOverflow
        });

        const filename = `qa_visual_${p.id}_${vp.label}_${th}.png`;
        const outPath = path.join(ARTIFACT_DIR, filename);
        await page.screenshot({ path: outPath, fullPage: false });
        console.log(`[CAPTURED] ${filename} (Overflow: ${hasHorizontalOverflow ? "YES" : "NO"})`);

        await page.close();
      }
    }
  }

  // --- CAPTURE INTERACTIVE MODALS & SUBVIEWS ---
  console.log("\n--- CAPTURING INTERACTIVE MODALS & SUBVIEWS ---");

  // 1. Ride Dossier Modal (Desktop)
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "domcontentloaded" });
    await page.evaluate((token, user) => {
      localStorage.setItem("varsity_chaka_token", token);
      localStorage.setItem("varsity_chaka_user", JSON.stringify(user));
      localStorage.setItem("varsity_chaka_mode", "admin");
    }, authData.access_token, authData.user);

    await page.goto(`${BASE_FRONTEND}/#/admin/rides`, { waitUntil: "networkidle2" });
    await new Promise(r => setTimeout(r, 1500));

    // Click first "View Dossier" button
    const btn = await page.$(".view-ride-detail-btn");
    if (btn) {
      await btn.click();
      await new Promise(r => setTimeout(r, 1000));
      const filename = "qa_modal_ride_dossier.png";
      const outPath = path.join(ARTIFACT_DIR, filename);
      await page.screenshot({ path: outPath, fullPage: false });
      console.log(`[CAPTURED MODAL] ${filename}`);
    }
    await page.close();
  }

  // 2. Admin Cancel Trip Confirmation Modal (Desktop)
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "domcontentloaded" });
    await page.evaluate((token, user) => {
      localStorage.setItem("varsity_chaka_token", token);
      localStorage.setItem("varsity_chaka_user", JSON.stringify(user));
      localStorage.setItem("varsity_chaka_mode", "admin");
    }, authData.access_token, authData.user);

    await page.goto(`${BASE_FRONTEND}/#/admin/rides`, { waitUntil: "networkidle2" });
    await new Promise(r => setTimeout(r, 1500));

    const cancelBtn = await page.$(".cancel-ride-admin-btn");
    if (cancelBtn) {
      await cancelBtn.click();
      await new Promise(r => setTimeout(r, 1000));
      const filename = "qa_modal_cancel_ride_admin.png";
      const outPath = path.join(ARTIFACT_DIR, filename);
      await page.screenshot({ path: outPath, fullPage: false });
      console.log(`[CAPTURED MODAL] ${filename}`);
    }
    await page.close();
  }

  // 3. Broadcast Notification Form View (Desktop)
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "domcontentloaded" });
    await page.evaluate((token, user) => {
      localStorage.setItem("varsity_chaka_token", token);
      localStorage.setItem("varsity_chaka_user", JSON.stringify(user));
      localStorage.setItem("varsity_chaka_mode", "admin");
    }, authData.access_token, authData.user);

    await page.goto(`${BASE_FRONTEND}/#/admin/notifications/send`, { waitUntil: "networkidle2" });
    await new Promise(r => setTimeout(r, 1500));

    const filename = "qa_subview_notification_send_form.png";
    const outPath = path.join(ARTIFACT_DIR, filename);
    await page.screenshot({ path: outPath, fullPage: false });
    console.log(`[CAPTURED SUBVIEW] ${filename}`);
    await page.close();
  }

  // 4. Promotions & Voucher Creation View (Desktop)
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "domcontentloaded" });
    await page.evaluate((token, user) => {
      localStorage.setItem("varsity_chaka_token", token);
      localStorage.setItem("varsity_chaka_user", JSON.stringify(user));
      localStorage.setItem("varsity_chaka_mode", "admin");
    }, authData.access_token, authData.user);

    await page.goto(`${BASE_FRONTEND}/#/admin/promotions`, { waitUntil: "networkidle2" });
    await new Promise(r => setTimeout(r, 1500));

    const filename = "qa_subview_promotions_vouchers.png";
    const outPath = path.join(ARTIFACT_DIR, filename);
    await page.screenshot({ path: outPath, fullPage: false });
    console.log(`[CAPTURED SUBVIEW] ${filename}`);
    await page.close();
  }

  // 5. Analytics Institutional Adoption View (Desktop)
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(`${BASE_FRONTEND}/#/login`, { waitUntil: "domcontentloaded" });
    await page.evaluate((token, user) => {
      localStorage.setItem("varsity_chaka_token", token);
      localStorage.setItem("varsity_chaka_user", JSON.stringify(user));
      localStorage.setItem("varsity_chaka_mode", "admin");
    }, authData.access_token, authData.user);

    await page.goto(`${BASE_FRONTEND}/#/admin/analytics/universities`, { waitUntil: "networkidle2" });
    await new Promise(r => setTimeout(r, 1500));

    const filename = "qa_subview_analytics_universities.png";
    const outPath = path.join(ARTIFACT_DIR, filename);
    await page.screenshot({ path: outPath, fullPage: false });
    console.log(`[CAPTURED SUBVIEW] ${filename}`);
    await page.close();
  }

  await browser.close();
  console.log("\n=== VISUAL SUITE COMPLETED SUCCESSFULLY ===");
  console.log("Overflow Audit Summary:");
  const overflows = overflowResults.filter(r => r.overflow);
  if (overflows.length === 0) {
    console.log("No horizontal overflow detected on any page, viewport, or theme (100% Responsive).");
  } else {
    console.warn("Detected overflows:", overflows);
  }

  // Save overflow summary JSON
  fs.writeFileSync(
    path.join(ARTIFACT_DIR, "qa_visual_overflow_summary.json"),
    JSON.stringify(overflowResults, null, 2)
  );
}

runVisualSuite().catch(err => {
  console.error("Visual suite failed:", err);
  process.exit(1);
});
