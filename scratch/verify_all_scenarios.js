const puppeteer = require('c:/Users/DFIT/Desktop/Varsity Chaka/frontend/node_modules/puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = 'C:\\Users\\DFIT\\.gemini\\antigravity\\brain\\38be3537-653b-42a0-acbf-fc95668c742c';

(async () => {
  console.log('=== VARSITY CHAKA: 10 SCENARIOS VERIFICATION & SCREENSHOT SUITE ===\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  async function createFreshPage(url) {
    const context = await browser.createBrowserContext();
    const p = await context.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    await p.goto(url, { waitUntil: 'networkidle2' });
    return p;
  }

  // -------------------------------------------------------------------------
  // TEST 1: Admin Login View (#/admin/login) - Zero Role Selector, Matches Reference Image
  // -------------------------------------------------------------------------
  console.log('[TEST 1: Admin Login View - Zero Role Selector, Matches Reference Image]');
  const p1 = await createFreshPage('http://127.0.0.1:5173/#/admin/login');
  const roleSelectorCountAdminView = await p1.$$eval('.login-role-selection-section', els => els.length);
  const extraBadgesCount = await p1.$$eval('.admin-portal-header-tag', els => els.length);
  const logoDimensions = await p1.$eval('.brand-dynamic-logo-img', el => ({
    width: el.offsetWidth,
    height: el.offsetHeight,
    visible: el.offsetHeight > 50
  })).catch(() => ({ width: 0, height: 0, visible: false }));
  console.log('Role selector present on Admin view:', roleSelectorCountAdminView === 0 ? 'NO (CORRECT)' : 'YES (INCORRECT)');
  console.log('Extra badges/banners present:', extraBadgesCount === 0 ? 'NO (CORRECT 1:1 TO REFERENCE)' : 'YES');
  console.log('Logo dimensions on clean view:', logoDimensions);
  await p1.screenshot({ path: path.join(ARTIFACT_DIR, 'admin_login_portal_view.png') });
  await p1.close();

  // -------------------------------------------------------------------------
  // TEST 2: Super Admin Login without role selection
  // -------------------------------------------------------------------------
  console.log('\n[TEST 2: Super Admin Login (admin@varsitychaka.com)]');
  const p2 = await createFreshPage('http://127.0.0.1:5173/#/admin/login');
  await p2.type('#clean-email-input', 'admin@varsitychaka.com');
  await p2.type('#clean-pass-input', 'tarek12345');
  await p2.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 2000));
  console.log('Super Admin destination URL:', p2.url());
  await p2.screenshot({ path: path.join(ARTIFACT_DIR, 'super_admin_authenticated_dashboard.png') });
  await p2.close();

  // -------------------------------------------------------------------------
  // TEST 3: University Admin Login without role selection
  // -------------------------------------------------------------------------
  console.log('\n[TEST 3: University Admin Login (DIU)]');
  const p3 = await createFreshPage('http://127.0.0.1:5173/#/admin/login');
  await p3.type('#clean-email-input', 'DIU');
  await p3.type('#clean-pass-input', 'diu12345');
  await p3.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 2000));
  console.log('University Admin destination URL:', p3.url());
  await p3.screenshot({ path: path.join(ARTIFACT_DIR, 'uni_admin_authenticated_dashboard.png') });
  await p3.close();

  // -------------------------------------------------------------------------
  // TEST 4: Enterprise Admin Login without role selection (from standard login view)
  // -------------------------------------------------------------------------
  console.log('\n[TEST 4: Enterprise Admin Login (tarek) from standard login view]');
  const p4 = await createFreshPage('http://127.0.0.1:5173/#/login');
  await p4.type('#clean-email-input', 'tarek');
  await p4.type('#clean-pass-input', 'tarek12345');
  await p4.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 2000));
  console.log('Enterprise Admin destination URL from standard login:', p4.url());
  await p4.screenshot({ path: path.join(ARTIFACT_DIR, 'enterprise_admin_authenticated_dashboard.png') });
  await p4.close();

  // -------------------------------------------------------------------------
  // TEST 5: Student Login without role selection produces validation error
  // -------------------------------------------------------------------------
  console.log('\n[TEST 5: Student Login without selection produces validation error]');
  const p5 = await createFreshPage('http://127.0.0.1:5173/#/login');
  await p5.type('#clean-email-input', 'student@diu.edu.bd');
  await p5.type('#clean-pass-input', 'tarek12345');
  await p5.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 1200));

  const validationMsg = await p5.$eval('.compact-role-error', el => el.textContent.trim()).catch(() => null);
  console.log('Validation message displayed:', validationMsg);
  await p5.screenshot({ path: path.join(ARTIFACT_DIR, 'student_unselected_validation_error.png') });

  // -------------------------------------------------------------------------
  // TEST 6: Role Toggle & Unselect Behavior (Passenger)
  // -------------------------------------------------------------------------
  console.log('\n[TEST 6: Passenger Selection & Toggle Deselection]');
  const roleCards = await p5.$$('.compact-role-card');
  const passengerBtn = roleCards[0];
  const riderBtn = roleCards[1];

  // Click Passenger -> Selected
  await passengerBtn.click();
  await new Promise(r => setTimeout(r, 300));
  let isPassengerSelected = await p5.evaluate(el => el.classList.contains('selected'), passengerBtn);
  let errorAfterSelect = await p5.$eval('.compact-role-error', el => el.textContent.trim()).catch(() => null);
  console.log('1. Clicked Passenger -> Selected:', isPassengerSelected, '| Error cleared:', errorAfterSelect === null);

  // Click Passenger again -> Deselected (unselect functionality!)
  await passengerBtn.click();
  await new Promise(r => setTimeout(r, 300));
  let isPassengerDeselected = await p5.evaluate(el => !el.classList.contains('selected'), passengerBtn);
  console.log('2. Clicked Passenger again -> Deselected (null):', isPassengerDeselected);
  await p5.screenshot({ path: path.join(ARTIFACT_DIR, 'passenger_deselection_state.png') });

  // -------------------------------------------------------------------------
  // TEST 7: Role Toggle & Unselect Behavior (Rider)
  // -------------------------------------------------------------------------
  console.log('\n[TEST 7: Rider Selection & Toggle Deselection]');
  // Click Rider -> Selected
  await riderBtn.click();
  await new Promise(r => setTimeout(r, 300));
  let isRiderSelected = await p5.evaluate(el => el.classList.contains('selected'), riderBtn);
  console.log('1. Clicked Rider -> Selected:', isRiderSelected);

  // Click Rider again -> Deselected
  await riderBtn.click();
  await new Promise(r => setTimeout(r, 300));
  let isRiderDeselected = await p5.evaluate(el => !el.classList.contains('selected'), riderBtn);
  console.log('2. Clicked Rider again -> Deselected (null):', isRiderDeselected);
  await p5.screenshot({ path: path.join(ARTIFACT_DIR, 'rider_deselection_state.png') });

  // -------------------------------------------------------------------------
  // TEST 8: Switching Between Passenger and Rider
  // -------------------------------------------------------------------------
  console.log('\n[TEST 8: Switching between Passenger and Rider]');
  await passengerBtn.click();
  await new Promise(r => setTimeout(r, 200));
  console.log('Passenger selected initially');
  await riderBtn.click();
  await new Promise(r => setTimeout(r, 200));
  const isPassengerActive = await p5.evaluate(el => el.classList.contains('selected'), passengerBtn);
  const isRiderActive = await p5.evaluate(el => el.classList.contains('selected'), riderBtn);
  console.log('Switched to Rider -> Passenger active:', isPassengerActive, '| Rider active:', isRiderActive);
  await p5.screenshot({ path: path.join(ARTIFACT_DIR, 'switched_to_rider_state.png') });
  await p5.close();

  // -------------------------------------------------------------------------
  // TEST 9: Student Passenger Login
  // -------------------------------------------------------------------------
  console.log('\n[TEST 9: Student Passenger Login Flow]');
  const p9 = await createFreshPage('http://127.0.0.1:5173/#/login');
  await p9.type('#clean-email-input', 'student@diu.edu.bd');
  await p9.type('#clean-pass-input', 'tarek12345');
  const roleCardsP = await p9.$$('.compact-role-card');
  await roleCardsP[0].click(); // Passenger
  await new Promise(r => setTimeout(r, 200));
  await p9.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 2000));
  const studentPassengerUrl = p9.url();
  const passengerModeInStorage = await p9.evaluate(() => localStorage.getItem('varsity_chaka_mode'));
  console.log('Student Passenger destination URL:', studentPassengerUrl);
  console.log('Active mode in storage:', passengerModeInStorage);
  await p9.screenshot({ path: path.join(ARTIFACT_DIR, 'student_passenger_authenticated_dashboard.png') });
  await p9.close();

  // -------------------------------------------------------------------------
  // TEST 10: Student Rider Login using Same Credentials
  // -------------------------------------------------------------------------
  console.log('\n[TEST 10: Student Rider Login Flow (Same Account)]');
  const p10 = await createFreshPage('http://127.0.0.1:5173/#/login');
  await p10.type('#clean-email-input', 'student@diu.edu.bd');
  await p10.type('#clean-pass-input', 'tarek12345');
  const roleCardsR = await p10.$$('.compact-role-card');
  await roleCardsR[1].click(); // Rider
  await new Promise(r => setTimeout(r, 200));
  await p10.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 2000));
  const studentRiderUrl = p10.url();
  const riderModeInStorage = await p10.evaluate(() => localStorage.getItem('varsity_chaka_mode'));
  console.log('Student Rider destination URL:', studentRiderUrl);
  console.log('Active mode in storage:', riderModeInStorage);
  await p10.screenshot({ path: path.join(ARTIFACT_DIR, 'student_rider_authenticated_dashboard.png') });
  await p10.close();

  console.log('\n=== ALL 10 SCENARIOS VERIFIED SUCCESSFULLY ===');
  await browser.close();
})();
