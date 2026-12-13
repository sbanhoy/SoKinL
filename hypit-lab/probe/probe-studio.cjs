const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0,160)); });
  await page.goto(process.env.PROBE_URL || 'http://127.0.0.1:4317/', { waitUntil: 'networkidle2', timeout: 45000 });
  await new Promise(r => setTimeout(r, 2500));
  const info = await page.evaluate(() => ({
    title: document.title,
    kitVideosLoaded: typeof window.KIT_VIDEOS === 'object',
    kitVideoCount: window.KIT_VIDEOS ? Object.keys(window.KIT_VIDEOS).length : 0,
    typesLen: Array.isArray(window.TYPES) ? window.TYPES.length : 'n/a',
    countText: (document.body.innerText.match(/\d+\s*kiểu[^\n]{0,40}/g) || []).slice(0,4),
    iframes: document.querySelectorAll('iframe').length,
    imgs: document.querySelectorAll('img').length,
    bodyHead: document.body.innerText.slice(0, 200).replace(/\n+/g,' | ')
  }));
  console.log(JSON.stringify({ info, errors: errors.slice(0,6) }, null, 2));
  await browser.close();
})();
