const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  p.on('response', r => { if (r.status() >= 400) console.log('HTTP', r.status(), r.url()); });
  await p.goto('http://127.0.0.1:4317/', { waitUntil: 'networkidle2', timeout: 45000 });
  await new Promise(r => setTimeout(r, 2000));
  const cards = await p.evaluate(() => {
    const sel = ['.ap-card','.kit-card','.krow','[data-kit]','[data-type]','.grid a','.grid .card'];
    const out = {};
    for (const s of sel) out[s] = document.querySelectorAll(s).length;
    const heroCount = document.body.innerText.match(/\d+ BỘ DỰNG/);
    return { out, heroCount: heroCount && heroCount[0], hasGrid: !!document.querySelector('.grid') };
  });
  console.log(JSON.stringify(cards, null, 2));
  await b.close();
})();
