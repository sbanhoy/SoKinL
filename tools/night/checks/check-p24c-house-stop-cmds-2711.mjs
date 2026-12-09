#!/usr/bin/env node
// check-p24c-house-stop-cmds-2711.mjs — Bộ kiểm có khoá: House nhận /dung, /chay, /huy <id> qua Telegram (P2.4c).
// Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
// Chạy House trên BẢN CHÉP tạm (WORKSPACE_ROOT của bản chép = thư mục tạm), telegram.env GIẢ, Telegram GIẢ
// (http 127.0.0.1). Không đọc telegram.env thật, không gọi Telegram thật, không đụng $WS/.agents/STOP thật,
// không gửi chữ tự do (tránh nhánh chat gọi LLM).
//   node tools/night/checks/check-p24c-house-stop-cmds-2711.mjs
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync, readdirSync, statSync, mkdirSync, cpSync, symlinkSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const H = path.join(WS, "sokinl-house");
const TG = path.join(H, "server/telegram.mjs");
const NEWTEST = path.join(H, "test/telegram-stop-cmds.test.mjs");
const T = mkdtempSync(path.join(os.tmpdir(), "chk-hstop-"));
process.on("exit", () => rmSync(T, { recursive: true, force: true }));
const MARK = "ZZTESTFAKEVALUE";
const TOKEN = `7000000000:${MARK}house`;
const OWNER = "111222333";
const STRANGER = 999888777;

let fail = 0;
let srv;
const ok = (n, c, d = "") => {
  if (!c) fail++;
  console.log(`${c ? "PASS" : "FAIL"} ${n}${!c && d ? " — " + String(d).slice(0, 300) : ""}`);
};
const finish = () => {
  console.log(fail === 0 ? "KẾT LUẬN: PASS" : "KẾT LUẬN: FAIL");
  srv?.close();
  process.exit(fail === 0 ? 0 : 1);
};
const realStop = () => (existsSync(path.join(WS, ".agents/STOP")) ? String(statSync(path.join(WS, ".agents/STOP")).mtimeMs) : "-");
const REAL_STOP_BEFORE = realStop();

// 0. File + cú pháp
ok("co-sokinl-house/server/telegram.mjs", existsSync(TG));
ok("co-sokinl-house/test/telegram-stop-cmds.test.mjs", existsSync(NEWTEST));
if (!existsSync(TG)) finish();
for (const f of readdirSync(path.join(H, "server")).filter((f) => f.endsWith(".mjs")))
  if (spawnSync(process.execPath, ["--check", path.join(H, "server", f)]).status !== 0) ok(`cu-phap-${f}`, false);
ok("cu-phap-server", true);

// Bản chép House
const W = path.join(T, "ws");
const C = path.join(W, "sokinl-house");
mkdirSync(C, { recursive: true });
for (const rel of ["server", "test", "scripts", "roster.json", "roster.v3.json", "package.json"])
  if (existsSync(path.join(H, rel))) cpSync(path.join(H, rel), path.join(C, rel), { recursive: true });
symlinkSync(path.join(H, "node_modules"), path.join(C, "node_modules"));
mkdirSync(path.join(W, ".agents/state"), { recursive: true });
writeFileSync(path.join(W, ".agents/state/telegram.env"), `TELEGRAM_BOT_TOKEN=${TOKEN}\nTELEGRAM_CHAT_ID=${OWNER}\nTELEGRAM_DAILY_SUMMARY=0\n`);
const STOP = path.join(W, ".agents/STOP");
const PC = path.join(W, ".agents/state/publish-cancel");

// ---------- Telegram giả ----------
let sends = [];
let queue = [];
srv = http.createServer((req, res) => {
  let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", () => {
    const u = new URL(req.url, "http://x");
    const m = u.pathname.match(/^\/bot([^/]+)\/(\w+)$/);
    let b = {};
    try {
      b = (req.headers["content-type"] || "").includes("json") ? JSON.parse(body || "{}") : Object.fromEntries(new URLSearchParams(body));
    } catch {}
    const send = (o) => {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(o));
    };
    if (m?.[2] === "sendMessage") sends.push({ chat: String(b.chat_id), text: String(b.text || ""), tokenOk: m[1] === TOKEN });
    if (m?.[2] === "getUpdates") {
      const off = Number(u.searchParams.get("offset") ?? b.offset ?? 0);
      const r = queue.filter((x) => x.update_id >= off);
      return r.length ? send({ ok: true, result: r }) : setTimeout(() => send({ ok: true, result: [] }), 400);
    }
    if (m?.[2] === "getMe") return send({ ok: true, result: { id: 7000000000, is_bot: true, username: "DSH_KimMinSo_bot" } });
    return send({ ok: true, result: { message_id: sends.length } });
  });
});
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const API = `http://127.0.0.1:${srv.address().port}`;

