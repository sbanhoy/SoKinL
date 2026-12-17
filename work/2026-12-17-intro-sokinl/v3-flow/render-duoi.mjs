// Render duoi.html thành chuỗi PNG 30 fps. node render-duoi.mjs <duoi.html tuyệt đối> <thư mục ra> <d giây>
import puppeteer from "../../../tools/browse-deps/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";
import fs from "node:fs";
const [,, html, out, d, giu = '0'] = process.argv;   // giu: giây giữ khung cuối (bù phần hoà)
fs.mkdirSync(out, {recursive: true});
const b = await puppeteer.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true,args:["--allow-file-access-from-files"]});
const p = await b.newPage(); await p.setViewport({width:1080,height:1920});
let loi = 0; p.on('pageerror', e => { loi++; console.log('ERR', e.message); });
await p.goto('file://' + html + '?d=' + d); await p.evaluate(() => window.ready);
const n = Math.round((+d + +giu) * 30);
for (let i = 0; i < n; i++) { await p.evaluate(t => window.seek(t), i / 30); await p.screenshot({path: `${out}/f${String(i).padStart(4,'0')}.png`}); }
await b.close();
if (loi) process.exit(2);
console.log('xong', n, 'khung');
