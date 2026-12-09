// Attach vào Brave đang chạy với CDP, làm việc trong TAB MỚI (không đụng tab của anh).
// Chạy: node tools/brave-attach.mjs [url] [text-gõ-vào-ô-search]
import puppeteer from 'puppeteer-core';

const PORT = process.env.BRAVE_CDP_PORT || 9222;
const URL = process.argv[2] || 'https://duckduckgo.com/';
const QUERY = process.argv[3] || 'gia ca phe hom nay';

let browser;
try {
  browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${PORT}`, defaultViewport: null });
} catch (e) {
  console.log(`Không attach được cổng ${PORT}. Chạy trước: bash tools/brave-cdp.sh`);
  process.exit(1);
}

const before = (await browser.pages()).length;
const page = await browser.newPage();
const rows = [];
rows.push({ step: 'webdriver', value: await page.evaluate(() => navigator.webdriver) });

try {
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 1500));
  rows.push({ step: 'mo-trang', url: page.url(), title: (await page.title()).slice(0, 100) });

  const box = await page.$('input[name="q"], input[type="search"], textarea[name="q"]');
  if (box) {
    await box.click();
    await page.keyboard.type(QUERY, { delay: 60 });
    await page.keyboard.press('Enter');
    await new Promise((r) => setTimeout(r, 2500));
    rows.push({
      step: 'sau-khi-go-va-enter',
      url: page.url().slice(0, 150),
      title: (await page.title()).slice(0, 100),
      textLen: (await page.evaluate(() => document.body.innerText)).length,
    });
  } else {
    rows.push({ step: 'khong-thay-o-search' });
  }
} catch (e) {
  rows.push({ step: 'error', error: String(e).slice(0, 200) });
}

// chỉ đóng tab do mình mở, giữ nguyên tab của anh
await page.close();
rows.push({ step: 'tab-cua-anh', truoc: before, conLai: (await browser.pages()).length });
console.log(JSON.stringify(rows, null, 2));
await browser.disconnect();
