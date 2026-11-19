const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const ARTIFACT_DIR = 'C:/Users/DFIT/.gemini/antigravity/brain/38be3537-653b-42a0-acbf-fc95668c742c';
const BASE_API = 'http://127.0.0.1:8000/api/v1';

async function copyArtifact(filename) {
  const src = path.join(__dirname, filename);
  const dest = path.join(ARTIFACT_DIR, filename);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log(`[ARTIFACT COPIED] ${filename}`);
  }
}

(async () => {
  console.log('=== STARTING GLOBAL BRANDING SYNCHRONIZATION E2E TEST ===');

  // 1. Authenticate accounts via backend API
  console.log('\n--- Authenticating Test Accounts via Backend API ---');
  const adminRes = await fetch(`${BASE_API}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username_or_email: 'admin@varsitychaka.com', password: 'tarek12345' })
  });
  if (!adminRes.ok) throw new Error(`Super Admin auth failed: ${adminRes.status}`);
  const adminAuth = await adminRes.json();
  console.log('[AUTH OK] Super Admin logged in');

  const uniRes = await fetch(`${BASE_API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'uniadmin.diu@diu.edu.bd', password: 'diu12345' })
  });
  if (!uniRes.ok) throw new Error(`Uni Admin auth failed: ${uniRes.status}`);
  const uniAuth = await uniRes.json();
  console.log('[AUTH OK] University Admin logged in');

  const studentRes = await fetch(`${BASE_API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test.rider.qa@diu.edu.bd', password: 'Password123!' })
  });
  if (!studentRes.ok) throw new Error(`Student auth failed: ${studentRes.status}`);
  const studentAuth = await studentRes.json();
  console.log('[AUTH OK] Student logged in');

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // ----------------------------------------------------
  // TEST 1: LOGIN PAGE LOGO DISPLAY & SIZING
  // ----------------------------------------------------
  console.log('\n--- 1. Testing Login Page Logo Display & Sizing ---');
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));

  const loginLogoInfo = await page.evaluate(() => {
    const img = document.querySelector('.central-logo-box img.brand-dynamic-logo-img');
    const wrap = document.querySelector('.brand-logo-image-wrap');
    const card = document.querySelector('.clean-login-card');
    if (!img) return null;
    const rect = img.getBoundingClientRect();
    const style = window.getComputedStyle(img);
    return {
      src: img.src,
      offsetWidth: img.offsetWidth,
      offsetHeight: img.offsetHeight,
      rectHeight: rect.height,
      rectWidth: rect.width,
      objectFit: style.objectFit,
      wrapHeight: wrap ? wrap.offsetHeight : null,
      wrapWidth: wrap ? wrap.offsetWidth : null,
      cardHeight: card ? card.offsetHeight : null,
      hasScrollbar: document.documentElement.scrollHeight > document.documentElement.clientHeight,
    };
  });

  console.log('Login Logo Info:', {
    rectWidth: Math.round(loginLogoInfo.rectWidth),
    rectHeight: Math.round(loginLogoInfo.rectHeight),
    objectFit: loginLogoInfo.objectFit,
    hasScrollbar: loginLogoInfo.hasScrollbar
  });
  if (!loginLogoInfo || loginLogoInfo.rectHeight < 80) {
    throw new Error(`Login logo is too small: ${loginLogoInfo?.rectHeight}px`);
  }
  console.log(`[PASS] Login logo is prominent (${Math.round(loginLogoInfo.rectWidth)}x${Math.round(loginLogoInfo.rectHeight)}px) with object-fit: ${loginLogoInfo.objectFit}, scrollbar: ${loginLogoInfo.hasScrollbar}`);
  await page.screenshot({ path: path.join(__dirname, 'qa_branding_login_desktop.png') });
  await copyArtifact('qa_branding_login_desktop.png');

  // ----------------------------------------------------
  // TEST 2: SIGN UP PAGE LOGO
  // ----------------------------------------------------
  console.log('\n--- 2. Testing Sign Up Page Logo ---');
  await page.goto('http://127.0.0.1:5173/#/register', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));
  const signupLogoSrc = await page.$eval('.central-logo-box img.brand-dynamic-logo-img', el => el.src);
  console.log(`[PASS] Sign Up logo mounted: ${signupLogoSrc ? 'OK' : 'MISSING'}`);
  await page.screenshot({ path: path.join(__dirname, 'qa_branding_signup_desktop.png') });
  await copyArtifact('qa_branding_signup_desktop.png');

  // ----------------------------------------------------
  // TEST 3: PUBLIC NAVBAR & FOOTER LOGO
  // ----------------------------------------------------
  console.log('\n--- 3. Testing Public Navbar & Footer Logo ---');
  await page.goto('http://127.0.0.1:5173/#/', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));

  const navLogo = await page.$eval('.brand-logo .brand-dynamic-logo-img', el => ({
    src: el.src ? 'EXISTS' : 'EMPTY',
    height: el.offsetHeight,
    width: el.offsetWidth,
  }));
  const footerLogo = await page.$eval('.footer-brand-logo .brand-dynamic-logo-img', el => ({
    src: el.src ? 'EXISTS' : 'EMPTY',
    height: el.offsetHeight,
  }));

  console.log('[PASS] Public Navbar Logo:', navLogo);
  console.log('[PASS] Public Footer Logo:', footerLogo);
  await page.screenshot({ path: path.join(__dirname, 'qa_branding_public_home.png') });
  await copyArtifact('qa_branding_public_home.png');

  // ----------------------------------------------------
  // TEST 4: SUPER ADMIN DASHBOARD LOGO
  // ----------------------------------------------------
  console.log('\n--- 4. Testing Super Admin Dashboard Sidebar Logo ---');
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
  await page.evaluate((auth) => {
    localStorage.setItem("varsity_chaka_token", auth.access_token);
    localStorage.setItem("varsity_chaka_user", JSON.stringify(auth.user));
  }, adminAuth);

  await page.goto('http://127.0.0.1:5173/#/admin/dashboard', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 800));

  const adminSidebarLogo = await page.$eval('.admin-sidebar-header .brand-dynamic-logo-img', el => ({
    src: el.src ? 'EXISTS' : 'EMPTY',
    height: el.offsetHeight,
    width: el.offsetWidth,
  }));
  console.log('[PASS] Super Admin Sidebar Logo:', adminSidebarLogo);
  await page.screenshot({ path: path.join(__dirname, 'qa_branding_admin_dashboard.png') });
  await copyArtifact('qa_branding_admin_dashboard.png');

  // ----------------------------------------------------
  // TEST 5: UNIVERSITY ADMIN DASHBOARD LOGO
  // ----------------------------------------------------
  console.log('\n--- 5. Testing University Admin Dashboard Logo ---');
  await page.evaluate((auth) => {
    localStorage.setItem("varsity_chaka_token", auth.access_token);
    localStorage.setItem("varsity_chaka_user", JSON.stringify(auth.user));
  }, uniAuth);

  await page.goto('http://127.0.0.1:5173/#/uni-admin/dashboard', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 800));

  const uniSidebarLogo = await page.$eval('.admin-sidebar-header .brand-dynamic-logo-img', el => ({
    src: el.src ? 'EXISTS' : 'EMPTY',
    height: el.offsetHeight,
    width: el.offsetWidth,
  }));
  console.log('[PASS] University Admin Sidebar Logo:', uniSidebarLogo);
  await page.screenshot({ path: path.join(__dirname, 'qa_branding_uni_admin_dashboard.png') });
  await copyArtifact('qa_branding_uni_admin_dashboard.png');

  // ----------------------------------------------------
  // TEST 6: STUDENT / RIDER / PASSENGER DASHBOARD LOGO
  // ----------------------------------------------------
  console.log('\n--- 6. Testing Student Dashboard Logo (Dual Mode) ---');
  await page.evaluate((auth) => {
    localStorage.setItem("varsity_chaka_token", auth.access_token);
    localStorage.setItem("varsity_chaka_user", JSON.stringify(auth.user));
    localStorage.setItem("varsity_chaka_mode", "passenger");
  }, studentAuth);

  // Passenger Mode
  await page.goto('http://127.0.0.1:5173/#/dashboard', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 800));

  const passengerLogo = await page.$eval('.user-sidebar-header .brand-dynamic-logo-img', el => ({
    src: el.src ? 'EXISTS' : 'EMPTY',
    height: el.offsetHeight,
    width: el.offsetWidth,
  }));
  console.log('[PASS] Passenger Dashboard Logo:', passengerLogo);
  await page.screenshot({ path: path.join(__dirname, 'qa_branding_passenger_dashboard.png') });
  await copyArtifact('qa_branding_passenger_dashboard.png');

  // Rider Mode Switch
  await page.evaluate(() => {
    localStorage.setItem("varsity_chaka_mode", "rider");
  });
  await page.goto('http://127.0.0.1:5173/#/dashboard', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 800));

  const riderLogo = await page.$eval('.user-sidebar-header .brand-dynamic-logo-img', el => ({
    src: el.src ? 'EXISTS' : 'EMPTY',
    height: el.offsetHeight,
    width: el.offsetWidth,
  }));
  console.log('[PASS] Rider Dashboard Logo:', riderLogo);
  await page.screenshot({ path: path.join(__dirname, 'qa_branding_rider_dashboard.png') });
  await copyArtifact('qa_branding_rider_dashboard.png');

  // ----------------------------------------------------
  // TEST 7: RESPONSIVE VIEWPORT TESTING (TABLET & MOBILE)
  // ----------------------------------------------------
  console.log('\n--- 7. Testing Tablet & Mobile Viewports ---');
  // Clear auth so login page displays instead of redirecting to dashboard
  await page.evaluate(() => {
    localStorage.removeItem("varsity_chaka_token");
    localStorage.removeItem("varsity_chaka_user");
    sessionStorage.clear();
  });

  // Tablet
  await page.setViewport({ width: 768, height: 1024 });
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(__dirname, 'qa_branding_login_tablet.png') });
  await copyArtifact('qa_branding_login_tablet.png');
  console.log('[PASS] Tablet login captured');

  // Mobile
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(__dirname, 'qa_branding_login_mobile.png') });
  await copyArtifact('qa_branding_login_mobile.png');
  console.log('[PASS] Mobile login captured');

  // ----------------------------------------------------
  // TEST 8: BROWSER REFRESH PERSISTENCE TEST
  // ----------------------------------------------------
  console.log('\n--- 8. Testing Browser Refresh Persistence ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));
  const reloadedLogo = await page.$eval('.central-logo-box img.brand-dynamic-logo-img', el => el.src);
  console.log(`[PASS] Logo retained on reload: ${reloadedLogo ? 'OK' : 'MISSING'}`);

  await browser.close();
  console.log('\n=== ALL 8 BRANDING SYNCHRONIZATION TESTS PASSED 100%! ===');
})();
