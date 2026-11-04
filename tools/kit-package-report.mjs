// Xuất báo cáo "đóng gói" của từng kit: playbook · engine · entry · style · thumb · video mẫu · qc.
// Chạy: node tools/kit-package-report.mjs [--write]
// Không --write: chỉ in bảng. Có --write: ghi sokinl-ai/docs/KIT-PACKAGE.md
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { KITS } from "../sokinl-ai/app/kits.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const SK = path.join(os.homedir(), ".claude", "skills");
const exists = (p) => fs.existsSync(p);

// video mẫu + qc: dò trong workspace theo vài đường đã biết
const SAMPLES = {
  farm: "kits/demo-farm-market-v2-chanh-mat-ong/out/master-9x16.mp4",
  tech: "out/look-test-3/A-tech-brief-teal.mp4",
  comic: null,
  "option-compare": null,
  explainer: null,
  "product-promo": null,
  "profile-intro": null,
  "english-learning": null,
  "big-canvas": null,
  "life-problem": "out/life-problem/life-problem-metro-dab17194-011126.v9-crossfade.mp4",
  property: "out/map-video/metro-2a/metro-2a.mp4",
  review: "out/house-review/sunview-go-dua/sunview-go-dua.mp4",
  "kinetic-type": "out/look-test-3/C2-kinetic-ported.mp4",
  "saas-demo": null,
  "app-teardown": null,
  "footage-bum": "out/footage-bum/master.mp4",
};

const rows = [];
for (const [id, kit] of Object.entries(KITS)) {
  const playbook = kit.playbook ? path.join(SK, kit.playbook, "SKILL.md") : null;
  const engine = kit.skillName ? [path.join(SK, kit.skillName), path.join(SK, `${kit.skillName}-9x16`), path.join(SK, `${kit.skillName}-16x9`)].find(exists) : null;
  const thumb = path.join(ROOT, "sokinl-ai", "web", "thumbs", `${id}.jpg`);
  let samplePath = SAMPLES[id] ? path.join(ROOT, SAMPLES[id]) : null;
  if (!samplePath || !exists(samplePath)) {
    // tự dò: out/<id>/master*.mp4, poster kèm qc.json cùng thư mục
    const d = path.join(ROOT, "out", id);
    if (exists(d)) {
      const f = fs.readdirSync(d).filter((x) => /\.(mp4|mov)$/i.test(x)).sort();
      if (f.length) samplePath = path.join(d, f[0]);
    }
  }
  const sample = samplePath;
  const qc = sample ? path.join(path.dirname(sample), "qc.json") : null;
  rows.push({
    id,
    name: kit.name,
    playbook: playbook ? exists(playbook) : false,
    engine: Boolean(engine),
    engineName: engine ? path.basename(engine) : "-",
    steps: kit.steps?.length || 0,
    styles: (kit.styles || []).length,
    thumb: exists(thumb),
    sample: sample ? exists(sample) : false,
    qc: qc ? exists(qc) : false,
    length: kit.outputLength || "-",
    aspect: kit.aspect || "9:16",
  });
}

const tick = (b) => (b ? "✓" : "—");
const sum = (k) => rows.filter((r) => r[k]).length;

let out = `# Đóng gói kit — trạng thái thật (sinh tự động)\n\n`;
out += `Sinh bởi \`node tools/kit-package-report.mjs --write\` lúc ${new Date().toISOString().slice(0, 16).replace("T", " ")}.\n`;
out += `Nguồn: \`sokinl-ai/app/kits.mjs\` (${rows.length} kit) + kiểm tra file thật trên đĩa.\n\n`;
out += `**Tổng:** ${rows.length} kit · playbook ${sum("playbook")}/${rows.length} · engine ${sum("engine")}/${rows.length} · thumb ${sum("thumb")}/${rows.length} · video mẫu ${sum("sample")}/${rows.length} · qc.json ${sum("qc")}/${rows.length}\n\n`;
out += `| Kit | Playbook | Engine | Steps | Styles | Thumb | Video mẫu | qc.json | Dài | Khổ |\n|---|---|---|---|---|---|---|---|---|---|\n`;
for (const r of rows) {
  out += `| \`${r.id}\` | ${tick(r.playbook)} | ${tick(r.engine)} ${r.engineName} | ${r.steps} | ${r.styles} | ${tick(r.thumb)} | ${tick(r.sample)} | ${tick(r.qc)} | ${r.length} | ${r.aspect} |\n`;
}
const gaps = rows.filter((r) => !r.playbook || !r.engine || !r.sample || !r.qc || !r.thumb);
out += `\n## Còn thiếu gì\n\n`;
if (!gaps.length) out += `Không thiếu gì: 16/16 kit có playbook, engine, thumb, video mẫu và qc.json.\n`;
else for (const r of gaps) {
  const miss = [];
  if (!r.playbook) miss.push("playbook");
  if (!r.engine) miss.push("engine");
  if (!r.thumb) miss.push("thumb");
  if (!r.sample) miss.push("video mẫu");
  if (!r.qc) miss.push("qc.json");
  out += `- \`${r.id}\` thiếu: ${miss.join(", ")}\n`;
}

console.log(out);
if (process.argv.includes("--write")) {
  const dest = path.join(ROOT, "sokinl-ai", "docs", "KIT-PACKAGE.md");
  fs.writeFileSync(dest, out);
  console.log("đã ghi " + dest);
}
