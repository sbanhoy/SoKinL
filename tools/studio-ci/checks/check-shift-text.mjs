// check-shift-text.mjs — kiểm HỢP ĐỒNG CHỮ của ca tự động (tools/youtube/user-loop/steps-17h.mjs) trên giao diện thật.
// Claude viết sau sự cố 13/11: ca 17h hỏng 3 lần vì trang mới đổi "Mã Project" thành "Mã dự án".
// CHẠY THEO YÊU CẦU (không nằm trong CI mặc định): tạo MỘT project thật, bấm dựng, kiểm chữ, rồi HUỶ job ngay.
//   node tools/studio-ci/checks/check-shift-text.mjs --base http://127.0.0.1:4317 [--kit option-compare]
import puppeteer from "../../../hypit-lab/probe/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

const arg = (n, d = null) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : d; };
const BASE = arg("base", "http://127.0.0.1:4317");
const KIT = arg("kit", "option-compare");
const results = [];
const ok = (name, pass, detail = "") => results.push({ name, pass: !!pass, detail: String(detail ?? "").slice(0, 400) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
let projectId = null;
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE}/`, { waitUntil: "networkidle2", timeout: 60000 });
  await sleep(2000);
  // Bước 1-2 của ca: đủ 2 chế độ theo CHỮ, chọn marketer.
  const labels = await page.evaluate(() => [...document.querySelectorAll(".home-persona-btn")].map((b) => b.innerText || ""));
  ok("s1 trang chủ có chữ 'Làm nhanh đăng MXH' và 'Edit chuyên sâu'", labels.some((t) => /Làm nhanh đăng MXH/.test(t)) && labels.some((t) => /Edit chuyên sâu/.test(t)), JSON.stringify(labels));
  await page.click('.home-persona-btn[data-home-persona="marketer"]');
  // Bước 3: mở kit qua nút chữ đúng "Danh sách" rồi dòng .krow (đường dự phòng của ca).
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.textContent.trim() === "Danh sách"); if (b) b.click(); });
  await sleep(800);
  const row = `.krow[data-open="${KIT}"]`;
  ok(`s2 có ${row} sau khi bấm 'Danh sách'`, await page.$(row));
  await page.click(row).catch(() => {});
  await page.waitForSelector("#wsPrompt", { timeout: 15000 });
  // Bước 4-5: nhập chủ đề, bấm dựng, chờ ĐÚNG điều kiện của steps-17h.mjs:274-285.
  await page.click("#wsPrompt");
  await page.type("#wsPrompt", "Kiểm hợp đồng chữ: ba dụng cụ pha cà phê cho người mới (job này sẽ bị huỷ ngay)", { delay: 5 });
  await page.click("#wsBuild");
  const started = await page.waitForFunction(() => {
    const box = document.querySelector("#wsReply");
    if (!box || !box.classList.contains("show")) return false;
    const t = box.innerText || "";
    if (/Bước 1 bắt buộc|Chưa tạo được dự án|Không kết nối được|Máy chủ báo lỗi/.test(t)) return "error";
    return /Mã Project|Đã tạo Project/.test(t) ? "ok" : false;
  }, { timeout: 120000 }).then((h) => h.jsonValue()).catch(() => "timeout");
  const replyText = await page.evaluate(() => (document.querySelector("#wsReply")?.innerText || "").slice(0, 260));
  ok("s3 sau khi bấm dựng: #wsReply.show có chữ khớp /Mã Project|Đã tạo Project/ (điều kiện của ca tự động)", started === "ok", `${started} :: ${replyText}`);
  projectId = await page.evaluate(() => {
    const box = document.querySelector("#wsReply"); if (!box) return null;
    const code = box.querySelector(".bld-project code") || box.querySelector("code");
    const fromCode = (code?.innerText || "").trim();
    if (/^[a-z0-9-]{3,}$/.test(fromCode)) return fromCode;
    const a = box.querySelector('a[href^="/review/rev_"]'); const href = a?.getAttribute("href") || "";
    return href.startsWith("/review/rev_") ? decodeURIComponent(href.slice("/review/rev_".length)) : null;
  });
  ok("s4 đọc được mã project theo đúng cách của ca tự động", projectId && /^[a-z0-9-]{3,}$/.test(projectId), projectId);
  const st = await page.evaluate(() => { const box = document.querySelector("#wsReply"); return { fail: !!box?.querySelector(".bld-fail"), text: (box?.innerText || "") + " " + (document.querySelector("#bldHead")?.innerText || "") }; });
  ok("s5 đang dựng bình thường KHÔNG khớp mẫu báo hỏng của ca (/Chưa dựng được|✕|\\(failed\\)|Dựng chưa xong|job failed/)", !st.fail && !/Chưa dựng được|✕|\(failed\)|Dựng chưa xong|job failed/i.test(st.text), st.text.slice(0, 200));
  // Huỷ job ngay để không tốn máy.
  const cancel = await page.evaluate(async (pid) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const r = await fetch(`/api/projects/${encodeURIComponent(pid)}/current-job`).then((x) => x.json()).catch(() => ({}));
      const job = r.job || r; const id = job && (job.id || job.jobId);
      if (id && !["done", "failed", "cancelled", "canceled"].includes(job.state)) { const c = await fetch(`/api/jobs/${encodeURIComponent(id)}/cancel`, { method: "POST" }); out.push(`${id}:${c.status}`); }
      await new Promise((res) => setTimeout(res, 3000));
      const q = await fetch("/api/queue").then((x) => x.json()).catch(() => ({}));
      const running = [...(q.heavy?.running || []), ...(q.light?.running || [])].filter((j) => j.projectId === pid || !j.projectId);
      if (!running.length && i > 1) break;
    }
    return out;
  }, projectId);
  ok("s6 đã gửi lệnh huỷ job thử", cancel.length > 0, cancel.join(","));
} catch (e) { ok("LỖI CHẠY KIỂM TRA", false, e.stack || e.message); } finally { await browser.close(); }

const fail = results.filter((r) => !r.pass);
for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}${r.pass ? "" : "  ← " + r.detail}`);
console.log(`\nTỔNG: ${results.length - fail.length}/${results.length} đạt · project thử: ${projectId} · ${BASE}`);
process.exit(fail.length ? 1 : 0);
