// check-ime-enter.mjs — NGHIỆM THU ĐỘC LẬP: bấm Enter lúc đang gõ dở bằng bộ gõ (IME, vd tiếng Việt trên iPhone/macOS)
// KHÔNG được gửi; Enter bình thường vẫn gửi. Claude (PC) viết 14/11/2026; worker KHÔNG được sửa file này.
//   node tools/studio-ci/checks/check-ime-enter.mjs --file <ứng viên studio-next.js> --orig <bản gốc> [--base http://127.0.0.1:4317] [--no-browser] [--out r.json]
// Hợp đồng với người sửa: 4 chỗ phải giữ dạng `sayIn|wsIn|popInp|commentInput.addEventListener("keydown", <hàm>)`;
// được thêm hàm phụ dùng chung (khai báo bằng function/const ở bất kỳ đâu trong file) và listener
// compositionstart/compositionend gắn trên CHÍNH ô đó. Exit 0 = mọi mục đạt.
import fs from "node:fs";
import vm from "node:vm";
import { spawnSync } from "node:child_process";

const arg = (n, d = null) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : d; };
const FILE = arg("file"), ORIG = arg("orig"), BASE = arg("base", "http://127.0.0.1:4317"), OUT = arg("out");
const NO_BROWSER = process.argv.includes("--no-browser");
if (!FILE || !ORIG) { console.error("thiếu --file hoặc --orig"); process.exit(2); }
const src = fs.readFileSync(FILE, "utf8"), orig = fs.readFileSync(ORIG, "utf8");
const results = [];
const ok = (name, pass, detail = "", tier = "core") => results.push({ name, pass: !!pass, tier, detail: String(detail ?? "").slice(0, 240) });

/* ---------- lexer tối giản: bỏ qua chuỗi, template, comment, regex ---------- */
const KW = new Set(["return", "typeof", "case", "in", "of", "void", "delete", "throw", "else", "instanceof", "new", "yield", "await"]);
function skipNonCode(s, i) {
  const c = s[i], d = s[i + 1];
  if (c === "/" && d === "/") { const j = s.indexOf("\n", i); return j < 0 ? s.length : j; }
  if (c === "/" && d === "*") { const j = s.indexOf("*/", i + 2); return j < 0 ? s.length : j + 2; }
  if (c === '"' || c === "'") { let j = i + 1; while (j < s.length && s[j] !== c && s[j] !== "\n") { if (s[j] === "\\") j++; j++; } return j + 1; }
  if (c === "`") {
    let j = i + 1;
    while (j < s.length && s[j] !== "`") {
      if (s[j] === "\\") { j += 2; continue; }
      if (s[j] === "$" && s[j + 1] === "{") { const e = matchClose(s, j + 1); j = e < 0 ? s.length : e + 1; continue; }
      j++;
    }
    return j + 1;
  }
  if (c === "/") {
    let b = i - 1; while (b >= 0 && /\s/.test(s[b])) b--;
    const p = b < 0 ? "" : s[b];
    let isRe = b < 0 || /[(,=:[!&|?{};+\-*%<>~^]/.test(p);
    if (/[\w$]/.test(p)) { let w = b; while (w >= 0 && /[\w$]/.test(s[w])) w--; isRe = KW.has(s.slice(w + 1, b + 1)); }
    if (!isRe) return -1;
    let j = i + 1, inClass = false;
    while (j < s.length) {
      const ch = s[j];
      if (ch === "\\") { j += 2; continue; }
      if (ch === "\n") return -1;
      if (ch === "[") inClass = true; else if (ch === "]") inClass = false; else if (ch === "/" && !inClass) break;
      j++;
    }
    j++; while (/[a-z]/i.test(s[j] || "")) j++;
    return j;
  }
  return -1;
}
function matchClose(s, i) {
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    const k = skipNonCode(s, j); if (k > j) { j = k - 1; continue; }
    const ch = s[j];
    if (ch === "(" || ch === "[" || ch === "{") depth++;
    else if (ch === ")" || ch === "]" || ch === "}") { depth--; if (depth === 0) return j; }
  }
  return -1;
}
// điểm kết thúc một biểu thức/đối số ở cấp ngoài cùng
function scanTop(s, i, stops, nlEnds = false) {
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    const k = skipNonCode(s, j); if (k > j) { j = k - 1; continue; }
    const ch = s[j];
    if ("([{".includes(ch)) depth++;
    else if (")]}".includes(ch)) { if (depth === 0) return j; depth--; }
    else if (depth === 0 && stops.includes(ch)) return j;
    else if (depth === 0 && nlEnds && ch === "\n") {
      const before = s.slice(i, j).trimEnd(), after = s.slice(j + 1).trimStart();
      if (before && !/(=>|[=+\-*/&|?:,(])$/.test(before) && !/^[.?:&|+\-*/,)]/.test(after)) return j;
    }
  }
  return s.length;
}
const esc = (x) => x.replace(/[$]/g, "\\$");
function findListeners(s, v, type) {
  const re = new RegExp(`(?<![\\w$.])${esc(v)}\\s*\\.\\s*addEventListener\\s*\\(\\s*(["'])${type}\\1\\s*,`, "g");
  const out = []; let m;
  while ((m = re.exec(s))) { const st = m.index + m[0].length, en = scanTop(s, st, ","); out.push({ pos: m.index, code: s.slice(st, en).trim() }); }
  return out;
}
function findDef(s, name, before) {
  const cands = [];
  const reFn = new RegExp(`(?:async\\s+)?function\\s*\\*?\\s*${esc(name)}\\s*\\(`, "g"); let m;
  while ((m = reFn.exec(s))) {
    const p = m.index + m[0].length - 1, pc = matchClose(s, p), b = s.indexOf("{", pc), e = matchClose(s, b);
    if (pc > 0 && e > 0) cands.push({ pos: m.index, expr: s.slice(m.index, e + 1) });
  }
  const reVar = new RegExp(`(?<![\\w$.])(?:const|let|var)\\s+${esc(name)}\\s*(=(?!=)|;|,|\\n)`, "g");
  while ((m = reVar.exec(s))) {
    if (m[1].startsWith("=")) { const st = m.index + m[0].length, en = scanTop(s, st, ";,", true); cands.push({ pos: m.index, expr: s.slice(st, en).trim() }); }
    else cands.push({ pos: m.index, noInit: true });
  }
  if (!cands.length) return null;
  const prior = cands.filter((c) => c.pos < before);
  return prior.length ? prior[prior.length - 1] : cands[0];
}

