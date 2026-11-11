// Chuẩn bị cửa sổ Brave của agent để anh đăng nhập: mở sẵn tab Google, Facebook, TikTok.
// Chạy sau khi Brave agent đã lên cổng CDP (launch.sh/start.sh). Không đụng Brave anh đang dùng.
//
//   node tools/desk/prepare-login.mjs
//
// Không cần tham số. Ghi log ra stdout, ảnh chụp vào tmp/desk/out/.
import puppeteer from 'puppeteer-core';

const PORT = process.env.DESK_PORT || 9223;
const ROOT = '/Users/luongthanhvanlong/VScode/Content Creater/tmp/desk';
const LOGIN = [
  ['Google (YouTube Studio)', 'https://accounts.google.com/ServiceLogin?continue=https%3A%2F%2Fstudio.youtube.com'],
  ['Facebook', 'https://www.facebook.com/login'],
  ['TikTok', 'https://www.tiktok.com/login'],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// chờ cổng CDP lên, tối đa ~40s
let browser = null;
for (let i = 0; i < 40; i++) {
  try {
    browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${PORT}`, defaultViewport: null });
    break;
  } catch {
    await sleep(1000);
  }
}
if (!browser) {
  console.error(`Không kết nối được cổng ${PORT}. Brave agent chưa chạy?`);
  process.exit(1);
}

const have = new Set((await browser.pages()).map((p) => p.url()));
// Tên miền nào coi là "đã có cửa" — đừng mở tab login trùng khi đã ở trong site đó.
const MATCH = {
  'accounts.google.com': ['accounts.google.com', 'studio.youtube.com', 'youtube.com'],
  'www.facebook.com': ['facebook.com'],
  'www.tiktok.com': ['tiktok.com'],
};
for (const [name, url] of LOGIN) {
  const host = new URL(url).hostname;
  const needles = MATCH[host] || [host.replace(/^www\./, '')];
  const exists = [...have].some((u) => needles.some((n) => u.includes(n)));
  if (exists) {
    console.log(`đã có tab: ${name}`);
    continue;
  }
  const page = await browser.newPage();
  try {
    const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await sleep(1500);
    console.log(`mở ${name}: ${res && res.status()} ${page.url().slice(0, 80)}`);
    have.add(page.url());
  } catch (e) {
    console.log(`mở ${name} lỗi: ${String(e).slice(0, 120)}`);
  }
}

const pages = await browser.pages();
const front = pages.find((p) => p.url().includes('studio.youtube.com'))
  || pages.find((p) => p.url().includes('accounts.google.com'))
  || pages[0];
const google = front;
if (google) {
  await google.bringToFront();
  const file = `${ROOT}/out/login-google.png`;
  await google.screenshot({ path: file });
  console.log(`ảnh: ${file}`);
}
await browser.disconnect();
console.log('XONG. Cửa sổ Brave riêng đang mở 3 tab đăng nhập.');
