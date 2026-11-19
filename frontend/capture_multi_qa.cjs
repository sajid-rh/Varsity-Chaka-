const puppeteer = require('puppeteer-core');
const path = require('path');

const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();

  // 1. Desktop Login (1440x900)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(__dirname, 'qa_desktop_clean_login.png') });
  console.log('qa_desktop_clean_login.png captured');

  // 2. Tablet Login (768x1024)
  await page.setViewport({ width: 768, height: 1024 });
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(__dirname, 'qa_tablet_clean_login.png') });
  console.log('qa_tablet_clean_login.png captured');

  // 3. Mobile Login (390x844)
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(__dirname, 'qa_mobile_clean_login.png') });
  console.log('qa_mobile_clean_login.png captured');

  // 4. Desktop Signup Wizard Check (Click "Create New Account")
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));
  await page.click('.clean-outline-account-btn');
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(__dirname, 'qa_desktop_clean_signup.png') });
  console.log('qa_desktop_clean_signup.png captured');

  await browser.close();
  console.log('All QA screenshots captured successfully!');
})();