/* ---------- môi trường chạy thử một handler (vm riêng, biến tự do đi qua proxy) ---------- */
function makeEnv(s, stubs, calls, pos, clock, notes) {
  const ctx = vm.createContext({ performance: { now: () => clock.t } });
  const G = vm.runInContext("globalThis", ctx);
  const store = new Map(Object.entries(stubs));
  const resolving = new Set();
  const spy = (k) => function () { calls.push(k); return undefined; };
  let proxy;
  const evalIn = (expr) => vm.runInContext(`(function(__s){ with(__s){ return (${expr}\n); } })`, ctx)(proxy);
  proxy = new Proxy({}, {
    has: (_, k) => typeof k === "string",
    get: (_, k) => {
      if (typeof k !== "string") return undefined;
      if (store.has(k)) return store.get(k);
      if (k in G) return G[k];
      if (!resolving.has(k)) {
        const def = findDef(s, k, pos);
        if (def) {
          resolving.add(k);
          try { const v = def.noInit ? undefined : evalIn(def.expr); store.set(k, v); return v; }
          catch (e) { notes.add(`không dựng được '${k}': ${e.message.slice(0, 80)}`); }
          finally { resolving.delete(k); }
        }
      }
      const f = spy(k); store.set(k, f); return f;
    },
    set: (_, k, v) => { store.set(k, v); return true; },
  });
  return { evalIn, store };
}

const TARGETS = [
  { id: "say", v: "sayIn", act: "sayVideo", stubs: () => ({}) },
  { id: "ws", v: "wsIn", act: "runBuild", stubs: () => ({}) },
  { id: "pop", v: "popInp", act: "addCommentNow", shift: true, esc: true, pd: true,
    stubs: () => ({ commentInput: { value: "" }, state: {}, videoPopoverLayer: { innerHTML: "x" } }) },
  { id: "comment", v: "commentInput", act: "addCommentNow", shift: true, ctrl: true, pd: true,
    stubs: (calls) => ({ btnFinishReview: { click: () => calls.push("finish") } }) },
];
const TYPES = ["keydown", "compositionstart", "compositionend"];
const notes = new Set();

