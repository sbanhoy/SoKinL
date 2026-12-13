const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setBypassServiceWorker(true);
  await p.goto('http://127.0.0.1:4317/', { waitUntil: 'networkidle2', timeout: 45000 });
  await new Promise(r => setTimeout(r, 2500));
  const res = await p.evaluate(() => ({
    eyebrow: (document.querySelector('.chat-eyebrow') || {}).textContent,
    gridCards: document.querySelectorAll('.grid8 > *').length,
    pagerExtra: (document.querySelector('.pager-extra') || {}).textContent,
    iframes: document.querySelectorAll('iframe').length,
    kitVideos: typeof window.KIT_VIDEOS,
  }));
  console.log(JSON.stringify(res, null, 2));
  await b.close();
})();
