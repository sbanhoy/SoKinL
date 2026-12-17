import puppeteer from "../../../tools/browse-deps/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";
const [,, html, out, d, ...ts] = process.argv;
const b = await puppeteer.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true,args:["--allow-file-access-from-files"]});
const p = await b.newPage(); await p.setViewport({width:1080,height:1920});
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('file://' + html + '?d=' + d); await p.evaluate(() => window.ready);
for (const t of ts) { await p.evaluate(t => window.seek(+t), t); await p.screenshot({path: `${out}/t${t}.png`}); }
await b.close();
