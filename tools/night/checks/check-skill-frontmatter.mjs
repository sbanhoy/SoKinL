#!/usr/bin/env node
// check-skill-frontmatter — soi frontmatter SKILL.md theo chuẩn Anthropic thật
// (đọc từ Anthropic/claude-code/skills/*/SKILL.md trong repo system_prompts_leaks, 29/11/2026).
//
//   node tools/night/checks/check-skill-frontmatter.mjs [thư-mục-skills]
//
// Chuẩn rút ra từ 58 file thật của Anthropic:
//   - Phải có frontmatter với `name` và `description`. Thiếu frontmatter = harness không nạp được.
//   - `description` ≤ 900 ký tự (dài hơn thì bị cắt khi nạp).
//   - Cue "dùng khi / use when" nên tách sang `when_to_use` (10/58 file Anthropic làm vậy),
//     không nhét hết vào description.
//   - `disable-model-invocation: true` khi skill chỉ chạy bằng lệnh gõ tay (14/58 file).
//
// Exit 0 = sạch, 1 = có lỗi, 2 = sai tham số / không thấy thư mục.
import fs from "node:fs";
import path from "node:path";
const ROOT = process.argv[2] || `${process.env.HOME}/.claude/skills`;
if (!fs.existsSync(ROOT)) {
  console.error(`không thấy thư mục: ${ROOT}`);
  process.exit(2);
}
const errs = [];
const dirs = fs.readdirSync(ROOT).filter((d) => {
  try { return fs.statSync(path.join(ROOT, d)).isDirectory(); } catch { return false; }
});
let n = 0;
for (const d of dirs) {
  const f = path.join(ROOT, d, "SKILL.md");
  if (!fs.existsSync(f)) continue;
  n++;
  const s = fs.readFileSync(f, "utf8");
  const m = s.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) { errs.push(`${d}: KHONG CO FRONTMATTER (DSH khong nap duoc)`); continue; }
  const fm = m[1];
  if (!/^name:\s*\S+/m.test(fm)) errs.push(`${d}: thieu name`);
  // Lay description: tu "description:" toi dong khoa tiep theo hoac het frontmatter.
  const li = fm.split("\n");
  const kh = li.findIndex((l) => /^description:/.test(l));
  let descText = "";
  if (kh >= 0) {
    const buf = [li[kh].replace(/^description:\s*/, "")];
    for (let i = kh + 1; i < li.length; i++) {
      if (/^[a-zA-Z][\w-]*:/.test(li[i])) break;
      buf.push(li[i]);
    }
    descText = buf.join("\n");
  }
  if (!descText.trim()) errs.push(`${d}: thieu description`);
  else {
    const t = descText.replace(/\s+/g, " ").trim();
    if (t.length > 900) errs.push(`${d}: description ${t.length} chars (>900, cat bot)`);
    if (t.length < 40) errs.push(`${d}: description ${t.length} chars (qua ngan)`);
  }
  // description khong duoc chua cue "dung khi" neu da co when_to_use
  if (/^when_to_use:/m.test(fm) && /dùng khi|use when|Use when/i.test(descText)) {
    errs.push(`${d}: co when_to_use nhung description van chua cue "dung khi"`);
  }
}
console.log(`soi ${n} skill trong ${ROOT}`);
for (const e of errs) console.log("  LOI", e);
console.log(`KET LUAN: ${errs.length ? "FAIL" : "PASS"} (${errs.length} loi)`);
process.exit(errs.length ? 1 : 0);
