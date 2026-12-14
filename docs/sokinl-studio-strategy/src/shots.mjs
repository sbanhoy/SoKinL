/**
 * shots.mjs — in report.html ra PDF A4 và chụp từng trang ra PNG để soi bằng mắt.
 * Chạy: node src/shots.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "/Users/luongthanhvanlong/VScode/Content Creater/hypit-lab/probe/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const EYES = path.join(ROOT, "out", "pages");
fs.mkdirSync(EYES, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
});
const page = await browser.newPage();
await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
await page.goto("file://" + path.join(ROOT, "out/report.html"), { waitUntil: "networkidle0" });

// Đo tràn: trang A4 cao 297mm, overflow hidden nên phải so scrollHeight với clientHeight
const overflow = await page.evaluate(() =>
  [...document.querySelectorAll(".page")].map((el, i) => ({
    page: i, over: el.scrollHeight - el.clientHeight,
  })).filter((x) => x.over > 2),
);
console.log("overflow:", JSON.stringify(overflow));

await page.pdf({
  path: path.join(ROOT, "out/SoKinL-500usd-strategy.pdf"),
  format: "A4", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 },
});

const pages = await page.$$(".page");
for (let i = 0; i < pages.length; i++) {
  await pages[i].screenshot({ path: path.join(EYES, `p${String(i + 1).padStart(2, "0")}.png`) });
}
console.log(`pdf + ${pages.length} ảnh trang → out/pages/`);
await browser.close();
