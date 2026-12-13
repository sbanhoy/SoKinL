const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setRequestInterception(true);
  p.on('request', async (req) => {
    if (req.url().includes('studio-3d-live.js')) {
      try {
        const r = await fetch(req.url(), { headers: req.headers() });
        let body = await r.text();
        body += '\n;window.__TL = TYPES.length; window.__TIDS = TYPES.map(t=>t.id).join(",");';
        return req.respond({ status: 200, contentType: 'application/javascript; charset=utf-8', body });
      } catch (e) { return req.continue(); }
    }
    req.continue();
  });
  await p.goto('http://127.0.0.1:4317/', { waitUntil: 'networkidle2', timeout: 45000 });
  await new Promise(r => setTimeout(r, 2000));
  const res = await p.evaluate(() => ({
    TL: window.__TL,
    TIDSlen: window.__TIDS ? window.__TIDS.split(',').length : null,
    TIDS: window.__TIDS,
    eyebrow: (document.querySelector('.chat-eyebrow') || {}).textContent,
    heroHtml: (document.querySelector('.chat-hero-head') || {}).outerHTML,
    gridHtmlHead: (document.querySelector('.grid8') || {}).outerHTML?.slice(0, 200)
  }));
  console.log(JSON.stringify(res, null, 2));
  await b.close();
})();
