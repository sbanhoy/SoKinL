#!/usr/bin/env node
// golive-kit.mjs — đưa 1 kit từ "Sắp có" lên live: block vào kits.mjs, entry vào TYPES,
// xoá khỏi COMING, cập nhật roadmap, hash asset. Không sửa tay 4 file mỗi kit.
//
// Dùng: node tools/kit-gate/golive-kit.mjs <kit-id> [--dry]
// Nguồn: .agents/state/kit-blocks/<id>.mjs  (export const block, export const studio)
// Kiểm sau khi chạy: node tools/kit-gate/theme-gate.mjs --strict
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const id = process.argv[2];
const dry = process.argv.includes("--dry");
if (!id) {
  console.error("usage: golive-kit.mjs <kit-id> [--dry]");
  process.exit(2);
}

const KITS_MJS = path.join(ROOT, "sokinl-ai/app/kits.mjs");
const STUDIO = path.join(ROOT, "sokinl-ai/web/studio-3d-live.js");
const ROADMAP = path.join(ROOT, ".agents/state/kit-roadmap.md");
const FRAG = path.join(ROOT, ".agents/state/kit-blocks", `${id}.mjs`);

for (const p of [FRAG, KITS_MJS, STUDIO, ROADMAP]) {
  if (!fs.existsSync(p)) { console.error(`thiếu ${p}`); process.exit(2); }
}

const frag = await import(pathToFileURL(FRAG).href + `?t=${Date.now()}`);
const block = frag.block;
const studio = frag.studio;
if (!block || !studio) { console.error("fragment phải export const block và const studio"); process.exit(2); }
if (block.id !== id || studio.id !== id) { console.error(`id lệch: block=${block.id} studio=${studio.id}`); process.exit(2); }

// Chặn golive khi bằng chứng chưa đạt: qc.json phải verdict "pass" và có thumb.
const qcPath = path.join(ROOT, "out", id, "qc.json");
const thumbPath = path.join(ROOT, "sokinl-ai/web/thumbs", `${id}.jpg`);
if (!fs.existsSync(qcPath)) { console.error(`chưa có ${qcPath}: render + qc-kit trước đã`); process.exit(1); }
let verdict = "unverified";
try { verdict = String(JSON.parse(fs.readFileSync(qcPath, "utf8"))?.verdict || "").toLowerCase(); } catch {}
if (verdict !== "pass") { console.error(`qc verdict "${verdict || "?"}" (cần pass) — không golive`); process.exit(1); }
if (!fs.existsSync(thumbPath)) { console.error(`thiếu thumb ${thumbPath} — không golive`); process.exit(1); }

const js = (v, indent = 2) => JSON.stringify(v, null, indent);
const blockText = `  ${JSON.stringify(id)}: ${js(block)},\n\n`;

// ---- 1. kits.mjs
let kitsSrc = fs.readFileSync(KITS_MJS, "utf8");
if (new RegExp(`^\\s{2}"?${id}"?:\\s*\\{`, "m").test(kitsSrc)) {
  console.log(`kits.mjs: ${id} đã có block, bỏ qua`);
} else {
  const anchor = "\n};\n\nexport const KIT_LIST";
  const at = kitsSrc.indexOf(anchor);
  if (at < 0) { console.error("không tìm thấy điểm chèn KITS (export const KIT_LIST)"); process.exit(3); }
  kitsSrc = kitsSrc.slice(0, at) + "\n" + blockText.trimEnd() + kitsSrc.slice(at);
  if (!dry) fs.writeFileSync(KITS_MJS, kitsSrc);
  console.log(`kits.mjs: + block ${id}`);
}

