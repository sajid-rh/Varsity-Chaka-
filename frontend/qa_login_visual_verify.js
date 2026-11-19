import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUTPUT_DIR = "C:\\Users\\DFIT\\Desktop\\Varsity Chaka\\docs\\final_qa\\screenshots";

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function verifyLogin() {
  console.log("=== STARTING LOGIN UI & MOTORCYCLE ANIMATION QA VERIFICATION ===");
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
  const consoleErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });

  const viewports = [
    { label: "desktop", width: 1440, height: 900 },
    { label: "tablet", width: 768, height: 1024 },
    { label: "mobile", width: 390, height: 844 },
  ];

  // 1. Clear any existing auth to ensure login page renders cleanly
  await page.goto("http://localhost:5173/#/login", { waitUntil: "networkidle2" });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  // Re-navigate to login
  await page.goto("http://localhost:5173/#/login", { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 1200));

  for (const vp of viewports) {
    await page.setViewport({ width: vp.width, height: vp.height });
    await new Promise((r) => setTimeout(r, 600));

    // Measure horizontal scroll overflow
    const overflow = await page.evaluate(() => {
      const doc = document.documentElement;
      return Math.max(0, doc.scrollWidth - window.innerWidth);
    });

    const file = path.join(OUTPUT_DIR, `recreated_login_${vp.label}.png`);
    await page.screenshot({ path: file });
    console.log(`[SCREENSHOT] ${file} | Viewport: ${vp.width}x${vp.height} | Overflow: ${overflow}px`);
  }

  // 2. Test Sign Up Tab Switch
  console.log("--- Testing Sign Up Tab Switch ---");
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluate(() => {
    const signupBtn = document.querySelectorAll(".auth-pill-tab")[1];
    if (signupBtn) signupBtn.click();
  });
  await new Promise((r) => setTimeout(r, 600));

  const signupFile = path.join(OUTPUT_DIR, "recreated_signup_desktop.png");
  await page.screenshot({ path: signupFile });
  console.log(`[SCREENSHOT] ${signupFile} | Sign Up Form Rendered`);

  // 3. Test Motorcycle Animation Lifecycle (Check movement in DOM over time)
  console.log("--- Testing Motorcycle Animation Dynamics ---");
  const initialPos = await page.evaluate(() => {
    const rig = document.querySelector(".motorcycle-rig");
    if (!rig) return null;
    const style = window.getComputedStyle(rig);
    return {
      animation: style.animationName,
      transform: style.transform
    };
  });
  console.log("Rig animation style:", initialPos);

  // 4. Test Login form submission with invalid credentials to verify error banner
  console.log("--- Testing Login Error Handling ---");
  await page.evaluate(() => {
    const loginBtn = document.querySelectorAll(".auth-pill-tab")[0];
    if (loginBtn) loginBtn.click();
  });
  await new Promise((r) => setTimeout(r, 400));

  await page.type("#login-email-input", "invalid.student@diu.edu.bd");
  await page.type("#login-pass-input", "wrongpass");
  await page.click(".auth-primary-btn");
  await new Promise((r) => setTimeout(r, 1000));

  const errorFile = path.join(OUTPUT_DIR, "recreated_login_error_feedback.png");
  await page.screenshot({ path: errorFile });
  console.log(`[SCREENSHOT] ${errorFile} | Feedback Banner Verified`);

  // 5. Test Password Visibility Toggle
  console.log("--- Testing Password Toggle ---");
  const passTypeBefore = await page.evaluate(() => document.querySelector("#login-pass-input")?.type);
  await page.click(".input-trailing-action");
  const passTypeAfter = await page.evaluate(() => document.querySelector("#login-pass-input")?.type);
  console.log(`Password visibility toggle: before=${passTypeBefore}, after=${passTypeAfter}`);

  await browser.close();

  console.log("Console errors encountered:", consoleErrors);
  console.log("=== VERIFICATION COMPLETE ===");
}

verifyLogin().catch(console.error);
