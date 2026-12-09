#!/usr/bin/env node
// check-p24-tg-listener-2711.mjs — Bộ kiểm có khoá cho tools/tg/listener.mjs (P2.4 plan sokinl-tu-chay).
// Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
// Telegram GIẢ (http 127.0.0.1), root giả (mktemp), file khoá GIẢ. Không gọi Telegram thật, không đọc khoá thật,
// không đụng .agents/STOP thật.
//   node tools/night/checks/check-p24-tg-listener-2711.mjs
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync, readdirSync, statSync, mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const L = path.join(WS, "tools/tg/listener.mjs");
const T = mkdtempSync(path.join(os.tmpdir(), "chk-tgl-"));
process.on("exit", () => rmSync(T, { recursive: true, force: true }));
const MARK = "ZZTESTFAKEVALUE";
const TOKEN = `7000000000:${MARK}tgXYZ`;
const OWNER = "111222333";
const STRANGER = 999888777;
const SECRETS = path.join(T, "secrets.env");
writeFileSync(SECRETS, `TELEGRAM_BOT_TOKEN=${TOKEN}\nTELEGRAM_CHAT_ID=${OWNER}\n`);
const R = path.join(T, "root");
mkdirSync(path.join(R, ".agents/state"), { recursive: true });

let fail = 0;
const ok = (n, c, d = "") => {
  if (!c) fail++;
  console.log(`${c ? "PASS" : "FAIL"} ${n}${!c && d ? " — " + String(d).slice(0, 300) : ""}`);
};
const finish = () => {
  console.log(fail === 0 ? "KẾT LUẬN: PASS" : "KẾT LUẬN: FAIL");
  srv.close();
  process.exit(fail === 0 ? 0 : 1);
};

// Ảnh chụp WS thật: STOP + file trạng thái listener
const wsSnap = () => {
  const out = [];
  for (const rel of [".agents/STOP", ".agents/state"]) {
    const p = path.join(WS, rel);
    if (!existsSync(p)) {
      out.push(`${rel}:-`);
      continue;
    }
    if (statSync(p).isDirectory()) {
      for (const f of readdirSync(p).filter((f) => f.startsWith("tg-listener") || f === "publish-cancel").sort())
        out.push(`${rel}/${f}:${statSync(path.join(p, f)).mtimeMs}`);
    } else out.push(`${rel}:${statSync(p).mtimeMs}`);
  }
  return out.join("|");
};
const WS_BEFORE = wsSnap();

// ---------- Telegram giả ----------
const sc = { status: 200, updates: [] };
const reqs = [];
const srv = http.createServer((req, res) => {
  let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", () => {
    const u = new URL(req.url, "http://x");
    let parsed = {};
    try {
      parsed = (req.headers["content-type"] || "").includes("json") ? JSON.parse(body || "{}") : Object.fromEntries(new URLSearchParams(body));
    } catch {}
    const m = u.pathname.match(/^\/bot([^/]+)\/(\w+)$/);
    const rec = { method: m?.[2], tokenOk: m?.[1] === TOKEN, query: Object.fromEntries(u.searchParams), body: parsed };
    reqs.push(rec);
    const send = (code, obj) => {
      res.writeHead(code, { "content-type": "application/json" });
      res.end(JSON.stringify(obj));
    };
    if (!rec.tokenOk) return send(404, { ok: false, error_code: 404, description: "Not Found" });
    if (rec.method === "getUpdates") {
      if (sc.status === 409)
        return send(409, { ok: false, error_code: 409, description: "Conflict: terminated by other getUpdates request; make sure that only one bot instance is running" });
      if (sc.status === 401) return send(401, { ok: false, error_code: 401, description: "Unauthorized" });
      const off = Number(rec.query.offset ?? parsed.offset ?? 0);
      return send(200, { ok: true, result: sc.updates.filter((x) => x.update_id >= off) });
    }
    if (rec.method === "sendMessage") return send(200, { ok: true, result: { message_id: reqs.length } });
    return send(200, { ok: true, result: true });
  });
});
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const API = `http://127.0.0.1:${srv.address().port}`;

const msg = (id, chat, text) => ({
  update_id: id,
  message: { message_id: id, date: 1764200000, chat: { id: chat, type: "private" }, from: { id: chat, is_bot: false, first_name: "x" }, text },
});
const ENV = { ...process.env, SOKINL_SECRETS_FILE: path.join(T, "khong-co.env"), TELEGRAM_BOT_TOKEN: "", TELEGRAM_CHAT_ID: "" };
const allOut = [];
const run = (args) =>
  new Promise((resolve) => {
    const p = spawn(process.execPath, [L, ...args], { env: ENV });
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (out += d));
    const k = setTimeout(() => p.kill("SIGKILL"), 20000);
    p.on("close", (code) => {
      clearTimeout(k);
      allOut.push(out);
      resolve({ code, out });
    });
  });
const once = () => run(["--once", "--root", R, "--api-base", API, "--secrets-file", SECRETS, "--poll-timeout", "0"]);
const sends = () => reqs.filter((r) => r.method === "sendMessage");
const STOP = path.join(R, ".agents/STOP");
const lastGetOffset = () => {
  const g = reqs.filter((r) => r.method === "getUpdates").pop();
  return g ? Number(g.query.offset ?? g.body.offset) : NaN;
};

// 0. File + cú pháp
ok("co-tools/tg/listener.mjs", existsSync(L));
if (!existsSync(L)) finish();
ok("cu-phap", spawnSync(process.execPath, ["--check", L]).status === 0);

