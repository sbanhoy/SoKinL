// Chụp từng khung của trang index.html?render=1 (window.renderAt(T) chờ video tua xong rồi vẽ).
// usage: node capture.mjs <index.html> <outDir> <startFrame> <endFrame> [fps=30]   |   node capture.mjs <index.html> <outDir> --times 1.2,5,8.4
import {createRequire} from 'module';
import fs from 'fs'; import os from 'os'; import path from 'path';
// puppeteer-core: của Reelcrew nếu có, không thì bản do `dfx.py setup` cài (~/.cache/dance-lyric-fx/node)
const DFX_HOME = process.env.DFX_HOME || path.join(os.homedir(), '.cache', 'dance-lyric-fx');
let puppeteer = null;
for (const base of [...(process.env.DFX_LITE ? [] : [path.join(os.homedir(), '.reelcrew/runtime/hyperframes/node_modules/')]), path.join(DFX_HOME, 'node', 'node_modules/'), import.meta.url]) {
  try { puppeteer = createRequire(base)('puppeteer-core'); break; } catch (_) {}
}
if (!puppeteer) { console.error('Thiếu puppeteer-core: chạy `python3 dfx.py setup`.'); process.exit(1); }
const [,, page_, outDir, a, b, fpsArg] = process.argv;
fs.mkdirSync(outDir, {recursive: true});
function chrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const base = path.join(os.homedir(), '.cache/puppeteer/chrome');
  if (fs.existsSync(base)) for (const v of fs.readdirSync(base).sort().reverse()) {
    for (const rel of ['chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', 'chrome-linux64/chrome', 'chrome-win64/chrome.exe']) {
      const p = path.join(base, v, rel); if (fs.existsSync(p)) return p; } }
  for (const p of ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe']) if (fs.existsSync(p)) return p;
  throw new Error('không tìm thấy Chrome: chạy `python3 dfx.py setup` hoặc đặt biến CHROME=…');
}
const browser = await puppeteer.launch({executablePath: chrome(), headless: true, protocolTimeout: 600000,
  args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars', '--mute-audio',
    `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'dfx-'))}`]});
const page = await browser.newPage();
page.on('console', m => { if (m.type() === 'warn' || m.type() === 'error') console.log('[page]', m.text()); });
await page.setViewport({width: 1080, height: 1920, deviceScaleFactor: 1});
await page.goto('file://' + path.resolve(page_) + '?render=1', {waitUntil: 'domcontentloaded', timeout: 120000});
await page.waitForFunction('window.__ready===true', {timeout: 300000});
const shot = async (T, name) => { await page.evaluate(t => window.renderAt(t), T);
  await page.screenshot({path: path.join(outDir, name), type: 'jpeg', quality: 93, clip: {x: 0, y: 0, width: 1080, height: 1920}}); };
if (a === '--times') { for (const t of b.split(',').map(Number)) await shot(t, `t_${t.toFixed(2).padStart(6, '0')}.jpg`); }
else { const fps = +(fpsArg || 30);
  for (let f = +a; f < +b; f++) { await shot(f / fps, `f_${String(f).padStart(5, '0')}.jpg`); if (f % 90 === 0) console.log('frame', f); } }
await browser.close();
