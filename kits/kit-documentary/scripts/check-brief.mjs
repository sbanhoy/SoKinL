// check-brief.mjs — kiểm lời thoại + bằng chứng của một phim tư liệu TRƯỚC khi sinh giọng đọc.
// Bắt đúng những lỗi đắt nhất: lời quá dài so với thời lượng, câu vượt 14 từ, cảnh thiếu ảnh,
// ảnh thiếu credit, và mốc thời gian trong lời thoại không có URL nguồn trong facts.md.
//
// Usage: node scripts/check-brief.mjs [--duration=480] [--json]
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs, projectRoot, readJson } from "./lib/project-io.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
const script = readJson(root, "data/script.json");
const board = readJson(root, "data/storyboard.json");
const duration = Number(args.value("duration") || readJson(root, "data/timeline-config.json").duration);
const facts = readFileSync(join(root, "data/facts.md"), "utf8");
const credits = readFileSync(join(root, "data/credits.md"), "utf8");

const words = (s) => s.trim().split(/\s+/).filter(Boolean);
const errors = [];
const warnings = [];

// ---- lời thoại
let syllables = 0;
let lines = 0;
for (const s of script.scenes) {
  for (const [i, l] of s.lines.entries()) {
    const n = words(l.text).length;
    syllables += n;
    lines++;
    if (n > 14) errors.push(`${s.id} dòng ${i + 1}: ${n} từ (>14) — "${l.text}"`);
    if (!/[.!?…:]$/.test(l.text.trim()) && !/[.!?…]$/.test(l.text.trim())) warnings.push(`${s.id} dòng ${i + 1}: thiếu dấu kết câu`);
  }
}
const rate = syllables / duration;
if (syllables < 1150 || syllables > 1250) errors.push(`tổng ${syllables} âm tiết, cần 1150–1250 cho ${duration}s`);
if (rate > 2.6) errors.push(`nhịp ${rate.toFixed(2)} âm tiết/giây > 2,6`);

// ---- cảnh ↔ ảnh
const sbScenes = board.scenes || [];
if (sbScenes.length < 40 || sbScenes.length > 48) errors.push(`storyboard có ${sbScenes.length} cảnh, cần 40–48`);
if (sbScenes.length !== script.scenes.length) errors.push(`script ${script.scenes.length} cảnh ≠ storyboard ${sbScenes.length} cảnh`);
for (const [i, spec] of sbScenes.entries()) {
  const t = spec.title || "";
  if (words(t).length > 7) errors.push(`${spec.id}: tiêu đề ${words(t).length} từ (>7)`);
  const srcs = (spec.photos || []).map((p) => p.src);
  if (!srcs.length) errors.push(`${spec.id}: thiếu photos`);
  for (const src of srcs) if (!existsSync(join(root, src))) errors.push(`${spec.id}: không có ảnh ${src}`);
  if (!spec.credit) errors.push(`${spec.id}: thiếu credit ảnh`);
  else if (!credits.includes(srcs[0] || "—")) errors.push(`${spec.id}: credits.md chưa ghi ${srcs[0]}`);
  if (spec.id !== script.scenes[i]?.id) warnings.push(`thứ tự cảnh lệch ở vị trí ${i + 1}: ${spec.id} vs ${script.scenes[i]?.id}`);
}
const photos = new Set(sbScenes.flatMap((s) => (s.photos || []).map((p) => p.src)));
if (photos.size < 40) errors.push(`chỉ có ${photos.size} ảnh khác nhau, cần >= 40`);
if (photos.size !== sbScenes.flatMap((s) => (s.photos || []).map((p) => p.src)).length) errors.push("có ảnh dùng lặp lại");

// ---- mốc thời gian phải có nguồn
const urls = [...facts.matchAll(/https?:\/\/[^\s)<>"]+/g)].map((m) => m[0]);
if (urls.length < 3) errors.push(`facts.md chỉ có ${urls.length} URL, cần >= 3`);
const spoken = script.scenes.flatMap((s) => s.lines.map((l) => l.text)).join(" ");
const years = new Set();
for (const m of spoken.matchAll(/\b(một tám|một chín|hai nghìn|hai mươi|sáu mươi|bốn mươi|ba mươi|mười chín|mười một|mười hai|hai sáu)\b[^.]{0,60}/g)) {
  const tail = m[0];
  if (/tám chín|chín tám|chín không hai|chín sáu bảy|chín bảy hai|chín chín chín/.test(tail)) years.add(tail.slice(0, 40));
}
for (const y of years) {
  if (!/https?:\/\//.test(facts)) errors.push(`mốc "${y.trim()}" không có nguồn`);
}

const report = { duration, scenes: script.scenes.length, lines, syllables, rate: Number(rate.toFixed(2)), photos: photos.size, factsUrls: urls.length, errors, warnings };
if (args.has("--json")) console.log(JSON.stringify(report, null, 2));
else {
  console.log(`lời thoại : ${syllables} âm tiết / ${lines} dòng · ${rate.toFixed(2)} âm tiết/giây (${duration}s)`);
  console.log(`cảnh      : ${script.scenes.length} · ảnh khác nhau: ${photos.size}`);
  console.log(`nguồn     : ${urls.length} URL trong facts.md`);
  for (const w of warnings) console.log(`cảnh báo  : ${w}`);
  for (const e of errors) console.log(`LỖI       : ${e}`);
  console.log(errors.length ? "KẾT LUẬN: FAIL" : "KẾT LUẬN: PASS");
}
process.exit(errors.length ? 1 : 0);
