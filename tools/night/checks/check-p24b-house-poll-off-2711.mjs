#!/usr/bin/env node
// check-p24b-house-poll-off-2711.mjs — Bộ kiểm có khoá cho cờ TELEGRAM_POLL của House (P2.4b plan sokinl-tu-chay).
// Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
// Chạy House trên BẢN CHÉP tạm (server/ + test/ + roster, node_modules symlink), telegram.env GIẢ, Telegram GIẢ
// (http 127.0.0.1). Không đọc .agents/state/telegram.env thật, không gọi Telegram thật, không đụng House đang chạy.
//   node tools/night/checks/check-p24b-house-poll-off-2711.mjs
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync, readdirSync, statSync, mkdirSync, cpSync, symlinkSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const H = path.join(WS, "sokinl-house");
const TG = path.join(H, "server/telegram.mjs");
const NEWTEST = path.join(H, "test/telegram-poll.test.mjs");
const T = mkdtempSync(path.join(os.tmpdir(), "chk-hpoll-"));
process.on("exit", () => rmSync(T, { recursive: true, force: true }));
const MARK = "ZZTESTFAKEVALUE";
const TOKEN = `7000000000:${MARK}house`;
const OWNER = "111222333";

let fail = 0;
const ok = (n, c, d = "") => {
  if (!c) fail++;
  console.log(`${c ? "PASS" : "FAIL"} ${n}${!c && d ? " — " + String(d).slice(0, 300) : ""}`);
};
const finish = () => {
  console.log(fail === 0 ? "KẾT LUẬN: PASS" : "KẾT LUẬN: FAIL");
  srv?.close();
  process.exit(fail === 0 ? 0 : 1);
};

// 0. File + cú pháp
let srv;
ok("co-sokinl-house/server/telegram.mjs", existsSync(TG));
ok("co-sokinl-house/test/telegram-poll.test.mjs", existsSync(NEWTEST));
if (!existsSync(TG)) finish();
ok("cu-phap-telegram.mjs", spawnSync(process.execPath, ["--check", TG]).status === 0);

// Bản chép House: WORKSPACE_ROOT của bản chép = T/ws → telegram.env đọc từ T/ws/.agents/state (giả)
const C = path.join(T, "ws/sokinl-house");
mkdirSync(C, { recursive: true });
for (const rel of ["server", "test", "scripts", "roster.json", "roster.v3.json", "package.json"])
  if (existsSync(path.join(H, rel))) cpSync(path.join(H, rel), path.join(C, rel), { recursive: true });
symlinkSync(path.join(H, "node_modules"), path.join(C, "node_modules"));
const ENVF = path.join(T, "ws/.agents/state/telegram.env");
mkdirSync(path.dirname(ENVF), { recursive: true });
const writeEnv = (extra = "") =>
  writeFileSync(ENVF, `TELEGRAM_BOT_TOKEN=${TOKEN}\nTELEGRAM_CHAT_ID=${OWNER}\nTELEGRAM_DAILY_SUMMARY=0\n${extra}`);

// ---------- Telegram giả ----------
let calls = [];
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
    calls.push({ method: m?.[2], tokenOk: m?.[1] === TOKEN, chat: b.chat_id });
    const send = (o) => {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(o));
    };
    if (m?.[2] === "getUpdates") return setTimeout(() => send({ ok: true, result: [] }), 700);
    if (m?.[2] === "getMe") return send({ ok: true, result: { id: 7000000000, is_bot: true, username: "DSH_KimMinSo_bot" } });
    return send({ ok: true, result: { message_id: calls.length } });
  });
});
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const API = `http://127.0.0.1:${srv.address().port}`;

// Driver: initTelegram → tạo 1 run có RESULT.json → chờ watcher (3s) gửi báo run → in trạng thái → dừng
const DRV = path.join(T, "driver.mjs");
writeFileSync(
  DRV,
  `import fs from "node:fs"; import path from "node:path";
const mod = await import(${JSON.stringify(pathToFileURL(path.join(C, "server/telegram.mjs")).href)});
const runs = process.argv[2];
mod.initTelegram();
setTimeout(() => { const d = path.join(runs, "run-thu-" + process.pid); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "RESULT.json"), JSON.stringify({ status: "done", summary: "xong thu" })); }, 300);
await new Promise((r) => setTimeout(r, 5200));
console.log("STATUS " + JSON.stringify(mod.getTelegramStatus()));
mod.stopTelegramService();
process.exit(0);`,
);
const outs = [];
const runHouse = (envExtra, label) =>
  new Promise((resolve) => {
    calls = [];
    const data = path.join(T, `data-${label}`);
    mkdirSync(data, { recursive: true });
    const env = { ...process.env, SOKINL_DATA_DIR: data, SOKINL_RUNTIME_DIR: data, TELEGRAM_API_BASE: API, ...envExtra };
    for (const k of ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID", "TELEGRAM_ENABLED", "TELEGRAM_MOCK", "TELEGRAM_REPORT_CHAT_ID", "TELEGRAM_REPORT_ENABLED"]) delete env[k];
    for (const k of Object.keys(envExtra)) if (envExtra[k] === undefined) delete env[k];
    if (!("TELEGRAM_POLL" in envExtra)) delete env.TELEGRAM_POLL;
    if (!("SOKINL_TELEGRAM_ENV_FILE" in envExtra)) delete env.SOKINL_TELEGRAM_ENV_FILE;
    const p = spawn(process.execPath, [DRV, path.join(T, "ws/.agents/runs")], { env, cwd: C });
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (out += d));
    const k = setTimeout(() => p.kill("SIGKILL"), 30000);
    p.on("close", (code) => {
      clearTimeout(k);
      outs.push(out);
      let st = {};
      try {
        st = JSON.parse((out.match(/^STATUS (.*)$/m) || [])[1]);
      } catch {}
      const c = calls.slice();
      resolve({
        code,
        out,
        st,
        getUpdates: c.filter((x) => x.method === "getUpdates").length,
        sends: c.filter((x) => x.method === "sendMessage"),
        badToken: c.some((x) => !x.tokenOk),
      });
    });
  });
