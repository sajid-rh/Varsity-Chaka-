const puppeteer = require('c:/Users/DFIT/Desktop/Varsity Chaka/frontend/node_modules/puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.reload({ waitUntil: 'networkidle2' });

  await page.type('#clean-email-input', 'student@diu.edu.bd');
  await page.type('#clean-pass-input', 'tarek12345');
  const btns = await page.$$('.compact-role-card');
  console.log('Role cards found:', btns.length);
  await btns[0].click();
  console.log('Clicked passenger button');
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 2000));
  console.log('Final URL:', page.url());
  const banner = await page.$eval('.clean-feedback-banner', el => el.textContent).catch(() => null);
  const roleErr = await page.$eval('.compact-role-error', el => el.textContent).catch(() => null);
  console.log('Banner:', banner, '| RoleErr:', roleErr);
  await browser.close();
})();
