const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 1100 });
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await p.goto('http://127.0.0.1:4317/', { waitUntil: 'networkidle2', timeout: 45000 });
  await new Promise(r => setTimeout(r, 1800));
  const clicked = await p.evaluate(() => {
    const el = document.querySelector('[data-open="english-learning"]');
    if (!el) return false;
    el.click();
    return true;
  });
  await new Promise(r => setTimeout(r, 1800));
  const state = await p.evaluate((clicked) => {
    const btn = document.querySelector('[data-ap-play]');
    return {
      clicked,
      hasKitPage: !!document.querySelector('[data-kit]'),
      hasShot: !!document.querySelector('.ap-shot'),
      ratio: (document.querySelector('.ap-shot') || {}).dataset?.ratio,
      hasPlayBtn: !!btn,
      ytId: btn ? btn.dataset.apPlay : null,
      hasYtLink: !!document.querySelector('.ap-yt-link'),
      tag: (document.querySelector('.ap-shot-tag') || {}).textContent,
    };
  }, clicked);
  if (state.hasPlayBtn) {
    await p.evaluate(() => document.querySelector('[data-ap-play]').click());
    await new Promise(r => setTimeout(r, 1500));
    state.iframeSrc = await p.evaluate(() => { const f = document.querySelector('.ap-shot iframe'); return f ? f.src : null; });
    state.playing = await p.evaluate(() => !!document.querySelector('.ap-shot.playing'));
  }
  console.log(JSON.stringify({ state, errs: errs.slice(0, 4) }, null, 2));
  await b.close();
})();
