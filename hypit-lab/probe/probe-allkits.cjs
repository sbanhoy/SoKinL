const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 1100 });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:4317/', { waitUntil: 'networkidle2', timeout: 45000 });
  await new Promise(r => setTimeout(r, 1500));
  const seen = new Set();
  let pages = 0;
  for (let i = 0; i < 12; i++) {
    const ids = await p.evaluate(() => [...document.querySelectorAll('[data-open]')].map(e => e.dataset.open));
    ids.forEach(id => seen.add(id));
    pages++;
    const hasNext = await p.evaluate(() => { const n = document.querySelector('[data-pg="next"]'); if (n && !n.disabled) { n.click(); return true; } return false; });
    await new Promise(r => setTimeout(r, 400));
    if (!hasNext) break;
  }
  const list = [...seen];
  const need = ['website-build-reel', 'life-problem', 'footage-bum', 'unboxing'];
  const missing = need.filter(id => !list.includes(id));
  // mở life-problem kiểm khung video
  const opened = await p.evaluate(() => { const el = document.querySelector('[data-open="life-problem"]'); if (el) { el.click(); return true; } return false; });
  await new Promise(r => setTimeout(r, 1500));
  const kit = await p.evaluate(() => ({
    hasShot: !!document.querySelector('.ap-shot'),
    ratio: (document.querySelector('.ap-shot') || {}).dataset?.ratio,
    hasPlay: !!document.querySelector('[data-ap-play]'),
    yt: (document.querySelector('[data-ap-play]') || {}).dataset?.apPlay,
  }));
  console.log(JSON.stringify({ pages, totalCards: list.length, missing, opened, kit, errs: errs.slice(0,4) }, null, 2));
  await b.close();
})();
