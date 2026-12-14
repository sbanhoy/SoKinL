#!/usr/bin/env node
// Canh gác (plan sokinl-tu-chay mục 1): báo Telegram khi
//   - dòng cuối .agents/state/tick-shadow.jsonl (trường `at`) cũ hơn ngưỡng (mặc định 30 phút), hoặc
//   - House /api/telegram/status có polling/connected khác true (hoặc API không trả) LIÊN TỤC quá ngưỡng.
// Mỗi sự cố báo 1 lần; hết thì báo hồi phục 1 lần; gửi hỏng thì thử lại sau ≥10 phút.
// An toàn: không đọc file khoá, không gọi thẳng máy chủ Telegram; gửi qua tools/tg.sh hoặc CANH_DRY_SEND.
// Dùng: node tools/itops/canh-tick.mjs [--once] [--json]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PHUT = 60_000;
const RETRY_MS = 10 * PHUT;
const TICK_MAC_DINH = ".agents/state/tick-shadow.jsonl";
const HOUSE_MAC_DINH = "http://127.0.0.1:7787/api/telegram/status";
const STATE_MAC_DINH = ".agents/state/canh-tick.json";

// ---------- tiện ích ----------

function chuanHoaNow(v) {
  if (v === undefined || v === null) return Date.now();
  if (v instanceof Date) {
    const t = v.getTime();
    return Number.isFinite(t) ? t : Date.now();
  }
  if (typeof v === "number") return Number.isFinite(v) ? v : Date.now();
  const t = Date.parse(String(v));
  return Number.isFinite(t) ? t : Date.now();
}

function soTu(v) {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (v instanceof Date) return v.getTime();
  const t = Date.parse(String(v));
  return Number.isFinite(t) ? t : null;
}

function docState(stateFile) {
  try {
    const j = JSON.parse(fs.readFileSync(stateFile, "utf8"));
    if (j && typeof j === "object" && !Array.isArray(j)) return j;
  } catch {
    // thiếu file hoặc JSON hỏng: coi như rỗng
  }
  return {};
}

