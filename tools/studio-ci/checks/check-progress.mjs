// check-progress.mjs — nghiệm thu thẻ tiến trình của studio-next. Claude viết; worker KHÔNG sửa file này.
// node tools/studio-ci/checks/check-progress.mjs --base http://127.0.0.1:4317 --home /studio-next.html
// Không tạo project, không dựng: chỉ gọi các hàm thuần trang phơi ra ở window.__studioNextTest + xem thẻ demo.
import puppeteer from "../../../hypit-lab/probe/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

const arg = (n, d = null) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : d; };
const BASE = arg("base", "http://127.0.0.1:4317");
const HOME = arg("home", "/studio-next.html");
const JARGON = /Gate|HyperFrames|review-ui|stamp|verify|\(AI\)|snapshot|timeline/i;
const results = [];
const ok = (name, pass, detail = "") => results.push({ name, pass: !!pass, detail: String(detail ?? "").slice(0, 300) });

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.setRequestInterception(true);
  page.on("request", (r) => (r.method() !== "GET" && /\/api\/(quickstart|projects\/|jobs\/)/.test(r.url()) ? r.abort().catch(() => {}) : r.continue().catch(() => {})));
  await page.goto(`${BASE}${HOME}?type=tech&demo=progress`, { waitUntil: "networkidle2", timeout: 45000 });
  await new Promise((r) => setTimeout(r, 2500));

  const api = await page.evaluate(() => { const t = window.__studioNextTest; return t ? Object.keys(t) : null; });
  ok("p01 có window.__studioNextTest với friendlySteps, friendlyHead, etaText", api && ["friendlySteps", "friendlyHead", "etaText"].every((k) => api.includes(k)), JSON.stringify(api));

  // Bước thật của mọi kit lấy từ /api/kits → kiểm ánh xạ nhãn cho TẤT CẢ kit.
  const kits = await page.evaluate(async () => { const j = await (await fetch("/api/kits")).json(); return (j.kits || j || []).map((k) => ({ id: k.id, steps: (k.steps || []).map((s) => ({ id: s.id, label: s.label })) })); });
  ok("p02 đọc được bước của các kit từ /api/kits", kits.length >= 35 && kits.every((k) => Array.isArray(k.steps)), `kits=${kits.length}`);
  if (api) {
    const bad = await page.evaluate((kits, jargonSrc) => {
      const J = new RegExp(jargonSrc, "i"); const T = window.__studioNextTest; const out = [];
      for (const k of kits) {
        if (!k.steps.length) continue;
        for (let cur = 0; cur < k.steps.length; cur++) {
          const raw = [{ id: "quickstart-draft", label: "Viết kịch bản v1 (AI)", state: "done" }].concat(k.steps.map((s, i) => ({ id: s.id, label: s.label, state: i < cur ? "done" : i === cur ? "running" : "pending" })));
          let f; try { f = T.friendlySteps(raw); } catch (e) { out.push(`${k.id}@${cur}: throw ${e.message}`); break; }
          const labels = f.map((x) => x.label);
          if (new Set(labels).size !== labels.length) { out.push(`${k.id}@${cur}: nhãn trùng ${labels.join(">")}`); break; }
          if (labels.some((l) => J.test(l) || !l || l.length > 28)) { out.push(`${k.id}@${cur}: nhãn kỹ thuật/dài ${labels.join(">")}`); break; }
          if (f.filter((x) => x.state === "current").length !== 1) { out.push(`${k.id}@${cur}: số current != 1 (${f.map((x) => x.state).join(",")})`); break; }
          const iCur = f.findIndex((x) => x.state === "current");
          if (f.slice(0, iCur).some((x) => x.state !== "done") || f.slice(iCur + 1).some((x) => x.state !== "pending")) { out.push(`${k.id}@${cur}: thứ tự trạng thái sai (${f.map((x) => x.state).join(",")})`); break; }
          const head = String(T.friendlyHead(raw[cur + 1]) || "");
          if (!head || J.test(head)) { out.push(`${k.id}@${cur}: head kỹ thuật "${head}"`); break; }
        }
      }
      return out;
    }, kits, JARGON.source);
    ok("p03 mọi kit × mọi bước: nhãn không trùng, không thuật ngữ, đúng 1 bước đang chạy, thứ tự done→current→pending", bad.length === 0, bad.slice(0, 4).join(" || "));

    const eta = await page.evaluate(() => { const T = window.__studioNextTest; const e = { p50Sec: 161, p90Sec: 487 };
      return { a: T.etaText(10, e), b: T.etaText(177, e), c: T.etaText(400, e), d: T.etaText(700, e), n: T.etaText(200, {}) }; });
    ok("p04 ETA: 10 giây → có 'Đã chạy 00:10' và 'còn khoảng'", /Đã chạy 00:10/.test(eta.a) && /còn khoảng/.test(eta.a), eta.a);
    ok("p05 ETA: 02:57 và 06:40 KHÔNG báo 'lâu hơn thường lệ' (chưa quá p90 + 75 giây)", !/lâu hơn/.test(eta.b) && !/lâu hơn/.test(eta.c), `${eta.b} | ${eta.c}`);
    ok("p06 ETA: 11:40 báo 'lâu hơn thường lệ'", /lâu hơn/.test(eta.d), eta.d);
    ok("p07 ETA không có số liệu vẫn ra chuỗi hợp lệ", /Đã chạy 03:20/.test(eta.n), eta.n);
  }
  const demo = await page.evaluate(() => ({ head: document.querySelector("#bldHead")?.innerText || "", steps: [...document.querySelectorAll(".bld-step")].map((s) => ({ t: s.innerText.replace(/[✓•\s]+/g, " ").trim(), s: s.dataset.state })), card: document.querySelector("#wsReply")?.innerText || "" }));
  const dl = demo.steps.map((x) => x.t);
  ok("p08 thẻ demo: nhãn bước không trùng, không thuật ngữ", dl.length >= 4 && new Set(dl).size === dl.length && !dl.some((l) => JARGON.test(l)) && !JARGON.test(demo.head), `${demo.head} :: ${dl.join(">")}`);
  ok("p09 thẻ demo: không hiện tiêu đề mẫu 'Vì sao model nhỏ'", !/Vì sao model nhỏ/.test(demo.card));
} catch (e) { ok("LỖI CHẠY KIỂM TRA", false, e.stack || e.message); } finally { await browser.close(); }

const fail = results.filter((r) => !r.pass);
for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}${r.pass ? "" : "  ← " + r.detail}`);
console.log(`\nTỔNG: ${results.length - fail.length}/${results.length} đạt · ${BASE}${HOME}`);
process.exit(fail.length ? 1 : 0);
