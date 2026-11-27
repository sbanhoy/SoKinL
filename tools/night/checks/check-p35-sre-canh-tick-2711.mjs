#!/usr/bin/env node
// Bộ kiểm p35-sre-canh-tick-2711 (plan sokinl-tu-chay mục 1 "Canh gác"): sre-daemon báo Telegram khi
//   - dòng cuối tick-shadow.jsonl (trường `at`) cũ hơn 30 phút, hoặc
//   - House /api/telegram/status có polling/connected khác true (hoặc API không trả) LIÊN TỤC > 30 phút.
// Mỗi sự cố báo 1 lần, báo khi hồi phục; gửi hỏng thì thử lại sau ≥10 phút.
// Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
// An toàn: chép canh-tick.mjs (+ test của worker) vào gốc tạm có tools/tg.sh GIẢ, nên dù code gọi nhầm
// đường gửi thật cũng chỉ chạm tg.sh giả. House là máy chủ giả 127.0.0.1:<cổng ngẫu nhiên>. Không mạng ngoài, không LLM.
//   node tools/night/checks/check-p35-sre-canh-tick-2711.mjs
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SRC = path.join(WS, "tools/itops/canh-tick.mjs");
const TEST = path.join(WS, "tools/itops/canh-tick.test.mjs");
const SRE = path.join(WS, "tools/itops/sre-daemon.mjs");
const MAP = path.join(WS, "map/phong-ban/may-launchd.md");
// realpath: TMPDIR trên macOS là symlink (/var → /private/var); không để lệch argv[1] với import.meta.url làm hỏng CLI.
const T = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "chk-p35-")));
process.on("exit", () => {
  try {
    fs.rmSync(T, { recursive: true, force: true });
  } catch {}
});

let fail = 0;
let total = 0;
const rec = (n, ok, d = "") => {
  total++;
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"} ${n}${!ok && d ? " — " + String(d).slice(0, 300) : ""}`);
};
const done = () => {
  console.log(`KẾT LUẬN: ${fail === 0 ? "PASS" : "FAIL"} (${total - fail}/${total})`);
  process.exit(fail === 0 ? 0 : 1);
};