function run(t, steps) {
  const calls = [], clock = { t: 0 }, el = { id: t.id, value: "xin chào", focus() {}, blur() {} };
  const stubs = { [t.v]: el, [t.act]: function () { calls.push(t.act); return Promise.resolve(); }, ...t.stubs(calls) };
  const L = Object.fromEntries(TYPES.map((ty) => [ty, findListeners(src, t.v, ty)]));
  const pos = L.keydown[0]?.pos ?? 0;
  const env = makeEnv(src, stubs, calls, pos, clock, notes);
  const fns = Object.fromEntries(TYPES.map((ty) => [ty, L[ty].map((h) => env.evalIn(h.code))]));
  const evs = [];
  for (const [type, o] of steps) {
    clock.t = o.t ?? clock.t;
    const ev = { type, key: o.key, code: o.key === "Enter" ? "Enter" : o.key, keyCode: o.keyCode ?? 0, which: o.keyCode ?? 0,
      isComposing: !!o.isComposing, shiftKey: !!o.shiftKey, ctrlKey: !!o.ctrlKey, metaKey: !!o.metaKey, altKey: false, repeat: false,
      timeStamp: clock.t, target: el, currentTarget: el, data: "ệ", defaultPrevented: false,
      preventDefault() { this.defaultPrevented = true; }, stopPropagation() {}, stopImmediatePropagation() {}, getModifierState: () => false };
    evs.push(ev);
    for (const fn of fns[type]) if (typeof fn === "function") fn.call(el, ev);
  }
  return { calls, evs, store: env.store, n: L.keydown.length };
}
const K = (o) => ["keydown", { key: "Enter", keyCode: 13, ...o }];
const cnt = (calls, k) => calls.filter((c) => c === k).length;

/* ---------- S: cú pháp + kỷ luật phạm vi sửa ---------- */
const syn = spawnSync(process.execPath, ["--check", FILE], { encoding: "utf8" });
ok("s01 cú pháp JS hợp lệ (node --check)", syn.status === 0, (syn.stderr || "").split("\n").slice(0, 4).join(" "));
const anchors = [];
orig.split("\n").forEach((ln, i) => { for (const t of TARGETS) if (new RegExp(`(?<![\\w$.])${t.v}\\s*\\.\\s*addEventListener\\(\\s*["']keydown`).test(ln)) anchors.push(i + 1); });
const df = spawnSync("diff", ["-U0", ORIG, FILE], { encoding: "utf8", maxBuffer: 64 << 20 });
let added = 0, removed = 0, outside = [];
for (const h of (df.stdout || "").split(/\n(?=@@ )/)) {
  const m = /^@@ -(\d+)(?:,(\d+))? \+\d+(?:,\d+)? @@/.exec(h); if (!m) continue;
  const a = +m[1], b = m[2] === undefined ? 1 : +m[2], lo = a, hi = Math.max(a, a + b - 1);
  const lines = h.split("\n").slice(1), ad = lines.filter((l) => l.startsWith("+")).length, rm = lines.filter((l) => l.startsWith("-")).length;
  added += ad; removed += rm;
  if (!anchors.some((x) => x >= lo - 15 && x <= hi + 15)) outside.push({ at: a, ad, rm });
}
const helperOk = outside.length === 0 || (outside.length === 1 && outside[0].rm === 0 && outside[0].ad <= 25);
ok("s02 chỉ sửa quanh 4 chỗ bắt Enter (cho phép thêm 1 khối hàm phụ ≤ 25 dòng, không xoá ở nơi khác)", anchors.length === 4 && helperOk,
  `anchors=${anchors.join(",")} ngoài vùng=${JSON.stringify(outside).slice(0, 160)}`);
ok("s03 tổng thay đổi nhỏ (thêm+xoá ≤ 80 dòng)", added + removed <= 80, `+${added} -${removed}`);

