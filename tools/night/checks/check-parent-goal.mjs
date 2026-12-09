#!/usr/bin/env node
// Bộ kiểm muc_tieu_cha (P1.1 plan sokinl-tu-chay): task nào cũng phải gắn vào một mốc lộ trình có ID.
// Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này (gate-lock).
//
//   node tools/night/checks/check-parent-goal.mjs --since YYYY-MM-DD [--dir .agents/tasks] [--lo-trinh map/kenh/lo-trinh.md]
//
// Quét các file *.md trực tiếp trong --dir có mtime >= 00:00 (giờ máy) của ngày --since.
// Mỗi task phải có đúng một dòng `muc_tieu_cha=<ID>` trong khối `<!-- meta ... -->`,
// với <ID> nằm ở cột ID bảng "## Mốc" của lo-trinh.md.
// In PASS/FAIL từng task, dòng cuối `KẾT LUẬN: PASS|FAIL`. Exit 0 = xanh, 1 = có FAIL, 2 = sai tham số/thiếu file.
// Chỉ đọc file, không gọi mạng, không gọi LLM.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const ID_RE = /^M(?:\d{4}-[A-Z0-9]+|-[A-Z0-9]+)$/;
const USAGE = "usage: check-parent-goal.mjs --since YYYY-MM-DD [--dir <thư-mục-task>] [--lo-trinh <file>]";

function die(msg) {
  console.error(`check-parent-goal: ${msg}`);
  console.error(USAGE);
  process.exit(2);
}

function parseArgs(argv) {
  const out = {
    since: null,
    dir: path.join(ROOT, ".agents/tasks"),
    loTrinh: path.join(ROOT, "map/kenh/lo-trinh.md"),
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    const val = () => {
      const v = argv[++i];
      if (v === undefined) die(`thiếu giá trị cho ${a}`);
      return v;
    };
    if (a === "--since") out.since = val();
    else if (a === "--dir") out.dir = path.resolve(val());
    else if (a === "--lo-trinh") out.loTrinh = path.resolve(val());
    else if (a === "-h" || a === "--help") {
      console.log(USAGE);
      process.exit(0);
    } else die(`tham số lạ: ${a}`);
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(out.since || "");
  if (!m) die("--since phải dạng YYYY-MM-DD");
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3])) die(`ngày không hợp lệ: ${out.since}`);
  out.sinceMs = d.getTime();
  return out;
}

// Lấy ID ở cột đầu các hàng bảng trong mục "## Mốc" (tới mục ## kế tiếp).
export function parseMilestoneIds(text) {
  const ids = new Set();
  let inSection = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (/^##\s/.test(line)) {
      inSection = /^##\s+Mốc\s*$/.test(line);
      continue;
    }
    if (!inSection || !line.startsWith("|")) continue;
    const first = line.split("|")[1] ?? "";
    const cell = first.replace(/[`*\s]/g, "");
    if (ID_RE.test(cell)) ids.add(cell);
  }
  return ids;
}

// Đọc giá trị muc_tieu_cha trong khối meta; trả {error} hoặc {value}.
export function parentGoalOf(text) {
  const start = text.indexOf("<!-- meta");
  if (start < 0) return { error: "thiếu khối <!-- meta -->" };
  const end = text.indexOf("-->", start);
  if (end < 0) return { error: "khối meta không đóng (-->)" };
  const values = [];
  for (const raw of text.slice(start, end).split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("#")) continue;
    const m = /^muc_tieu_cha\s*=(.*)$/.exec(line);
    if (m) values.push(m[1].trim());
  }
  if (values.length === 0) return { error: "thiếu muc_tieu_cha=" };
  if (values.length > 1) return { error: `có ${values.length} dòng muc_tieu_cha=, chỉ được 1` };
  if (values[0] === "") return { error: "muc_tieu_cha= để trống" };
  return { value: values[0] };
}

function main() {
  const args = parseArgs(process.argv);
  let loText;
  try {
    loText = fs.readFileSync(args.loTrinh, "utf8");
  } catch {
    die(`không đọc được lộ trình: ${args.loTrinh}`);
  }
  const ids = parseMilestoneIds(loText);
  if (ids.size === 0) {
    console.log(`FAIL lo-trinh: không tìm thấy ID nào ở bảng "## Mốc" (${path.relative(ROOT, args.loTrinh) || args.loTrinh})`);
    console.log("KẾT LUẬN: FAIL");
    process.exit(1);
  }
  let entries;
  try {
    entries = fs.readdirSync(args.dir, { withFileTypes: true });
  } catch {
    die(`không đọc được thư mục task: ${args.dir}`);
  }
  const tasks = entries
    .filter((e) => e.isFile() && e.name.endsWith(".md"))
    .map((e) => path.join(args.dir, e.name))
    .filter((f) => fs.statSync(f).mtimeMs >= args.sinceMs)
    .sort();

  let fails = 0;
  for (const f of tasks) {
    const name = path.basename(f);
    const r = parentGoalOf(fs.readFileSync(f, "utf8"));
    if (r.error) {
      fails++;
      console.log(`FAIL ${name}: ${r.error}`);
    } else if (!ids.has(r.value)) {
      fails++;
      console.log(`FAIL ${name}: muc_tieu_cha=${r.value} không có trong bảng mốc (hợp lệ: ${[...ids].join(", ")})`);
    } else {
      console.log(`PASS ${name}: muc_tieu_cha=${r.value}`);
    }
  }
  console.log(`tổng: ${tasks.length} task sửa từ ${args.since}, ${fails} lỗi, ${ids.size} ID mốc`);
  console.log(`KẾT LUẬN: ${fails === 0 ? "PASS" : "FAIL"}`);
  process.exit(fails === 0 ? 0 : 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
