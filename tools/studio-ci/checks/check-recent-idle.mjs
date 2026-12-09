#!/usr/bin/env node
// check-recent-idle.mjs — Bộ kiểm của Claude (DSH KHÔNG được sửa file này).
// Ca tự động 06h ngày 14/11 hỏng 3 lần: trang chủ không bao giờ "networkidle2" vì checkRecentExpiry()
// gọi fetch() mà không đọc thân phản hồi 404 → Chrome giữ request mở. Bộ kiểm dựng lại đúng tình huống:
// localStorage có 4 "video gần đây" đã hết hạn → trang phải đạt networkidle2 trong 20 s và gắn nhãn hết hạn.
//   node tools/studio-ci/checks/check-recent-idle.mjs [--base http://127.0.0.1:4317]
import puppeteer from "../../../hypit-lab/probe/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

const bi = process.argv.indexOf("--base");
const base = ((bi > 1 && process.argv[bi + 1]) || "http://127.0.0.1:4317").replace(/\/+$/, "");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
const now = Date.now();
const recent = ["het-han-kiem-tra-1", "het-han-kiem-tra-2", "het-han-kiem-tra-3", "het-han-kiem-tra-4"].map((id, i) => ({ id, kit: "option-compare", title: `Video thử ${i + 1}`, state: "done", ts: now - (i + 1) * 3600e3 }));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"], defaultViewport: { width: 1440, height: 900 } });
try {
  const page = await browser.newPage();
  // Chặn mọi request ghi (POST/PUT/DELETE) để không tạo dữ liệu thật.
  await page.setRequestInterception(true);
  page.on("request", (r) => (r.method() === "GET" || r.method() === "HEAD" ? r.continue() : r.abort()));
  // Đặt "video gần đây" vào localStorage trước khi trang chạy (thử cả 2 dạng khoá thường gặp).
  await page.evaluateOnNewDocument((items) => {
    try {
      localStorage.setItem("sokinlRecent", JSON.stringify(items));
    } catch {}
  }, recent);
  const t0 = Date.now();
  let err = null;
  try {
    await page.goto(`${base}/`, { waitUntil: "networkidle2", timeout: 20000 });
  } catch (e) {
    err = e.message;
  }
  rec("trang chu dat networkidle2 khi co 4 video gan day da het han", !err, err ? err : `${Date.now() - t0} ms`);
  await new Promise((r) => setTimeout(r, 1500));
  const st = await page.evaluate(() => {
    const items = [...document.querySelectorAll("#recentStrip .recent-item[data-project]")];
    return { shown: items.length, expired: items.filter((a) => a.dataset.expired === "1" || a.classList.contains("is-expired")).length };
  });
  rec("van hien muc 'video gan day' va gan nhan het han", st.shown >= 1 && st.expired === st.shown, JSON.stringify(st));
  // Lần 2: tải lại (giống ca chạy lại) cũng phải yên.
  let err2 = null;
  try {
    await page.reload({ waitUntil: "networkidle2", timeout: 20000 });
  } catch (e) {
    err2 = e.message;
  }
  rec("tai lai trang cung dat networkidle2", !err2, err2 || "");
} finally {
  await browser.close();
}
console.log(`check-recent-idle: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