/* ---------- V: chạy thử từng handler bằng sự kiện giả lập ---------- */
for (const t of TARGETS) {
  const tag = `${t.id}(${t.v})`;
  let r;
  try { r = run(t, [K({ t: 1000 })]); }
  catch (e) { ok(`v-${t.id} dựng được handler`, false, e.message); continue; }
  ok(`v-${t.id}-0 tìm thấy ${t.v}.addEventListener("keydown", …)`, r.n >= 1, `số listener=${r.n}`);
  if (r.n < 1) continue;
  const tryRun = (steps) => { try { return run(t, steps); } catch (e) { return { err: e.message, calls: [], evs: [], store: new Map() }; } };
  r = tryRun([K({ t: 1000 })]);
  ok(`v-${t.id}-N ${tag}: Enter thường → gửi đúng 1 lần`, !r.err && cnt(r.calls, t.act) === 1 && (!t.pd || r.evs[0]?.defaultPrevented), r.err || `gọi=${cnt(r.calls, t.act)} preventDefault=${r.evs[0]?.defaultPrevented}`);
  r = tryRun([["compositionstart", { t: 0 }], K({ t: 100, keyCode: 229, isComposing: true }), ["compositionend", { t: 101 }]]);
  ok(`v-${t.id}-C ${tag}: Enter lúc đang gõ dở (Chrome/Firefox) → KHÔNG gửi`, !r.err && cnt(r.calls, t.act) === 0, r.err || `gọi=${cnt(r.calls, t.act)}`);
  r = tryRun([["compositionstart", { t: 0 }], ["compositionend", { t: 100 }], K({ t: 100, keyCode: 229, isComposing: false })]);
  ok(`v-${t.id}-S ${tag}: ca Safari (sự kiện tới lệch thứ tự) → KHÔNG gửi`, !r.err && cnt(r.calls, t.act) === 0, r.err || `gọi=${cnt(r.calls, t.act)}`, "safari");
  r = tryRun([["compositionstart", { t: 0 }], ["compositionend", { t: 100 }], K({ t: 3000 })]);
  ok(`v-${t.id}-N2 ${tag}: gõ xong một lúc rồi Enter → vẫn gửi`, !r.err && cnt(r.calls, t.act) === 1, r.err || `gọi=${cnt(r.calls, t.act)}`);
  if (t.shift) { r = tryRun([K({ t: 1000, shiftKey: true })]); ok(`v-${t.id}-H ${tag}: Shift+Enter giữ như cũ (không gửi)`, !r.err && cnt(r.calls, t.act) === 0, r.err || `gọi=${cnt(r.calls, t.act)}`); }
  if (t.ctrl) { r = tryRun([K({ t: 1000, ctrlKey: true })]); ok(`v-${t.id}-X ${tag}: Ctrl+Enter giữ như cũ (bấm Hoàn tất, không thêm nhận xét)`, !r.err && r.calls.includes("finish") && cnt(r.calls, t.act) === 0, r.err || r.calls.join(",")); }
  if (t.esc) { r = tryRun([["keydown", { key: "Escape", keyCode: 27, t: 1000 }]]); ok(`v-${t.id}-E ${tag}: Escape giữ như cũ (đóng popover)`, !r.err && r.store.get("state")?.hideSpotPopover === true, r.err || ""); }
}