// ---------- 0. File, cú pháp, tĩnh ----------
for (const f of [SRC, TEST, SRE]) rec(`co-${path.relative(WS, f)}`, fs.existsSync(f));
rec("cu-phap-sre-daemon", spawnSync(process.execPath, ["--check", SRE]).status === 0);
const sreSrc = fs.existsSync(SRE) ? fs.readFileSync(SRE, "utf8") : "";
rec("sre-import-canhTick", /import\s*\{[^}]*\bcanhTick\b[^}]*\}\s*from\s*["']\.\/canh-tick\.mjs["']/.test(sreSrc));
{
  const a = sreSrc.indexOf("export async function runSreCycle");
  const b = sreSrc.indexOf("// CLI Entrypoint");
  const body = a >= 0 ? sreSrc.slice(a, b > a ? b : undefined) : "";
  rec("sre-runSreCycle-goi-canhTick-trong-try", /try\s*\{[\s\S]{0,400}?\bcanhTick\s*\(/.test(body));
}
if (!fs.existsSync(SRC)) done();
rec("cu-phap-canh-tick", spawnSync(process.execPath, ["--check", SRC]).status === 0);
const src = fs.readFileSync(SRC, "utf8");
const specs = [...src.matchAll(/(?:^|\n)\s*import\s[^;]*?from\s*["']([^"']+)["']/g)].map((m) => m[1]);
const dyn = [...src.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g)].map((m) => m[1]);
rec("chi-import-node", [...specs, ...dyn].every((s) => s.startsWith("node:")), [...specs, ...dyn].join(","));
rec("khong-goi-thang-telegram-khong-doc-khoa", !/api\.telegram\.org|telegram\.env|TELEGRAM_BOT_TOKEN/.test(src));
rec("mac-dinh-tick-shadow", src.includes("tick-shadow.jsonl"));
rec("mac-dinh-house-url", src.includes("http://127.0.0.1:7787/api/telegram/status"));

// ---------- gốc tạm: bản chép + tg.sh giả ----------
const ROOT = path.join(T, "ws");
fs.mkdirSync(path.join(ROOT, "tools/itops"), { recursive: true });
fs.copyFileSync(SRC, path.join(ROOT, "tools/itops/canh-tick.mjs"));
if (fs.existsSync(TEST)) fs.copyFileSync(TEST, path.join(ROOT, "tools/itops/canh-tick.test.mjs"));
const TGMARK = path.join(T, "tg-mark.txt");
fs.writeFileSync(
  path.join(ROOT, "tools/tg.sh"),
  `#!/bin/bash\n[ "$1" = notify ] && printf '%s\\n' "$2" >> ${JSON.stringify(TGMARK)}\nexit 0\n`,
  { mode: 0o755 },
);
const COPY = path.join(ROOT, "tools/itops/canh-tick.mjs");

// ---------- House giả ----------
const house = { status: 200, body: { polling: true, connected: true, poll_enabled: true }, raw: null, delayMs: 0 };
const srv = http.createServer((req, res) => {
  setTimeout(() => {
    res.writeHead(house.status, { "content-type": "application/json" });
    res.end(house.raw ?? JSON.stringify(house.body));
  }, house.delayMs);
});
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const URL_OK = `http://127.0.0.1:${srv.address().port}/api/telegram/status`;
const URL_DEAD = "http://127.0.0.1:9/api/telegram/status";
const setHouse = (polling, connected, { status = 200, raw = null, delayMs = 0 } = {}) =>
  Object.assign(house, { status, raw, delayMs, body: { polling, connected, poll_enabled: true } });

// ---------- import ----------
let canhTick;
try {
  ({ canhTick } = await import(pathToFileURL(COPY).href));
  rec("import-co-canhTick", typeof canhTick === "function");
} catch (e) {
  rec("import-co-canhTick", false, e.message);
}
if (typeof canhTick !== "function") {
  srv.close();
  done();
}

const M = 60_000;
const T0 = Date.parse("2026-12-01T10:00:00Z");
const iso = (ms) => new Date(ms).toISOString();
const line = (ms) => JSON.stringify({ at: iso(ms), mode: "shadow", stop: false }) + "\n";
let n = 0;
const fx = () => {
  n++;
  return { tickFile: path.join(T, `tick-${n}.jsonl`), stateFile: path.join(T, `st-${n}`, "canh.json") };
};
let sent = [];
let mode = "ok";
const notify = async (text) => {
  sent.push(String(text));
  if (mode === "throw") throw new Error("gui loi gia");
  return mode === "ok";
};
const run = async (f, nowMs, over = {}) => {
  try {
    return await canhTick({ tickFile: f.tickFile, stateFile: f.stateFile, houseUrl: URL_OK, now: iso(nowMs), notify, timeoutMs: 800, ...over });
  } catch (e) {
    return { __nem: e.message };
  }
};
const reset = () => {
  sent = [];
  mode = "ok";
  setHouse(true, true);
};

// 1. Mọi thứ ổn → im lặng
{
  reset();
  const f = fx();
  fs.writeFileSync(f.tickFile, line(T0 - 5 * M));
  const r = await run(f, T0);
  rec("on-dinh-im-lang", sent.length === 0 && r?.tick?.ok === true && r?.house?.ok === true && Array.isArray(r?.gui) && r.gui.length === 0, JSON.stringify(r));
  rec("ghi-state-json", (() => { try { JSON.parse(fs.readFileSync(f.stateFile, "utf8")); return true; } catch { return false; } })());
}

// 2. Tick im 31 phút → báo ngay 1 lần; không lặp; tick chạy lại → báo hồi phục 1 lần
{
  reset();
  const f = fx();
  fs.writeFileSync(f.tickFile, line(T0 - 31 * M));
  const r = await run(f, T0);
  rec("tick-31p-bao", sent.length === 1 && /\[Canh gác\]/.test(sent[0]) && /tick/i.test(sent[0]) && /31\s*phút/.test(sent[0]), JSON.stringify(sent));
  rec("tick-31p-ket-qua", r?.tick?.ok === false && r?.gui?.[0]?.nguon === "tick" && r?.gui?.[0]?.loai === "su-co" && r?.gui?.[0]?.ok === true, JSON.stringify(r?.gui));
  await run(f, T0 + 1 * M);
  await run(f, T0 + 20 * M);
  rec("tick-khong-bao-lap", sent.length === 1, `${sent.length} tin`);
  fs.appendFileSync(f.tickFile, line(T0 + 21 * M));
  const r2 = await run(f, T0 + 22 * M);
  rec("tick-hoi-phuc", sent.length === 2 && /hồi phục/i.test(sent[1]) && /tick/i.test(sent[1]) && r2?.gui?.[0]?.loai === "hoi-phuc", JSON.stringify(sent.slice(1)));
  await run(f, T0 + 23 * M);
  rec("tick-hoi-phuc-1-lan", sent.length === 2, `${sent.length} tin`);
}

// 3. Tick 29 phút → chưa báo
{
  reset();
  const f = fx();
  fs.writeFileSync(f.tickFile, line(T0 - 29 * M));
  const r = await run(f, T0);
  rec("tick-29p-im", sent.length === 0 && r?.tick?.ok === true, JSON.stringify(sent));
}

// 4. Không có file tick → hỏng, báo khi hỏng liên tục > 30 phút; có lại → hồi phục
{
  reset();
  const f = fx();
  const r = await run(f, T0);
  await run(f, T0 + 29 * M);
  rec("thieu-file-chua-bao-som", sent.length === 0 && r?.tick?.ok === false, JSON.stringify(sent));
  await run(f, T0 + 31 * M);
  rec("thieu-file-31p-bao", sent.length === 1 && /tick/i.test(sent[0]), JSON.stringify(sent));
  fs.writeFileSync(f.tickFile, line(T0 + 32 * M));
  await run(f, T0 + 33 * M);
  rec("thieu-file-co-lai-hoi-phuc", sent.length === 2 && /hồi phục/i.test(sent[1]), JSON.stringify(sent));
}

// 5. Dòng cuối dở dang (đang ghi) → lấy dòng hợp lệ trước đó; toàn rác → coi như thiếu
{
  reset();
  const f = fx();
  fs.writeFileSync(f.tickFile, line(T0 - 40 * M) + line(T0 - 5 * M) + '{"at":"2026-12-01T1');
  const r = await run(f, T0);
  rec("dong-do-dang-lay-dong-truoc", sent.length === 0 && r?.tick?.ok === true, JSON.stringify(r?.tick));
  const g = fx();
  fs.writeFileSync(g.tickFile, "hong\n{khong phai json\n");
  const r1 = await run(g, T0);
  await run(g, T0 + 31 * M);
  rec("toan-rac-coi-nhu-thieu", r1?.tick?.ok === false && sent.length === 1, JSON.stringify(sent));
}

// 6. House polling=false: chỉ báo khi hỏng liên tục > 30 phút; 1 lần; hồi phục
{
  reset();
  const f = fx();
  fs.writeFileSync(f.tickFile, line(T0));
  setHouse(false, true);
  const r = await run(f, T0);
  fs.writeFileSync(f.tickFile, line(T0 + 29 * M));
  await run(f, T0 + 29 * M);
  rec("house-polling-false-chua-bao-som", sent.length === 0 && r?.house?.ok === false, JSON.stringify(sent));
  fs.writeFileSync(f.tickFile, line(T0 + 31 * M));
  const r2 = await run(f, T0 + 31 * M);
  rec("house-31p-bao", sent.length === 1 && /\[Canh gác\]/.test(sent[0]) && /house/i.test(sent[0]) && r2?.gui?.[0]?.nguon === "house", JSON.stringify(sent));
  fs.writeFileSync(f.tickFile, line(T0 + 40 * M));
  await run(f, T0 + 40 * M);
  rec("house-khong-bao-lap", sent.length === 1, `${sent.length} tin`);
  setHouse(true, true);
  fs.writeFileSync(f.tickFile, line(T0 + 41 * M));
  await run(f, T0 + 41 * M);
  rec("house-hoi-phuc", sent.length === 2 && /hồi phục/i.test(sent[1]) && /house/i.test(sent[1]), JSON.stringify(sent));
}

// 7. House chập chờn: đếm lại từ lần hỏng mới nhất ("liên tục")
{
  reset();
  const f = fx();
  const at = (ms) => fs.writeFileSync(f.tickFile, line(ms));
  setHouse(true, false);
  at(T0); await run(f, T0);
  setHouse(true, true);
  at(T0 + 10 * M); await run(f, T0 + 10 * M);
  setHouse(true, false);
  at(T0 + 15 * M); await run(f, T0 + 15 * M);
  at(T0 + 44 * M); await run(f, T0 + 44 * M);
  rec("chap-chon-chua-du-30p-lien-tuc", sent.length === 0, JSON.stringify(sent));
  at(T0 + 46 * M); await run(f, T0 + 46 * M);
  rec("chap-chon-du-30p-bao", sent.length === 1 && /house/i.test(sent[0]), JSON.stringify(sent));
}

// 8. House API không trả: từ chối kết nối / 500 / JSON hỏng / thiếu trường / quá hạn
for (const [ten, prep, url] of [
  ["tu-choi-ket-noi", () => setHouse(true, true), URL_DEAD],
  ["http-500", () => setHouse(true, true, { status: 500 }), URL_OK],
  ["json-hong", () => setHouse(true, true, { raw: "<html>" }), URL_OK],
  ["thieu-truong", () => setHouse(true, true, { raw: JSON.stringify({ enabled: true }) }), URL_OK],
]) {
  reset();
  prep();
  const f = fx();
  fs.writeFileSync(f.tickFile, line(T0));
  const r = await run(f, T0, { houseUrl: url });
  fs.writeFileSync(f.tickFile, line(T0 + 31 * M));
  await run(f, T0 + 31 * M, { houseUrl: url });
  rec(`house-${ten}`, r?.house?.ok === false && sent.length === 1 && /house/i.test(sent[0]), JSON.stringify({ house: r?.house, sent }));
}
{
  reset();
  setHouse(true, true, { delayMs: 5000 });
  const f = fx();
  fs.writeFileSync(f.tickFile, line(T0));
  const t = Date.now();
  const r = await run(f, T0, { timeoutMs: 800 });
  const ms = Date.now() - t;
  rec("house-qua-han-cat-dung-gio", r?.house?.ok === false && ms < 3000, `${ms}ms ${JSON.stringify(r?.house)}`);
  setHouse(true, true);
}

// 9. Gửi hỏng: chưa tính là đã báo; thử lại sau ≥10 phút, không phải mỗi vòng
{
  reset();
  mode = "fail";
  const f = fx();
  fs.writeFileSync(f.tickFile, line(T0 - 40 * M));
  const r = await run(f, T0);
  rec("gui-hong-ghi-ok-false", sent.length === 1 && r?.gui?.[0]?.ok === false, JSON.stringify(r?.gui));
  await run(f, T0 + 5 * M);
  rec("gui-hong-khong-thu-moi-vong", sent.length === 1, `${sent.length} lần gửi`);
  mode = "ok";
  await run(f, T0 + 11 * M);
  rec("gui-hong-thu-lai-sau-10p", sent.length === 2, `${sent.length} lần gửi`);
  await run(f, T0 + 12 * M);
  await run(f, T0 + 30 * M);
  rec("thu-lai-thanh-cong-thi-thoi", sent.length === 2, `${sent.length} lần gửi`);
}
{
  reset();
  mode = "throw";
  const f = fx();
  fs.writeFileSync(f.tickFile, line(T0 - 40 * M));
  const r = await run(f, T0);
  rec("gui-nem-loi-khong-vo", !r?.__nem && r?.gui?.[0]?.ok === false, JSON.stringify(r));
}

// 10. State hỏng → không vỡ, vẫn canh
{
  reset();
  const f = fx();
  fs.mkdirSync(path.dirname(f.stateFile), { recursive: true });
  fs.writeFileSync(f.stateFile, "{hong");
  fs.writeFileSync(f.tickFile, line(T0 - 40 * M));
  const r = await run(f, T0);
  rec("state-hong-van-chay", !r?.__nem && sent.length === 1, JSON.stringify(r));
}

srv.close();
// import không được tự chạy CLI (không tạo state mặc định, không gọi tg.sh giả)
rec("import-khong-tu-chay-cli", !fs.existsSync(path.join(ROOT, ".agents/state/canh-tick.json")) && !fs.existsSync(TGMARK));

// ---------- 11. CLI với nguồn giả qua biến môi trường (tiến trình riêng: chống báo lặp qua file) ----------
const srv2 = http.createServer((q, s) => {
  s.writeHead(200, { "content-type": "application/json" });
  s.end(JSON.stringify({ polling: true, connected: true }));
});
await new Promise((r) => srv2.listen(0, "127.0.0.1", r));
const URL2 = `http://127.0.0.1:${srv2.address().port}/api/telegram/status`;
const cliAsync = (args, env) =>
  new Promise((resolve) => {
    const base = { ...process.env };
    for (const k of Object.keys(base)) if (k.startsWith("CANH_")) delete base[k];
    const p = spawn(process.execPath, [COPY, ...args], { env: { ...base, ...env }, cwd: ROOT });
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    const k = setTimeout(() => p.kill("SIGKILL"), 30000);
    p.on("close", (status) => {
      clearTimeout(k);
      resolve({ status, stdout: out, stderr: err });
    });
  });
{
  const tick = path.join(T, "cli-tick.jsonl");
  fs.writeFileSync(tick, line(T0 - 40 * M));
  const DRY = path.join(T, "dry.jsonl");
  const env = { CANH_TICK_FILE: tick, CANH_HOUSE_URL: URL2, CANH_STATE_FILE: path.join(T, "cli-st.json"), CANH_NOW: iso(T0), CANH_DRY_SEND: DRY };
  const a = await cliAsync(["--once"], env);
  const rows = () => (fs.existsSync(DRY) ? fs.readFileSync(DRY, "utf8").split("\n").filter(Boolean) : []);
  let r0 = {};
  try {
    r0 = JSON.parse(rows()[0]);
  } catch {}
  rec("cli-dry-send-1-dong-json", a.status === 0 && rows().length === 1 && /\[Canh gác\]/.test(r0.text || ""), `rc=${a.status} ${a.stderr.slice(0, 200)} rows=${rows().length}`);
  const b = await cliAsync(["--once"], { ...env, CANH_NOW: iso(T0 + M) });
  rec("cli-khong-bao-lap-qua-tien-trinh", b.status === 0 && rows().length === 1, `rows=${rows().length}`);
  const c = await cliAsync(["--once", "--json"], { ...env, CANH_NOW: iso(T0 + 2 * M) });
  let j = null;
  try {
    j = JSON.parse(c.stdout.trim().split("\n").pop());
  } catch {}
  rec("cli-json", c.status === 0 && j && Array.isArray(j.gui) && typeof j.tick === "object" && typeof j.house === "object", c.stdout.slice(0, 200));
  rec("cli-dry-khong-goi-tg", !fs.existsSync(TGMARK));
  const d = await cliAsync(["--lam-bay"], env);
  rec("cli-co-la-exit2", d.status === 2, `rc=${d.status}`);
  // Không CANH_DRY_SEND, không CANH_STATE_FILE: mặc định gửi qua <gốc>/tools/tg.sh notify (ở đây là tg.sh giả) và ghi state mặc định
  const e = await cliAsync(["--once"], { CANH_TICK_FILE: tick, CANH_HOUSE_URL: URL2, CANH_NOW: iso(T0) });
  const mark = fs.existsSync(TGMARK) ? fs.readFileSync(TGMARK, "utf8") : "";
  rec("cli-mac-dinh-goi-tg-notify", e.status === 0 && /\[Canh gác\]/.test(mark), `rc=${e.status} ${e.stderr.slice(0, 200)}`);
  rec("cli-state-mac-dinh", fs.existsSync(path.join(ROOT, ".agents/state/canh-tick.json")));
}
srv2.close();

// ---------- 12. Test của worker (chạy trên bản chép, cạnh tg.sh giả) ----------
if (fs.existsSync(TEST)) {
  const before = fs.existsSync(TGMARK) ? fs.readFileSync(TGMARK, "utf8") : "";
  const base = { ...process.env };
  for (const k of Object.keys(base)) if (k.startsWith("CANH_")) delete base[k];
  const t = spawnSync(process.execPath, ["--test", path.join(ROOT, "tools/itops/canh-tick.test.mjs")], {
    env: base,
    cwd: ROOT,
    encoding: "utf8",
    timeout: 180000,
  });
  rec("node-test-cua-worker", t.status === 0, (t.stdout + t.stderr).split("\n").slice(-6).join(" | "));
  const after = fs.existsSync(TGMARK) ? fs.readFileSync(TGMARK, "utf8") : "";
  rec("test-worker-khong-gui-tg", after === before, "test của worker đã gọi tg.sh (mặc định) — phải bơm notify hoặc CANH_DRY_SEND");
}

// ---------- 13. Bản đồ ----------
const map = fs.existsSync(MAP) ? fs.readFileSync(MAP, "utf8") : "";
rec("map-note", /canh-tick/.test(map) && /30 phút/.test(map), "map/phong-ban/may-launchd.md thiếu canh-tick / 30 phút");

done();
