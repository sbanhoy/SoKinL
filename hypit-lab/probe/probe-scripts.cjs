const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setRequestInterception(true);
  const scripts = [];
  p.on('request', r => { if (r.resourceType() === 'script') scripts.push(r.url()); r.continue(); });
  await p.goto('http://127.0.0.1:4317/', { waitUntil: 'networkidle2', timeout: 45000 });
  await new Promise(r => setTimeout(r, 2000));
  const res = await p.evaluate(async () => {
    const eb = document.querySelector('.chat-eyebrow');
    const txt = eb ? eb.textContent : null;
    const srcs = [...document.querySelectorAll('script[src]')].map(s => s.getAttribute('src'));
    const u = srcs.find(s => s && s.includes('studio-3d-live.js'));
    let jsCount = null, jsLen = null;
    if (u) { const t = await (await fetch(u, {cache:'reload'})).text(); jsLen = t.length; jsCount = (t.match(/^  \{ id:"/gm)||[]).length; }
    return { eyebrow: txt, srcs, jsCount, jsLen, sw: navigator.serviceWorker && navigator.serviceWorker.controller ? 'controlled' : 'none', inlineKits: typeof window.KITS, bodyTail: document.body.innerText.slice(0,120).replace(/\n/g,' | ') };
  });
  console.log(JSON.stringify({ scripts, res }, null, 2));
  await b.close();
})();
