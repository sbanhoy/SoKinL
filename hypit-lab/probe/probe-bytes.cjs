const puppeteer = require('puppeteer-core');
const crypto = require('crypto');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  p.on('response', async (r) => {
    const u = r.url();
    if (!u.includes('studio-3d-live.js') && !u.includes('apple-create.js')) return;
    try {
      const t = await r.text();
      console.log(u.split('/').pop(), '| status', r.status(), '| len', t.length, '| md5', crypto.createHash('md5').update(t).digest('hex').slice(0,10), '| types40', (t.match(/^  \{ id:"/gm)||[]).length, '| fromSw', r.fromServiceWorker && r.fromServiceWorker());
    } catch (e) { console.log(u, 'read fail', e.message); }
  });
  await p.goto('http://127.0.0.1:4317/', { waitUntil: 'networkidle2', timeout: 45000 });
  await new Promise(r => setTimeout(r, 1500));
  await b.close();
})();
