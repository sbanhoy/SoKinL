#!/usr/bin/env node
// baton.mjs — "gậy chỉ huy" (P2.1 plan sokinl-tu-chay).
//
// Tại một thời điểm chỉ một bên giao việc cho DSH: chỉ huy trong chat, hoặc trực ca/tick.
// Gậy là file `.agents/state/baton.json` dạng {holder, until, since}. Người cầm gậy phải
// gia hạn khi còn hoạt động; im quá TTL (mặc định 30 phút) thì gậy tự nhả (hết hạn = trống).
//
// CLI:
//   node tools/brain/baton.mjs <take|renew|release|status> [--as <tên>] [--file <path>]
//        [--now <ISO>] [--ttl-min <1..30>] [--json]
//
// Mã thoát: 0 = xong (kể cả "không giữ gậy" khi release), 1 = bị người khác giữ,
//           2 = tham số sai, 3 = khoá bận.
//
// Chỉ dùng module có sẵn của Node. Không gọi mạng, không đọc file khoá.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS_ROOT = path.resolve(HERE, "..", "..");
const DEFAULT_FILE = path.join(WS_ROOT, ".agents", "state", "baton.json");
const TTL_DEFAULT = 30;
const TTL_MAX = 30;
const LOCK_STALE_MS = 10_000;
const LOCK_WAIT_MS = 2_000;
const LOCK_TICK_MS = 30;
const NAME_RE = /^[a-z0-9][a-z0-9._-]{0,63}$/;

// ---------- tiện ích ----------

function sleepSync(ms) {
  const buf = new SharedArrayBuffer(4);
  Atomics.wait(new Int32Array(buf), 0, 0, ms);
}

function resolveFile(file) {
  const chosen = file || process.env.BATON_FILE || DEFAULT_FILE;
  return path.resolve(String(chosen));
}

function toMs(value) {
  if (value === undefined || value === null || value === "") return null;
  const ms = value instanceof Date ? value.getTime() : Date.parse(String(value));
  return Number.isNaN(ms) ? null : ms;
}

function resolveNow(now) {
  const ms = toMs(now) ?? toMs(process.env.BATON_NOW);
  return ms === null ? Date.now() : ms;
}

function fail(code, msg, extra = {}) {
  return { ok: false, code, holder: null, until: null, live: false, msg, ...extra };
}

function checkAs(as) {
  if (typeof as !== "string" || !NAME_RE.test(as)) {
    return fail(2, `tên không hợp lệ: ${as === undefined ? "(thiếu)" : String(as)} (cần khớp ${NAME_RE})`);
  }
  return null;
}

function checkTtl(ttlMin) {
  if (ttlMin === undefined || ttlMin === null) return TTL_DEFAULT;
  const n = typeof ttlMin === "number" ? ttlMin : Number(String(ttlMin).trim());
  if (!Number.isInteger(n) || n < 1 || n > TTL_MAX) {
    return fail(2, `--ttl-min phải là số nguyên 1..${TTL_MAX} (nhận: ${ttlMin})`);
  }
  return n;
}

// ---------- đọc/ghi file gậy ----------

function quarantine(file, why) {
  const dest = `${file}.hong-${Date.now()}`;
  try {
    fs.renameSync(file, dest);
    process.stderr.write(`baton: file hỏng (${why}) → giữ bản hỏng ở ${dest}\n`);
  } catch {
    process.stderr.write(`baton: file hỏng (${why}), không đổi tên được: ${file}\n`);
  }
}

// Đọc trạng thái. File thiếu = trống. File hỏng = coi như trống + giữ bản hỏng để tra.
function readState(file) {
  let raw;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch (e) {
    if (e.code === "ENOENT") return { holder: null, until: null, since: null, extra: {}, exists: false };
    throw e;
  }
  let j;
  try {
    j = JSON.parse(raw);
    if (!j || typeof j !== "object" || Array.isArray(j)) throw new Error("không phải object");
  } catch (e) {
    quarantine(file, e.message);
    return { holder: null, until: null, since: null, extra: {}, exists: false, corrupt: true };
  }
  const holder = typeof j.holder === "string" && j.holder.trim() ? j.holder : null;
  const untilMs = typeof j.until === "string" ? toMs(j.until) : null;
  const until = untilMs === null ? null : new Date(untilMs).toISOString();
  const since = typeof j.since === "string" ? j.since : null;
  const extra = {};
  for (const k of Object.keys(j)) if (!["holder", "until", "since"].includes(k)) extra[k] = j[k];
  return { holder, until, since, extra, exists: true };
}

