#!/usr/bin/env node
// check-clip-words.mjs — Bộ kiểm của Claude (DSH KHÔNG được sửa): chữ hiển thị không bao giờ bị cắt giữa một từ.
// Ca thật 14/11 17:53 (option-compare): tên phương án "MIỄN PHÍ, DỄ LÀM QUEN" bị .slice(0, 20) thành "MIỄN PHÍ, DỄ LÀM QUE"
// → duyệt trước dựng chặn video (đúng). Gốc: simple-draft.mjs:1100 (.toUpperCase().slice(0, 20)), :1765 (title.slice(0, 24)),
// auto-rescue.mjs:328 (.slice(0, 36)), :351 (.slice(0, 26)).
//   node tools/studio-ci/checks/check-clip-words.mjs
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
let clipWords;
try {
  ({ clipWords } = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/tools/text-clip.mjs")).href));
} catch (e) {
  rec("import sokinl-ai/app/tools/text-clip.mjs", false, e.message);
  console.log("check-clip-words: FAIL");
  process.exit(1);
}
const cases = [
  ["MIỄN PHÍ, DỄ LÀM QUEN", 20],
  ["Miễn phí, dễ làm quen", 20],
  ["Chọn theo việc, không theo tên công cụ", 24],
  ["Đổi router Wi-Fi 7 mà mạng vẫn giật khi cả nhà xem phim", 36],
  ["Họa sĩ Nguyễn Hùng Lân", 12],
  ["Supercalifragilisticexpialidocious là một từ dài", 10],
  ["  Ngắn  ", 20],
  ["Cà phê phin truyền thống đậm đà", 26],
];
for (const [s, max] of cases) {
  const out = clipWords(s, max);
  const inWords = s.normalize("NFC").trim().split(/\s+/);
  const outWords = String(out).normalize("NFC").trim().split(/\s+/).filter(Boolean);
  const whole = outWords.every((w, i) => w === inWords[i] || w === inWords[i].replace(/[,;:.!?…]+$/, ""));
  const fits = out.length <= max || outWords.length === 1;
  rec(`clipWords("${s.trim().slice(0, 28)}", ${max}) = "${out}"`, typeof out === "string" && out.length > 0 && whole && fits);
}
rec("clipWords khong cat khi da vua", clipWords("Ngắn gọn", 20) === "Ngắn gọn");
rec("clipWords khong de dau phay/hai cham cuoi", !/[,;:]$/.test(clipWords("MIỄN PHÍ, DỄ LÀM QUEN", 10)));

const sd = readFileSync(path.join(WS, "sokinl-ai/app/tools/simple-draft.mjs"), "utf8");
const ar = readFileSync(path.join(WS, "sokinl-ai/app/auto-rescue.mjs"), "utf8");
const badSd = (sd.match(/toUpperCase\(\)\s*\.slice\(0,\s*\d+\)|title\.slice\(0,\s*\d+\)/g) || []);
const badAr = (ar.match(/on_screen_text[^\n;]{0,40}\.slice\(0,\s*\d+\)/g) || []);
rec("simple-draft.mjs: het cat cung chu hien thi (.toUpperCase().slice / title.slice)", badSd.length === 0, badSd.join(" | "));
rec("auto-rescue.mjs: het cat cung on_screen_text", badAr.length === 0, badAr.join(" | "));
rec("ca 2 file dung clipWords tu text-clip.mjs", /from\s+["']\.\/text-clip\.mjs["']/.test(sd) && /from\s+["']\.\/tools\/text-clip\.mjs["']/.test(ar) && /clipWords\(/.test(sd) && /clipWords\(/.test(ar));
console.log(`check-clip-words: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
