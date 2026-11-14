#!/usr/bin/env node
// core-diff.mjs — đo 14 họ script dùng chung giữa các kit: sha256, dòng, diff biến thể so với bản đông nhất.
// CHỈ ĐỌC. Ghi kết quả vào .agents/reports/claude-2026-11-14/core-audit/ (write_scope của task c16).
//   node tools/kit-matrix/core-diff.mjs [--json]
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const MATRIX = path.join(WS, ".agents/reports/claude-2026-11-13/kit-matrix/kit-matrix.json");
const OUT = path.join(WS, ".agents/reports/claude-2026-11-14/core-audit");
const DIFFS = path.join(OUT, "diffs");
const FAMS = ["render-and-verify.mjs", "snapshot-scenes.mjs", "build-timeline.mjs", "timeline-config.mjs", "check-storyboard.mjs", "generate-voiceover.mjs", "inject-timing.mjs", "match-script-words.mjs", "project-io.mjs", "resolve-sfx-cues.mjs", "schedule-voice-lines.mjs", "tts-engines.mjs", "vieneu-env.mjs", "align-voiceover.mjs", "setup-vieneu.py", "transcribe-words-local.py"];

const matrix = JSON.parse(readFileSync(MATRIX, "utf8"));
const kitDir = Object.fromEntries(matrix.kits.map((k) => [k.id, k.templateDir]));
mkdirSync(DIFFS, { recursive: true });

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
const lineCount = (buf) => {
  const text = buf.toString("utf8");
  if (text === "") return 0;
  const parts = text.split("\n");
  return parts.length - (text.endsWith("\n") ? 1 : 0);
};

const result = { generatedAt: new Date().toISOString(), families: [] };
let mismatches = 0;

for (const name of FAMS) {
  const mf = matrix.scriptFamilies.find((f) => f.name === name);
  if (!mf) { console.error(`!! matrix thiếu họ ${name}`); continue; }
  const variants = [];
  const kitObj = Object.fromEntries(matrix.kits.map((k) => [k.id, k]));
  for (const v of mf.variants) {
    // chọn 1 kit đại diện có file thật — dùng đúng path trong matrix (có họ nằm ở scripts/lib/)
    let picked = null;
    for (const kit of v.kits) {
      const entry = (kitObj[kit]?.scripts || []).find((s) => s.name === name && s.sha256 === v.sha256);
      const f = entry ? path.join(kitDir[kit], entry.path) : path.join(kitDir[kit] || "", "scripts", name);
      if (entry && existsSync(f)) { picked = { kit, file: f }; break; }
    }
    if (!picked) { variants.push({ ...v, missing: true }); continue; }
    const buf = readFileSync(picked.file);
    const sha = sha256(buf);
    const lines = lineCount(buf);
    const ok = sha === v.sha256 && lines === v.lines;
    if (!ok) { mismatches++; console.error(`!! ${name}/${picked.kit}: sha ${sha.slice(0, 8)} != ${v.sha256.slice(0, 8)} (${lines} dòng)`); }
    variants.push({ sha256: sha, sha8: sha.slice(0, 8), kits: v.kits, lines, kit: picked.kit, file: path.relative(WS, picked.file), shaMatchesMatrix: ok });
  }
  // bản đông nhất: nhiều kit nhất; hoà thì nhiều dòng hơn; hoà nữa thì sha nhỏ hơn
  const base = [...variants].sort((a, b) => (b.kits.length - a.kits.length) || (b.lines - a.lines) || a.sha8.localeCompare(b.sha8))[0];
  const diffs = [];
  for (const v of variants) {
    if (v === base || !base.file || !v.file) continue;
    let text = "";
    try {
      text = execFileSync("diff", ["-u", "--label", `${base.sha8} (${base.kit})`, "--label", `${v.sha8} (${v.kit})`, base.file, v.file], { encoding: "utf8" });
    } catch (e) { text = String(e.stdout || ""); }
    const add = (text.match(/^\+[^+]/gm) || []).length;
    const del = (text.match(/^-[^-]/gm) || []).length;
    const hunks = (text.match(/^@@/gm) || []).length;
    const outFile = path.join(DIFFS, `${name.replace(/\.mjs$/, "")}--${v.sha8}.diff`);
    writeFileSync(outFile, text);
    diffs.push({ between: `${base.sha8} vs ${v.sha8}`, kit: v.kit, hunks, added: add, removed: del, file: path.relative(WS, outFile) });
  }
  result.families.push({ name, distinct: mf.distinct, copies: mf.copies, base: { sha8: base.sha8, kit: base.kit, kits: base.kits.length, lines: base.lines }, variants, diffs });
  console.log(`${name}: ${variants.length} biến thể · base ${base.sha8} (${base.kits.length} kit, ${base.lines} dòng) · ${diffs.length} diff`);
}

result.mismatches = mismatches;
writeFileSync(path.join(OUT, "core-diff.raw.json"), JSON.stringify(result, null, 1) + "\n");
console.log(`\nĐã ghi ${path.relative(WS, path.join(OUT, "core-diff.raw.json"))} (lệch sha so matrix: ${mismatches})`);
