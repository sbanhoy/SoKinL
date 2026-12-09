#!/usr/bin/env node
// truc-ca.mjs — máy sinh task cho DSH trực ca chạy SHADOW (bậc 1, plan sokinl-tu-chay).
//
// Bước này CHỈ sinh task `truc-ca-<YYYYMMDD>-<HHMM>` vào `.agents/tasks/`; chưa nối vào tick
// (để sau S0), chưa gọi run-task, chưa chạy DSH. Ca trực chạy shadow: mọi đề xuất của ca nằm
// trong thư mục riêng của ca (`.agents/night-queue-shadow/<id>/`, `.agents/decisions/shadow-truc-ca/<id>/`),
// không vào hàng đợi thật.
//
// Dùng: node tools/brain/truc-ca.mjs tao --shadow [--root <ws>] [--now <ISO>]
//   --root  mặc định là repo chứa script; test luôn dùng thư mục tạm.
//   --now   mặc định bây giờ; ngày/giờ tính theo múi giờ máy (TZ).
//
// Stdout đúng MỘT dòng JSON. Mã thoát:
//   0 = xong (kể cả STOP/BRAIN_OFF: không làm gì)
//   1 = trùng id
//   2 = sai tham số / thiếu --shadow (chưa bật L1)
//   3 = chạm trần 6 ca/ngày
//
// Chỉ module có sẵn của Node. Không mạng, không LLM, không đọc file khoá.
// Task: .agents/tasks/p39-truc-ca-shadow-2711.md

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS_ROOT = path.resolve(HERE, "..", "..");
const TRAN_NGAY = 6; // trần cứng 6 ca/ngày (thẻ vai truc-ca)
const SO_CA = ".agents/state/truc-ca.jsonl";
const CAT_NOTE = 80; // ký tự tối đa của cột note trong ảnh chụp

// Mục ngân sách, NGUYÊN VĂN theo task p42: đặt ngay sau dòng tiêu đề, trước `## Vai`.
// Bài học ca thử truc-ca-20261127-1348: khảo sát 66 bước, 5,4M token, hết giờ, 0 đề xuất.
const MUC_NGAN_SACH = [
  "## Ngân sách (đọc trước, bắt buộc)",
  "- Tối đa 12 lần đọc hoặc chạy lệnh để khảo sát; quá số đó thì dừng khảo sát và viết đầu ra.",
  "- Viết mỗi đề xuất ra file ngay khi chốt, không đợi đủ bộ rồi mới viết.",
  "- Tới phút 12 mà chưa có đề xuất nào: ghi RESULT `done`, 0 đề xuất, kèm danh sách ứng viên đã thấy (mỗi cái 1 dòng).",
  '- Không quét `.agents/tasks/` (hơn 400 file) và không đọc bộ kiểm: dùng ảnh chụp bên dưới. Muốn biết bộ kiểm đầu ra đòi gì thì đọc mục "Đầu ra".',
  "",
].join("\n");

