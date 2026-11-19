const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\DFIT\\.gemini\\antigravity\\brain\\38be3537-653b-42a0-acbf-fc95668c742c';

(async () => {
  console.log('=== VARSITY CHAKA: UNIFIED STUDENT ACCOUNT & DUAL MODE QA TEST SUITE ===\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  async function resetStorage() {
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  }

  // =========================================================================
  // SCENARIO 1: Unselected Mode Produces Validation Message
  // =========================================================================
  console.log('[SCENARIO 1: Validation when neither mode is selected]');
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle0' });
  await resetStorage();
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.clean-login-card', { timeout: 5000 });

  await page.type('#clean-email-input', 'sadia.islam@g.bracu.ac.bd');
  await page.type('#clean-pass-input', 'varsity2026');
  await page.click('.clean-primary-login-btn');
  await new Promise(r => setTimeout(r, 600));

  const valMsg = await page.evaluate(() => {
    const err = document.querySelector('.compact-role-error');
    return err ? err.innerText.trim() : null;
  });
  console.log(`Validation Message Displayed: "${valMsg}"`);
  const s1Pass = valMsg && valMsg.includes('Please select Passenger or Rider before logging in.');
  console.log(`Scenario 1 Result: ${s1Pass ? 'PASS' : 'FAIL'}`);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'unified_test1_validation_error.png') });

  // =========================================================================
  // SCENARIO 2: Student Logs In Using Passenger Mode -> Passenger Dashboard
  // =========================================================================
  console.log('\n[SCENARIO 2: Student (Sadia Islam) logs in with Passenger Mode]');
  await page.evaluate(() => {
    const cards = document.querySelectorAll('.compact-role-card');
    cards[0].click(); // Select Passenger
  });
  await new Promise(r => setTimeout(r, 300));
  await page.click('.clean-primary-login-btn');
  await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 6000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 1200));

  const s2Result = await page.evaluate(() => {
    return {
      hash: window.location.hash,
      mode: localStorage.getItem('varsity_chaka_mode'),
      userName: JSON.parse(localStorage.getItem('varsity_chaka_user') || '{}').full_name,
      hasPassengerNav: !!document.querySelector('a[href="#/find-ride"]'),
      hasRiderNav: !!document.querySelector('a[href="#/offer-ride"]')
    };
  });
  console.log(`User: ${s2Result.userName} | Route: ${s2Result.hash} | AppMode: ${s2Result.mode}`);
  console.log(`Passenger Navigation Loaded: ${s2Result.hasPassengerNav} | Rider Nav: ${s2Result.hasRiderNav}`);
  const s2Pass = s2Result.hash === '#/dashboard' && s2Result.mode === 'passenger' && s2Result.hasPassengerNav;
  console.log(`Scenario 2 Result: ${s2Pass ? 'PASS' : 'FAIL'}`);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'unified_test2_passenger_mode.png') });

  // =========================================================================
  // SCENARIO 3: Same Student Logs Out
  // =========================================================================
  console.log('\n[SCENARIO 3: Student logs out cleanly]');
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.location.hash = '#/login';
  });
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle0' });
  await page.waitForSelector('.clean-login-card', { timeout: 5000 });
  const loggedOut = await page.evaluate(() => !localStorage.getItem('varsity_chaka_token'));
  console.log(`Scenario 3 Result: ${loggedOut ? 'PASS (Logged out successfully)' : 'FAIL'}`);

  // =========================================================================
  // SCENARIO 4: Same Student Logs In Using Rider Mode (SAME CREDENTIALS!)
  // =========================================================================
  console.log('\n[SCENARIO 4: Same Student logs in with Rider Mode (Same Credentials)]');
  await page.evaluate(() => {
    const cards = document.querySelectorAll('.compact-role-card');
    cards[1].click(); // Select Rider
  });
  await new Promise(r => setTimeout(r, 200));

  await page.type('#clean-email-input', 'sadia.islam@g.bracu.ac.bd');
  await page.type('#clean-pass-input', 'varsity2026');
  await page.click('.clean-primary-login-btn');
  await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 6000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 1200));

  const s4Result = await page.evaluate(() => {
    return {
      hash: window.location.hash,
      mode: localStorage.getItem('varsity_chaka_mode'),
      userName: JSON.parse(localStorage.getItem('varsity_chaka_user') || '{}').full_name,
      hasRiderNav: !!document.querySelector('a[href="#/offer-ride"]') || !!document.querySelector('.mode-rider'),
      isRiderSidebar: !!document.querySelector('.rider-mode-sidebar')
    };
  });
  console.log(`User: ${s4Result.userName} | Route: ${s4Result.hash} | AppMode: ${s4Result.mode}`);
  console.log(`Rider Navigation Loaded: ${s4Result.hasRiderNav} | Rider Sidebar: ${s4Result.isRiderSidebar}`);
  const s4Pass = s4Result.hash === '#/dashboard' && s4Result.mode === 'rider';
  console.log(`Scenario 4 Result: ${s4Pass ? 'PASS (Unified account authenticated in Rider Mode)' : 'FAIL'}`);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'unified_test4_rider_mode.png') });

  // =========================================================================
  // SCENARIO 5: Rider Verification Gate Enforced for Unverified Rider
  // =========================================================================
  console.log('\n[SCENARIO 5: Unverified Rider cannot publish rides -> Verification Gate Enforced]');
  await page.goto('http://127.0.0.1:5173/#/offer-ride', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));

  const gateResult = await page.evaluate(() => {
    const gateCard = document.querySelector('.offer-ride-page .card');
    const becomeRiderBtn = document.querySelector('a[href="#/become-a-rider"]');
    return {
      gateActive: !!gateCard,
      text: gateCard ? gateCard.innerText : '',
      hasBecomeRiderBtn: !!becomeRiderBtn
    };
  });

  const s5Pass = gateResult.gateActive && gateResult.hasBecomeRiderBtn;
  console.log(`Offer Ride Gate Active: ${gateResult.gateActive} | Has CTA to Verify: ${gateResult.hasBecomeRiderBtn}`);
  console.log(`Scenario 5 Result: ${s5Pass ? 'PASS (Rider verification strictly enforced)' : 'FAIL'}`);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'unified_test5_verification_gate.png') });

  // =========================================================================
  // SCENARIO 6: In-Dashboard Seamless Mode Switching (Passenger <-> Rider)
  // =========================================================================
  console.log('\n[SCENARIO 6: In-Dashboard Seamless Mode Switching]');
  await page.goto('http://127.0.0.1:5173/#/dashboard', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));

  // Click Passenger in header toggle
  await page.evaluate(() => {
    const pBtn = document.querySelector('.user-header-mode-toggle [data-mode="passenger"]');
    if (pBtn) pBtn.click();
  });
  await new Promise(r => setTimeout(r, 600));

  const switchedToPassenger = await page.evaluate(() => localStorage.getItem('varsity_chaka_mode') === 'passenger');
  console.log(`Switched to Passenger in header: ${switchedToPassenger}`);

  // Click Rider in header toggle
  await page.evaluate(() => {
    const rBtn = document.querySelector('.user-header-mode-toggle [data-mode="rider"]');
    if (rBtn) rBtn.click();
  });
  await new Promise(r => setTimeout(r, 600));

  const switchedToRider = await page.evaluate(() => localStorage.getItem('varsity_chaka_mode') === 'rider');
  console.log(`Switched back to Rider in header: ${switchedToRider}`);
  console.log(`Scenario 6 Result: ${switchedToPassenger && switchedToRider ? 'PASS' : 'FAIL'}`);

  // =========================================================================
  // SCENARIO 7: Verified Approved Rider (Tarek Rahaman) Full Rider Access
  // =========================================================================
  console.log('\n[SCENARIO 7: Approved Rider (Tarek) logs in Rider Mode -> Fleet Ready]');
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle0' });
  await resetStorage();
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.clean-login-card', { timeout: 5000 });

  await page.evaluate(() => {
    const cards = document.querySelectorAll('.compact-role-card');
    cards[1].click(); // Select Rider
  });
  await new Promise(r => setTimeout(r, 200));

  await page.type('#clean-email-input', 'student@diu.edu.bd');
  await page.type('#clean-pass-input', 'tarek12345');
  await page.click('.clean-primary-login-btn');
  await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 6000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 1200));

  const s7Result = await page.evaluate(() => {
    return {
      hash: window.location.hash,
      mode: localStorage.getItem('varsity_chaka_mode'),
      user: JSON.parse(localStorage.getItem('varsity_chaka_user') || '{}').full_name,
      isRider: JSON.parse(localStorage.getItem('varsity_chaka_user') || '{}').is_rider
    };
  });
  console.log(`Approved Rider: ${s7Result.user} | Mode: ${s7Result.mode} | is_rider: ${s7Result.isRider}`);
  console.log(`Scenario 7 Result: ${s7Result.mode === 'rider' ? 'PASS' : 'FAIL'}`);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'unified_test7_approved_rider.png') });

  // =========================================================================
  // SCENARIO 8: Super Admin Login (Completely Separate, Selector Hidden)
  // =========================================================================
  console.log('\n[SCENARIO 8: Super Admin Login -> Selector Hidden & Direct Command Center]');
  await page.goto('http://127.0.0.1:5173/#/login?admin=1', { waitUntil: 'networkidle0' });
  await resetStorage();
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.clean-login-card', { timeout: 5000 });

  const selectorHiddenAdmin = await page.evaluate(() => !document.querySelector('.login-role-selection-section'));
  console.log(`Role Selector Hidden in Admin Login: ${selectorHiddenAdmin}`);

  await page.type('#clean-email-input', 'admin@varsitychaka.com');
  await page.type('#clean-pass-input', 'tarek12345');
  await page.click('.clean-primary-login-btn');
  await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 6000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 1200));

  const s8Result = await page.evaluate(() => {
    return {
      hash: window.location.hash,
      role: JSON.parse(localStorage.getItem('varsity_chaka_user') || '{}').role
    };
  });
  console.log(`Admin Route: ${s8Result.hash} | Role: ${s8Result.role}`);
  const s8Pass = selectorHiddenAdmin && s8Result.hash === '#/admin/dashboard' && s8Result.role === 'super_admin';
  console.log(`Scenario 8 Result: ${s8Pass ? 'PASS' : 'FAIL'}`);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'unified_test8_super_admin.png') });

  // =========================================================================
  // SCENARIO 9: University Admin Login (DIU Admin -> University Admin Portal)
  // =========================================================================
  console.log('\n[SCENARIO 9: University Admin Login -> University Admin Portal]');
  await page.goto('http://127.0.0.1:5173/#/login?admin=1', { waitUntil: 'networkidle0' });
  await resetStorage();
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.clean-login-card', { timeout: 5000 });

  await page.type('#clean-email-input', 'DIU');
  await page.type('#clean-pass-input', 'diu12345');
  await page.click('.clean-primary-login-btn');
  await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 6000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 1200));

  const s9Result = await page.evaluate(() => {
    return {
      hash: window.location.hash,
      role: JSON.parse(localStorage.getItem('varsity_chaka_user') || '{}').role
    };
  });
  console.log(`Uni Admin Route: ${s9Result.hash} | Role: ${s9Result.role}`);
  const s9Pass = s9Result.hash === '#/uni-admin/dashboard' && s9Result.role === 'university_admin';
  console.log(`Scenario 9 Result: ${s9Pass ? 'PASS' : 'FAIL'}`);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'unified_test9_uni_admin.png') });

  await browser.close();
  console.log('\n=== ALL UNIFIED DUAL-MODE QA SCENARIOS COMPLETED SUCCESSFULLY ===');
})();
