#!/usr/bin/env node
// import-core.mjs — nạp 14 họ script lõi từ bản CHUẨN trong báo cáo đo lõi (c16), chuẩn hoá LF,
// rồi kéo mọi file chúng import tương đối để lõi tự đủ.
//
// Bố cục: 14 họ nằm thẳng ở scripts/<f> (bộ kiểm check-core.mjs đòi vậy). Giữ NGUYÊN chuỗi import
// của từng file: file nào import "./x.mjs" thì x nằm cạnh nó, file nào import "./lib/y.mjs" thì y ở
// scripts/lib/. 9 họ mà kit đặt ở scripts/lib/ được "kéo lên" scripts/<f>; để import kiểu
// "./lib/project-io.mjs" vẫn chạy mà không nhân đôi mã, scripts/lib/<f> là shim re-export.
//
//   node tools/core/import-core.mjs [--force]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const CORE = path.join(WS, "sokinl-core/pipeline");
const SCR = path.join(CORE, "scripts");
const FORCE = process.argv.includes("--force");

const audit = JSON.parse(readFileSync(path.join(WS, ".agents/reports/claude-2026-11-14/core-audit/core-audit.json"), "utf8"));
const matrix = JSON.parse(readFileSync(path.join(WS, ".agents/reports/claude-2026-11-13/kit-matrix/kit-matrix.json"), "utf8"));
const kitDir = Object.fromEntries(matrix.kits.map((k) => [k.id, k.templateDir]));
const FAMILIES = ["render-and-verify.mjs", "snapshot-scenes.mjs", "build-timeline.mjs", "timeline-config.mjs",
  "check-storyboard.mjs", "generate-voiceover.mjs", "inject-timing.mjs", "match-script-words.mjs", "project-io.mjs",
  "resolve-sfx-cues.mjs", "schedule-voice-lines.mjs", "tts-engines.mjs", "vieneu-env.mjs", "align-voiceover.mjs"];

const lf = (s) => s.replace(/\r\n/g, "\n");
const sha = (s) => createHash("sha256").update(s).digest("hex");

function locate(kit, file) {
  const root = kitDir[kit];
  for (const rel of [`scripts/${file}`, `scripts/lib/${file}`]) {
    const p = path.join(root, rel);
    if (existsSync(p)) return { file: p, rel, kitRoot: root, kit };
  }
  return null;
}

const report = { loaded: [], deps: [], shims: [] };
mkdirSync(SCR, { recursive: true });
mkdirSync(path.join(SCR, "lib"), { recursive: true });

// 1. 14 họ, bản chuẩn, LF.
const origin = new Map(); // core file -> {kit, rel}
for (const fam of FAMILIES) {
  const entry = audit.families.find((f) => f.name === fam);
  const variant = entry.variants.find((v) => String(v.sha256).startsWith(String(entry.canonical.base).slice(0, 8)));
  const loc = locate(variant.kits[0], fam);
  if (!loc) throw new Error(`${fam}: không tìm thấy bản chuẩn trong kit ${variant.kits[0]}`);
  const text = lf(readFileSync(loc.file, "utf8"));
  const out = path.join(SCR, fam);
  if (FORCE || !existsSync(out)) writeFileSync(out, text);
  origin.set(out, { kit: loc.kit, rel: loc.rel });
  report.loaded.push({ name: fam, kit: loc.kit, from: loc.rel, baseSha: sha(text), srcSha: sha(readFileSync(loc.file, "utf8")) });
}

// 2. Shim cho 9 họ mà kit đặt trong lib/: nguồn thật ở scripts/<f>.
for (const fam of FAMILIES) {
  const libPath = path.join(SCR, "lib", fam);
  if (existsSync(libPath)) continue;
  const src = origin.get(path.join(SCR, fam));
  if (!src || !src.rel.startsWith("scripts/lib/")) continue;
  writeFileSync(libPath, `// Shim: nguồn thật là ../${fam}. Giữ đường dẫn import kiểu kit ("./lib/${fam}") mà không nhân đôi mã.\nexport * from "../${fam}";\n`);
  report.shims.push(`lib/${fam}`);
}

// 3. Đóng import: copy mọi file được import tương đối, đúng vị trí tương đối trong lõi.
const seen = new Set();
const queue = [...origin.keys(), ...report.shims.map((s) => path.join(SCR, s))];
while (queue.length) {
  const file = queue.shift();
  if (seen.has(file)) continue;
  seen.add(file);
  const from = origin.get(file);
  for (const m of readFileSync(file, "utf8").matchAll(/(?:from|import\s*\()\s*["'](\.{1,2}\/[^"']+)["']/g)) {
    const target = path.resolve(path.dirname(file), m[1]);
    if (existsSync(target)) { queue.push(target); continue; }
    const base = path.basename(target);
    // Tìm nguồn trong kit của file đang xét: cạnh file gốc trước, rồi scripts/, rồi scripts/lib/.
    const roots = from ? [path.join(kitDir[from.kit], path.dirname(from.rel)), path.join(kitDir[from.kit], "scripts"), path.join(kitDir[from.kit], "scripts/lib")] : [];
    const src = roots.map((d) => path.join(d, base)).find((p) => existsSync(p));
    if (!src) throw new Error(`thiếu ${m[1]} cho ${path.relative(CORE, file)} (kit ${from?.kit})`);
    mkdirSync(path.dirname(target), { recursive: true });
    const text = lf(readFileSync(src, "utf8"));
    writeFileSync(target, text);
    origin.set(target, { kit: from.kit, rel: path.relative(kitDir[from.kit], src) });
    report.deps.push({ file: path.relative(SCR, target), kit: from.kit, from: path.relative(kitDir[from.kit], src), sha: sha(text) });
    queue.push(target);
  }
}

mkdirSync(path.join(CORE, "merges"), { recursive: true });
writeFileSync(path.join(CORE, "import-report.json"), JSON.stringify(report, null, 1) + "\n");
console.log(JSON.stringify({ loaded: report.loaded.length, deps: report.deps.length, shims: report.shims.length, files: report.deps.map((d) => d.file) }, null, 1));
