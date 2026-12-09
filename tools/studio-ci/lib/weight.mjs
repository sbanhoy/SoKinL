// weight.mjs — tổng byte nạp lúc đầu của trang chủ, đo trong Chrome. > 700 KB → WARN.
import { parseArgs } from "./common.mjs";
import puppeteer from "../../../hypit-lab/probe/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

const a = parseArgs();
const BASE = String(a.base || "http://127.0.0.1:4317").replace(/\/+$/, "");
const HOME = String(a.home || "/");
const target = `${BASE}${HOME === "/" ? "/" : HOME}`;
const LIMIT = Number(a.limit || 700);

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(target, { waitUntil: "networkidle2", timeout: 45000 });
  await new Promise((r) => setTimeout(r, 1500));
  const m = await page.evaluate(() => {
    const res = performance.getEntriesByType("resource");
    const bytes = res.reduce((s, r) => s + (r.transferSize || r.decodedBodySize || r.encodedBodySize || 0), 0);
    const doc = new TextEncoder().encode(document.documentElement.outerHTML).length;
    return { bytes: bytes + doc, resources: res.length };
  });
  const kb = Math.round(m.bytes / 1024);
  const line = `${kb} KB / ${m.resources} tài nguyên (trần ${LIMIT} KB)`;
  if (kb > LIMIT) {
    console.log(`WARN ${line}`);
    process.exit(2);
  }
  console.log(`ok ${line}`);
} catch (e) {
  console.log(`FAIL không đo được trọng lượng trang: ${e.message.slice(0, 160)}`);
  process.exit(1);
} finally {
  await browser.close().catch(() => {});
}
