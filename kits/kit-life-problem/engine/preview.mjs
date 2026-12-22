#!/usr/bin/env node
/**
 * preview.mjs — snapshot từng beat → contact sheet để soi bố cục (Gate B nhanh).
 *   node engine/preview.mjs --out out/<id> [--per-beat 2]
 * Ra: <out>/preview/b_XX_a.jpg … và <out>/preview/sheet.jpg
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const args = process.argv.slice(2);
const getArg = (k, d = null) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const outDir = path.resolve(KIT, getArg("out", "out/sample"));
const perBeat = Number(getArg("per-beat", 2));

const data = JSON.parse(fs.readFileSync(path.join(KIT, "engine/_data.js"), "utf8")
  .replace(/^window\.__DATA__\s*=\s*/, "").replace(/;\s*$/, ""));

function resolvePuppeteer() {
  const cands = [process.env.PUPPETEER_CORE];
  let dir = KIT;
  for (let i = 0; i < 5; i++) {
    cands.push(path.join(dir, "node_modules/puppeteer-core"), path.join(dir, "hypit-lab/lib/node_modules/puppeteer-core"), path.join(dir, "tools/browse-deps/node_modules/puppeteer-core"));
    dir = path.dirname(dir);
  }
  cands.push(path.join(process.env.HOME, "VScode/Content Creater/hypit-lab/lib/node_modules/puppeteer-core"));
  cands.push("/opt/homebrew/lib/node_modules/puppeteer-core");
  for (const c of cands.filter(Boolean)) {
    try { return require(c); } catch (e) { /* next */ }
  }
  throw new Error("Không tìm thấy puppeteer-core");
}
const puppeteer = resolvePuppeteer();
const dir = path.join(outDir, "preview");
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: "new",
  // Chrome 156 trên máy này đóng target ngay khi puppeteer mở nếu không có profile riêng
  userDataDir: fs.mkdtempSync("/tmp/chrome-life-problem-"),
  args: ["--no-sandbox", "--allow-file-access-from-files", "--font-render-hinting=none", "--force-color-profile=srgb", "--hide-scrollbars"]
});
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await page.goto("file://" + path.join(KIT, "engine/template.html"), { waitUntil: "load" });
await page.waitForFunction("window.__ready === true", { timeout: 30000 });

let n = 0;
for (const [i, b] of data.beats.entries()) {
  for (let k = 0; k < perBeat; k++) {
    const u = (k + 1) / (perBeat + 1);
    const t = b.t0 + (b.t1 - b.t0) * u;
    await page.evaluate((tt) => window.__seek(tt), t);
    const f = path.join(dir, `b_${String(i).padStart(2, "0")}_${k}.jpg`);
    await page.screenshot({ path: f, type: "jpeg", quality: 82 });
    n++;
  }
}
await browser.close();

const cols = Math.min(4, perBeat * 2);
const rows = Math.ceil(n / cols);
execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-pattern_type", "glob",
  "-i", path.join(dir, "b_*.jpg"),
  "-vf", `scale=360:-2,tile=${cols}x${rows}:padding=6:color=0x111111`, "-frames:v", "1", "-q:v", "3",
  path.join(dir, "sheet.jpg")]);
console.log(`[preview] ${n} frame → ${path.relative(KIT, dir)}/sheet.jpg (${cols}x${rows})`);
