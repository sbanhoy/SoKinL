// Chụp brand-sheet.html bằng Chrome thật (deviceScaleFactor 2) -> PNG.
// Dùng: node brand/sokinl/tools/shot.mjs <file.html> <out.png>
import fs from "node:fs";
import path from "node:path";
import puppeteer from "../../../hypit-lab/probe/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

const [htmlPath, outPath] = process.argv.slice(2);
const url = "file://" + path.resolve(htmlPath);
fs.mkdirSync(path.dirname(outPath), { recursive: true });

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--force-color-profile=srgb", "--hide-scrollbars"],
});
const page = await browser.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
page.on("requestfailed", (r) => errs.push("REQFAIL " + r.url().slice(0, 80)));
await page.setViewport({ width: 1800, height: 1200, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: "load", timeout: 30000 });
await page.evaluate(() => document.fonts.ready);
const h = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
await page.setViewport({ width: 1800, height: h, deviceScaleFactor: 2 });
await new Promise((r) => setTimeout(r, 400));
await page.screenshot({ path: outPath, clip: { x: 0, y: 0, width: 1800, height: h } });
const fonts = await page.evaluate(() => [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.status}`));
const over = await page.evaluate(() => {
  const sel = ".cap-line,.who,.th,.sw,.tile,.card,.spec,.cond,.gradbar,.sw-hex,h1,.sub,.dia";
  return [...document.querySelectorAll(sel)]
    .filter((e) => e.scrollWidth > e.clientWidth + 2)
    .map((e) => `${e.className}:${e.scrollWidth}>${e.clientWidth}`);
});
console.log("OVERFLOW", JSON.stringify(over));
console.log("SHOT", outPath, "1920x" + h * 2);
console.log("FONTS", JSON.stringify(fonts));
console.log("ERR", errs.length ? errs.join(" | ") : "none");
await browser.close();
