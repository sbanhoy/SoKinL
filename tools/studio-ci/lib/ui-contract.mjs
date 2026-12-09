// ui-contract.mjs — kiểm 14 mục hợp đồng tự động hoá (ux-audit.md mục 3) trên Chrome thật.
// Chỉ đọc/bấm chuyển chế độ, KHÔNG bấm dựng video.
import fs from "node:fs";
import path from "node:path";
import { ROOT, parseArgs } from "./common.mjs";
import puppeteer from "../../../hypit-lab/probe/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

const a = parseArgs();
const BASE = String(a.base || "http://127.0.0.1:4317").replace(/\/+$/, "");
const HOME = String(a.home || "/");
const url = (qs = "") => `${BASE}${HOME === "/" ? "/" : HOME}${qs}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const ok = (name, pass, detail = "") => results.push({ name, pass: !!pass, detail: String(detail ?? "").slice(0, 200) });
const OPTIONAL = /\/api\/(route|eta)(\?|$)/;

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

async function open(w, h, target, wait = 2500) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  page._errs = [];
  page.on("console", (m) => {
    if (m.type() === "error" && !OPTIONAL.test(m.location()?.url || "")) page._errs.push(m.text().slice(0, 160));
  });
  page.on("pageerror", (e) => page._errs.push("PAGEERROR " + String(e).slice(0, 160)));
  await page.goto(target, { waitUntil: "networkidle2", timeout: 45000 }).catch((e) => page._errs.push("NAV " + e.message));
  await sleep(wait);
  return page;
}

try {
  const p1 = await open(1440, 900, url());
  ok("trang chủ nạp được (có body)", await p1.evaluate(() => !!document.body && document.body.children.length > 0));
  ok("có .home-persona-btn[data-home-persona] ≥ 2", (await p1.evaluate(() => document.querySelectorAll(".home-persona-btn[data-home-persona]").length)) >= 2);
  const pBtn = await p1.evaluate(() => !!document.querySelector('.home-persona-btn[data-home-persona="marketer"]'));
  await p1.evaluate(() => document.querySelector('.home-persona-btn[data-home-persona="marketer"]')?.click());
  await sleep(400);
  ok("bấm chế độ marketer nhận .on/aria-pressed", await p1.evaluate(() => {
    const el = document.querySelector('.home-persona-btn[data-home-persona="marketer"]');
    return !!el && (el.classList.contains("on") || el.getAttribute("aria-pressed") === "true");
  }), pBtn ? "" : "không có nút marketer");
  const dsBtn = await p1.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => x.textContent.trim() === "Danh sách");
    if (!b) return false;
    b.click();
    return true;
  });
  await sleep(1200);
  const kits = await p1.evaluate(async () => {
    try {
      const k = await fetch("/api/kits").then((r) => r.json());
      return Array.isArray(k) ? k.length : (k?.kits?.length ?? 0);
    } catch {
      return 0;
    }
  });
  const krow = await p1.evaluate(() => document.querySelectorAll(".krow[data-open]").length);
  ok("có nút chữ đúng 'Danh sách'", dsBtn);
  ok(`Danh sách có .krow[data-open] đủ kit (${krow}/${kits})`, kits > 0 && krow >= kits, `krow=${krow} kits=${kits}`);
  ok("trang chủ không lỗi console", p1._errs.length === 0, p1._errs.slice(0, 2).join(" | "));

  const p2 = await open(1440, 900, url("?type=tech"), 3500);
  for (const sel of ["#wsPrompt", "#wsFileInput", "#wsFileList", "#wsBuild", "#wsReply", ".su-persona-tab[data-persona-mode]"])
    ok(`trang kit có ${sel}`, await p2.evaluate((s) => !!document.querySelector(s), sel));
  ok("trang kit không lỗi console", p2._errs.length === 0, p2._errs.slice(0, 2).join(" | "));

  const p3 = await open(390, 844, url(), 2000);
  const sw = await p3.evaluate(() => document.documentElement.scrollWidth);
  ok(`390px không tràn ngang (scrollWidth ${sw})`, sw <= 392);

  for (const p of [p1, p2, p3]) await p.close().catch(() => {});
} catch (e) {
  ok("ui-contract chạy được", false, e.message);
} finally {
  await browser.close().catch(() => {});
}

const bad = results.filter((r) => !r.pass);
const shots = path.join(ROOT, "tmp/ci");
fs.mkdirSync(shots, { recursive: true });
if (bad.length) {
  console.log(`FAIL ${bad.length}/${results.length} mục hợp đồng: ${bad.map((b) => b.name).join("; ")}`);
  for (const b of bad) if (b.detail) console.log(`  ${b.name}: ${b.detail}`);
  process.exit(1);
}
console.log(`ok ${results.length}/${results.length} mục hợp đồng (persona, Danh sách ${results.find((r) => r.name.startsWith("Danh sách"))?.name.match(/\((\d+\/\d+)\)/)?.[1] || ""}, trang kit, 390px)`);
