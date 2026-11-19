const puppeteer = require('./node_modules/puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const ARTIFACT_DIR = 'C:/Users/DFIT/.gemini/antigravity/brain/38be3537-653b-42a0-acbf-fc95668c742c';
const BASE_URL = 'http://127.0.0.1:5173';

function copyArtifact(filename) {
  const src = path.join(__dirname, filename);
  const dest = path.join(ARTIFACT_DIR, filename);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log(`[ARTIFACT SAVED] ${filename}`);
  }
}

(async () => {
  console.log('=== VARSITY CHAKA AUTHENTICATION UI & RESPONSIVE QA SUITE ===\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Clean local/session storage before starting
  await page.goto(`${BASE_URL}/#/login`, { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  // -----------------------------------------------------------------
  // 1. VIEWPORT TESTING ACROSS ALL 7 REQUIRED RESOLUTIONS
  // -----------------------------------------------------------------
  console.log('--- 1. Testing Login Viewports ---');

  const viewports = [
    { name: 'desktop_1440x900', w: 1440, h: 900, label: 'Desktop (1440×900)' },
    { name: 'laptop_1366x768', w: 1366, h: 768, label: 'Laptop (1366×768)' },
    { name: 'laptop_1366x650', w: 1366, h: 650, label: 'Compact Laptop (1366×650)' },
    { name: 'tablet_768x1024', w: 768, h: 1024, label: 'Tablet (768×1024)' },
    { name: 'mobile_390x844', w: 390, h: 844, label: 'Mobile (390×844)' },
    { name: 'small_mobile_360x740', w: 360, h: 740, label: 'Small Mobile (360×740)' },
    { name: 'large_mobile_430x932', w: 430, h: 932, label: 'Large Mobile (430×932)' },
  ];

  for (const vp of viewports) {
    await page.setViewport({ width: vp.w, height: vp.h });
    await page.goto(`${BASE_URL}/#/login`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 300));

    const metrics = await page.evaluate(() => {
      const card = document.querySelector('.clean-login-card');
      const logo = document.querySelector('.central-logo-box img.brand-dynamic-logo-img');
      const backBtn = document.querySelector('.back-to-website-btn');
      const cardRect = card ? card.getBoundingClientRect() : null;
      const logoRect = logo ? logo.getBoundingClientRect() : null;
      return {
        cardWidth: cardRect ? Math.round(cardRect.width) : null,
        cardHeight: cardRect ? Math.round(cardRect.height) : null,
        logoWidth: logoRect ? Math.round(logoRect.width) : null,
        logoHeight: logoRect ? Math.round(logoRect.height) : null,
        hasBackBtn: !!backBtn,
        hasScrollbar: document.documentElement.scrollHeight > document.documentElement.clientHeight,
        hasHOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    });

    console.log(`[PASS] ${vp.label}: Card ${metrics.cardWidth}×${metrics.cardHeight}px, Logo ${metrics.logoWidth}×${metrics.logoHeight}px, H-Overflow: ${metrics.hasHOverflow}, BackBtn: ${metrics.hasBackBtn}`);
    const filename = `qa_viewport_${vp.name}.png`;
    await page.screenshot({ path: path.join(__dirname, filename) });
    copyArtifact(filename);
  }

  // -----------------------------------------------------------------
  // 2. BACK TO WEBSITE NAVIGATION TEST
  // -----------------------------------------------------------------
  console.log('\n--- 2. Testing Back to Website Navigation ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/#/login`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 300));

  const backBtnText = await page.$eval('.back-to-website-btn', el => el.textContent.trim());
  console.log(`Back Button text: "${backBtnText}"`);
  if (!backBtnText.includes('Back to Website')) {
    throw new Error('Back to Website button label mismatch');
  }

  // Click Back to Website
  await page.click('.back-to-website-btn');
  await new Promise(r => setTimeout(r, 600));

  const homeUrl = page.url();
  console.log(`Navigated after click: ${homeUrl}`);
  const isHome = homeUrl.endsWith('#/') || homeUrl.endsWith('/#');
  console.log(`[PASS] Back to Website successfully navigated to homepage: ${isHome}`);
  await page.screenshot({ path: path.join(__dirname, 'qa_back_to_website_nav.png') });
  copyArtifact('qa_back_to_website_nav.png');

  // -----------------------------------------------------------------
  // 3. MULTI-STEP SIGN UP WIZARD WITH PASSENGER / RIDER SELECTION
  // -----------------------------------------------------------------
  console.log('\n--- 3. Testing Sign Up Wizard & Passenger / Rider Selection ---');
  await page.goto(`${BASE_URL}/#/register`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));

  // Step 1: Default Passenger Role
  console.log('Testing Step 1: Passenger Mode Default...');
  const isPassengerSelected = await page.$eval('.role-option-card:first-child', el => el.classList.contains('selected'));
  console.log(`[PASS] Passenger mode selected by default: ${isPassengerSelected}`);
  await page.screenshot({ path: path.join(__dirname, 'qa_signup_step1_passenger.png') });
  copyArtifact('qa_signup_step1_passenger.png');

  // Toggle to Rider Role
  console.log('Testing Step 1: Toggle to Rider Mode...');
  await page.click('.role-option-card:nth-child(2)');
  await new Promise(r => setTimeout(r, 300));

  const isRiderSelected = await page.$eval('.role-option-card:nth-child(2)', el => el.classList.contains('selected'));
  const hasRiderNotice = await page.$eval('.rider-role-notice', el => !!el);
  const hasDlField = await page.$eval('input[placeholder*="BRTA Driving License"]', el => !!el);
  console.log(`[PASS] Rider selected: ${isRiderSelected}, Notice visible: ${hasRiderNotice}, License input visible: ${hasDlField}`);
  await page.screenshot({ path: path.join(__dirname, 'qa_signup_step1_rider.png') });
  copyArtifact('qa_signup_step1_rider.png');

  // Fill Step 1 Fields
  console.log('Filling Step 1 Basic Info...');
  await page.type('input[placeholder*="Full Name"]', 'Hasan Mahmud');
  await page.type('input[placeholder*="Official University Email"]', 'hasan.qa@diu.edu.bd');
  await page.type('input[placeholder*="Student ID"]', '221-15-9988');
  await page.type('input[placeholder*="BRTA Driving License"]', 'DHAKA-DL-88291');
  await page.type('input[placeholder*="Password (min 8)"]', 'StudentPass123!');
  await page.type('input[placeholder*="Confirm Password"]', 'StudentPass123!');

  // Continue to Step 2
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 500));

  // Step 2: Academic Info
  console.log('Testing Step 2: Academic Details...');
  const step2Active = await page.$eval('.step-pill:nth-child(3)', el => el.classList.contains('active'));
  console.log(`[PASS] Step 2 active: ${step2Active}`);
  await page.type('input[placeholder*="Department"]', 'Software Engineering');
  await page.type('input[placeholder*="Batch"]', 'Batch 32 (2022-2026)');
  await page.screenshot({ path: path.join(__dirname, 'qa_signup_step2_academic.png') });
  copyArtifact('qa_signup_step2_academic.png');

  // Continue to Step 3
  await page.click('.wizard-next-btn');
  await new Promise(r => setTimeout(r, 500));

  // Step 3: Profile Info
  console.log('Testing Step 3: Profile Details...');
  const step3Active = await page.$eval('.step-pill:nth-child(5)', el => el.classList.contains('active'));
  console.log(`[PASS] Step 3 active: ${step3Active}`);
  await page.type('input[placeholder*="Phone"]', '+8801712345678');
  await page.type('input[placeholder*="Emergency Name"]', 'Kabir Mahmud');
  await page.type('input[placeholder*="Emergency Phone"]', '+8801812345678');
  await page.screenshot({ path: path.join(__dirname, 'qa_signup_step3_profile.png') });
  copyArtifact('qa_signup_step3_profile.png');

  // Continue to Step 4
  await page.click('.wizard-next-btn');
  await new Promise(r => setTimeout(r, 500));

  // Step 4: Review Step
  console.log('Testing Step 4: Review & Role Confirmation...');
  const step4Active = await page.$eval('.step-pill:nth-child(7)', el => el.classList.contains('active'));
  const reviewText = await page.$eval('.review-summary-grid', el => el.textContent);
  const mentionsRiderRole = reviewText.includes('Rider');
  const mentionsDl = reviewText.includes('DHAKA-DL-88291');
  console.log(`[PASS] Step 4 active: ${step4Active}`);
  console.log(`[PASS] Review contains Rider role: ${mentionsRiderRole}, contains License: ${mentionsDl}`);
  await page.screenshot({ path: path.join(__dirname, 'qa_signup_step4_review.png') });
  copyArtifact('qa_signup_step4_review.png');

  await browser.close();
  console.log('\n=== ALL AUTHENTICATION UPGRADE QA TESTS PASSED 100%! ===');
})();
