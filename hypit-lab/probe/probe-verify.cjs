const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 1000 });
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await p.goto('http://127.0.0.1:4317/', { waitUntil: 'networkidle2', timeout: 45000 });
  await new Promise(r => setTimeout(r, 2000));
  const home = await p.evaluate(() => ({
    eyebrow: (document.querySelector('.chat-eyebrow') || {}).textContent,
    kitVideosLoaded: typeof window.KIT_VIDEOS === 'object',
    kitCount: window.KIT_VIDEOS ? Object.keys(window.KIT_VIDEOS).length : 0,
    firstWithYt: window.KIT_VIDEOS ? (Object.entries(window.KIT_VIDEOS).find(([, v]) => v.youtubeId) || [null])[0] : null,
  }));
  // mở trang kit có youtubeId
  let kitPage = null;
  if (home.firstWithYt) {
    await p.evaluate((id) => { location.hash = '#t=' + id; }, home.firstWithYt);
    await new Promise(r => setTimeout(r, 1200));
    if (!(await p.$('[data-ap-play]'))) {
      // thử bấm card trên lưới
      const opened = await p.evaluate((id) => {
        const el = document.querySelector(`[data-open="${id}"]`) || document.querySelector(`[data-kit="${id}"]`);
        if (el) { el.click(); return true; }
        return false;
      }, home.firstWithYt);
      if (opened) await new Promise(r => setTimeout(r, 1500));
    }
    kitPage = await p.evaluate(() => {
      const btn = document.querySelector('[data-ap-play]');
      const fig = document.querySelector('.ap-shot');
      return {
        url: location.href,
        hasPlayBtn: !!btn,
        ytId: btn && btn.dataset.apPlay,
        shotRatio: fig && fig.dataset.ratio,
        ytLink: !!document.querySelector('.ap-yt-link'),
      };
    });
    if (kitPage && kitPage.hasPlayBtn) {
      await p.evaluate(() => document.querySelector('[data-ap-play]').click());
      await new Promise(r => setTimeout(r, 1200));
      kitPage.iframeAfterClick = await p.evaluate(() => {
        const f = document.querySelector('.ap-shot iframe');
        return f ? f.src.slice(0, 70) : null;
      });
    }
  }
  console.log(JSON.stringify({ home, kitPage, errs: errs.slice(0, 5) }, null, 2));
  await b.close();
})();