// Đếm task chờ thật: *.md trực tiếp trong night-queue, bỏ README.md và tên bắt đầu bằng . hoặc _
// (giống night-run và lineQueue của now.mjs).
export function demHangDoi(root) {
  try {
    return fs
      .readdirSync(path.join(root, ".agents/night-queue"), { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith(".md") && e.name !== "README.md" && !/^[._]/.test(e.name)).length;
  } catch {
    return 0;
  }
}

// Số phiếu chờ trong .agents/decisions/pending; thiếu thư mục = 0.
export function demPhieuCho(root) {
  try {
    return fs
      .readdirSync(path.join(root, ".agents/decisions/pending"), { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith(".json")).length;
  } catch {
    return 0;
  }
}

// Cột ID (giá trị trong backtick) của bảng `## Mốc`; không đọc được thì trả mảng rỗng.
export function docIdMoc(root) {
  let text;
  try {
    text = fs.readFileSync(path.join(root, "map/kenh/lo-trinh.md"), "utf8");
  } catch {
    return [];
  }
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => l.trim() === "## Mốc");
  if (start < 0) return [];
  const ids = [];
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith("## ")) break;
    if (!line.startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1);
    if (cells.length === 0) continue;
    const first = String(cells[0] ?? "").replace(/`/g, "").trim();
    if (!first || first === "ID") continue;
    if (!/^[A-Z][A-Z0-9-]*$/.test(first)) continue;
    ids.push(first);
  }
  return ids;
}

// Dạng chuẩn của cột `finished` trong sổ run; dòng rỗng/sai dạng bị đẩy xuống cuối.
const DANG_FINISHED = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;

// 5 run có `finished` MỚI NHẤT, giảm dần (sổ run thật không xếp theo thời gian: dòng 27/11
// nằm giữa file, dòng 01/11 ở cuối, nên không được lấy 5 dòng cuối).
// - Dòng `finished` rỗng/sai dạng xếp sau mọi dòng hợp lệ.
// - Bằng `finished` (cùng giây): coi dòng nằm sau trong sổ là bản ghi mới hơn, nên được CHỌN trước;
//   nhưng khi in vẫn theo thứ tự trong sổ để giữ nguyên định dạng/hành vi p42.
// Thiếu file/sổ rỗng = null để mục ảnh chụp ghi "(chưa có sổ)".
export function doc5RunMoiNhat(root) {
  let raw;
  try {
    raw = fs.readFileSync(path.join(root, ".agents/state/run-ledger.csv"), "utf8");
  } catch {
    return null;
  }
  const dong = raw.split(/\r?\n/).filter((l) => l.trim() !== "");
  if (dong.length <= 1) return null;
  const header = dong[0].split(",").map((s) => s.trim());
  const iId = Math.max(0, header.indexOf("id"));
  let iKet = header.indexOf("result_status");
  if (iKet < 0) iKet = header.indexOf("result");
  if (iKet < 0) iKet = 5;
  const iNote = header.indexOf("note");
  const iXong = header.indexOf("finished");
  const hopLe = (s) => DANG_FINISHED.test(s);

  const dongDuLieu = dong.slice(1).map((l, i) => {
    const c = l.split(",");
    return {
      i,
      finished: iXong >= 0 ? (c[iXong] ?? "").trim() : "",
      id: (c[iId] ?? "").trim(),
      ket: (c[iKet] ?? "").trim(),
      note: (iNote >= 0 ? (c[iNote] ?? "") : "").trim().slice(0, CAT_NOTE),
    };
  });

  // Chọn: `finished` giảm dần, dòng hỏng xuống cuối, cùng giây thì dòng sau trong sổ trước.
  const theoMoi = [...dongDuLieu].sort((a, b) => {
    const aOk = hopLe(a.finished);
    const bOk = hopLe(b.finished);
    if (aOk !== bOk) return aOk ? -1 : 1;
    if (aOk && a.finished !== b.finished) return a.finished < b.finished ? 1 : -1;
    return b.i - a.i;
  });

  // In: vẫn `finished` giảm dần, nhưng cùng giây thì theo thứ tự trong sổ (giữ hành vi p42).
  return theoMoi
    .slice(0, 5)
    .sort((a, b) => {
      if (a.finished === b.finished) return a.i - b.i;
      const aOk = hopLe(a.finished);
      const bOk = hopLe(b.finished);
      if (aOk !== bOk) return aOk ? -1 : 1;
      return a.finished < b.finished ? 1 : -1;
    })
    .map((r) => `  - ${r.id} · ${r.ket} · ${r.note}`.trimEnd());
}

// Mục "## Ảnh chụp lúc tạo ca" — máy điền lúc `tao`, để ca khỏi tự đi khảo sát.
export function mucAnhChup(root) {
  const moc = docIdMoc(root);
  const runs = doc5RunMoiNhat(root);
  const dong = [
    "## Ảnh chụp lúc tạo ca",
    `- Hàng đợi thật: ${demHangDoi(root)} task chờ`,
    `- Phiếu chờ: ${demPhieuCho(root)}`,
    `- ID mốc: ${moc.length ? moc.join(", ") : "(không đọc được map/kenh/lo-trinh.md)"}`,
    "- 5 run gần nhất:",
    ...(runs === null ? ["  - (chưa có sổ)"] : runs),
    "",
  ];
  return dong.join("\n");
}

// Thân task được sinh, giữ NGUYÊN VĂN theo task p39. Chỉ thay <id>, <ngay>, <DÒNG KẾ HOẠCH>.
const THAN_TASK = [
  "## Vai",
  "Bạn là DSH trực ca, bậc 1. Đọc `.agents/roles/truc-ca/CARD.md` rồi `NOW.md` trước mọi việc. Đây là ca SHADOW: chỉ đề xuất, không giao việc thật, không chạy task nào.",
  "",
  "## Đầu vào (chỉ đọc)",
  "- <DÒNG KẾ HOẠCH>",
  '- Lộ trình `map/kenh/lo-trinh.md` (bảng "## Mốc"), hàng đợi thật `.agents/night-queue/` (đừng đề xuất trùng), 20 dòng cuối `.agents/state/run-ledger.csv`, mẫu task `.agents/task-template.md`, danh mục phiếu `.agents/decisions/schema.json`.',
  "",
  "## Đầu ra (chỉ ghi trong write_scope)",
  "- 0–3 task đề xuất, mỗi task một file `.agents/night-queue-shadow/<id>/<ten-ngan>.md` theo mẫu task. Meta bắt buộc: `risk=R0` hoặc `R1`, `approved_by=truc-ca`, `muc_tieu_cha=<ID có thật trong bảng Mốc>`, `timeout_min` 1–60, `write_scope` hẹp (đường tương đối, không `..`, không đụng `.agents/config`, `.agents/decisions`, `.agents/roles`, `tools/night/checks`, `sokinl-ai`, `skills/minimal-talking-head`, `AGENTS.md`), ít nhất một `qc=` đo được và không có lệnh xoá/mạng/push/launchctl.",
  "- 0–2 phiếu cho việc vượt R1, mỗi phiếu một file `.agents/decisions/shadow-truc-ca/<id>/<ten-ngan>.json`: `loai` có trong schema, `options` đúng danh mục của loại đó, `mac_dinh` là `hoan`, `chon_dsh` là phương án bạn chọn, `nguoi_tao` là `dsh-truc-ca`. Phiếu `giao-task` chỉ trỏ task đã có trong `.agents/tasks/`.",
  "- Không có việc đáng làm thì không đề xuất gì; đó là kết quả hợp lệ.",
  '- RESULT.md: mỗi task/phiếu một dòng "vì sao", thêm các việc đã cân nhắc nhưng bỏ và lý do.',
  "",
  "## Cấm",
  "Không ghi `.agents/night-queue/` thật, `.agents/decisions/pending/`, không sửa code, không chạy task đề xuất, không gọi run-task, không đọc file khoá.",
].join("\n");

const pad = (n) => String(n).padStart(2, "0");

// Ngày/giờ theo múi giờ máy (node tự dùng TZ của process).
export function phanNgay(d) {
  return {
    ngay: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    ngayKhongGach: `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`,
    gio: `${pad(d.getHours())}${pad(d.getMinutes())}`,
  };
}

export function dongKeHoach(root, ngay) {
  const file = path.join(root, ".agents/state/team", `ke-hoach-${ngay}.json`);
  if (fs.existsSync(file)) {
    return `Kế hoạch ngày của Team nền: \`.agents/state/team/ke-hoach-${ngay}.json\` (bám theo nó).`;
  }
  return "Hôm nay không có kế hoạch ngày: chỉ đề xuất việc nền M-NEN.";
}