const outs = [];
const runDriver = (file, label) =>
  new Promise((resolve) => {
    const data = path.join(T, `data-${label}`);
    mkdirSync(path.join(data, "tasks"), { recursive: true });
    // Tắt nhánh chat AI của House (lệnh nào lỡ rơi xuống chat thì chỉ nhận câu "đã tắt", không gọi LLM/DSH)
    const env = { ...process.env, SOKINL_DATA_DIR: data, SOKINL_RUNTIME_DIR: data, TELEGRAM_API_BASE: API,
      HOUSE_CHAT_MODE: "off", DSH_CHAT_BIN: "/usr/bin/false", AGY_BIN: "/usr/bin/false", HOUSE_AI_DISPATCH: "0" };
    for (const k of ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID", "TELEGRAM_ENABLED", "TELEGRAM_MOCK", "TELEGRAM_POLL", "TELEGRAM_REPORT_CHAT_ID", "TELEGRAM_REPORT_ENABLED", "SOKINL_TELEGRAM_ENV_FILE"]) delete env[k];
    const p = spawn(process.execPath, [file, data], { env, cwd: C });
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (out += d));
    const k = setTimeout(() => p.kill("SIGKILL"), 90000);
    p.on("close", (code) => {
      clearTimeout(k);
      outs.push(out);
      let r = {};
      try {
        r = JSON.parse((out.match(/^KQ (.*)$/m) || [])[1]);
      } catch {}
      resolve({ code, out, r });
    });
  });
const MOD = JSON.stringify(pathToFileURL(path.join(C, "server/telegram.mjs")).href);
const msg = (id, chat, text, type = "private") => ({
  update_id: id,
  message: { message_id: id, date: 1764200000, chat: { id: chat, type }, from: { id: chat, is_bot: false, first_name: "x" }, text },
});

// 1. Gọi thẳng processUpdateSafely theo thứ tự, kiểm file sau mỗi lệnh
const D1 = path.join(T, "d1.mjs");
writeFileSync(
  D1,
  `import fs from "node:fs"; import path from "node:path";
const mod = await import(${MOD});
const STOP = ${JSON.stringify(STOP)}, PC = ${JSON.stringify(PC)}, W = ${JSON.stringify(W)};
const data = process.argv[2];
const draft = path.join(data, "tasks", "task_gia_1.md");
const m = (id, chat, text, type = "private") => ({ update_id: id, message: { message_id: id, date: 1764200000, chat: { id: chat, type }, from: { id: chat, is_bot: false, first_name: "x" }, text } });
const go = (u) => mod.processUpdateSafely(u);
const ls = (d) => { try { return fs.readdirSync(d).sort(); } catch { return []; } };
const r = {};
await go(m(1, ${OWNER}, "/dung")); r.dung = fs.existsSync(STOP);
try { r.stopJson = !isNaN(Date.parse(JSON.parse(fs.readFileSync(STOP, "utf8")).at)); } catch { r.stopJson = false; }
await go(m(2, ${OWNER}, "/chay")); r.chay = !fs.existsSync(STOP);
await go(m(3, ${STRANGER}, "/dung")); await go(m(4, ${STRANGER}, "/huy zz_9")); await go(m(5, ${OWNER}, "/dung", "group"));
r.laBoQua = !fs.existsSync(STOP) && !fs.existsSync(path.join(PC, "zz_9.json"));
await go(m(6, ${OWNER}, "/dung@DSH_KimMinSo_bot")); r.dungBot = fs.existsSync(STOP);
await go(m(7, ${OWNER}, "/chay")); r.chay2 = !fs.existsSync(STOP);
fs.writeFileSync(draft, "# nhap gia\\n");
await go(m(8, ${OWNER}, "/huy abc_123"));
try { r.huy = JSON.parse(fs.readFileSync(path.join(PC, "abc_123.json"), "utf8")).id === "abc_123"; } catch { r.huy = false; }
r.huyGiuNhap = fs.existsSync(draft);
await go(m(9, ${OWNER}, "/huy ../../x")); await go(m(10, ${OWNER}, "/huy ..")); await go(m(11, ${OWNER}, "/huy a/b"));
r.huyBan = JSON.stringify(ls(PC)) === JSON.stringify(["abc_123.json"]) && !fs.existsSync(path.join(W, "x")) && !fs.existsSync(path.join(W, ".agents", "x")) && !fs.existsSync(path.join(path.dirname(W), "x"));
r.huyBanGiuNhap = fs.existsSync(draft);
await go(m(12, ${OWNER}, "/huy")); r.huyCuVanXoaNhap = !fs.existsSync(draft);
await go(m(13, ${OWNER}, "/help"));
console.log("KQ " + JSON.stringify(r));
process.exit(0);`,
);
sends = [];
let d = await runDriver(D1, "d1");
const r = d.r;
ok("chay-driver", d.code === 0 && Object.keys(r).length > 0, d.out.slice(-400));
ok("dung-tao-STOP", r.dung === true && r.stopJson === true, JSON.stringify(r));
ok("chay-go-STOP", r.chay === true && r.chay2 === true);
ok("chat-la-va-nhom-bi-bo-qua", r.laBoQua === true);
ok("dung-kem-ten-bot", r.dungBot === true);
ok("huy-ghi-phieu-huy-dang", r.huy === true);
ok("huy-co-id-khong-xoa-nhap", r.huyGiuNhap === true);
ok("huy-id-ban-bi-tu-choi", r.huyBan === true && r.huyBanGiuNhap === true, JSON.stringify(r));
ok("huy-khong-doi-so-giu-hanh-vi-cu", r.huyCuVanXoaNhap === true);
ok("khong-nhan-tin-nguoi-la", sends.length > 0 && sends.every((s) => s.chat === OWNER), JSON.stringify(sends.map((s) => s.chat)));
const textOf = (re) => sends.some((s) => re.test(s.text));
ok("co-tra-loi-xac-nhan", sends.length >= 8, `sends=${sends.length}`);
ok("help-co-lenh-moi", textOf(/\/dung/) && textOf(/\/chay/), sends.map((s) => s.text.slice(0, 60)).join(" | "));

