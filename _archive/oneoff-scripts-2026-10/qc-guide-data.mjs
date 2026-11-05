// QC dữ liệu hướng dẫn từng kiểu trong sokinl-ai/web/studio-3d-live.html
// Kiểm: đủ 9 kiểu trong GUIDE, mỗi kiểu có prep/steps/tip/start, tổng đúng 36 bước.
import { readFileSync } from "node:fs";

const file = process.argv[2] || "sokinl-ai/web/studio-3d-live.html";
const html = readFileSync(file, "utf8");
const a = html.indexOf("const GUIDE = {");
const b = html.indexOf("\n};", a);
if (a < 0 || b < 0) { console.error("không tìm thấy const GUIDE"); process.exit(1); }
const g = html.slice(a, b);

const ids = ["english-learning", "farm", "tech", "comic", "option-compare", "explainer", "product-promo", "profile-intro", "big-canvas"];
const miss = ids.filter((i) => !g.includes(`"${i}": {`));
if (miss.length) { console.error("thiếu kiểu: " + miss.join(",")); process.exit(1); }

const count = (re) => (g.match(re) || []).length;
const tips = count(/\btip:/g), starts = count(/\bstart:/g), preps = count(/\bprep:/g), steps = count(/\bsteps:/g);
if (tips < 9 || starts < 9 || preps < 9 || steps < 9) {
  console.error(`thiếu field: tip=${tips} start=${starts} prep=${preps} steps=${steps}`);
  process.exit(1);
}

const stepItems = count(/\{\s*t:\s/g);
if (stepItems !== 36) { console.error(`số bước = ${stepItems} (cần 36 = 9 kiểu × 4 bước)`); process.exit(1); }

// Kiểu chưa có nháp tự động phải nói rõ cho người dùng
if (!/chưa có nháp tự động/.test(g)) { console.error("thiếu ghi chú 'chưa có nháp tự động' cho kiểu profile-intro"); process.exit(1); }

console.log(`GUIDE ok: 9 kiểu · ${stepItems} bước · ${tips} mẹo · ${preps} checklist`);