const sentOk = (r) => r.sends.length >= 1 && r.sends.every((s) => String(s.chat) === OWNER);

// 1. Cờ env TELEGRAM_POLL=0 → không getUpdates, vẫn gửi báo run, trạng thái nói rõ
writeEnv();
let r = await runHouse({ TELEGRAM_POLL: "0" }, "env0");
ok("env0-khong-getUpdates", r.code === 0 && r.getUpdates === 0, `rc=${r.code} getUpdates=${r.getUpdates} ${r.out.slice(-300)}`);
ok("env0-van-gui-bao-run", sentOk(r), `sends=${JSON.stringify(r.sends)}`);
ok("env0-trang-thai", r.st.enabled === true && r.st.polling === false && r.st.poll_enabled === false, JSON.stringify(r.st));
ok("env0-log-noi-ro-co", /TELEGRAM_POLL/.test(r.out), r.out.slice(-300));

// 2. Cờ trong telegram.env (cách House đọc cấu hình hiện có) → cũng tắt poll
writeEnv("TELEGRAM_POLL=0\n");
r = await runHouse({}, "file0");
ok("file0-khong-getUpdates", r.getUpdates === 0 && sentOk(r), `getUpdates=${r.getUpdates} sends=${r.sends.length}`);

// 3. TELEGRAM_POLL=false cũng tắt
writeEnv();
r = await runHouse({ TELEGRAM_POLL: "false" }, "envfalse");
ok("envfalse-khong-getUpdates", r.getUpdates === 0 && sentOk(r), `getUpdates=${r.getUpdates}`);

// 4. Không đặt cờ → poll như cũ + vẫn gửi
writeEnv();
r = await runHouse({}, "macdinh");
ok("mac-dinh-van-poll", r.code === 0 && r.getUpdates >= 1, `getUpdates=${r.getUpdates} ${r.out.slice(-300)}`);
ok("mac-dinh-van-gui", sentOk(r), `sends=${r.sends.length}`);
ok("mac-dinh-trang-thai", r.st.poll_enabled === true, JSON.stringify(r.st));

// 5. Env thắng file (giống các khoá House khác): file 0, env 1 → poll
writeEnv("TELEGRAM_POLL=0\n");
r = await runHouse({ TELEGRAM_POLL: "1" }, "env1file0");
ok("env-thang-file", r.getUpdates >= 1, `getUpdates=${r.getUpdates}`);

// 6. SOKINL_TELEGRAM_ENV_FILE trỏ file khác (để test không cần đọc telegram.env thật)
rmSync(ENVF, { force: true });
const ALT = path.join(T, "alt.env");
writeFileSync(ALT, `TELEGRAM_BOT_TOKEN=${TOKEN}\nTELEGRAM_CHAT_ID=${OWNER}\nTELEGRAM_DAILY_SUMMARY=0\nTELEGRAM_POLL=0\n`);
r = await runHouse({ SOKINL_TELEGRAM_ENV_FILE: ALT }, "alt");
ok("env-file-override", r.st.enabled === true && r.getUpdates === 0 && sentOk(r), `st=${JSON.stringify(r.st)} getUpdates=${r.getUpdates}`);
ok("dung-token-tu-file", !r.badToken);

// 7. Không lộ token: output + mọi file dữ liệu House tạo ra
const leak = [];
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = path.join(d, f);
    const s = statSync(p);
    if (s.isDirectory()) walk(p);
    else if (s.size < 5e6 && readFileSync(p, "utf8").includes(MARK)) leak.push(p);
  }
};
for (const f of readdirSync(T)) if (f.startsWith("data-")) walk(path.join(T, f));
ok("khong-in-token", !outs.some((o) => o.includes(MARK)));
ok("khong-ghi-token-ra-file", leak.length === 0, leak.join(","));

// 8. Bộ test House (kể cả test mới) xanh trên bản chép, không có telegram.env thật
{
  const env = { ...process.env, SOKINL_DATA_DIR: path.join(T, "data-test"), SOKINL_RUNTIME_DIR: path.join(T, "data-test"), TELEGRAM_API_BASE: "http://127.0.0.1:9", SOKINL_TELEGRAM_ENV_FILE: path.join(T, "khong-co.env") };
  for (const k of ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID", "TELEGRAM_POLL"]) delete env[k];
  mkdirSync(env.SOKINL_DATA_DIR, { recursive: true });
  cpSync(path.join(H, "test"), path.join(C, "test"), { recursive: true });
  const t = spawnSync(process.execPath, ["--test", "test/"], { cwd: C, env, encoding: "utf8", timeout: 300000 });
  const tail = (t.stdout + t.stderr).split("\n").filter((l) => /^ℹ (tests|pass|fail)/.test(l)).join(" | ");
  ok("house-node-test-xanh", t.status === 0, tail || (t.stdout + t.stderr).slice(-300));
  ok("house-test-khong-in-token", !(t.stdout + t.stderr).includes(MARK));
}

finish();
