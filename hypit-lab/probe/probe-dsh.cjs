const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1280, height: 900 });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  try {
    await p.goto('http://127.0.0.1:3080/', { waitUntil: 'networkidle2', timeout: 30000 });
  } catch (e) { console.log('goto fail:', e.message); }
  await new Promise(r => setTimeout(r, 4000));
  const info = await p.evaluate(() => ({
    title: document.title,
    url: location.href,
    text: document.body.innerText.slice(0, 500).replace(/\n+/g, ' | '),
    links: [...document.querySelectorAll('a,button')].map(e => (e.textContent || '').trim()).filter(Boolean).slice(0, 30),
  }));
  console.log(JSON.stringify({ info, errs: errs.slice(0, 4) }, null, 2));
  await b.close();
})();
