// browse.mjs — mở Chrome THẬT, chụp ảnh, chạy JS, in lỗi console + request hỏng.
// Dùng cho nghiệm thu UI theo AGENTS.md §15 (không tin terminal/curl).
//   node tools/browse.mjs <url> <out.png> [--w 1440] [--h 900] [--wait 3000] [--click "sel||sel2"] [--full] [--js "expr"]
import fs from "node:fs";
import path from "node:path";
import puppeteer from "../hypit-lab/probe/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

const [url, outArg] = process.argv.slice(2);
const arg = (name, dflt = null) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : dflt;
};
const flag = (name) => process.argv.includes(`--${name}`);

const out = outArg || "tmp/eyes/shot.png";
fs.mkdirSync(path.dirname(out), { recursive: true });
const W = Number(arg("w", 1440));
const H = Number(arg("h", 900));
const WAIT = Number(arg("wait", 3000));
const CLICK = arg("click", null);
const JS = arg("js", null);

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage", `--window-size=${W},${H}`, "--autoplay-policy=no-user-gesture-required"],
  defaultViewport: { width: W, height: H },
});
const page = await browser.newPage();
const errors = [];
const failed = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 300)); });
page.on("pageerror", (e) => errors.push("PAGEERROR " + String(e).slice(0, 200)));
page.on("requestfailed", (r) => failed.push(`${r.failure()?.errorText} ${r.url().slice(0, 140)}`));
page.on("response", (r) => { if (r.status() >= 400) failed.push(`HTTP ${r.status()} ${r.url().slice(0, 140)}`); });

await page.goto(url, { waitUntil: "networkidle2", timeout: 45000 }).catch((e) => errors.push("NAV " + e.message));
await new Promise((r) => setTimeout(r, WAIT));

if (CLICK) {
  for (const sel of CLICK.split("||")) {
    try { await page.click(sel); await new Promise((r) => setTimeout(r, 2500)); }
    catch (e) { errors.push(`CLICK_FAIL ${sel}: ${e.message.slice(0, 80)}`); }
  }
}
if (JS) {
  try {
    const v = await page.evaluate(JS);
    console.log("JS_RESULT " + JSON.stringify(v));
  } catch (e) { console.log("JS_ERROR " + e.message.slice(0, 200)); }
}

await page.screenshot({ path: out, fullPage: flag("full") });
console.log("SHOT " + out);
console.log("ERRORS " + errors.length);
for (const e of errors.slice(0, 8)) console.log("  ! " + e);
console.log("FAILED " + failed.length);
for (const f of [...new Set(failed)].slice(0, 10)) console.log("  x " + f);
await browser.close();