function isLive(state, nowMs) {
  return Boolean(state.holder && state.until && Date.parse(state.until) > nowMs);
}

function writeState(file, state) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const order = { holder: state.holder, until: state.until, since: state.since ?? new Date().toISOString() };
  const body = { ...order };
  for (const k of Object.keys(state.extra || {})) if (!(k in body)) body[k] = state.extra[k];
  const tmp = `${file}.tmp-${process.pid}-${Date.now()}`;
  fs.writeFileSync(tmp, `${JSON.stringify(body, null, 2)}\n`);
  fs.renameSync(tmp, file);
}

// ---------- khoá chống giành đôi ----------

function acquireLock(lockPath) {
  fs.mkdirSync(path.dirname(lockPath), { recursive: true });
  const deadline = Date.now() + LOCK_WAIT_MS;
  for (;;) {
    try {
      const fd = fs.openSync(lockPath, "wx");
      try {
        fs.writeSync(fd, String(process.pid));
      } finally {
        fs.closeSync(fd);
      }
      return true;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      let st = null;
      try {
        st = fs.statSync(lockPath);
      } catch {
        continue; // khoá vừa biến mất, thử lại ngay
      }
      if (st && Date.now() - st.mtimeMs > LOCK_STALE_MS) {
        try {
          fs.unlinkSync(lockPath);
        } catch {
          /* người khác dọn trước */
        }
        continue;
      }
      if (Date.now() >= deadline) return false;
      sleepSync(LOCK_TICK_MS);
    }
  }
}

function withLock(file, fn) {
  const lockPath = `${file}.lock`;
  if (!acquireLock(lockPath)) return fail(3, "khoá bận");
  try {
    return fn();
  } finally {
    try {
      fs.unlinkSync(lockPath);
    } catch {
      /* đã bị dọn */
    }
  }
}

// ---------- API cho tick dùng sau ----------

export function take(as, opts = {}) {
  const badAs = checkAs(as);
  if (badAs) return badAs;
  const ttl = checkTtl(opts.ttlMin);
  if (typeof ttl === "object") return ttl;
  const file = resolveFile(opts.file);
  const nowMs = resolveNow(opts.now);
  return withLock(file, () => {
    const st = readState(file);
    const live = isLive(st, nowMs);
    if (live && st.holder !== as) {
      return fail(1, `BỊ GIỮ: ${st.holder} tới ${st.until}`, { holder: st.holder, until: st.until, live: true });
    }
    const until = new Date(nowMs + ttl * 60_000).toISOString();
    const since = st.holder === as && st.since ? st.since : new Date(nowMs).toISOString();
    writeState(file, { holder: as, until, since, extra: st.extra });
    return { ok: true, code: 0, holder: as, until, live: true, msg: `gậy: ${as} giữ tới ${until}` };
  });
}

export function renew(as, opts = {}) {
  const badAs = checkAs(as);
  if (badAs) return badAs;
  const ttl = checkTtl(opts.ttlMin);
  if (typeof ttl === "object") return ttl;
  const file = resolveFile(opts.file);
  const nowMs = resolveNow(opts.now);
  return withLock(file, () => {
    const st = readState(file);
    const live = isLive(st, nowMs);
    if (!live || st.holder !== as) {
      return fail(1, live ? `BỊ GIỮ: ${st.holder} tới ${st.until}` : "gậy: trống hoặc đã hết hạn, phải take lại", {
        holder: live ? st.holder : null,
        until: live ? st.until : null,
        live,
      });
    }
    const until = new Date(nowMs + ttl * 60_000).toISOString();
    writeState(file, { holder: as, until, since: st.since ?? new Date(nowMs).toISOString(), extra: st.extra });
    return { ok: true, code: 0, holder: as, until, live: true, msg: `gậy: ${as} giữ tới ${until}` };
  });
}