// ---- 2. studio TYPES entry + xoá COMING
let studioSrc = fs.readFileSync(STUDIO, "utf8");
const hasType = new RegExp(`\\{\\s*id:\\s*"${id}"`).test(studioSrc);
if (hasType) {
  console.log(`studio: ${id} đã có trong TYPES, bỏ qua`);
} else {
  const anchor = "\nconst byId = Object.fromEntries(TYPES";
  const byIdAt = studioSrc.indexOf(anchor);
  if (byIdAt < 0) { console.error("không tìm thấy điểm chèn TYPES (const byId)"); process.exit(3); }
  // Chèn vào CUỐI mảng TYPES (ngay trước "];" đóng mảng), không phải trước "const byId":
  // hai vị trí này khác nhau, chèn sai thì entry rơi ra ngoài mảng và file gãy cú pháp.
  // Phần tử cuối mảng không có dấu phẩy, nên phải tự thêm trước khi nối entry mới.
  const closeAt = studioSrc.lastIndexOf("\n];", byIdAt);
  if (closeAt < 0) { console.error("không tìm thấy dấu đóng mảng TYPES (];)"); process.exit(3); }
  let head = studioSrc.slice(0, closeAt + 1).replace(/\s*$/, "");
  const tail = studioSrc.slice(closeAt + 1).replace(/^\s*/, "");
  if (!head.endsWith(",")) head += ",";
  const entry = `  { id:${JSON.stringify(id)}, name:${JSON.stringify(studio.name)}, cat:${JSON.stringify(studio.cat || "edu")}, tags:${JSON.stringify(studio.tags || [])}${studio.okNoAsset !== false ? ", okNoAsset:true" : ""},\n`
    + `    sub:${JSON.stringify(studio.sub || "")}, art:${JSON.stringify(studio.art || id)}, layout:${JSON.stringify(studio.layout || "board")}, meshName:${JSON.stringify(studio.meshName || "")},\n`
    + `    canDo:${JSON.stringify(studio.canDo || "")},\n`
    + `    need:${JSON.stringify(studio.need || "")},\n`
    + `    result:${JSON.stringify(studio.result || "")},\n`
    + `    forWho:${JSON.stringify(studio.forWho || "")},\n`
    + `    ideas:${JSON.stringify(studio.ideas || [])},\n`
    + `    example:${JSON.stringify(studio.example || "")} },\n`;
  studioSrc = head + "\n" + entry + tail;
  console.log(`studio: + TYPES ${id}`);
}
// xoá khỏi COMING: khớp số thứ tự n = slot - 16, hoặc khớp tên
const roadmapSrc = fs.readFileSync(ROADMAP, "utf8");
const rowRe = new RegExp(`^\\|\\s*(\\d{2})\\s*\\|[^|]*\\|[^|]*\\|\\s*${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\|`, "m");
const row = roadmapSrc.match(rowRe);
const n = row ? Number(row[1]) - 16 : null;
const comingRe = n ? new RegExp(`^\\s*\\{ n:\\s*${n}\\s*,.*\\n`, "m") : null;
if (comingRe && comingRe.test(studioSrc)) {
  studioSrc = studioSrc.replace(comingRe, "");
  console.log(`studio: - COMING n=${n}`);
} else {
  console.log(`studio: không thấy COMING cho n=${n}, kiểm tay`);
}
if (!dry) fs.writeFileSync(STUDIO, studioSrc);

// ---- 3. roadmap: đổi trạng thái dòng của kit thành live
let rm = fs.readFileSync(ROADMAP, "utf8");
if (row) {
  const line = row[0];
  const cells = line.split("|");
  // | # | Kiểu | Trạng thái | Kit | Ghi chú |
  cells[3] = " live ";
  const newLine = cells.join("|");
  rm = rm.replace(line, newLine);
  if (!dry) fs.writeFileSync(ROADMAP, rm);
  console.log(`roadmap: #${row[1]} → live`);
} else {
  console.log("roadmap: không khớp dòng, kiểm tay");
}

// ---- 4. hash asset + gate
if (!dry) {
  try {
    execFileSync("node", [path.join(ROOT, "sokinl-ai/scripts/hash-assets.mjs")], { cwd: ROOT, stdio: "inherit" });
  } catch { console.log("hash-assets lỗi, chạy tay: node sokinl-ai/scripts/hash-assets.mjs"); }
}
console.log(dry ? "DRY: không ghi file" : `golive ${id} xong. Kiểm: node tools/kit-gate/theme-gate.mjs --strict`);
