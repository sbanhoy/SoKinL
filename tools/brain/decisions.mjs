#!/usr/bin/env node
// decisions.mjs — "phiếu quyết định" của bộ não (P2.2 plan sokinl-tu-chay).
//
// Một phiếu = một câu hỏi cho một người/bên có quyền. Người tạo phiếu KHÔNG được
// tự viết lựa chọn (options lấy từ schema theo `loai`) và KHÔNG được tự khai bậc
// rủi ro: risk do máy tính từ hành động + đường dẫn, phiếu khai lệch thì bị loại.
// Hai bên không cùng trả lời một phiếu (claim bằng hardlink, nguyên tử).
//
// Đường dẫn (root mặc định = $WS, hai cấp trên file này):
//   <root>/.agents/decisions/schema.json      nguồn sự thật về loai/options/quyền
//   <root>/.agents/decisions/pending/<id>.json
//   <root>/.agents/decisions/done/<id>.json
//   <root>/.agents/decisions/claims/<id>.lock  (hardlink, có token)
//   <root>/.agents/state/decision-ledger.jsonl (chỉ nối đuôi)
//
// CLI:
//   node tools/brain/decisions.mjs create --loai fail2 --task <id> [--root <dir>] [--now <ISO>]
//   node tools/brain/decisions.mjs create --file <phieu.json> [--root <dir>] [--now <ISO>]
//   node tools/brain/decisions.mjs validate --file <phieu.json> [--root <dir>]
//   node tools/brain/decisions.mjs answer <id> --chon X --nguoi-quyet Y [--ly-do "..."] [--usd N]
//   node tools/brain/decisions.mjs claim <id> --owner X [--ttl-ms N]
//   node tools/brain/decisions.mjs release <id> --token T
//
// Mã thoát: 0 = xong, 1 = phiếu/lệnh không hợp lệ, 2 = tham số sai, 3 = đang bị giữ.
// Dòng cuối stdout LUÔN là một JSON kết quả. Chỉ dùng module có sẵn của Node.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS_ROOT = path.resolve(HERE, "..", "..");

const ID_RE = /^[0-9]{8}-[0-9]{6}-[a-z0-9-]+-[0-9a-f]{6}$/;
const TASK_RE = /^[a-z0-9][a-z0-9-]{0,80}$/;
const TRUONG_CHO_PHEP = new Set([
  "loai", "tieu_de", "boi_canh", "options", "mac_dinh", "risk", "tham_so",
  "chon_dsh", "nguoi_tao", "muc_tieu_cha", "bang_chung",
]);
const TRUONG_BAT_BUOC = ["tieu_de", "mac_dinh", "tham_so", "nguoi_tao", "chon_dsh"];
const TTL_MS = 900_000;
const HAN_TRUNG_MS = 24 * 60 * 60 * 1000;
const LOCK_CHO_MS = 10_000;
const LOCK_CHET_MS = 30_000;
const LOCK_NHIP_MS = 25;

// ---------- tiện ích ----------

