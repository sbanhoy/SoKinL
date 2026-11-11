// Điều khiển Brave riêng của agent qua CDP.
// Chỉ thao tác trong cửa sổ Brave riêng (cổng 9223), KHÔNG đụng Brave anh đang dùng.
//
// Dùng:
//   node tools/desk/ctl.mjs shot              -> chụp màn hình ra tmp/desk/out/shot-<time>.png
//   node tools/desk/ctl.mjs goto <url>        -> mở URL trong tab làm việc
//   node tools/desk/ctl.mjs click <x> <y>     -> click toạ độ trong viewport
//   node tools/desk/ctl.mjs type <text>       -> gõ chữ
//   node tools/desk/ctl.mjs key <Enter>       -> nhấn phím
//   node tools/desk/ctl.mjs text              -> in text của trang
//   node tools/desk/ctl.mjs tabs              -> liệt kê tab
import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';

const PORT = process.env.DESK_PORT || 9223;
const DIR = '/Users/luongthanhvanlong/VScode/Content Creater/tmp/desk';
const OUT = `${DIR}/out`;
await mkdir(OUT, { recursive: true });

const [cmd, ...args] = process.argv.slice(2);
if (!cmd) { console.log('thiếu lệnh. Xem đầu file để biết các lệnh.'); process.exit(1); }

let browser;
try {
  browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${PORT}`, defaultViewport: null });
} catch {
  console.log(`Không kết nối cổng ${PORT}. Chạy trước: bash tools/desk/start.sh`);
  process.exit(1);
}

// dùng tab làm việc cố định, tạo nếu chưa có
const pages = await browser.pages();
let page = pages.find((p) => p.url().startsWith('http'));
if (!page) {
  page = pages[0] || (await browser.newPage());
}

const res = (o) => console.log(JSON.stringify(o, null, 2));

try {
  if (cmd === 'shot') {
    const p = `${OUT}/shot-${Date.now()}.png`;
    await page.screenshot({ path: p });
    res({ ok: true, file: p, url: page.url(), title: await page.title() });
  } else if (cmd === 'goto') {
    const r = await page.goto(args[0], { waitUntil: 'domcontentloaded', timeout: 45000 });
    await new Promise((x) => setTimeout(x, 1500));
    res({ ok: true, status: r && r.status(), url: page.url(), title: await page.title() });
  } else if (cmd === 'click') {
    const x = Number(args[0]), y = Number(args[1]);
    await page.mouse.click(x, y);
    await new Promise((r) => setTimeout(r, 400));
    res({ ok: true, clicked: [x, y], url: page.url() });
  } else if (cmd === 'type') {
    await page.keyboard.type(args.join(' '), { delay: 60 });
    res({ ok: true, typed: args.join(' ').length });
  } else if (cmd === 'key') {
    await page.keyboard.press(args[0]);
    await new Promise((r) => setTimeout(r, 800));
    res({ ok: true, key: args[0], url: page.url() });
  } else if (cmd === 'text') {
    const t = await page.evaluate(() => document.body ? document.body.innerText : '');
    await writeFile(`${OUT}/page-text.txt`, t);
    res({ ok: true, chars: t.length, sample: t.replace(/\s+/g, ' ').slice(0, 500) });
  } else if (cmd === 'tabs') {
    res({ ok: true, tabs: (await browser.pages()).map((p) => p.url().slice(0, 120)) });
  } else {
    res({ ok: false, error: `lệnh lạ: ${cmd}` });
  }
} catch (e) {
  res({ ok: false, error: String(e).slice(0, 300) });
}

await browser.disconnect();
