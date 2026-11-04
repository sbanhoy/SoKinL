#!/usr/bin/env node
// plan-gate.mjs — cổng quy trình cho plan đang mở (AGENTS.md §13.1).
//
// Chỉ chấm plan ĐANG MỞ: mọi plan chưa có dòng "> Đóng:" đều là đang mở, bất kể cũ bao lâu.
// (Trước 04/11: plan ngâm quá 24h mà không có .progress.md thì tự "chìm" và được coi là đã đóng
//  → cổng bỏ qua đúng những plan vi phạm nặng nhất. Đã bỏ điều kiện thời gian.)
// Plan đang mở phải: không còn ô "- [ ]" và phải có .progress.md.
//
// Dùng: node tools/plan-gate.mjs [--all] [--json]
//   --all : chấm cả plan đã đóng (để soi lịch sử, không dùng trong handoff)
// Exit: 0 = sạch, 1 = có plan đang mở vi phạm, 2 = lỗi môi trường.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "docs/superpowers/plans");
const all = process.argv.includes("--all");
const asJson = process.argv.includes("--json");
const DAY = 24 * 60 * 60 * 1000;

if (!fs.existsSync(DIR)) {
  console.error(`không thấy ${DIR}`);
  process.exit(2);
}

const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".md") && !f.endsWith(".progress.md"));
const rows = [];
for (const f of files) {
  const p = path.join(DIR, f);
  const src = fs.readFileSync(p, "utf8");
  const closedMark = /^>\s*Đóng:/m.test(src);
  const hasProgress = fs.existsSync(path.join(DIR, f.replace(/\.md$/, ".progress.md")));
  const fresh = Date.now() - fs.statSync(p).mtimeMs < DAY;
  const open = !closedMark;
  const unchecked = (src.match(/^\s*-\s+\[ \]/gm) || []).length;
  const checked = (src.match(/^\s*-\s+\[x\]/gim) || []).length;
  const problems = [];
  if (open && unchecked > 0) problems.push(`${unchecked} ô chưa tick`);
  if (open && !hasProgress) problems.push("thiếu .progress.md");
  rows.push({ file: f, open, closedMark, hasProgress, fresh, unchecked, checked, problems });
}

const bad = rows.filter((r) => r.problems.length);
const judged = all ? rows : rows.filter((r) => r.open || r.problems.length);

if (asJson) {
  console.log(JSON.stringify({ rows: judged, bad: bad.map((b) => b.file) }, null, 2));
} else {
  if (!judged.length) {
    console.log(`Không có plan đang mở (${rows.length} plan đã đóng).`);
    process.exit(bad.length ? 1 : 0);
  }
  console.log("PLAN".padEnd(52) + "TRẠNG THÁI".padEnd(12) + "Ô [ ] / [x]".padEnd(14) + "GHI CHÚ");
  console.log("-".repeat(104));
  for (const r of judged) {
    const state = r.problems.length ? "FAIL" : r.open ? "đang mở" : "đã đóng";
    const note = r.problems.length ? r.problems.join(" · ") : r.open ? "ok" : "đánh dấu đóng";
    console.log(r.file.padEnd(52) + state.padEnd(12) + `${r.unchecked} / ${r.checked}`.padEnd(14) + note);
  }
  console.log("-".repeat(104));
  console.log(bad.length ? `KẾT LUẬN: FAIL ${bad.length} plan đang mở` : "KẾT LUẬN: PASS — không có plan mở nào nợ checkbox/ledger");
}
process.exit(bad.length ? 1 : 0);
