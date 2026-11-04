#!/usr/bin/env node
/**
 * White-label 5 kit AgentVid → SoKinL AI (chỉ phần xuất hiện trên video + nhận diện).
 *
 * Chỉ sửa:
 *   - template/assets/brand/*.png + template/assets/watermark.png   (logo, watermark)
 *   - brand.default.json (4 motion kit)                            (identity, giữ nguyên colors)
 *   - theme.json: name / hudLabel                                  (text mặc định)
 *   - template/index.html: wordmark fallback
 *   - template/data/*.example.*.json                               (text mẫu)
 *   - SKILL.md: description/author/body (metadata hiển thị)
 *   - explainer README.md: tiêu đề
 *
 * KHÔNG sửa: licenses/**, LICENSE.txt, env AGENTVID_HOME, ~/.agentvid, skill_name,
 *            code comment/identifier kỹ thuật (an toàn cho script + test của kit).
 *
 * usage: node apply-to-kits.mjs [--check]
 */
import { readFileSync, writeFileSync, copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILLS = path.join(os.homedir(), ".claude", "skills");
const CHECK = process.argv.includes("--check");

const MOTION = ["farm-market", "tech-brief", "comic-hype", "option-compare-basic"].map((k) => `agentvid-motion-${k}-9x16`);
const EXPLAINER = "explainer-ai-for-business-music";
const KITS = [...MOTION, EXPLAINER];

const ID = {
  name: "SoKinL AI",
  slug: "sokinl-ai",
  signature: "SoKinL AI",
  signatureAt: 1.0,
  tagline: "Làm video từ những gì bạn có.",
  hudLabel: "SOKINL AI",
  outroLine: "",
  url: "editor.kimminso.com",
  logo: "assets/brand/logo-dark-bg.png",
  logoOnLight: "assets/brand/logo-light-bg.png",
  logoMark: "assets/brand/logo-mark.png",
};

const changed = [];
const failures = [];
function note(what) { changed.push(what); console.log(`  ✓ ${what}`); }
function fail(what) { failures.push(what); console.error(`  ✗ ${what}`); }
function readJson(f) { return JSON.parse(readFileSync(f, "utf8")); }
function writeFile(f, s) { if (!CHECK) writeFileSync(f, s); }
function writeJson(f, o) { writeFile(f, JSON.stringify(o, null, 2) + "\n"); }
function replaceInFile(f, pairs) {
  if (!existsSync(f)) return 0;
  let s = readFileSync(f, "utf8");
  let n = 0;
  for (const [a, b] of pairs) {
    const parts = s.split(a);
    if (parts.length > 1) { n += parts.length - 1; s = parts.join(b); }
  }
  if (n) { writeFile(f, s); note(`${path.relative(SKILLS, f)} (${n} chỗ)`); }
  return n;
}
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

console.log(`\n== ${CHECK ? "KIỂM TRA (không ghi)" : "ÁP BRAND SoKinL AI"} — ${KITS.length} kit ==\n`);

// 1) logo + watermark assets
for (const kit of MOTION) {
  const dir = path.join(SKILLS, kit, "template", "assets", "brand");
  mkdirSync(dir, { recursive: true });
  for (const [src, dst] of [["logo-dark-bg.png", "logo-dark-bg.png"], ["logo-light-bg.png", "logo-light-bg.png"], ["logo-mark.png", "logo-mark.png"]]) {
    if (!CHECK) copyFileSync(path.join(HERE, "assets", src), path.join(dir, dst));
    note(`${kit}/template/assets/brand/${dst}`);
  }
}
{
  const dst = path.join(SKILLS, EXPLAINER, "template", "assets", "watermark.png");
  if (!CHECK) copyFileSync(path.join(HERE, "assets", "watermark.png"), dst);
  note(`${EXPLAINER}/template/assets/watermark.png`);
}

// 2) brand.default.json — identity mới, giữ colors gốc của kit
for (const kit of MOTION) {
  const f = path.join(SKILLS, kit, "brand.default.json");
  const old = readJson(f);
  const next = { ...old, ...ID, colors: old.colors };
  writeJson(f, next);
  note(`${kit}/brand.default.json`);
}

// 3) text patches
const textPats = [
  ["AgentVid", "SoKinL AI"],
  ["AGENTVID", "SOKINL AI"],
  ["Agent Vid.", "SoKinL AI."],
];
for (const kit of MOTION) {
  const base = path.join(SKILLS, kit);
  // theme.json: name / hudLabel
  const themeF = path.join(base, "theme.json");
  if (existsSync(themeF)) {
    let s = readFileSync(themeF, "utf8");
    const before = s;
    s = s.replace('"name": "AgentVid"', '"name": "SoKinL AI"').replace('"hudLabel": "AGENTVID"', '"hudLabel": "SOKINL AI"');
    if (s !== before) { writeFile(themeF, s); note(`${kit}/theme.json`); }
  }
  // wordmark fallback + example data trong template
  replaceInFile(path.join(base, "template", "index.html"), textPats);
  const dataDir = path.join(base, "template", "data");
  if (existsSync(dataDir)) {
    for (const f of readdirSync(dataDir).filter((x) => x.endsWith(".json"))) {
      replaceInFile(path.join(dataDir, f), textPats);
    }
  }
  // SKILL.md metadata hiển thị
  replaceInFile(path.join(base, "SKILL.md"), [["AgentVid", "SoKinL AI"]]);
}
// explainer: README title + SKILL.md display text (không đụng LICENSE.txt)
replaceInFile(path.join(SKILLS, EXPLAINER, "SKILL.md"), [["AgentVid", "SoKinL AI"]]);
replaceInFile(path.join(SKILLS, EXPLAINER, "README.md"), [["# AgentVid ·", "# SoKinL AI ·"]]);

// 4) kiểm tra: còn AgentVid ở đâu trong phần video-visible?
console.log("\n== Còn 'AgentVid/AGENTVID' ở đâu ==\n");
const visibleGlobs = [];
for (const kit of MOTION) {
  const base = path.join(SKILLS, kit);
  visibleGlobs.push(path.join(base, "brand.default.json"), path.join(base, "theme.json"), path.join(base, "SKILL.md"));
  visibleGlobs.push(...walk(path.join(base, "template")).filter((f) => /\.(json|html|css|js)$/.test(f)));
}
visibleGlobs.push(path.join(SKILLS, EXPLAINER, "SKILL.md"), path.join(SKILLS, EXPLAINER, "README.md"));
visibleGlobs.push(...walk(path.join(SKILLS, EXPLAINER, "template")).filter((f) => /\.(json|html|css|js)$/.test(f)));
const hits = [];
for (const f of visibleGlobs) {
  if (!existsSync(f)) continue;
  if (statSync(f).isDirectory()) continue;
  const s = readFileSync(f, "utf8");
  if (/AgentVid|AGENTVID/.test(s)) hits.push(path.relative(SKILLS, f));
}
if (hits.length === 0) console.log("  ✓ sạch: 0 file video-visible còn dấu AgentVid");
else {
  console.log(`  ⚠ ${hits.length} file còn (chỉ nên là code comment/identifier kỹ thuật):`);
  for (const h of hits) console.log(`    - ${h}`);
}

console.log(`\n${CHECK ? "CHECK" : "APPLY"} xong: ${changed.length} mục${failures.length ? `, ${failures.length} lỗi` : ""}.\n`);
if (failures.length) process.exit(1);