export function noiDungTask({ id, iso, ngay, keHoach, anhChup = null }) {
  const meta = [
    "<!-- meta",
    "mode=accept-edits",
    "effort=medium",
    "timeout_min=20",
    "risk=R1",
    "approved_by=tick",
    "resource=normal",
    "subagents=no",
    `approved_at=${iso}`,
    "map_note=map/phong-ban/truc-ca.md",
    "muc_tieu_cha=M-NEN",
    `write_scope=.agents/night-queue-shadow/${id}/**`,
    `write_scope=.agents/decisions/shadow-truc-ca/${id}/**`,
    `write_scope=.agents/runs/${id}/**`,
    `qc=node tools/night/checks/check-truc-ca-output.mjs --queue .agents/night-queue-shadow/${id} --phieu .agents/decisions/shadow-truc-ca/${id}`,
    "-->",
  ].join("\n");
  const than = THAN_TASK.replaceAll("<id>", id).replaceAll("<ngay>", ngay).replaceAll("<DÒNG KẾ HOẠCH>", keHoach);
  const dau = `${MUC_NGAN_SACH}\n${anhChup || mucAnhChup(WS_ROOT)}`;
  return `# Task: DSH trực ca (shadow) ${id}\n\n${meta}\n\n${dau}\n${than}\n`;
}

// Đếm số ca đã sinh trong ngày (dòng sổ có ngay = hôm nay). Dòng hỏng bị bỏ qua.
export function demCaTrongNgay(root, ngay) {
  let raw;
  try {
    raw = fs.readFileSync(path.join(root, SO_CA), "utf8");
  } catch {
    return 0;
  }
  let n = 0;
  for (const line of raw.split(/\r?\n/)) {
    const s = line.trim();
    if (!s) continue;
    try {
      const j = JSON.parse(s);
      if (j && j.ngay === ngay) n++;
    } catch {
      /* dòng hỏng: bỏ qua */
    }
  }
  return n;
}