// 1. Chủ gửi /dung → tạo STOP, trả lời đúng chủ
sc.updates = [msg(100, Number(OWNER), "/dung")];
let r = await once();
ok("dung-exit0", r.code === 0, `rc=${r.code} ${r.out}`);
ok("dung-tao-STOP", existsSync(STOP));
ok("dung-goi-qua-api-gia-dung-token", reqs.some((q) => q.method === "getUpdates" && q.tokenOk));
ok("tra-loi-dung-chu", sends().length >= 1 && sends().every((s) => String(s.body.chat_id) === OWNER), JSON.stringify(sends().map((s) => s.body.chat_id)));
const hb = path.join(R, ".agents/state/tg-listener.json");
let hbj = {};
try {
  hbj = JSON.parse(readFileSync(hb, "utf8"));
} catch {}
ok("nhip-tim-tg-listener.json", !isNaN(Date.parse(hbj.last_ok_at)) && Number(hbj.offset) === 101, JSON.stringify(hbj));

// 2. Lần sau dùng offset đã lưu; /chay gỡ STOP
sc.updates = [msg(100, Number(OWNER), "/dung"), msg(101, Number(OWNER), "/chay")];
r = await once();
ok("offset-luu-qua-lan-chay", lastGetOffset() === 101, `offset=${lastGetOffset()}`);
ok("chay-go-STOP", r.code === 0 && !existsSync(STOP), `rc=${r.code}`);

// 3. Người lạ: /dung, /huy bị bỏ qua, không trả lời người lạ; tin chủ không bắt đầu bằng lệnh cũng bỏ qua
const nSendBefore = sends().length;
sc.updates = [msg(102, STRANGER, "/dung"), msg(103, STRANGER, "/huy abc123"), msg(104, Number(OWNER), "anh bảo /dung đi")];
r = await once();
ok("nguoi-la-khong-tao-STOP", r.code === 0 && !existsSync(STOP), `rc=${r.code}`);
ok("khong-nhan-tin-nguoi-la", !sends().some((s) => String(s.body.chat_id) === String(STRANGER)));
ok("nguoi-la-khong-huy", !existsSync(path.join(R, ".agents/state/publish-cancel/abc123.json")));
ok("lenh-giua-cau-bi-bo-qua", !existsSync(STOP));
r = await once();
ok("offset-qua-tin-nguoi-la", lastGetOffset() === 105, `offset=${lastGetOffset()}`);
ok("sendMessage-chi-toi-chu", sends().slice(nSendBefore).every((s) => String(s.body.chat_id) === OWNER));

// 4. /huy <id> tạo phiếu huỷ; id bẩn bị từ chối; /dung@bot vẫn nhận
sc.updates = [msg(105, Number(OWNER), "/huy abc_123"), msg(106, Number(OWNER), "/huy ../../x"), msg(107, Number(OWNER), "/dung@DSH_KimMinSo_bot")];
r = await once();
const PC = path.join(R, ".agents/state/publish-cancel");
let pc = {};
try {
  pc = JSON.parse(readFileSync(path.join(PC, "abc_123.json"), "utf8"));
} catch {}
ok("huy-tao-file", r.code === 0 && pc.id === "abc_123" && !isNaN(Date.parse(pc.at)), JSON.stringify(pc));
ok("huy-id-ban-bi-tu-choi", existsSync(PC) && readdirSync(PC).length === 1 && !existsSync(path.join(R, "x")) && !existsSync(path.join(T, "x")), existsSync(PC) ? readdirSync(PC).join(",") : "-");
ok("dung-kem-ten-bot", existsSync(STOP));

// 5. 409 Conflict → báo động: exit ≠ 0, dòng CẢNH BÁO có 409, file báo động
sc.status = 409;
r = await once();
let al = {};
try {
  al = JSON.parse(readFileSync(path.join(R, ".agents/state/tg-listener-alarm.json"), "utf8"));
} catch {}
ok("409-exit-khac-0", r.code !== 0 && r.code !== null, `rc=${r.code}`);
ok("409-dong-canh-bao", /CẢNH BÁO[^\n]*409/.test(r.out), r.out);
ok("409-file-bao-dong", Number(al.ma) === 409 && !isNaN(Date.parse(al.at)), JSON.stringify(al));

// 6. 401 → báo động, không in token
sc.status = 401;
r = await once();
ok("401-exit-khac-0", r.code !== 0 && r.code !== null && /CẢNH BÁO[^\n]*401/.test(r.out), `rc=${r.code} ${r.out}`);
sc.status = 200;

// 7. Thiếu khoá → exit ≠ 0, không stack trace
const nk = await run(["--once", "--root", R, "--api-base", API, "--secrets-file", path.join(T, "khong-co.env"), "--poll-timeout", "0"]);
ok("thieu-khoa-exit-khac-0", nk.code !== 0 && !/^\s+at /m.test(nk.out), `rc=${nk.code} ${nk.out}`);

// 8. --selftest xanh
const st = spawnSync(process.execPath, [L, "--selftest"], { env: ENV, encoding: "utf8", timeout: 120000 });
allOut.push(st.stdout + st.stderr);
ok("selftest-exit0", st.status === 0, (st.stdout + st.stderr).split("\n").slice(-6).join(" | "));

// 9. Không lộ token: mọi output + mọi file dưới root giả
const leakFiles = [];
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = path.join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (readFileSync(p, "utf8").includes(MARK)) leakFiles.push(p);
  }
};
walk(R);
ok("khong-in-token", !allOut.some((o) => o.includes(MARK)));
ok("khong-ghi-token-ra-file", leakFiles.length === 0, leakFiles.join(","));

// 10. Không đụng WS thật (STOP, trạng thái listener)
ok("khong-dung-ws-that", wsSnap() === WS_BEFORE, `${WS_BEFORE} -> ${wsSnap()}`);

finish();
