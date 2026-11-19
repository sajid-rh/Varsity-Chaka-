const puppeteer = require('c:/Users/DFIT/Desktop/Varsity Chaka/frontend/node_modules/puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\DFIT\\.gemini\\antigravity\\brain\\38be3537-653b-42a0-acbf-fc95668c742c';

(async () => {
  console.log('=== VARSITY CHAKA: AUTHENTICATION LOGO 2X SIZING VERIFICATION ===\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const viewports = [
    { name: 'Desktop (1366x768)', width: 1366, height: 768, screenshotLogin: 'desktop_1366x768_login_2x_logo.png', screenshotSignup: 'desktop_1366x768_signup_2x_logo.png' },
    { name: 'Tablet (768x1024)', width: 768, height: 1024, screenshotLogin: 'tablet_768x1024_login_2x_logo.png', screenshotSignup: 'tablet_768x1024_signup_2x_logo.png' },
    { name: 'Mobile (390x844)', width: 390, height: 844, screenshotLogin: 'mobile_390x844_login_2x_logo.png', screenshotSignup: 'mobile_390x844_signup_2x_logo.png' },
  ];

  for (const vp of viewports) {
    console.log(`\n======================================================`);
    console.log(`TESTING VIEWPORT: ${vp.name}`);
    console.log(`======================================================`);

    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    await page.setViewport({ width: vp.width, height: vp.height });

    // 1. Test Student Login
    await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
    const loginData = await page.evaluate(() => {
      const img = document.querySelector('.brand-dynamic-logo-img');
      const box = document.querySelector('.central-logo-box');
      const card = document.querySelector('.clean-login-card');
      const roleRow = document.querySelector('.login-role-selection-section');
      
      const imgRect = img.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const cs = window.getComputedStyle(img);

      const imgCenterX = imgRect.left + imgRect.width / 2;
      const cardCenterX = cardRect.left + cardRect.width / 2;
      const centered = Math.abs(imgCenterX - cardCenterX) < 2;

      return {
        renderedWidth: Math.round(imgRect.width),
        renderedHeight: Math.round(imgRect.height),
        objectFit: cs.objectFit,
        centered,
        cardHeight: card.offsetHeight,
        cardScrollHeight: card.scrollHeight,
        cardClientHeight: card.clientHeight,
        hasOverflow: card.scrollHeight > card.clientHeight,
        roleRowPresent: !!roleRow
      };
    });

    console.log('[Student Login]:', loginData);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, vp.screenshotLogin) });

    // 2. Test Admin Login
    await page.goto('http://127.0.0.1:5173/#/admin/login', { waitUntil: 'networkidle2' });
    const adminData = await page.evaluate(() => {
      const img = document.querySelector('.brand-dynamic-logo-img');
      const card = document.querySelector('.clean-login-card');
      const imgRect = img.getBoundingClientRect();
      const cs = window.getComputedStyle(img);

      return {
        renderedWidth: Math.round(imgRect.width),
        renderedHeight: Math.round(imgRect.height),
        objectFit: cs.objectFit,
        hasOverflow: card.scrollHeight > card.clientHeight,
      };
    });
    console.log('[Admin Login]:', adminData);

    // 3. Test Signup Step 1
    await page.goto('http://127.0.0.1:5173/#/register', { waitUntil: 'networkidle2' });
    const signupData = await page.evaluate(() => {
      const img = document.querySelector('.brand-dynamic-logo-img');
      const card = document.querySelector('.clean-login-card');
      const imgRect = img.getBoundingClientRect();
      const cs = window.getComputedStyle(img);

      return {
        renderedWidth: Math.round(imgRect.width),
        renderedHeight: Math.round(imgRect.height),
        objectFit: cs.objectFit,
        hasOverflow: card.scrollHeight > card.clientHeight,
      };
    });
    console.log('[Signup Wizard Step 1]:', signupData);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, vp.screenshotSignup) });

    await page.close();
    await context.close();
  }

  await browser.close();
  console.log('\n=== LOGO MEASUREMENT SUITE FINISHED ===');
})();
