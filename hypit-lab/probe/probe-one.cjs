const puppeteer = require('puppeteer-core');
const target = process.argv[2] || 'life-problem';
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 1100 });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:4317/', { waitUntil: 'networkidle2', timeout: 45000 });
  await new Promise(r => setTimeout(r, 1200));
  let found = false;
  for (let i = 0; i < 12 && !found; i++) {
    found = await p.evaluate((id) => {
      const el = document.querySelector(`[data-open="${id}"]`);
      if (el) { el.click(); return true; }
      const n = document.querySelector('[data-pg="next"]');
      if (n && !n.disabled) n.click();
      return false;
    }, target);
    await new Promise(r => setTimeout(r, 500));
  }
  await new Promise(r => setTimeout(r, 1200));
  const s = await p.evaluate(() => ({
    found: !!document.querySelector('[data-kit]'),
    kit: (document.querySelector('[data-kit]') || {}).dataset?.kit,
    ratio: (document.querySelector('.ap-shot') || {}).dataset?.ratio,
    hasPlay: !!document.querySelector('[data-ap-play]'),
    tag: (document.querySelector('.ap-shot-tag') || {}).textContent,
  }));
  console.log(JSON.stringify({ target, ...s, errs: errs.slice(0,3) }, null, 2));
  await b.close();
})();
