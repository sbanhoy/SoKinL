#!/usr/bin/env node
// tick.mjs — nhịp tim của bộ não (P2.6 plan sokinl-tu-chay), CHỈ chế độ shadow.
//
// Mỗi lượt: đọc STOP/BRAIN_OFF, gậy, hàng đợi, run gần nhất, đĩa, ngân sách Fable, phiếu chờ;
// gọi now.mjs sinh NOW.md; ghi đúng MỘT dòng JSON vào .agents/state/tick-shadow.jsonl liệt kê
// các hành động LẼ RA đã làm. Shadow không làm gì thật: không chuyển hàng đợi, không gọi
// run-task.sh/verify-task.sh, không Telegram, không đăng bài, không launchctl, không mạng/LLM.
// Chế độ thật để tới P4.
//
// Dùng: node tools/brain/tick.mjs --shadow [--once] [--root <dir>]
// Mã thoát: 0 = xong (kể cả khoá bận), 2 = tham số sai/thiếu --shadow.
//
// Chỉ module có sẵn của Node. Không đọc file khoá, không in bí mật.
// Task: .agents/tasks/p26-tick-shadow-2711.md

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn, spawnSync } from "node:child_process";

// P3 L1: nạp mềm — thiếu/hỏng module thì tick vẫn chạy shadow như cũ.
let bucTrucCaL1 = null;
try {
  ({ buoc: bucTrucCaL1 } = await import("./truc-ca-l1.mjs"));
} catch {
  bucTrucCaL1 = null;
}

const HERE = path.dirname(fileURLToPath(import.meta.url));
const NOW_JS = path.join(HERE, "now.mjs");
const S0_JS = path.join(HERE, "s0.mjs");
const TEAM_TICK_JS = path.join(HERE, "team-tick.mjs");
const WS_ROOT = path.resolve(HERE, "..", "..");

const VN_OFFSET_MS = 7 * 60 * 60 * 1000; // giờ Việt Nam cố định (UTC+7)
const LOCK_STALE_MS = 10 * 60 * 1000; // khoá trẻ hơn 10 phút = lượt khác đang chạy
const NOW_TIMEOUT_MS = 30_000;
const DIA_CANH_BAO_GB = 40;
const FABLE_NGUONG = 80; // % quỹ vận hành
// PATH sạch cho now.mjs: shadow không thừa hưởng PATH lạ của người gọi (chặn shim/hook lạ).
const SAFE_PATH = "/usr/bin:/bin:/usr/sbin:/sbin";

const QUEUE_FILE_RE = /^[0-9]{2}-.+\.md$/;

// ---------- tiện ích đọc ----------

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

