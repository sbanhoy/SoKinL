// Cổng kiểm: 12 kit đang ẩn vì thiếu bộ khung tạo project phải tạo được thật.
// Chạy: node tools/kit-scaffold-check.mjs
// Pass = mỗi kit tạo được project (gọi thẳng createProject, không cần server), project có dữ liệu
// mẫu đọc được, và id đã được bỏ khỏi cả hai danh sách ẩn (kits.mjs + studio-3d-live.js).
// Mọi thư mục test đều bị xoá sau khi kiểm; nếu script chết giữa đường, xoá tay `zz-check-*`.
import fs from "node:fs";
import path from "node:path";

const IDS = [
  "whiteboard-draw", "system-decode", "beat-motion", "travel-spot", "hiring", "myth-busting",
  "product-launch", "english-listening", "learning-path", "math-formula", "niche-explainer", "stickman-meme",
];

const { KITS, HIDDEN_KITS } = await import("../sokinl-ai/app/kits.mjs");
const { createProject } = await import("../sokinl-ai/app/projects.mjs");

const root = process.env.SOKINL_WORKSPACE || process.cwd();
const bad = [];

const uiSrc = fs.readFileSync(path.join(root, "sokinl-ai/web/studio-3d-live.js"), "utf8");
const uiHidden = uiSrc.match(/const HIDDEN_KIT_IDS = new Set\(\[([\s\S]*?)\]\);/)?.[1] || "";

for (const id of IDS) {
  if (!KITS[id]) { bad.push(`${id}: không có trong KITS`); continue; }
  if (HIDDEN_KITS.has(id)) bad.push(`${id}: vẫn còn trong HIDDEN_KITS (kits.mjs)`);
  if (uiHidden.includes(`"${id}"`)) bad.push(`${id}: vẫn còn trong HIDDEN_KIT_IDS (studio-3d-live.js)`);

  const slug = `zz-check-${id}`;
  const dir = path.join(root, slug);
  fs.rmSync(dir, { recursive: true, force: true });
  try {
    await createProject({ kitId: id, slug, language: "vi" });
    const dataFiles = ["data/script.json", "data/storyboard.json", "script.json"].map((p) => path.join(dir, p));
    const hasData = dataFiles.some((p) => fs.existsSync(p) && fs.statSync(p).size > 40);
    if (!hasData) bad.push(`${id}: project tạo ra không có dữ liệu mẫu (data/script.json hoặc script.json)`);
    const hasScripts = fs.existsSync(path.join(dir, "scripts"));
    if (!hasScripts) bad.push(`${id}: project tạo ra thiếu scripts/ để chạy pipeline`);
  } catch (err) {
    bad.push(`${id}: createProject lỗi — ${String(err?.message || err).split("\n")[0].slice(0, 120)}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

if (bad.length) {
  console.error(`KIT-SCAFFOLD FAIL — ${bad.length} lỗi`);
  for (const line of bad) console.error("  x " + line);
  process.exit(1);
}
console.log(`KIT-SCAFFOLD PASS — ${IDS.length}/${IDS.length} kit tạo được project và đã bỏ ẩn`);