// 2. Đầu-cuối qua vòng poll thật của House (poll mặc định bật): /dung từ anh → STOP; tin người lạ không làm gì
rmSync(STOP, { force: true });
const D2 = path.join(T, "d2.mjs");
writeFileSync(
  D2,
  `import fs from "node:fs";
const mod = await import(${MOD});
mod.initTelegram();
await new Promise((r) => setTimeout(r, 4000));
const st = mod.getTelegramStatus();
console.log("KQ " + JSON.stringify({ stop: fs.existsSync(${JSON.stringify(STOP)}), polling: st.polling }));
mod.stopTelegramService();
process.exit(0);`,
);
queue = [msg(500, STRANGER, "/dung"), msg(501, Number(OWNER), "/dung")];
sends = [];
d = await runDriver(D2, "d2");
ok("poll-that-dung-tao-STOP", d.r.stop === true && d.r.polling === true, JSON.stringify(d.r) + " " + d.out.slice(-300));
ok("poll-that-khong-tra-loi-nguoi-la", sends.every((s) => s.chat === OWNER), JSON.stringify(sends.map((s) => s.chat)));
queue = [];

// 3. Không lộ token (output + file dữ liệu House) và không đụng STOP thật
const leak = [];
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    const s = statSync(p);
    if (s.isDirectory()) walk(p);
    else if (s.size < 5e6 && readFileSync(p, "utf8").includes(MARK)) leak.push(p);
  }
};
for (const f of readdirSync(T)) if (f.startsWith("data-")) walk(path.join(T, f));
if (existsSync(PC)) walk(PC);
ok("khong-in-token", !outs.some((o) => o.includes(MARK)));
ok("khong-ghi-token-ra-file", leak.length === 0, leak.join(","));
ok("dung-token", sends.every((s) => s.tokenOk));
ok("khong-dung-STOP-that", realStop() === REAL_STOP_BEFORE);

// 4. Bộ test House (kể cả test mới) xanh trên bản chép, không có telegram.env thật
{
  const data = path.join(T, "data-test");
  mkdirSync(data, { recursive: true });
  const env = { ...process.env, SOKINL_DATA_DIR: data, SOKINL_RUNTIME_DIR: data, TELEGRAM_API_BASE: "http://127.0.0.1:9", SOKINL_TELEGRAM_ENV_FILE: path.join(T, "khong-co.env") };
  for (const k of ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID", "TELEGRAM_POLL"]) delete env[k];
  const t = spawnSync(process.execPath, ["--test", "test/"], { cwd: C, env, encoding: "utf8", timeout: 300000 });
  const tail = (t.stdout + t.stderr).split("\n").filter((l) => /^ℹ (tests|pass|fail)/.test(l)).join(" | ");
  ok("house-node-test-xanh", t.status === 0, tail || (t.stdout + t.stderr).slice(-300));
  ok("house-test-khong-in-token", !(t.stdout + t.stderr).includes(MARK));
}

finish();