function traJson(obj, code) {
  process.stdout.write(`${JSON.stringify(obj)}\n`);
  return code;
}

// tao(opts) chạy đúng thứ tự kiểm của hợp đồng CLI; trả mã thoát, in đúng một dòng JSON.
export function tao(opts = {}) {
  const root = path.resolve(opts.root || WS_ROOT);
  const nowArg = opts.now || null;
  let d = new Date();
  if (nowArg !== null) {
    d = new Date(nowArg);
    if (Number.isNaN(d.getTime())) return traJson({ ok: false, ly_do: "sai-tham-so" }, 2);
  }

  // 1. STOP / BRAIN_OFF: không làm gì, không ghi file, không ghi sổ.
  if (fs.existsSync(path.join(root, ".agents/STOP"))) return traJson({ ok: false, ly_do: "STOP" }, 0);
  if (fs.existsSync(path.join(root, ".agents/BRAIN_OFF"))) return traJson({ ok: false, ly_do: "BRAIN_OFF" }, 0);

  // 2. Chưa bật L1 (thiếu --shadow) và tham số lạ.
  if (opts.shadow !== true) return traJson({ ok: false, ly_do: "chua-bat-L1" }, 2);
  if ((opts.lenh || "") !== "tao") return traJson({ ok: false, ly_do: "sai-tham-so" }, 2);
  for (const a of opts.la || []) {
    if (!["--shadow", "--root", "--now"].includes(a)) return traJson({ ok: false, ly_do: "sai-tham-so" }, 2);
  }

  // 3. id + trần ngày.
  const { ngay, ngayKhongGach, gio } = phanNgay(d);
  const id = `truc-ca-${ngayKhongGach}-${gio}`;
  if (demCaTrongNgay(root, ngay) >= TRAN_NGAY) return traJson({ ok: false, ly_do: "tran-ngay" }, 3);

  // 4. Trùng id.
  const taskRel = `.agents/tasks/${id}.md`;
  const taskAbs = path.join(root, taskRel);
  if (fs.existsSync(taskAbs)) return traJson({ ok: false, ly_do: "trung-id" }, 1);

  // 5. Ghi task + nối sổ.
  const iso = d.toISOString();
  const noiDung = noiDungTask({ id, iso, ngay, keHoach: dongKeHoach(root, ngay), anhChup: mucAnhChup(root) });
  try {
    fs.mkdirSync(path.dirname(taskAbs), { recursive: true });
    fs.writeFileSync(taskAbs, noiDung, { flag: "wx" });
  } catch (e) {
    if (e && e.code === "EEXIST") return traJson({ ok: false, ly_do: "trung-id" }, 1);
    throw e;
  }
  const soAbs = path.join(root, SO_CA);
  fs.mkdirSync(path.dirname(soAbs), { recursive: true });
  const dong = `${JSON.stringify({ at: iso, ngay, id, shadow: true })}\n`;
  if (fs.existsSync(soAbs)) {
    const cu = fs.readFileSync(soAbs, "utf8");
    fs.appendFileSync(soAbs, cu.length && !cu.endsWith("\n") ? `\n${dong}` : dong);
  } else {
    fs.writeFileSync(soAbs, dong);
  }
  return traJson({ ok: true, id, task: taskRel, shadow: true }, 0);
}

export function parseCli(argv) {
  const o = { la: [], lenh: null, shadow: false, root: null, now: null, loi: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--shadow") {
      o.shadow = true;
      o.la.push(a);
    } else if (a === "--root" || a === "--now") {
      const v = argv[++i];
      if (v === undefined) {
        o.loi = `thiếu giá trị cho ${a}`;
        return o;
      }
      if (a === "--root") o.root = v;
      else o.now = v;
      o.la.push(a);
    } else if (a.startsWith("-")) {
      o.loi = `cờ lạ: ${a}`;
      o.la.push(a);
      return o;
    } else if (o.lenh === null) {
      o.lenh = a;
    } else {
      o.loi = `tham số lạ: ${a}`;
      return o;
    }
  }
  return o;
}

function main() {
  const o = parseCli(process.argv.slice(2));
  if (o.loi) return traJson({ ok: false, ly_do: "sai-tham-so" }, 2);
  return tao(o);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