function ghiState(stateFile, state) {
  try {
    fs.mkdirSync(path.dirname(stateFile), { recursive: true });
    const tam = `${stateFile}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tam, `${JSON.stringify(state, null, 2)}\n`, "utf8");
    fs.renameSync(tam, stateFile);
  } catch {
    // ghi state hỏng không được làm hỏng vòng canh
  }
}

async function thuGui(notify, text) {
  try {
    return (await notify(text)) === true;
  } catch {
    return false;
  }
}

// ---------- đọc tick ----------

export function docTick(tickFile) {
  let buf;
  try {
    const st = fs.statSync(tickFile);
    if (!st.isFile()) return { ok: false, ly_do: "đường dẫn tick không phải file" };
    if (st.size === 0) return { ok: false, ly_do: "file tick rỗng" };
    const len = Math.min(65536, st.size);
    const fd = fs.openSync(tickFile, "r");
    try {
      buf = Buffer.alloc(len);
      fs.readSync(fd, buf, 0, len, st.size - len);
    } finally {
      fs.closeSync(fd);
    }
  } catch (e) {
    if (e && e.code === "ENOENT") return { ok: false, ly_do: "không có file tick" };
    return { ok: false, ly_do: `không đọc được file tick (${(e && (e.code || e.message)) || "lỗi"})` };
  }

  const dong = buf.toString("utf8").split("\n");
  for (let i = dong.length - 1; i >= 0; i--) {
    const s = dong[i].trim();
    if (!s) continue;
    let j;
    try {
      j = JSON.parse(s);
    } catch {
      continue; // dòng dở dang đang ghi thì bỏ qua
    }
    if (!j || typeof j !== "object" || j.at === undefined || j.at === null) continue;
    const at = soTu(j.at);
    if (at === null) continue;
    return { ok: true, at, atRaw: String(j.at) };
  }
  return { ok: false, ly_do: "file tick không có dòng JSON nào có `at` hợp lệ" };
}

// ---------- đọc House ----------

export async function kiemHouse(houseUrl, timeoutMs) {
  try {
    const res = await fetch(houseUrl, { signal: AbortSignal.timeout(timeoutMs) });
    if (!res || !res.ok) return { ok: false, ly_do: `HTTP ${res ? res.status : "?"}` };
    let j;
    try {
      j = await res.json();
    } catch {
      return { ok: false, ly_do: "JSON hỏng" };
    }
    if (!j || typeof j !== "object") return { ok: false, ly_do: "JSON không phải object" };
    if (j.polling !== true) return { ok: false, ly_do: `polling=${JSON.stringify(j.polling)}` };
    if (j.connected !== true) return { ok: false, ly_do: `connected=${JSON.stringify(j.connected)}` };
    return { ok: true, ly_do: "" };
  } catch (e) {
    const tenLoi = (e && e.name) || "";
    let ly;
    if (tenLoi === "TimeoutError" || tenLoi === "AbortError") ly = `quá hạn ${timeoutMs}ms`;
    else ly = (e && e.cause && e.cause.code) || (e && e.code) || (e && e.message) || "lỗi kết nối";
    return { ok: false, ly_do: String(ly).slice(0, 120) };
  }
}

// ---------- nội dung tin ----------

function tinSuCo(ten, trang, hongPhut, ctx) {
  if (ten === "tick") {
    if (trang.hongNgay) {
      return (
        `[Canh gác] tick im ${trang.tuoi_phut} phút: dòng cuối at=${trang.at} ` +
        `(ngưỡng ${ctx.nguongPhut} phút, ${ctx.tickFile}). Tick chạy 10 phút/lần qua launchd com.sokinl.tick, ` +
        `im quá lâu là hỏng thật.`
      );
    }
    return `[Canh gác] tick không đọc được đã ${hongPhut} phút: ${trang.ly_do} (${ctx.tickFile}).`;
  }
  return (
    `[Canh gác] House Telegram hỏng liên tục ${hongPhut} phút: ${trang.ly_do}. ` +
    `Xem 127.0.0.1:7787/api/telegram/status.`
  );
}

function tinHoiPhuc(ten, hongPhut, trang) {
  if (ten === "tick") return `[Canh gác] tick đã hồi phục sau ${hongPhut} phút im (dòng cuối at=${trang.at}).`;
  return `[Canh gác] House Telegram đã hồi phục sau ${hongPhut} phút hỏng.`;
}

// ---------- xử lý 1 nguồn: chống lặp + hồi phục ----------

async function xuLyNguon(ten, trang, state, ctx) {
  let rec = state[ten];
  if (rec && typeof rec !== "object") {
    delete state[ten];
    rec = undefined;
  }

  if (trang.ok) {
    if (rec) {
      if (rec.da_bao === true) {
        const tu = soTu(rec.tu);
        const hongPhut = tu === null ? 0 : Math.max(0, Math.floor((ctx.nowMs - tu) / PHUT));
        const text = tinHoiPhuc(ten, hongPhut, trang);
        const ok = await thuGui(ctx.notify, text);
        ctx.gui.push({ nguon: ten, loai: "hoi-phuc", text, ok });
      }
      delete state[ten]; // tốt lại thì xoá bản ghi (kể cả khi tin hồi phục gửi hỏng)
    }
    return;
  }

  if (!rec) {
    rec = { tu: ctx.nowMs, da_bao: false, thu_luc: null };
    state[ten] = rec;
  }
  const tu = soTu(rec.tu);
  const hongMs = tu === null ? 0 : Math.max(0, ctx.nowMs - tu);

  // Tick cũ hơn ngưỡng: tuổi đã là thời gian im nên báo ngay. Các ca không đọc được: chờ liên tục > ngưỡng.
  const nenBao = trang.hongNgay === true || hongMs > ctx.nguongMs;
  if (!nenBao) return;
  if (rec.da_bao === true) return;
  const thuLuc = soTu(rec.thu_luc);
  if (thuLuc !== null && ctx.nowMs - thuLuc < RETRY_MS) return; // gửi hỏng: thử lại sau 10 phút

  const text = tinSuCo(ten, trang, Math.floor(hongMs / PHUT), ctx);
  const ok = await thuGui(ctx.notify, text);
  if (ok || thuLuc === null) ctx.gui.push({ nguon: ten, loai: "su-co", text, ok });
  rec.thu_luc = ctx.nowMs;
  if (ok) rec.da_bao = true; // gửi hỏng thì chưa tính là đã báo
}

// ---------- API chính ----------

export async function canhTick(opts = {}) {
  const gui = [];
  const ketQua = {
    tick: { ok: false, at: null, tuoi_phut: null, ly_do: "chưa chạy" },
    house: { ok: false, ly_do: "chưa chạy" },
    gui,
  };

  let stateFile = null;
  let state = null;
  try {
    const o = opts && typeof opts === "object" ? opts : {};
    const tickFile = o.tickFile ? String(o.tickFile) : path.join(GOC, TICK_MAC_DINH);
    const houseUrl = o.houseUrl ? String(o.houseUrl) : HOUSE_MAC_DINH;
    stateFile = o.stateFile ? String(o.stateFile) : path.join(GOC, STATE_MAC_DINH);
    const nowMs = chuanHoaNow(o.now);
    const soNguong = Number(o.nguongPhut);
    const nguongPhut = Number.isFinite(soNguong) && soNguong > 0 ? soNguong : 30;
    const soTimeout = Number(o.timeoutMs);
    const timeoutMs = Number.isFinite(soTimeout) && soTimeout > 0 ? soTimeout : 3000;
    const notify = typeof o.notify === "function" ? o.notify : guiTelegram;

    const ctx = { nowMs, nguongMs: nguongPhut * PHUT, nguongPhut, notify, gui, tickFile };
    state = docState(stateFile);

    try {
      const doc = docTick(tickFile);
      if (doc.ok) {
        const tuoiPhut = Math.floor((nowMs - doc.at) / PHUT);
        const conTot = nowMs - doc.at <= ctx.nguongMs;
        ketQua.tick = {
          ok: conTot,
          at: new Date(doc.at).toISOString(),
          tuoi_phut: tuoiPhut,
          ly_do: conTot ? "" : `dòng tick cuối cũ ${tuoiPhut} phút`,
          hongNgay: !conTot,
        };
      } else {
        ketQua.tick = {
          ok: false,
          at: null,
          tuoi_phut: null,
          ly_do: doc.ly_do,
          hongNgay: false,
        };
      }
      await xuLyNguon("tick", ketQua.tick, state, ctx);

      const house = await kiemHouse(houseUrl, timeoutMs);
      ketQua.house = { ok: house.ok, ly_do: house.ly_do };
      await xuLyNguon("house", { ...house, hongNgay: false }, state, ctx);
    } finally {
      if (state) ghiState(stateFile, state);
    }
  } catch (e) {
    const loi = (e && (e.message || e.code)) || "lỗi không rõ";
    if (!ketQua.tick.ly_do || ketQua.tick.ly_do === "chưa chạy") ketQua.tick.ly_do = `lỗi: ${loi}`;
    if (!ketQua.house.ly_do || ketQua.house.ly_do === "chưa chạy") ketQua.house.ly_do = `lỗi: ${loi}`;
    if (state && stateFile) ghiState(stateFile, state);
  }

  // Dọn trường nội bộ khỏi kết quả trả ra
  const tick = {
    ok: ketQua.tick.ok === true,
    at: ketQua.tick.at ?? null,
    tuoi_phut: ketQua.tick.tuoi_phut ?? null,
    ly_do: ketQua.tick.ly_do || "",
  };
  const house = { ok: ketQua.house.ok === true, ly_do: ketQua.house.ly_do || "" };
  return { tick, house, gui };
}

// ---------- gửi Telegram ----------

export function guiTelegram(text) {
  const nhan = String(text);
  const noiDry = process.env.CANH_DRY_SEND;
  if (noiDry) {
    try {
      fs.appendFileSync(noiDry, `${JSON.stringify({ at: new Date().toISOString(), text: nhan })}\n`, "utf8");
      return true;
    } catch {
      return false;
    }
  }
  try {
    const r = spawnSync("bash", [path.join(GOC, "tools/tg.sh"), "notify", nhan], {
      timeout: 15000,
      encoding: "utf8",
    });
    return r.status === 0;
  } catch {
    return false;
  }
}

// ---------- CLI ----------

function laChayTrucTiep() {
  const a = process.argv[1];
  if (!a) return false;
  try {
    return fs.realpathSync(a) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

function chayCli() {
  const argv = process.argv.slice(2);
  const hopLe = new Set(["--once", "--json"]);
  const la = argv.filter((a) => !hopLe.has(a));
  if (la.length > 0) {
    console.error(`[Canh gác] cờ lạ: ${la.join(" ")} (chỉ nhận --once, --json)`);
    process.exit(2);
  }
  const o = {};
  if (process.env.CANH_TICK_FILE) o.tickFile = process.env.CANH_TICK_FILE;
  if (process.env.CANH_HOUSE_URL) o.houseUrl = process.env.CANH_HOUSE_URL;
  if (process.env.CANH_STATE_FILE) o.stateFile = process.env.CANH_STATE_FILE;
  if (process.env.CANH_NOW) o.now = process.env.CANH_NOW;

  const inJson = argv.includes("--json");
  canhTick(o)
    .then((r) => {
      const tickTxt = r.tick.ok ? `tick ok (${r.tick.tuoi_phut} phút)` : `tick hỏng (${r.tick.ly_do})`;
      const houseTxt = r.house.ok ? "house ok" : `house hỏng (${r.house.ly_do})`;
      console.log(`[Canh gác] ${tickTxt} | ${houseTxt} | gửi ${r.gui.length} tin`);
      if (inJson) console.log(JSON.stringify(r));
      process.exit(0);
    })
    .catch((e) => {
      console.error(`[Canh gác] lỗi: ${(e && e.message) || "không rõ"}`);
      process.exit(1);
    });
}

if (laChayTrucTiep()) chayCli();