export function release(as, opts = {}) {
  const badAs = checkAs(as);
  if (badAs) return badAs;
  const file = resolveFile(opts.file);
  const nowMs = resolveNow(opts.now);
  return withLock(file, () => {
    const st = readState(file);
    // Chỉ chủ gậy mới nhả, kể cả khi đã hết hạn. Không bao giờ nhả hộ người khác.
    if (!st.holder || st.holder !== as) {
      return { ok: true, code: 0, holder: st.holder, until: st.until, live: false, msg: "không giữ gậy, bỏ qua" };
    }
    writeState(file, {
      holder: null,
      until: null,
      since: st.since ?? new Date(nowMs).toISOString(),
      extra: st.extra,
    });
    return { ok: true, code: 0, holder: null, until: null, live: false, msg: "gậy: đã nhả" };
  });
}

export function status(opts = {}) {
  const file = resolveFile(opts.file);
  const nowMs = resolveNow(opts.now);
  const st = readState(file);
  const live = isLive(st, nowMs);
  const holder = live ? st.holder : null;
  const until = live ? st.until : null;
  const conPhut = live ? Math.max(0, Math.ceil((Date.parse(until) - nowMs) / 60_000)) : null;
  const msg = live ? `gậy: ${holder} tới ${until} (còn ${conPhut} phút)` : "gậy: trống";
  return { ok: true, code: 0, holder, until, live, con_phut: conPhut, msg };
}

export const FILE_DEFAULT = DEFAULT_FILE;

// ---------- CLI (vỏ mỏng) ----------

const USAGE =
  "usage: baton.mjs <take|renew|release|status> [--as <tên>] [--file <path>] [--now <ISO>] [--ttl-min <1..30>] [--json]";

function parseArgv(argv) {
  const out = { cmd: argv[0] ?? "", as: undefined, file: undefined, now: undefined, ttlMin: undefined, json: false };
  for (let i = 1; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--json") {
      out.json = true;
      continue;
    }
    if (!["--as", "--file", "--now", "--ttl-min"].includes(a)) {
      return { error: `tham số lạ: ${a}` };
    }
    if (i + 1 >= argv.length) return { error: `thiếu giá trị cho ${a}` };
    const v = argv[i + 1];
    i += 1;
    if (a === "--as") out.as = v;
    else if (a === "--file") out.file = v;
    else if (a === "--now") out.now = v;
    else out.ttlMin = v;
  }
  return out;
}

function main(argv) {
  const args = parseArgv(argv);
  if (args.error) {
    process.stderr.write(`${args.error}\n${USAGE}\n`);
    return 2;
  }
  if (!["take", "renew", "release", "status"].includes(args.cmd)) {
    process.stderr.write(`lệnh lạ: ${args.cmd || "(thiếu)"}\n${USAGE}\n`);
    return 2;
  }
  const opts = { file: args.file, now: args.now, ttlMin: args.ttlMin };
  let res;
  if (args.cmd === "status") {
    res = status(opts);
    if (args.json) {
      process.stdout.write(
        `${JSON.stringify({ holder: res.holder, until: res.until, live: res.live, con_phut: res.con_phut })}\n`,
      );
    } else {
      process.stdout.write(`${res.msg}\n`);
    }
    return res.code;
  }
  const runner = args.cmd === "take" ? take : args.cmd === "renew" ? renew : release;
  res = runner(args.as, opts);
  if (res.msg) {
    const stream = res.ok && res.code === 0 ? process.stdout : process.stderr;
    stream.write(`${res.msg}\n`);
  }
  return res.code;
}

function invokedDirectly() {
  const argv1 = process.argv[1];
  if (!argv1) return false;
  try {
    return fs.realpathSync(argv1) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (invokedDirectly()) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    process.stderr.write(`baton: lỗi ${e && e.message ? e.message : e}\n`);
    process.exitCode = 1;
  }
}
