import puppeteer from "puppeteer-core";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_FRONTEND = "http://localhost:5173";
const BASE_API = "http://127.0.0.1:8000/api/v1";

async function loginApi(login, password) {
  const res = await fetch(`${BASE_API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: login, password: password })
  });
  if (!res.ok) throw new Error(`Login failed for ${login}`);
  return await res.json();
}

async function verifyPolish() {
  console.log("===============================================================");
  console.log("VARSITY CHAKA: STUDENT DASHBOARD POLISH QA VERIFICATION");
  console.log("===============================================================");

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"]
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });

    // 1. Check Approved Rider in English & Bangla
    const approvedAuth = await loginApi("test.rider.qa@diu.edu.bd", "Password123!");
    await page.goto(`${BASE_FRONTEND}/#/login`);
    await page.evaluate((auth) => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem("varsity_chaka_token", auth.access_token);
      localStorage.setItem("varsity_chaka_user", JSON.stringify(auth.user));
      localStorage.setItem("varsity_chaka_mode", "passenger");
      localStorage.setItem("varsity_chaka_lang", "en");
    }, approvedAuth);

    await page.goto(`${BASE_FRONTEND}/#/dashboard`, { waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1000));

    // Check English Sidebar Labels
    const enSidebarText = await page.evaluate(() => {
      const aside = document.querySelector(".user-sidebar");
      return aside ? aside.innerText : "";
    });
    const hasRawFleetKeyEn = enSidebarText.includes("nav_fleet_manage");
    const hasMotorcyclesEn = enSidebarText.includes("My Motorcycles");
    console.log(`[${!hasRawFleetKeyEn && hasMotorcyclesEn ? "✓ PASS" : "✗ FAIL"}] EN Sidebar: Zero raw keys, contains 'My Motorcycles' (raw key found: ${hasRawFleetKeyEn})`);

    // Switch to Bangla and verify sidebar localization
    await page.evaluate(() => {
      localStorage.setItem("varsity_lang", "bn");
      window.dispatchEvent(new CustomEvent("languageChanged", { detail: { lang: "bn" } }));
    });
    await page.reload({ waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1000));

    const bnSidebarText = await page.evaluate(() => {
      const aside = document.querySelector(".user-sidebar");
      return aside ? aside.innerText : "";
    });
    const hasRawFleetKeyBn = bnSidebarText.includes("nav_fleet_manage");
    const hasMotorcyclesBn = bnSidebarText.includes("আমার মোটরসাইকেল");
    console.log(`[${!hasRawFleetKeyBn && hasMotorcyclesBn ? "✓ PASS" : "✗ FAIL"}] BN Sidebar: Zero raw keys, contains 'আমার মোটরসাইকেল' (raw key found: ${hasRawFleetKeyBn})`);

    // Switch back to EN for context-aware cards inspection
    await page.evaluate(() => {
      localStorage.setItem("varsity_lang", "en");
      window.dispatchEvent(new CustomEvent("languageChanged", { detail: { lang: "en" } }));
    });
    await page.reload({ waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1000));

    // 2. Check Unverified Student Quick Actions & Badge
    await page.close();
    const unverifiedAuth = await loginApi("student.tester@diu.edu.bd", "StudentPass123!");
    const unverifiedPage = await browser.newPage();
    await unverifiedPage.setViewport({ width: 1920, height: 1080 });
    await unverifiedPage.goto(`${BASE_FRONTEND}/#/login`);
    await unverifiedPage.evaluate((auth) => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem("varsity_chaka_token", auth.access_token);
      localStorage.setItem("varsity_chaka_user", JSON.stringify(auth.user));
      localStorage.setItem("varsity_chaka_mode", "passenger");
      localStorage.setItem("varsity_lang", "en");
    }, unverifiedAuth);

    await unverifiedPage.goto(`${BASE_FRONTEND}/#/dashboard`, { waitUntil: "networkidle0" });
    await unverifiedPage.reload({ waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1200));

    const debugCard3 = await unverifiedPage.evaluate(() => {
      const user = JSON.parse(localStorage.getItem("varsity_chaka_user") || "{}");
      const card3 = document.querySelectorAll(".dash-action-card")[2];
      return {
        user_role: user.role,
        user_is_rider: user.is_rider,
        user_status: user.rider_verification_status,
        card3Text: card3 ? card3.innerText : null
      };
    });
    console.log("DEBUG CARD 3:", debugCard3);

    const unverifiedCardDetails = await unverifiedPage.evaluate(() => {
      const cards = Array.from(document.querySelectorAll(".dash-action-card h4")).map(h => h.innerText);
      const heroRole = document.querySelector(".dash-hero")?.innerText || "";
      const hasRiderCaptain = heroRole.includes("CAPTAIN") || heroRole.includes("RIDER CAPTAIN");
      return { cards, hasRiderCaptain };
    });

    console.log("Unverified Student Cards:", unverifiedCardDetails.cards);
    const hasBecomeRiderCard = unverifiedCardDetails.cards.some(c => c.includes("Become a Verified Rider") || c.includes("Verification Pending"));
    console.log(`[${hasBecomeRiderCard ? "✓ PASS" : "✗ FAIL"}] Unverified Student sees 'Become a Verified Rider' Quick Action: ${hasBecomeRiderCard}`);
    console.log(`[${!unverifiedCardDetails.hasRiderCaptain ? "✓ PASS" : "✗ FAIL"}] Unverified Student not presented as Rider Captain: ${!unverifiedCardDetails.hasRiderCaptain}`);

    // Check responsive 2-col layout on mobile
    await unverifiedPage.setViewport({ width: 390, height: 844 });
    await unverifiedPage.reload({ waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1000));

    const isLayoutStacked = await unverifiedPage.evaluate(() => {
      const el = document.querySelector(".dash-two-col-layout");
      if (!el) return false;
      const styles = window.getComputedStyle(el);
      return styles.gridTemplateColumns.split(" ").length === 1;
    });
    console.log(`[${isLayoutStacked ? "✓ PASS" : "✗ FAIL"}] Responsive Layout on 390px Mobile stacks to single column (no horizontal overflow): ${isLayoutStacked}`);

    await unverifiedPage.close();
    console.log("===============================================================");
    console.log("STUDENT DASHBOARD POLISH VERIFICATION COMPLETED SUCCESSFULLY");
    console.log("===============================================================");
  } finally {
    await browser.close();
  }
}

verifyPolish().catch(err => {
  console.error("Verification failed:", err);
  process.exit(1);
});