function listDir(dir) {
  try {
    return fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
}

function laFile(dir, name) {
  try {
    return fs.statSync(path.join(dir, name)).isFile();
  } catch {
    return false;
  }
}

// Ngày/tháng theo giờ VN của một mốc thời gian.
export function vnParts(date = new Date()) {
  const d = new Date(date.getTime() + VN_OFFSET_MS);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  return {
    thang: `${y}-${String(m).padStart(2, "0")}`,
    ngay: `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
  };
}

const r1 = (n) => Math.round((Number(n) + Number.EPSILON) * 10) / 10;
const r6 = (n) => Math.round((Number(n) + Number.EPSILON) * 1e6) / 1e6;

// ---------- đọc từng nguồn trạng thái ----------

function docBaton(root, now) {
  const baton = readJson(path.join(root, ".agents/state/baton.json"));
  if (!baton || typeof baton !== "object" || Array.isArray(baton)) return null;
  const holder = typeof baton.holder === "string" ? baton.holder.trim() : "";
  if (!holder) return null;
  const until = baton.until == null ? null : String(baton.until);
  const ts = until === null ? NaN : Date.parse(until);
  return { holder, until, con_han: !Number.isNaN(ts) && ts > now.getTime() };
}

function docHangDoi(root) {
  const dir = path.join(root, ".agents/night-queue");
  const entries = listDir(dir).filter((e) => e.isFile() && QUEUE_FILE_RE.test(e.name));
  const cho = entries.length;
  const ten = entries.map((e) => e.name).sort();
  const ds = (sub) =>
    listDir(path.join(dir, sub))
      .filter((e) => e.isFile() && !e.name.startsWith("."))
      .map((e) => e.name);
  const dangChay = ds(".running");
  return {
    cho,
    running: dangChay.length,
    failed: ds(".failed").length,
    blocked: ds(".blocked").length,
    dau: ten.length ? ten[0] : null,
    ten,
    dangChay,
  };
}

function docRunGanNhat(root) {
  const raw = readText(path.join(root, ".agents/state/run-ledger.csv"));
  if (raw === null) return null;
  const lines = raw.split(/\r?\n/).filter((l) => l.trim() !== "");
  if (lines.length < 2) return null;
  const header = lines[0].split(",").map((s) => s.trim());
  const last = lines[lines.length - 1].split(",");
  const lay = (k, fallbackIndex) => {
    const i = header.indexOf(k);
    const v = last[i >= 0 ? i : fallbackIndex];
    return v === undefined ? "" : String(v).trim();
  };
  const id = lay("id", 0);
  if (!id) return null;
  return { id, result_status: lay("result_status", 5), finished: lay("finished", 2) };
}

function docDia(root) {
  try {
    const st = fs.statfsSync(root);
    const bytes = Number(st.bavail) * Number(st.bsize);
    if (!Number.isFinite(bytes) || bytes < 0) return 0;
    return r1(bytes / 1024 ** 3);
  } catch {
    return 0;
  }
}

function docNganSach(root, now) {
  const { thang, ngay } = vnParts(now);
  const cfg = readJson(path.join(root, "tools/brain/fable.json"));
  const van_hanh = cfg && Number.isFinite(Number(cfg.van_hanh)) ? Number(cfg.van_hanh) : 15;
  const tran_ngay = cfg && Number.isFinite(Number(cfg.tran_ngay)) ? Number(cfg.tran_ngay) : 1.5;

  let thang_usd = 0;
  let ngay_usd = 0;
  const raw = readText(path.join(root, ".agents/state/fable-spend.jsonl"));
  for (const line of (raw || "").split(/\r?\n/)) {
    if (!line.trim()) continue;
    let e;
    try {
      e = JSON.parse(line);
    } catch {
      continue;
    }
    if (!e || typeof e !== "object") continue;
    const usd = Number(e.usd);
    if (!Number.isFinite(usd)) continue;
    const quy = typeof e.quy === "string" && e.quy.trim() ? e.quy.trim() : "van_hanh";
    if (quy !== "van_hanh") continue;
    const at = Date.parse(String(e.at ?? ""));
    if (Number.isNaN(at)) continue;
    const p = vnParts(new Date(at));
    if (p.thang !== thang) continue;
    thang_usd += usd;
    if (p.ngay === ngay) ngay_usd += usd;
  }
  const phan_tram = van_hanh > 0 ? Math.min(9999, r1((thang_usd / van_hanh) * 100)) : 0;
  return { thang_usd: r6(thang_usd), ngay_usd: r6(ngay_usd), van_hanh, tran_ngay, phan_tram };
}

function docPhieuCho(root) {
  return listDir(path.join(root, ".agents/decisions/pending")).filter(
    (e) => e.isFile() && e.name.endsWith(".json"),
  ).length;
}

/**
 * Đọc toàn bộ trạng thái tick cần. Thiếu file nào coi là rỗng/null, không ném lỗi.
 * @param {{root?: string, now?: Date}} opts
 */
export function docTrangThai({ root, now = new Date() } = {}) {
  const r = path.resolve(String(root || WS_ROOT));
  const t = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const hd = docHangDoi(r);
  const runsDir = path.join(r, ".agents/runs");
  const verify_du = hd.dangChay
    .map((n) => n.replace(/\.md$/, ""))
    .filter((id) => fs.existsSync(path.join(runsDir, id, "RESULT.json")));

  return {
    root: r,
    stop: fs.existsSync(path.join(r, ".agents/STOP")),
    brain_off: fs.existsSync(path.join(r, ".agents/BRAIN_OFF")),
    baton: docBaton(r, t),
    hang_doi: { cho: hd.cho, running: hd.running, failed: hd.failed, blocked: hd.blocked, dau: hd.dau },
    running_ids: hd.dangChay.map((n) => n.replace(/\.md$/, "")),
    verify_du,
    run_gan_nhat: docRunGanNhat(r),
    dia_gb: docDia(r),
    ngan_sach: docNganSach(r, t),
    phieu_cho: docPhieuCho(r),
  };
}

/**
 * Kế hoạch "lẽ ra đã làm" cho một lượt shadow. Thuần, không đụng file.
 * @param {ReturnType<typeof docTrangThai>} tt
 */
export function keHoach(tt) {
  const hd = [];
  if (!tt) return hd;
  if (tt.stop || tt.brain_off) {
    hd.push({ loai: "dung", ly_do: tt.stop ? "STOP" : "BRAIN_OFF" });
    hd.push({ loai: "sinh-now" });
    return hd;
  }

  const giamDoc = tt.baton && tt.baton.con_han ? String(tt.baton.holder || "") : "";
  if (giamDoc && giamDoc !== "tick") {
    // Gậy đang ở tay người khác: không giành việc.
    hd.push({ loai: "cho-gay", holder: giamDoc });
  } else if (tt.hang_doi.cho > 0 && tt.hang_doi.running === 0) {
    hd.push({ loai: "chay-task", task: String(tt.hang_doi.dau || "").replace(/\.md$/, "") });
  } else if (tt.hang_doi.cho === 0) {
    hd.push({ loai: "goi-truc-ca", ly_do: "hang-doi-rong" });
  }

  for (const task of tt.verify_du || []) hd.push({ loai: "verify", task });

  if (Number(tt.dia_gb) < DIA_CANH_BAO_GB) hd.push({ loai: "canh-bao-dia", dia_gb: tt.dia_gb });
  if (Number(tt.ngan_sach?.phan_tram) >= FABLE_NGUONG) hd.push({ loai: "fable-nghi" });
  if (Number(tt.phieu_cho) > 0) hd.push({ loai: "goi-team", ly_do: "phieu-cho", so: tt.phieu_cho });

  hd.push({ loai: "sinh-now" }); // việc duy nhất làm thật
  return hd;
}

// ---------- sinh NOW.md (lời gọi duy nhất ra ngoài process) ----------

function sinhNow(root) {
  const res = spawnSync(process.execPath, [NOW_JS, "--root", root, "--no-net"], {
    timeout: NOW_TIMEOUT_MS,
    stdio: "ignore",
    env: { ...process.env, PATH: SAFE_PATH },
  });
  return res.error || res.status !== 0 ? "loi" : "ok";
}

// ---------- móc S0 (p34): tách tiến trình, không chờ ----------

/**
 * S0 đang bật (s0.json đọc được, chưa có ket_thuc) thì tách `s0.mjs tick` rồi đi tiếp ngay.
 * team-run có thể chạy tới 30 phút nên tick KHÔNG được chờ.
 * Trả về null khi S0 không bật (không ghi hành động), "ok"|"thieu"|"loi" khi S0 bật.
 */
function mocS0(root) {
  let s0;
  try {
    s0 = JSON.parse(fs.readFileSync(path.join(root, ".agents/state/s0.json"), "utf8"));
  } catch {
    return null;
  }
  if (!s0 || typeof s0 !== "object" || Array.isArray(s0) || s0.ket_thuc) return null;
  if (!fs.existsSync(S0_JS)) return "thieu";
  try {
    spawn(process.execPath, [S0_JS, "tick", "--root", root], { detached: true, stdio: "ignore" }).unref();
    return "ok";
  } catch {
    return "loi";
  }
}

// ---------- móc team-tick sau S0 (anh Long duyệt 06/12 "Nối team nền") ----------

/**
 * S0 đã kết thúc (s0.json đọc được, có ket_thuc) thì tách `team-tick.mjs tick` để lịch 6 lượt
 * Team nền vẫn chạy. Khi S0 còn chạy, s0.mjs tự gọi team-tick nên ở đây bỏ qua (tránh gọi đôi).
 * Luật R0-R1 ghi thật, R2/R3a shadow nằm trong team-tick; tick không chờ tiến trình con.
 * Trả về null khi không áp dụng, "ok"|"thieu"|"loi" khi S0 đã kết thúc.
 */
function mocTeamTick(root) {
  let s0;
  try {
    s0 = JSON.parse(fs.readFileSync(path.join(root, ".agents/state/s0.json"), "utf8"));
  } catch {
    return null;
  }
  if (!s0 || typeof s0 !== "object" || Array.isArray(s0) || !s0.ket_thuc) return null;
  if (!fs.existsSync(TEAM_TICK_JS)) return "thieu";
  try {
    spawn(process.execPath, [TEAM_TICK_JS, "tick", "--root", root], { detached: true, stdio: "ignore" }).unref();
    return "ok";
  } catch {
    return "loi";
  }
}

// ---------- khoá chạy ----------

function giuKhoa(lockPath) {
  try {
    return { fd: fs.openSync(lockPath, "wx"), busy: false };
  } catch (e) {
    if (e.code === "ENOENT") return { fd: null, busy: false }; // chưa có thư mục state: bỏ khoá
    if (e.code !== "EEXIST") throw e;
  }
  let tuoi = Infinity;
  try {
    tuoi = Date.now() - fs.statSync(lockPath).mtimeMs;
  } catch {
    tuoi = Infinity;
  }
  if (tuoi < LOCK_STALE_MS) return { fd: null, busy: true };
  try {
    fs.unlinkSync(lockPath); // khoá chết: tiếp quản
  } catch {
    /* lượt khác vừa xoá */
  }
  try {
    return { fd: fs.openSync(lockPath, "wx"), busy: false };
  } catch {
    return { fd: null, busy: true };
  }
}

function nhaKhoa(lockPath, fd) {
  if (fd !== null && fd !== undefined) {
    try {
      fs.closeSync(fd);
    } catch {
      /* đã đóng */
    }
  }
  try {
    fs.unlinkSync(lockPath);
  } catch {
    /* đã mất */
  }
}

// ---------- xoay vòng log ----------

const SHADOW_MAX_BYTES = 5 * 1024 * 1024;

// Log phình quá ngưỡng thì đổi tên thành <file>.1 (ghi đè bản .1 cũ); lượt ghi kế tiếp tự tạo
// file mới. Lỗi xoay bị nuốt hết: xoay không được phép làm tick thất bại.
// Trả true nếu đã xoay, false nếu chưa tới ngưỡng / file chưa có / xoay lỗi.
export function rotateIfBig(file, maxBytes = SHADOW_MAX_BYTES) {
  const dich = `${file}.1`;
  try {
    const st = fs.statSync(file);
    if (!st.isFile() || st.size <= maxBytes) return false;
  } catch {
    return false; // chưa có file: appendFileSync tự tạo, không cần xoay
  }
  try {
    fs.renameSync(file, dich); // POSIX: rename ghi đè .1 cũ, không để lại bản rác
  } catch {
    try {
      fs.unlinkSync(dich);
      fs.renameSync(file, dich);
    } catch {
      return false; // không xoay được: vẫn ghi tiếp vào file cũ, tick không chết
    }
  }
  return true;
}

// ---------- CLI ----------

function usage() {
  console.log("usage: tick.mjs --shadow [--once] [--root <dir>]");
}

function parseArgs(argv) {
  const out = { shadow: false, once: false, root: null, help: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--shadow") out.shadow = true;
    else if (a === "--once") out.once = true;
    else if (a === "--root") {
      const v = argv[++i];
      if (!v) throw new Error("--root cần một đường dẫn");
      out.root = v;
    } else if (a === "-h" || a === "--help") out.help = true;
    else throw new Error(`tham số lạ: ${a}`);
  }
  return out;
}

function main(argv) {
  let args;
  try {
    args = parseArgs(argv);
  } catch (e) {
    console.error(`tick: ${e.message}`);
    console.log("tick: chỉ có chế độ --shadow (P2.6)");
    return 2;
  }
  if (args.help) {
    usage();
    return 0;
  }
  if (!args.shadow) {
    console.log("tick: chỉ có chế độ --shadow (P2.6)");
    return 2;
  }

  const root = path.resolve(args.root || WS_ROOT);
  const lockPath = path.join(root, ".agents/state/tick.lock");
  let khoa;
  try {
    khoa = giuKhoa(lockPath);
  } catch (e) {
    console.error(`tick: lỗi khoá ${e.message}`);
    return 1;
  }
  if (khoa.busy) return 0; // lượt khác đang chạy: thoát 0, không ghi gì, không đụng khoá của họ

  try {
    const batDau = Date.now();
    const tt = docTrangThai({ root, now: new Date() });
    const hanhDong = keHoach(tt);
    const nowMd = sinhNow(root);
    if (!tt.stop && !tt.brain_off) {
      const moc = mocS0(root);
      if (moc !== null) hanhDong.splice(hanhDong.length - 1, 0, { loai: "s0", spawn: moc });
      const team = mocTeamTick(root);
      if (team !== null) hanhDong.splice(hanhDong.length - 1, 0, { loai: "team-tick", spawn: team });
      // P3 L1 (09/12): trực ca chạy thật khi có công tắc .agents/state/TRUC_CA_L1.
      if (bucTrucCaL1) try {
        const l1 = bucTrucCaL1(root, {
          goiTrucCa: hanhDong.some((h) => h.loai === "goi-truc-ca") && tt.hang_doi.running === 0,
          gayHolder: tt.baton && tt.baton.con_han ? String(tt.baton.holder || "") : "",
        });
        if (l1 !== null) hanhDong.splice(hanhDong.length - 1, 0, { loai: "truc-ca-l1", ...l1 });
      } catch (e) {
        hanhDong.splice(hanhDong.length - 1, 0, { loai: "truc-ca-l1", pha: "loi", loi: String(e.message).slice(0, 200) });
      }
    }

    const dong = {
      at: new Date().toISOString(),
      mode: "shadow",
      stop: tt.stop,
      baton: tt.baton,
      hang_doi: tt.hang_doi,
      run_gan_nhat: tt.run_gan_nhat,
      dia_gb: tt.dia_gb,
      ngan_sach: tt.ngan_sach,
      phieu_cho: tt.phieu_cho,
      now_md: nowMd,
      hanh_dong: hanhDong,
      ms: Date.now() - batDau,
    };
    if (tt.brain_off) dong.brain_off = true;

    const shadowFile = path.join(root, ".agents/state/tick-shadow.jsonl");
    rotateIfBig(shadowFile);
    fs.appendFileSync(shadowFile, JSON.stringify(dong) + "\n", "utf8");
    const loai = hanhDong.map((h) => h.loai).join(",");
    console.log(`tick(shadow): ${nowMd} · ${loai}`);
    return 0;
  } catch (e) {
    console.error(`tick: lỗi ${e.message}`);
    return 1;
  } finally {
    nhaKhoa(lockPath, khoa.fd);
  }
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
if (chayTrucTiep) process.exit(main(process.argv));
