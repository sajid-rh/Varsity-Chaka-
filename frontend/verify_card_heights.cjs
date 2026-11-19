const puppeteer = require('./node_modules/puppeteer-core');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = path.resolve('C:/Users/DFIT/.gemini/antigravity/brain/38be3537-653b-42a0-acbf-fc95668c742c');

const VIEWPORTS = [
  { name: 'desktop_1440x900', width: 1440, height: 900, type: 'Desktop' },
  { name: 'laptop_1366x768', width: 1366, height: 768, type: 'Laptop' },
  { name: 'compact_laptop_1366x650', width: 1366, height: 650, type: 'Compact Laptop' },
  { name: 'tablet_768x1024', width: 768, height: 1024, type: 'Tablet' },
  { name: 'mobile_390x844', width: 390, height: 844, type: 'Mobile' },
  { name: 'small_mobile_360x740', width: 360, height: 740, type: 'Small Mobile' },
  { name: 'large_mobile_430x932', width: 430, height: 932, type: 'Large Mobile' },
];

(async () => {
  console.log('=== VARSITY CHAKA: AUTH CARD DIMENSIONS & LOGO QA VERIFICATION ===\n');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const results = [];

  for (const vp of VIEWPORTS) {
    await page.setViewport({ width: vp.width, height: vp.height });

    // 1. LOGIN PAGE
    await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle0' });
    await page.waitForSelector('.clean-login-card', { timeout: 5000 });
    await new Promise(r => setTimeout(r, 300));

    const loginData = await page.evaluate(() => {
      const card = document.querySelector('.clean-login-card');
      const cardRect = card.getBoundingClientRect();
      const logoImg = document.querySelector('.brand-dynamic-logo-img') || document.querySelector('.central-logo-box svg') || document.querySelector('.central-logo-box img');
      const logoRect = logoImg ? logoImg.getBoundingClientRect() : null;

      const bodyScrollHeight = document.documentElement.scrollHeight;
      const windowHeight = window.innerHeight;
      const hasPageScroll = bodyScrollHeight > windowHeight;

      return {
        cardWidth: Math.round(cardRect.width * 10) / 10,
        cardHeight: Math.round(cardRect.height * 10) / 10,
        logoWidth: logoRect ? Math.round(logoRect.width * 10) / 10 : null,
        logoHeight: logoRect ? Math.round(logoRect.height * 10) / 10 : null,
        hasPageScroll,
        bodyScrollHeight,
        windowHeight
      };
    });

    const loginScreenshotName = `cardqa_login_${vp.name}.png`;
    await page.screenshot({ path: path.join(ARTIFACT_DIR, loginScreenshotName) });

    // 2. SIGN UP PAGE (STEP 1)
    await page.goto('http://127.0.0.1:5173/#/register', { waitUntil: 'networkidle0' });
    await page.waitForSelector('.clean-login-card', { timeout: 5000 });
    await new Promise(r => setTimeout(r, 300));

    const signupData = await page.evaluate(() => {
      const card = document.querySelector('.clean-login-card');
      const cardRect = card.getBoundingClientRect();
      const scrollBody = document.querySelector('.wizard-scrollable-body');
      const footer = document.querySelector('.wizard-fixed-footer');

      const bodyScrollHeight = document.documentElement.scrollHeight;
      const windowHeight = window.innerHeight;
      const hasPageScroll = bodyScrollHeight > windowHeight;

      return {
        cardWidth: Math.round(cardRect.width * 10) / 10,
        cardHeight: Math.round(cardRect.height * 10) / 10,
        hasScrollBody: !!scrollBody,
        scrollBodyOverflow: scrollBody ? scrollBody.scrollHeight > scrollBody.clientHeight : false,
        hasFooter: !!footer,
        hasPageScroll,
        bodyScrollHeight,
        windowHeight
      };
    });

    const signupScreenshotName = `cardqa_signup_step1_${vp.name}.png`;
    await page.screenshot({ path: path.join(ARTIFACT_DIR, signupScreenshotName) });

    const heightMatch = Math.abs(loginData.cardHeight - signupData.cardHeight) <= 1.0;
    const widthMatch = Math.abs(loginData.cardWidth - signupData.cardWidth) <= 1.0;

    const row = {
      viewport: `${vp.type} (${vp.width}×${vp.height})`,
      loginWidth: loginData.cardWidth,
      loginHeight: loginData.cardHeight,
      signupWidth: signupData.cardWidth,
      signupHeight: signupData.cardHeight,
      heightMatch,
      widthMatch,
      logoWidth: loginData.logoWidth,
      logoHeight: loginData.logoHeight,
      loginPageScroll: loginData.hasPageScroll,
      signupPageScroll: signupData.hasPageScroll,
      loginShot: loginScreenshotName,
      signupShot: signupScreenshotName
    };

    results.push(row);
    console.log(`[${vp.type}] Login: ${loginData.cardWidth}×${loginData.cardHeight}px | Sign Up: ${signupData.cardWidth}×${signupData.cardHeight}px | Height Match: ${heightMatch ? 'PASS' : 'FAIL'} | Page Scroll: ${signupData.hasPageScroll ? 'YES (UNWANTED)' : 'NO (CLEAN)'}`);
  }

  // 3. STEP 2, 3, 4 VERIFICATION (Desktop 1440x900)
  console.log('\n--- Verifying All 4 Wizard Steps on Desktop (1440x900) ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:5173/#/register', { waitUntil: 'networkidle0' });

  // Fill Step 1 to advance
  await page.type('input[placeholder="Full Name (Official ID)"]', 'Tarek Rahman');
  await page.type('input[placeholder="Official University Email (.edu.bd)"]', 'tarek@diu.edu.bd');
  await page.type('input[placeholder="Password (min 8)"]', 'Tarek@12345');
  await page.type('input[placeholder="Confirm Password"]', 'Tarek@12345');
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 400));

  // Step 2 measurements & shot
  const step2Box = await page.evaluate(() => {
    const card = document.querySelector('.clean-login-card');
    const r = card.getBoundingClientRect();
    return { width: Math.round(r.width * 10) / 10, height: Math.round(r.height * 10) / 10 };
  });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'cardqa_signup_step2_desktop.png') });
  console.log(`Step 2 Dimensions: ${step2Box.width}×${step2Box.height}px`);

  // Fill Step 2
  await page.select('select.clean-select-input', '1');
  await page.type('input[placeholder*="Department"]', 'Computer Science and Engineering');
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 400));

  // Step 3 measurements & shot
  const step3Box = await page.evaluate(() => {
    const card = document.querySelector('.clean-login-card');
    const r = card.getBoundingClientRect();
    return { width: Math.round(r.width * 10) / 10, height: Math.round(r.height * 10) / 10 };
  });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'cardqa_signup_step3_desktop.png') });
  console.log(`Step 3 Dimensions: ${step3Box.width}×${step3Box.height}px`);

  // Advance Step 3 (skip)
  await page.click('.wizard-skip-btn');
  await new Promise(r => setTimeout(r, 400));

  // Step 4 measurements & shot
  const step4Box = await page.evaluate(() => {
    const card = document.querySelector('.clean-login-card');
    const r = card.getBoundingClientRect();
    return { width: Math.round(r.width * 10) / 10, height: Math.round(r.height * 10) / 10 };
  });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'cardqa_signup_step4_desktop.png') });
  console.log(`Step 4 Dimensions: ${step4Box.width}×${step4Box.height}px`);

  await browser.close();

  console.log('\n=== SUMMARY MATRIX ===');
  console.table(results.map(r => ({
    Viewport: r.viewport,
    'Login (WxH)': `${r.loginWidth}×${r.loginHeight}`,
    'Sign Up (WxH)': `${r.signupWidth}×${r.signupHeight}`,
    'Height Match': r.heightMatch ? 'PASS' : 'FAIL',
    'Width Match': r.widthMatch ? 'PASS' : 'FAIL',
    'Desktop No-Scroll': !r.signupPageScroll ? 'PASS' : 'FAIL',
    'Logo Width': `${r.logoWidth}px`
  })));

  const allPassed = results.every(r => r.heightMatch && r.widthMatch && !r.signupPageScroll);
  console.log(`\nOVERALL VERIFICATION: ${allPassed ? '100% PASSED' : 'FAILED'}`);
})();
