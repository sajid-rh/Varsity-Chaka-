const puppeteer = require('puppeteer-core');
const path = require('path');

const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  
  // Set Desktop Viewport
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));

  // 1. Capture Login Desktop
  await page.screenshot({ path: path.join(__dirname, 'qa_desktop_login.png') });
  console.log('Captured qa_desktop_login.png');

  // Measure Login Card Height
  const loginCardDimensions = await page.evaluate(() => {
    const card = document.querySelector('.auth-glass-card');
    if (!card) return null;
    const r = card.getBoundingClientRect();
    return { width: r.width, height: r.height };
  });
  console.log('Login Card Dimensions:', loginCardDimensions);

  // 2. Click Sign Up tab
  await page.click('.auth-pill-tab:nth-child(2)');
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(__dirname, 'qa_desktop_signup_step1.png') });
  console.log('Captured qa_desktop_signup_step1.png');

  // Measure Sign Up Step 1 Card Height
  const step1CardDimensions = await page.evaluate(() => {
    const card = document.querySelector('.auth-glass-card');
    if (!card) return null;
    const r = card.getBoundingClientRect();
    return { width: r.width, height: r.height };
  });
  console.log('Step 1 Card Dimensions:', step1CardDimensions);

  // 3. Fill Step 1
  await page.type('input[placeholder*="Full Name"]', 'Kazi Anowar');
  await page.type('input[placeholder*="Official University Email"]', 'anowar.cse@diu.edu.bd');
  await page.type('input[placeholder*="Student ID"]', '211-15-9988');
  await page.type('input[placeholder*="Password (min 8)"]', 'SecurePass123!');
  await page.type('input[placeholder*="Confirm Password"]', 'SecurePass123!');
  await new Promise(r => setTimeout(r, 300));
  await page.screenshot({ path: path.join(__dirname, 'qa_desktop_signup_step1_filled.png') });

  // Click Continue to Academic Info
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(__dirname, 'qa_desktop_signup_step2.png') });
  console.log('Captured qa_desktop_signup_step2.png');

  // 4. Fill Step 2
  await page.type('input[placeholder*="Department"]', 'Software Engineering');
  await page.type('input[placeholder*="Batch"]', 'Batch 60 (Fall 2024)');
  await new Promise(r => setTimeout(r, 300));

  // Click Continue to Profile
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(__dirname, 'qa_desktop_signup_step3.png') });
  console.log('Captured qa_desktop_signup_step3.png');

  // 5. In Step 3, test the "Skip for Now" button
  await page.click('.wizard-skip-btn');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(__dirname, 'qa_desktop_signup_step4_review.png') });
  console.log('Captured qa_desktop_signup_step4_review.png');

  // Measure Review Step Card Height
  const step4CardDimensions = await page.evaluate(() => {
    const card = document.querySelector('.auth-glass-card');
    if (!card) return null;
    const r = card.getBoundingClientRect();
    return { width: r.width, height: r.height };
  });
  console.log('Step 4 Card Dimensions:', step4CardDimensions);

  // 6. Test Responsive Tablet (768x1024)
  await page.setViewport({ width: 768, height: 1024 });
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(__dirname, 'qa_tablet_login.png') });
  console.log('Captured qa_tablet_login.png');

  // 7. Test Responsive Mobile (390x844)
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(__dirname, 'qa_mobile_login.png') });
  console.log('Captured qa_mobile_login.png');

  await browser.close();
  console.log('All QA screenshots captured successfully.');
})();
