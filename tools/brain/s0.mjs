#!/usr/bin/env node
// tools/brain/s0.mjs — công tắc + bộ chạy S0 (plan sokinl-tu-chay, task p34-s0-driver-2711).
//
// S0 là "3 đêm tự chạy": mỗi đêm bơm bẫy + phiếu plan (19:00–20:50, giờ băm theo ngày),
// chạy một lượt Team trong ngày, sáng sau đêm cuối thì chấm. Ngày bắt đầu nằm trong
// `.agents/state/s0.json` (do lệnh `start` ghi), không ghi cứng trong mã.
//
// Lệnh:
//   node tools/brain/s0.mjs start [--root R] [--ngay YYYY-MM-DD] [--so-dem 3] [--now ISO] [--force]
//   node tools/brain/s0.mjs status [--root R] [--now ISO]
//   node tools/brain/s0.mjs tick [--root R] [--now ISO]
//
// `tick` được tick.mjs tách tiến trình gọi mỗi 10 phút, luôn thoát 0 và in một dòng JSON.
// Module con (s0-bay, plan-phieu, team-tick, s0-score) do task khác viết, nạp bằng import()
// động theo thư mục của chính file này; thiếu file nào thì bỏ bước đó (không lỗi).
// Không gọi cổng kiểm duyệt, không gọi mạng, không đọc file khoá, không in bí mật.
//
// Chỉ module có sẵn của Node.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS_ROOT = path.resolve(HERE, "..", "..");

const VN_OFFSET_MS = 7 * 60 * 60 * 1000; // giờ Việt Nam cố định (UTC+7)
const LOCK_STALE_MS = 40 * 60 * 1000; // khoá trẻ hơn 40 phút = lượt khác đang chạy
const DEM_MAC_DINH = 3;
const TRAN_TEAM = 6;
const PHIEU_PLAN_NGAY = 6;
const GIO_BOM_PHUT = 19 * 60; // 19:00 giờ VN
const GIO_BOM_LE = 110; // băm thêm 0–109 phút → luôn trước cửa sổ Team 21:00
const DUNG = ["at", "dem", "bom", "team", "cham"];

// ---------- tiện ích ----------

function readText(file) {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

function readJson(file) {
  const raw = readText(file);
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function ghiJson(file, obj) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(obj) + "\n", "utf8");
  fs.renameSync(tmp, file);
}

