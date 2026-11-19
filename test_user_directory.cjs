const puppeteer = require('./frontend/node_modules/puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new'
  });
  const page = await browser.newPage();

  page.on('console', msg => console.log('PAGE LOG:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  page.on('requestfailed', req => console.log('REQ FAILED:', req.url(), req.failure()?.errorText));
  page.on('response', async res => {
    if (res.url().includes('/api/')) {
      console.log('API RES:', res.status(), res.url());
      if (!res.ok()) {
        try {
          console.log('API ERR BODY:', await res.text());
        } catch (_) {}
      }
    }
  });

  console.log('Navigating to http://localhost:5173/#/login...');
  await page.goto('http://localhost:5173/#/login', { waitUntil: 'networkidle0' });
  await page.waitForSelector('#login-ident', { timeout: 8000 });
  await page.type('#login-ident', 'tarek');
  await page.type('#login-password', 'tarek12345');
  await page.click('#login-submit-btn');

  await page.waitForFunction(() => window.location.hash.includes('dashboard') || window.location.hash.includes('admin'), { timeout: 10000 });
  console.log('Logged in as Super Admin! Hash:', await page.evaluate(() => window.location.hash));

  console.log('Navigating to http://localhost:5173/#/admin/users...');
  await page.goto('http://localhost:5173/#/admin/users', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 3000));

  const totalCount = await page.$eval('#user-toolbar-total-count', el => el.innerText).catch(() => 'NOT FOUND');
  console.log('Total count element innerText:', totalCount);

  const tbodyHtml = await page.$eval('#admin-users-tbody', el => el.innerHTML).catch(() => 'NOT FOUND');
  console.log('Tbody snippet:', tbodyHtml.slice(0, 300));

  await browser.close();
})();