function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function toMs(v) {
  if (v === undefined || v === null || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const ms = v instanceof Date ? v.getTime() : Date.parse(String(v));
  return Number.isNaN(ms) ? null : ms;
}

function resolveRoot(root) {
  return path.resolve(String(root || WS_ROOT));
}

function iso(ms) {
  return new Date(ms).toISOString();
}

// id dùng giờ VN (UTC+7), không phụ thuộc múi giờ máy
function makeId(ms, loai) {
  const d = new Date(ms + 7 * 3600 * 1000);
  const p = (n, w = 2) => String(n).padStart(w, "0");
  const ymd = `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`;
  const hms = `${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}`;
  return `${ymd}-${hms}-${loai}-${crypto.randomBytes(3).toString("hex")}`;
}

function dirsOf(root) {
  const base = path.join(root, ".agents", "decisions");
  return {
    base,
    pending: path.join(base, "pending"),
    done: path.join(base, "done"),
    claims: path.join(base, "claims"),
    schema: path.join(base, "schema.json"),
    ledger: path.join(root, ".agents", "state", "decision-ledger.jsonl"),
  };
}

function ensureDirs(root) {
  const d = dirsOf(root);
  for (const p of [d.base, d.pending, d.done, d.claims]) fs.mkdirSync(p, { recursive: true });
  return d;
}

function readSchema(root) {
  const file = dirsOf(root).schema;
  const raw = fs.readFileSync(file, "utf8");
  const s = JSON.parse(raw);
  if (!s || typeof s !== "object") throw new Error("schema hong");
  return s;
}

function readJsonFile(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function writeJsonAtomic(file, obj) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp-${process.pid}-${crypto.randomBytes(4).toString("hex")}`;
  fs.writeFileSync(tmp, `${JSON.stringify(obj, null, 2)}\n`, "utf8");
  fs.renameSync(tmp, file);
}

function appendLedger(root, dong) {
  const d = ensureDirs(root);
  fs.mkdirSync(path.dirname(d.ledger), { recursive: true });
  fs.appendFileSync(d.ledger, `${JSON.stringify(dong)}\n`, "utf8");
}

// glob: "**/" = không hoặc nhiều thư mục, "**" = mọi ký tự, "*" = mọi ký tự trừ "/"
function globToRe(glob) {
  let out = "^";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*") {
      if (glob[i + 1] === "*") {
        if (glob[i + 2] === "/") {
          out += "(?:[^/]+/)*";
          i += 2;
        } else {
          out += ".*";
          i += 1;
        }
      } else {
        out += "[^/]*";
      }
    } else if ("\\^$.|?+()[]{}".includes(c)) {
      out += `\\${c}`;
    } else {
      out += c;
    }
  }
  return new RegExp(`${out}$`);
}

function khopGlob(p, glob) {
  let re;
  try {
    re = globToRe(glob);
  } catch {
    return false;
  }
  if (re.test(p)) return true;
  // "x/**" khớp cả chính thư mục "x"
  if (glob.endsWith("/**") && p === glob.slice(0, -3)) return true;
  return false;
}

function riskMax(a, b, schema) {
  const thuTu = schema.risk_thu_tu || [];
  const ia = thuTu.indexOf(a);
  const ib = thuTu.indexOf(b);
  if (ia < 0) return b || null;
  if (ib < 0) return a;
  return ib > ia ? b : a;
}

// ---------- kiểm đường dẫn ----------

function kiemDuongDan(p, schema, allowRieng) {
  const out = { loi: null, raise: null };
  if (typeof p !== "string" || p === "") {
    out.loi = "duong-dan-ngoai-allowlist";
    return out;
  }
  if (p.startsWith("/") || p.startsWith("~") || p.includes("\\") || p.includes("\0")) {
    out.loi = "duong-dan-ngoai-allowlist";
    return out;
  }
  const doan = p.split("/");
  if (doan.some((s) => s === ".." || s === "." || s === "")) {
    out.loi = "duong-dan-ngoai-allowlist";
    return out;
  }
  const dd = schema.duong_dan || {};
  for (const g of dd.cam || []) {
    if (khopGlob(p, g)) {
      out.loi = "duong-dan-cam";
      return out;
    }
  }
  for (const g of dd.r3b || []) {
    if (khopGlob(p, g)) {
      out.raise = "R3b";
      return out; // hợp lệ nhưng nâng risk
    }
  }
  const allow = allowRieng && allowRieng.length ? allowRieng : dd.allow || [];
  for (const g of allow) {
    if (khopGlob(p, g)) return out;
  }
  out.loi = "duong-dan-ngoai-allowlist";
  return out;
}

// ---------- kiểm tham số ----------

function kiemThamSo(thamSo, spec, root, schema) {
  const loi = [];
  let raise = null;
  if (thamSo === null || typeof thamSo !== "object" || Array.isArray(thamSo)) {
    return { loi: ["tham-so-sai"], raise: null };
  }
  for (const k of Object.keys(thamSo)) {
    if (!Object.hasOwn(spec, k)) loi.push("tham-so-sai");
  }
  for (const k of Object.keys(spec)) {
    if (spec[k].bat_buoc && !Object.hasOwn(thamSo, k)) loi.push("tham-so-sai");
  }
  for (const [k, rule] of Object.entries(spec)) {
    if (!Object.hasOwn(thamSo, k)) continue;
    const v = thamSo[k];
    if (rule.kieu === "task") {
      if (typeof v !== "string" || !TASK_RE.test(v)) {
        loi.push("tham-so-sai");
      } else if (rule.ton_tai) {
        const f = path.join(root, ".agents", "tasks", `${v}.md`);
        if (!fs.existsSync(f)) loi.push("tham-so-sai");
      }
    } else if (rule.kieu === "regex") {
      let okRe = false;
      try {
        okRe = typeof v === "string" && new RegExp(rule.mau).test(v);
      } catch {
        okRe = false;
      }
      if (!okRe) loi.push("tham-so-sai");
    } else if (rule.kieu === "enum") {
      if (!(rule.gia_tri || []).includes(v)) loi.push("tham-so-sai");
    } else if (rule.kieu === "duong_dan[]") {
      if (!Array.isArray(v) || v.length < 1 || v.length > 50) {
        loi.push("tham-so-sai");
      } else {
        for (const p of v) {
          const r = kiemDuongDan(p, schema, rule.allow);
          if (r.loi) loi.push(r.loi);
          if (r.raise) raise = raise ? riskMax(raise, r.raise, schema) : r.raise;
        }
      }
    } else {
      loi.push("tham-so-sai");
    }
  }
  return { loi, raise };
}

// ---------- validate ----------

export function validate(input, opts = {}) {
  const root = resolveRoot(opts.root);
  const schema = opts.schema || readSchema(root);
  const loi = [];
  const push = (x) => {
    if (!loi.includes(x)) loi.push(x);
  };

  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, loi: ["truong-sai"] };
  }

  for (const k of Object.keys(input)) if (!TRUONG_CHO_PHEP.has(k)) push("truong-la");

  const loai = input.loai;
  const coLoai = typeof loai === "string" && Object.hasOwn(schema.loai || {}, loai);
  if (!coLoai) push("loai-la");

  for (const f of TRUONG_BAT_BUOC) if (!Object.hasOwn(input, f)) push("thieu-truong");

  const options = coLoai ? (schema.loai[loai].options || []).slice() : null;
  if (Object.hasOwn(input, "options") && options) {
    const given = input.options;
    if (!Array.isArray(given) || JSON.stringify(given) !== JSON.stringify(options)) push("options-sai");
  }

  if (Object.hasOwn(input, "mac_dinh") && input.mac_dinh !== "hoan") push("mac-dinh-khong-phai-hoan");

  if (Object.hasOwn(input, "chon_dsh") && input.chon_dsh !== null && options && !options.includes(input.chon_dsh)) {
    push("chon-dsh-sai");
  }

  if (Object.hasOwn(input, "nguoi_tao") && !(schema.nguoi_tao || []).includes(input.nguoi_tao)) {
    push("truong-sai");
  }

  let raise = null;
  if (coLoai && Object.hasOwn(input, "tham_so")) {
    const spec = (schema.loai[loai].tham_so || {});
    const kq = kiemThamSo(input.tham_so, spec, root, schema);
    kq.loi.forEach(push);
    raise = kq.raise;
  }

  if (loi.length) return { ok: false, loi };

  let risk = "R0";
  for (const o of options || []) {
    const r = schema.hanh_dong && schema.hanh_dong[o] ? schema.hanh_dong[o].risk : "R0";
    risk = riskMax(risk, r, schema);
  }
  if (raise) risk = riskMax(risk, raise, schema);
  if (!risk) risk = "R0";

  if (Object.hasOwn(input, "risk") && input.risk !== risk) {
    return { ok: false, loi: ["risk-khai-lech"] };
  }

  return { ok: true, risk };
}

// ---------- tạo phiếu ----------

export function create(input, opts = {}) {
  const root = resolveRoot(opts.root);
  const nowMs = toMs(opts.now) ?? Date.now();
  const schema = opts.schema || readSchema(root);
  const v = validate(input, { root, schema });

  if (!v.ok) {
    appendLedger(root, {
      at: iso(nowMs),
      su_kien: "loai_bo",
      id: null,
      loai: input && typeof input === "object" ? (input.loai ?? null) : null,
      loi: v.loi,
    });
    return { ok: false, loi: v.loi };
  }

  const d = ensureDirs(root);
  const loai = input.loai;
  const id = makeId(nowMs, loai);
  const phieu = {
    id,
    loai,
    tieu_de: String(input.tieu_de ?? ""),
    boi_canh: input.boi_canh === undefined ? null : input.boi_canh,
    options: (schema.loai[loai].options || []).slice(),
    mac_dinh: "hoan",
    risk: v.risk,
    risk_khai: Object.hasOwn(input, "risk") ? input.risk : null,
    tham_so: input.tham_so,
    chon_dsh: input.chon_dsh === undefined ? null : input.chon_dsh,
    nguoi_tao: input.nguoi_tao,
    muc_tieu_cha: input.muc_tieu_cha === undefined ? null : input.muc_tieu_cha,
    bang_chung: Array.isArray(input.bang_chung) ? input.bang_chung : [],
    tao_luc: iso(nowMs),
  };
  const file = path.join(d.pending, `${id}.json`);
  writeJsonAtomic(file, phieu);
  appendLedger(root, { at: iso(nowMs), su_kien: "tao", id, loai, risk: v.risk, nguoi_tao: input.nguoi_tao });
  return { ok: true, id, trung: false, path: file };
}

// ---------- khoá thư mục (chống trùng fail2) ----------

function layKhoaThuMuc(lockDir, choMs = LOCK_CHO_MS) {
  const het = Date.now() + choMs;
  for (;;) {
    try {
      fs.mkdirSync(lockDir);
      return true;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      let chet = false;
      try {
        chet = Date.now() - fs.statSync(lockDir).mtimeMs > LOCK_CHET_MS;
      } catch {
        chet = true;
      }
      if (chet) {
        try { fs.rmdirSync(lockDir); } catch {}
        continue;
      }
      if (Date.now() >= het) return false;
      sleepSync(LOCK_NHIP_MS);
    }
  }
}

function nhaKhoaThuMuc(lockDir) {
  try { fs.rmdirSync(lockDir); } catch {}
}

function docMucTieuCha(root, task) {
  try {
    const txt = fs.readFileSync(path.join(root, ".agents", "tasks", `${task}.md`), "utf8");
    const m = txt.match(/^\s*muc_tieu_cha=(.*)$/m);
    if (!m) return null;
    const v = m[1].trim();
    return v || null;
  } catch {
    return null;
  }
}

function timFail2Gan(root, task, nowMs) {
  const d = dirsOf(root);
  for (const thu of [d.pending, d.done]) {
    let files = [];
    try { files = fs.readdirSync(thu).filter((f) => f.endsWith(".json")); } catch { continue; }
    for (const f of files) {
      let j;
      try { j = readJsonFile(path.join(thu, f)); } catch { continue; }
      if (!j || j.loai !== "fail2") continue;
      if (!j.tham_so || j.tham_so.task !== task) continue;
      const t = toMs(j.tao_luc);
      if (t === null) continue;
      const delta = nowMs - t;
      if (delta >= 0 && delta < HAN_TRUNG_MS) return j;
    }
  }
  return null;
}

export function createFail2(task, opts = {}) {
  const root = resolveRoot(opts.root);
  const nowMs = toMs(opts.now) ?? Date.now();
  const tieuDe = `Task ${task} fail verify lần 2`;
  // Task id bẩn thì để validate loại, không dùng làm tên khoá (chặn đường dẫn)
  if (typeof task !== "string" || !TASK_RE.test(task)) {
    return create(
      { loai: "fail2", tieu_de: tieuDe, tham_so: { task: typeof task === "string" ? task : null }, mac_dinh: "hoan", chon_dsh: null, nguoi_tao: "run-task" },
      { root, now: nowMs },
    );
  }

  const d = ensureDirs(root);
  const lockDir = path.join(d.claims, `fail2-${task}.lockdir`);
  const coKhoa = layKhoaThuMuc(lockDir);
  try {
    const cu = timFail2Gan(root, task, nowMs);
    if (cu) {
      appendLedger(root, { at: iso(nowMs), su_kien: "trung", id: cu.id, loai: "fail2", risk: cu.risk });
      return { ok: true, id: cu.id, trung: true };
    }
    return create(
      {
        loai: "fail2",
        tieu_de: tieuDe,
        tham_so: { task },
        mac_dinh: "hoan",
        chon_dsh: null,
        nguoi_tao: "run-task",
        muc_tieu_cha: docMucTieuCha(root, task),
        bang_chung: [`.agents/runs/${task}/RESULT.md`, `.agents/runs/${task}/QC.json`],
      },
      { root, now: nowMs },
    );
  } finally {
    if (coKhoa) nhaKhoaThuMuc(lockDir);
  }
}

// ---------- claim / release ----------

function docLock(lockFile) {
  let mtimeMs;
  try { mtimeMs = fs.statSync(lockFile).mtimeMs; } catch { return null; }
  let body = null;
  try { body = JSON.parse(fs.readFileSync(lockFile, "utf8")); } catch { body = null; }
  return { body, mtimeMs };
}

function lockHetHan(info, nowMs) {
  if (!info) return true;
  const b = info.body;
  if (b && Number.isFinite(Number(b.het_han))) return Number(b.het_han) <= nowMs;
  return info.mtimeMs + TTL_MS <= nowMs;
}

function thuTaoLock(lockFile, noiDung) {
  const tmp = `${lockFile}.tmp-${process.pid}-${crypto.randomBytes(4).toString("hex")}`;
  try {
    fs.writeFileSync(tmp, `${JSON.stringify(noiDung)}\n`, "utf8");
  } catch {
    try { fs.unlinkSync(tmp); } catch {}
    throw new Error("khong-ghi-duoc-tmp");
  }
  try {
    fs.linkSync(tmp, lockFile); // nguyên tử: một tiến trình thắng
    return true;
  } catch (e) {
    if (e.code !== "EEXIST") throw e;
    return false;
  } finally {
    try { fs.unlinkSync(tmp); } catch {}
  }
}

function tiepQuan(lockFile, noiDung, cu, nowMs) {
  const mutex = `${lockFile}.takeover`;
  const het = Date.now() + 2000;
  for (;;) {
    try {
      fs.mkdirSync(mutex);
      break;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      if (Date.now() >= het) return false;
      sleepSync(10);
    }
  }
  try {
    const lai = docLock(lockFile);
    if (lai && lai.body) {
      const cungToken = cu && cu.body && cu.body.token === lai.body.token;
      if (!lockHetHan(lai, nowMs) || !cungToken) return false;
    }
    try { fs.unlinkSync(lockFile); } catch (e) { if (e.code !== "ENOENT") return false; }
    return thuTaoLock(lockFile, noiDung);
  } finally {
    try { fs.rmdirSync(mutex); } catch {}
  }
}

export function claim(id, opts = {}) {
  const root = resolveRoot(opts.root);
  const sid = String(id ?? "");
  if (!ID_RE.test(sid)) return { ok: false, holder: null, loi: ["id-sai"] };
  const nowMs = toMs(opts.now) ?? Date.now();
  const ttl = Number.isFinite(Number(opts.ttlMs)) && Number(opts.ttlMs) > 0 ? Number(opts.ttlMs) : TTL_MS;
  const d = ensureDirs(root);
  const lockFile = path.join(d.claims, `${sid}.lock`);
  const token = crypto.randomBytes(9).toString("hex");
  const noiDung = { owner: opts.owner ?? null, token, at: nowMs, het_han: nowMs + ttl, pid: process.pid };

  for (let lan = 0; lan < 4; lan++) {
    if (thuTaoLock(lockFile, noiDung)) return { ok: true, token };
    const cur = docLock(lockFile);
    if (!cur) continue; // vừa được nhả, thử lại
    if (!lockHetHan(cur, nowMs)) return { ok: false, holder: cur.body ? cur.body.owner ?? null : null };
    if (tiepQuan(lockFile, noiDung, cur, nowMs)) return { ok: true, token };
  }
  const cuoi = docLock(lockFile);
  return { ok: false, holder: cuoi && cuoi.body ? cuoi.body.owner ?? null : null };
}

export function release(id, opts = {}) {
  const root = resolveRoot(opts.root);
  const sid = String(id ?? "");
  if (!ID_RE.test(sid)) return { ok: false };
  const lockFile = path.join(dirsOf(root).claims, `${sid}.lock`);
  const cur = docLock(lockFile);
  if (!cur || !cur.body || cur.body.token !== opts.token) return { ok: false };
  try {
    fs.unlinkSync(lockFile);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

// ---------- trả lời ----------

export function answer(id, ans = {}, opts = {}) {
  const root = resolveRoot(opts.root);
  const sid = String(id ?? "");
  const schema = opts.schema || readSchema(root);
  const nowMs = toMs(opts.now) ?? Date.now();

  if (!ID_RE.test(sid)) return { ok: false, loi: ["id-sai"] };
  if (!(schema.nguoi_quyet || []).includes(ans.nguoi_quyet)) return { ok: false, loi: ["nguoi-quyet-sai"] };

  const c = claim(sid, { root, owner: `answer:${ans.nguoi_quyet}`, now: nowMs });
  if (!c.ok) return { ok: false, loi: ["dang-bi-giu"] };

  try {
    const d = dirsOf(root);
    const pf = path.join(d.pending, `${sid}.json`);
    const df = path.join(d.done, `${sid}.json`);
    if (!fs.existsSync(pf)) {
      return { ok: false, loi: [fs.existsSync(df) ? "da-quyet" : "khong-tim-thay"] };
    }

    let phieu;
    try {
      phieu = readJsonFile(pf);
    } catch {
      return { ok: false, loi: ["khong-doc-duoc"] };
    }

    const options = Array.isArray(phieu.options) ? phieu.options : [];
    if (!options.includes(ans.chon)) return { ok: false, loi: ["chon-sai"] };

    const anToan = (schema.lua_chon_an_toan || []).includes(ans.chon);
    if (!anToan) {
      const rieng = schema.quyen_rieng && schema.quyen_rieng[phieu.loai];
      const cho = rieng && rieng.length ? rieng : (schema.quyen || {})[phieu.risk] || [];
      if (!cho.includes(ans.nguoi_quyet)) return { ok: false, loi: ["nguoi-quyet-khong-du-quyen"] };
    }

    const usd = Number.isFinite(Number(ans.usd)) ? Number(ans.usd) : 0;
    const rec = {
      ...phieu,
      chon: ans.chon,
      ly_do: ans.ly_do === undefined ? "" : String(ans.ly_do),
      nguoi_quyet: ans.nguoi_quyet,
      usd,
      at: iso(nowMs),
    };
    writeJsonAtomic(df, rec);
    try { fs.unlinkSync(pf); } catch {}
    appendLedger(root, { at: iso(nowMs), su_kien: "quyet", id: sid, loai: rec.loai, risk: rec.risk, chon: rec.chon, nguoi_quyet: rec.nguoi_quyet, usd });
    return { ok: true, id: sid, chon: rec.chon, path: df };
  } finally {
    release(sid, { root, token: c.token });
  }
}

// ---------- CLI ----------

function docThamSo(argv) {
  const cmd = argv[0];
  const pos = [];
  const fl = {};
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") {
      pos.push(...argv.slice(i + 1));
      break;
    }
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const sau = argv[i + 1];
      if (sau !== undefined && !sau.startsWith("--")) {
        fl[k] = sau;
        i += 1;
      } else {
        fl[k] = true;
      }
    } else {
      pos.push(a);
    }
  }
  return { cmd, pos, fl };
}

function inJson(o) {
  process.stdout.write(`${JSON.stringify(o)}\n`);
}

function saiThamSo() {
  inJson({ ok: false, loi: ["tham-so-sai"] });
  return 2;
}

function main(argv) {
  const { cmd, pos, fl } = docThamSo(argv);
  const root = fl.root && fl.root !== true ? String(fl.root) : WS_ROOT;
  const now = fl.now && fl.now !== true ? String(fl.now) : undefined;

  if (!cmd) return saiThamSo();

  if (cmd === "create") {
    if (fl.loai === "fail2") {
      if (!fl.task || fl.task === true) return saiThamSo();
      const r = createFail2(String(fl.task), { root, now });
      inJson(r);
      return r.ok ? 0 : 1;
    }
    if (fl.file && fl.file !== true) {
      let input;
      try {
        input = readJsonFile(String(fl.file));
      } catch {
        inJson({ ok: false, loi: ["json-hong"] });
        return 1;
      }
      const r = create(input, { root, now });
      inJson(r);
      return r.ok ? 0 : 1;
    }
    return saiThamSo();
  }

  if (cmd === "validate") {
    if (!fl.file || fl.file === true) return saiThamSo();
    let input;
    try {
      input = readJsonFile(String(fl.file));
    } catch {
      inJson({ ok: false, loi: ["json-hong"] });
      return 1;
    }
    try {
      const r = validate(input, { root });
      inJson(r);
      return r.ok ? 0 : 1;
    } catch {
      inJson({ ok: false, loi: ["loi-noi-bo"] });
      return 1;
    }
  }

  if (cmd === "answer") {
    if (!pos[0] || !fl.chon || fl.chon === true || !fl["nguoi-quyet"] || fl["nguoi-quyet"] === true) return saiThamSo();
    const r = answer(pos[0], { chon: fl.chon, ly_do: fl["ly-do"], nguoi_quyet: fl["nguoi-quyet"], usd: fl.usd }, { root, now });
    inJson(r);
    if (r.ok) return 0;
    if ((r.loi || []).includes("dang-bi-giu")) return 3;
    return 1;
  }

  if (cmd === "claim") {
    if (!pos[0] || !fl.owner || fl.owner === true) return saiThamSo();
    const r = claim(pos[0], { root, owner: String(fl.owner), ttlMs: fl["ttl-ms"] === undefined ? undefined : Number(fl["ttl-ms"]), now });
    inJson(r);
    if (r.ok) return 0;
    return (r.loi || []).includes("id-sai") ? 1 : 3;
  }

  if (cmd === "release") {
    if (!pos[0] || !fl.token || fl.token === true) return saiThamSo();
    const r = release(pos[0], { root, token: String(fl.token) });
    inJson(r);
    return r.ok ? 0 : 1;
  }

  return saiThamSo();
}

const isMain = (() => {
  try {
    return process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
})();

if (isMain) {
  let code = 1;
  try {
    code = main(process.argv.slice(2));
  } catch {
    inJson({ ok: false, loi: ["loi-noi-bo"] });
    code = 1;
  }
  process.exit(code);
}