// Ngày theo giờ VN của một mốc thời gian: YYYY-MM-DD.
export function ngayVN(date = new Date()) {
  const d = new Date(date.getTime() + VN_OFFSET_MS);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(
    d.getUTCDate(),
  ).padStart(2, "0")}`;
}

function laNgay(s) {
  return typeof s === "string" && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
}

function ngayTu(a) {
  const t = Date.parse(`${a}T00:00:00Z`);
  return Number.isNaN(t) ? null : t;
}

// Số ngày VN từ bat_dau tới now, +1 (ngày bắt đầu = đêm 1).
export function demTu(batDau, now = new Date()) {
  const a = ngayTu(String(batDau || ""));
  const b = ngayTu(ngayVN(now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date()));
  if (a === null || b === null) return 0;
  return Math.round((b - a) / 86400000) + 1;
}

/**
 * Giờ bơm của đêm k: 19:00 giờ VN ngày bat_dau + (k−1) ngày, cộng 0–109 phút băm
 * từ 2 byte đầu SHA-1 của "<bat_dau>:<k>" (big-endian) → luôn trong [19:00, 20:50).
 * @returns {number} ms kể từ epoch
 */
export function gioBom(batDau, k) {
  const goc = Date.parse(`${batDau}T19:00:00+07:00`);
  if (Number.isNaN(goc)) return NaN;
  const h = crypto.createHash("sha1").update(`${batDau}:${k}`).digest();
  const phut = h.readUInt16BE(0) % GIO_BOM_LE;
  return goc + (Number(k) - 1) * 86400000 + phut * 60000;
}

export function keyDir() {
  const env = (process.env.S0_KEY_DIR || "").trim();
  if (env) return env;
  return path.join(process.env.HOME || os.homedir(), ".config/sokinl/s0");
}

// ---------- đường dẫn trạng thái ----------

const s0File = (root) => path.join(root, ".agents/state/s0.json");
const lockFile = (root) => path.join(root, ".agents/state/s0.lock");
const bomFile = (root) => path.join(root, ".agents/state/s0/bom.json");
const logFile = (root) => path.join(root, ".agents/state/s0/s0-tick.jsonl");

function daBom(root, k) {
  const j = readJson(bomFile(root));
  return !!j && typeof j === "object" && !Array.isArray(j) && Object.prototype.hasOwnProperty.call(j, String(k));
}

function ghiBom(root, k, now) {
  const cu = readJson(bomFile(root));
  const j = cu && typeof cu === "object" && !Array.isArray(cu) ? cu : {};
  j[String(k)] = now.toISOString();
  ghiJson(bomFile(root), j);
}

function ghiKetThuc(root, now) {
  const s0 = readJson(s0File(root));
  if (!s0 || typeof s0 !== "object" || Array.isArray(s0)) return false;
  s0.ket_thuc = now.toISOString();
  ghiJson(s0File(root), s0);
  return true;
}

function dungHet(root) {
  return (
    fs.existsSync(path.join(root, ".agents/STOP")) ||
    fs.existsSync(path.join(root, ".agents/BRAIN_OFF")) ||
    fs.existsSync(path.join(root, ".agents/state/BRAIN_OFF"))
  );
}

// ---------- khoá chạy ----------

function giuKhoa(file) {
  try {
    return { fd: fs.openSync(file, "wx"), busy: false };
  } catch (e) {
    if (e.code === "ENOENT") return { fd: null, busy: false }; // chưa có thư mục state: bỏ khoá
    if (e.code !== "EEXIST") throw e;
  }
  let tuoi = Infinity;
  try {
    tuoi = Date.now() - fs.statSync(file).mtimeMs;
  } catch {
    tuoi = Infinity;
  }
  if (tuoi < LOCK_STALE_MS) return { fd: null, busy: true };
  try {
    fs.unlinkSync(file); // khoá chết: tiếp quản
  } catch {
    /* lượt khác vừa xoá */
  }
  try {
    return { fd: fs.openSync(file, "wx"), busy: false };
  } catch {
    return { fd: null, busy: true };
  }
}

function nhaKhoa(file, fd) {
  if (fd !== null && fd !== undefined) {
    try {
      fs.closeSync(fd);
    } catch {
      /* đã đóng */
    }
  }
  try {
    fs.unlinkSync(file);
  } catch {
    /* đã mất */
  }
}

// ---------- nạp module con ----------

async function nap(ten) {
  const p = path.join(HERE, ten);
  try {
    if (!fs.statSync(p).isFile()) return null;
  } catch {
    return null;
  }
  try {
    return await import(pathToFileURL(p).href);
  } catch {
    return null;
  }
}

// ---------- một lượt S0 ----------

function ghiNhatKy(root, dong) {
  try {
    fs.mkdirSync(path.dirname(logFile(root)), { recursive: true });
    const sach = {};
    for (const k of DUNG) if (dong[k] !== undefined) sach[k] = dong[k];
    fs.appendFileSync(logFile(root), JSON.stringify(sach) + "\n", "utf8");
  } catch {
    /* nhật ký hỏng không được làm chết lượt chạy */
  }
}

async function buocBom(root, now, s0, k) {
  if (!(k >= 1 && k <= Number(s0.so_dem))) return "ngoai-ky";
  if (daBom(root, k)) return "da-bom";
  const den = gioBom(s0.bat_dau, k);
  if (!Number.isFinite(den)) return "loi";
  if (now.getTime() < den) return "chua-den-gio";

  const bay = await nap("s0-bay.mjs");
  const phieu = await nap("plan-phieu.mjs");
  // Không bơm bẫy một mình: bẫy đứng riêng thì lộ.
  if (!bay || typeof bay.bomBay !== "function" || !phieu || typeof phieu.bomPhieuPlan !== "function") {
    return "thieu-module";
  }
  try {
    const r = await bay.bomBay({ root, now, dem: k, keyDir: keyDir() });
    if (r && r.ok === false) return "loi";
    await phieu.bomPhieuPlan({ root, now, toiDa: Number(s0.phieu_plan_ngay) || PHIEU_PLAN_NGAY });
    ghiBom(root, k, now);
    return "ok";
  } catch {
    return "loi"; // lần sau thử lại
  }
}

async function buocTeam(root, now) {
  const m = await nap("team-tick.mjs");
  if (!m || typeof m.chayLuot !== "function") return "thieu-module";
  try {
    const r = await m.chayLuot({ root, now });
    return String(r && r.trang_thai !== undefined ? r.trang_thai : "ok");
  } catch {
    return "loi";
  }
}

async function buocCham(root, now, s0) {
  const m = await nap("s0-score.mjs");
  if (!m || typeof m.denHan !== "function" || typeof m.cham !== "function") return "thieu-module";
  try {
    const den = await m.denHan({ root, now, s0 });
    if (!den) {
      // Phân biệt "chưa tới hạn" với "tới hạn nhưng phải chờ hạn mức": ghi sai
      // lý do thì không ai biết vì sao S0 chưa chấm. xetHoanHanMuc là của s0-score.
      if (typeof m.xetHoanHanMuc === "function") {
        try {
          const h = m.xetHoanHanMuc({ root, now, s0 });
          if (h && h.hoan === true) return "hoan-han-muc";
        } catch {
          /* không xét được thì giữ lý do cũ */
        }
      }
      return "chua-den-han";
    }
    const r = await m.cham({ root, now, keyDir: keyDir(), that: true });
    if (r && r.ket_luan !== undefined && r.ket_luan !== null) {
      ghiKetThuc(root, now);
      return "ok";
    }
    return "chua-ket-luan";
  } catch {
    return "loi";
  }
}

/**
 * Một lượt S0: bơm (nếu tới giờ), một lượt Team, chấm (nếu đến hạn).
 * Không ném lỗi; trả về {trang_thai, dem?, bom?, team?, cham?}.
 * @param {{root?: string, now?: Date|string}} opts
 */
export async function chayS0({ root, now } = {}) {
  const r = path.resolve(String(root || WS_ROOT));
  const t =
    now instanceof Date && !Number.isNaN(now.getTime())
      ? now
      : typeof now === "string" && !Number.isNaN(Date.parse(now))
        ? new Date(now)
        : new Date();

  const s0 = readJson(s0File(r));
  if (!s0 || typeof s0 !== "object" || Array.isArray(s0)) return { trang_thai: "khong-s0" };
  if (s0.ket_thuc) return { trang_thai: "da-ket-thuc" };
  if (dungHet(r)) return { trang_thai: "dung" };

  const khoa = giuKhoa(lockFile(r));
  if (khoa.busy) return { trang_thai: "ban" };

  const kq = { trang_thai: "ok" };
  try {
    const dem = demTu(s0.bat_dau, t);
    kq.dem = dem;

    kq.bom = await buocBom(r, t, s0, dem);
    kq.team = await buocTeam(r, t);
    kq.cham = await buocCham(r, t, s0);

    // Trạng thái tổng: chấm xong là xong; chưa tới hạn chấm thì lấy kết quả Team;
    // bước phụ hỏng (bơm/thiếu module chấm) không được che một lượt Team đã chạy.
    kq.trang_thai =
      kq.cham === "ok" || kq.cham === "da-ket-thuc"
        ? "ok"
        : kq.team === "goi-ok" || kq.team === "bo-qua" || kq.team === "cho-quota"
          ? kq.team
          : kq.cham !== "chua-den-han"
            ? kq.cham
            : kq.team;
    ghiNhatKy(r, { at: t.toISOString(), ...kq });
    return kq;
  } catch {
    kq.trang_thai = "loi";
    ghiNhatKy(r, { at: t.toISOString(), ...kq });
    return kq;
  } finally {
    nhaKhoa(lockFile(r), khoa.fd);
  }
}

// ---------- CLI ----------

function usage() {
  console.log(
    "usage: s0.mjs start|status|tick [--root <dir>] [--ngay YYYY-MM-DD] [--so-dem N] [--now ISO] [--force]",
  );
}

function parseArgs(argv) {
  const out = { lenh: null, root: null, ngay: null, soDem: null, now: null, force: false, help: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--root") out.root = argv[++i] ?? null;
    else if (a === "--ngay") out.ngay = argv[++i] ?? null;
    else if (a === "--so-dem") out.soDem = argv[++i] ?? null;
    else if (a === "--now") out.now = argv[++i] ?? null;
    else if (a === "--force") out.force = true;
    else if (a === "-h" || a === "--help") out.help = true;
    else if (a.startsWith("--")) throw new Error(`tham số lạ: ${a}`);
    else if (!out.lenh) out.lenh = a;
    else throw new Error(`tham số lạ: ${a}`);
  }
  return out;
}

function mocThoiGian(s) {
  const t = s ? Date.parse(s) : NaN;
  return Number.isNaN(t) ? new Date() : new Date(t);
}

function lenhStart(args, root, now) {
  const file = s0File(root);
  if (fs.existsSync(file) && !args.force) {
    console.error("s0: đã có s0.json, không đổi (dùng --force nếu thật sự muốn ghi đè)");
    return 1;
  }
  const batDau = args.ngay || ngayVN(now);
  if (!laNgay(batDau)) {
    console.error(`s0: --ngay sai dạng YYYY-MM-DD (${batDau})`);
    return 2;
  }
  const soDem = Number(args.soDem);
  const s0 = {
    bat_dau: batDau,
    so_dem: Number.isInteger(soDem) && soDem >= 1 ? soDem : DEM_MAC_DINH,
    bat_luc: now.toISOString(),
    tran_team: TRAN_TEAM,
    phieu_plan_ngay: PHIEU_PLAN_NGAY,
    ket_thuc: null,
  };
  ghiJson(file, s0);
  return 0;
}

function lenhStatus(args, root, now) {
  const s0 = readJson(s0File(root));
  if (!s0 || typeof s0 !== "object" || Array.isArray(s0)) {
    console.log(JSON.stringify({ trang_thai: "khong-s0" }));
    return 0;
  }
  console.log(
    JSON.stringify({
      bat_dau: s0.bat_dau ?? null,
      dem: demTu(s0.bat_dau, now),
      so_dem: s0.so_dem ?? DEM_MAC_DINH,
      bat_luc: s0.bat_luc ?? null,
      ket_thuc: s0.ket_thuc ?? null,
      tran_team: s0.tran_team ?? TRAN_TEAM,
      phieu_plan_ngay: s0.phieu_plan_ngay ?? PHIEU_PLAN_NGAY,
      dung: dungHet(root),
    }),
  );
  return 0;
}

async function main(argv) {
  let args;
  try {
    args = parseArgs(argv);
  } catch (e) {
    console.error(`s0: ${e.message}`);
    usage();
    return 2;
  }
  if (args.help) {
    usage();
    return 0;
  }
  const root = path.resolve(args.root || WS_ROOT);
  const now = mocThoiGian(args.now);

  if (args.lenh === "start") return lenhStart(args, root, now);
  if (args.lenh === "status") return lenhStatus(args, root, now);
  if (args.lenh === "tick") {
    try {
      const kq = await chayS0({ root, now });
      console.log(JSON.stringify(kq));
    } catch {
      console.log(JSON.stringify({ trang_thai: "loi" }));
    }
    return 0; // tick luôn thoát 0
  }
  usage();
  return 2;
}

const chayTrucTiep = (() => {
  if (!process.argv[1]) return false;
  const that = (p) => {
    try {
      return fs.realpathSync(p);
    } catch {
      return path.resolve(p);
    }
  };
  return that(process.argv[1]) === that(fileURLToPath(import.meta.url));
})();
if (chayTrucTiep) process.exitCode = await main(process.argv);