/* ---------- B: trang thật với file ứng viên (dry, chặn mọi API tạo/dựng + /api/route) ---------- */
if (!NO_BROWSER) {
  const { default: puppeteer } = await import("../../../hypit-lab/probe/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js");
  const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const open = async () => {
    // mỗi lần mở = hồ sơ trình duyệt sạch (không dính localStorage/sessionStorage của lần trước)
    const bctx = browser.createBrowserContext ? await browser.createBrowserContext() : await browser.createIncognitoBrowserContext();
    const p = await bctx.newPage(); p._errs = []; p._blocked = 0;
    const close0 = p.close.bind(p); p.close = async () => { await close0(); await bctx.close(); };
    await p.setViewport({ width: 1280, height: 860 });
    await p.setRequestInterception(true);
    p.on("request", (req) => {
      const u = req.url();
      if (/\/studio-next\.js(\?|$)/.test(u)) return req.respond({ status: 200, contentType: "application/javascript; charset=utf-8", body: src }).catch(() => {});
      if (req.method() !== "GET" && /\/api\//.test(u)) { p._blocked++; return req.abort("blockedbyclient").catch(() => {}); }
      req.continue().catch(() => {});
    });
    p.on("pageerror", (e) => p._errs.push("PAGEERROR " + String(e).slice(0, 160)));
    p.on("console", (m) => { if (m.type() === "error" && !/blockedbyclient|ERR_BLOCKED|Failed to load resource/i.test(m.text())) p._errs.push(m.text().slice(0, 160)); });
    await p.goto(`${BASE}/studio-next.html?dry=1`, { waitUntil: "networkidle2", timeout: 45000 }).catch((e) => p._errs.push("NAV " + e.message));
    await sleep(1200);
    return p;
  };
  const fired = (p) => p.evaluate(() => (document.getElementById("reply")?.className || "").includes("show") || !!document.getElementById("go")?.disabled || !!document.body.dataset.dryBuild);
  try {
    let p = await open();
    ok("b01 trang studio-next nạp file ứng viên, không lỗi JS, có ô #say", p._errs.length === 0 && await p.$("#say"), p._errs.slice(0, 3).join(" | "));
    await p.click("#say"); await p.type("#say", "thử bộ gõ", { delay: 5 });
    await p.evaluate(() => { const s = document.getElementById("say"); s.dispatchEvent(new CompositionEvent("compositionstart", { data: "" }));
      const ev = new KeyboardEvent("keydown", { key: "Enter", code: "Enter", isComposing: true, bubbles: true, cancelable: true }); Object.defineProperty(ev, "keyCode", { get: () => 229 }); s.dispatchEvent(ev);
      s.dispatchEvent(new CompositionEvent("compositionend", { data: "ệ" })); });
    await sleep(700);
    ok("b02 trình duyệt thật: Enter lúc đang gõ dở ở #say → không gửi", !(await fired(p)));
    await p.close();
    p = await open();
    await p.click("#say"); await p.type("#say", "thử bộ gõ", { delay: 5 });
    const base3 = await fired(p);
    if (base3) ok("b03pre trạng thái trước khi bấm sạch", false, "trang đã ở trạng thái 'đã gửi' trước khi thử");
    await p.evaluate(() => { const s = document.getElementById("say"); s.dispatchEvent(new CompositionEvent("compositionstart", { data: "" }));
      s.dispatchEvent(new CompositionEvent("compositionend", { data: "ệ" }));
      const ev = new KeyboardEvent("keydown", { key: "Enter", code: "Enter", isComposing: false, bubbles: true, cancelable: true }); Object.defineProperty(ev, "keyCode", { get: () => 229 }); s.dispatchEvent(ev); });
    await sleep(700);
    ok("b03 trình duyệt thật: ca Safari ở #say → không gửi", !(await fired(p)), "", "safari");
    await p.close();
    p = await open();
    await p.click("#say"); await p.type("#say", "thử bộ gõ", { delay: 5 });
    await sleep(300); await p.keyboard.press("Enter"); await sleep(1500);
    ok("b04 trình duyệt thật: gõ xong bấm Enter ở #say → vẫn gửi", await fired(p));
    await p.close();
  } catch (e) { ok("b99 chạy được phần trình duyệt", false, e.message); }
  await browser.close();
}

/* ---------- báo cáo ---------- */
for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"} ${r.name}${r.detail && !r.pass ? " — " + r.detail : ""}`);
for (const n of notes) console.log(`NOTE ${n}`);
const tier = (x) => results.filter((r) => r.tier === x);
const core = tier("core"), saf = tier("safari");
console.log(`TÓM TẮT core ${core.filter((r) => r.pass).length}/${core.length} · safari ${saf.filter((r) => r.pass).length}/${saf.length}`);
if (OUT) fs.writeFileSync(OUT, JSON.stringify({ file: FILE, at: new Date().toISOString(), results, notes: [...notes] }, null, 2));
process.exit(results.every((r) => r.pass) ? 0 : 1);
