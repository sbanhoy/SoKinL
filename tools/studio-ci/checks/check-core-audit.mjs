#!/usr/bin/env node
// check-core-audit.mjs — Bộ kiểm của Claude cho báo cáo đo lõi (task c16-core-audit). DSH KHÔNG được sửa file này.
// Kiểm cấu trúc + tự kiểm lại: sha256 biến thể, file:dòng dẫn chứng có thật.
//   node tools/studio-ci/checks/check-core-audit.mjs
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const DIR = path.join(WS, ".agents/reports/claude-2026-11-14/core-audit");
const FAMS = ["render-and-verify.mjs", "snapshot-scenes.mjs", "build-timeline.mjs", "timeline-config.mjs", "check-storyboard.mjs", "generate-voiceover.mjs", "inject-timing.mjs", "match-script-words.mjs", "project-io.mjs", "resolve-sfx-cues.mjs", "schedule-voice-lines.mjs", "tts-engines.mjs", "vieneu-env.mjs", "align-voiceover.mjs"];
const CLASSES = new Set(["bugfix", "kit-param", "feature", "cosmetic", "drift-unknown"]);
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
const done = () => {
  console.log(`check-core-audit: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
  process.exit(fail ? 1 : 0);
};
let a;
try {
  a = JSON.parse(readFileSync(path.join(DIR, "core-audit.json"), "utf8"));
} catch (e) {
  rec("doc core-audit.json", false, e.message);
  done();
}
const matrix = JSON.parse(readFileSync(path.join(WS, ".agents/reports/claude-2026-11-13/kit-matrix/kit-matrix.json"), "utf8"));
const kitDir = Object.fromEntries(matrix.kits.map((k) => [k.id, k.templateDir]));

// dẫn chứng "đường/dẫn:dòng" phải trỏ tới file có thật và dòng tồn tại
function refOk(ref) {
  const m = String(ref || "").match(/^(.+?):(\d+)(?:-(\d+))?$/);
  if (!m) return false;
  const f = path.isAbsolute(m[1]) ? m[1] : path.join(WS, m[1]);
  if (!existsSync(f)) return false;
  const n = readFileSync(f, "utf8").split("\n").length;
  return Number(m[2]) >= 1 && Number(m[2]) <= n && (!m[3] || Number(m[3]) <= n);
}

// 1. Cách tạo project
const cf = a.createFlow || {};
rec("createFlow: co mo ta + dan chung file:dong hop le", typeof cf.summary === "string" && cf.summary.length > 80 && Array.isArray(cf.refs) && cf.refs.length >= 2 && cf.refs.every(refOk), (cf.refs || []).filter((r) => !refOk(r)).join(", "));
rec("createFlow: noi ro scripts cua project lay tu dau (copy|symlink|chay truc tiep)", ["copy", "symlink", "direct", "mixed"].includes(cf.scriptsMode), String(cf.scriptsMode));

// 2. Họ script
const fams = Array.isArray(a.families) ? a.families : [];
rec("du 14 ho script", FAMS.every((n) => fams.some((f) => f.name === n)), FAMS.filter((n) => !fams.some((f) => f.name === n)).join(","));
let shaChecked = 0;
let famBad = 0;
const shaBad = [];
for (const f of fams) {
  const mf = matrix.scriptFamilies.find((x) => x.name === f.name);
  if (!mf) continue;
  const okVariants = Array.isArray(f.variants) && f.variants.length === mf.distinct;
  const okDiffs = Array.isArray(f.diffs) && (mf.distinct === 1 || f.diffs.length >= mf.distinct - 1) && f.diffs.every((d) => CLASSES.has(d.class) && typeof d.summary === "string" && d.summary.length > 10);
  const okCanon = typeof f.canonical === "object" && (f.canonical.base || "").length >= 8 && typeof f.canonical.mergeNotes === "string";
  if (!(okVariants && okDiffs && okCanon)) {
    famBad++;
    console.log(`  thieu: ho ${f.name} variants=${f.variants?.length}/${mf.distinct} diffs=${f.diffs?.length} canonical=${!!okCanon}`);
  }
  // tự kiểm 1 kit bất kỳ trong mỗi biến thể
  for (const v of f.variants || []) {
    const kit = (v.kits || [])[0];
    if (!kit || !kitDir[kit]) continue;
    const file = path.join(kitDir[kit], "scripts", f.name);
    if (!existsSync(file)) continue;
    const sha = createHash("sha256").update(readFileSync(file)).digest("hex");
    shaChecked++;
    if (!sha.startsWith(String(v.sha256 || "").slice(0, 8))) shaBad.push(`${f.name}/${kit}`);
  }
}
rec("moi ho co variants + diffs da phan loai + ban chuan (canonical)", fams.length >= 14 && famBad === 0, `${famBad} ho thieu`);
rec("sha256 bien the tu tinh lai khop", shaChecked >= 20 && shaBad.length === 0, `kiem ${shaChecked} · lech: ${shaBad.join(", ")}`);
rec("co ket luan bugfix nam o bien the nao (it nhat 1 diff class=bugfix hoac ghi ro khong co)", fams.some((f) => (f.diffs || []).some((d) => d.class === "bugfix")) || /không có bugfix|khong co bugfix/i.test(a.notes || ""));

// 3. Bố cục K2 (tech, option-compare, comic)
const L = a.k2Layout || {};
for (const kit of ["tech", "option-compare", "comic"]) {
  const x = L[kit] || {};
  rec(`k2Layout.${kit}: nguyen nhan nua duoi trong + khung mo dau, co dan chung`, typeof x.bottomEmpty === "string" && x.bottomEmpty.length > 40 && typeof x.openingFrame === "string" && x.openingFrame.length > 40 && Array.isArray(x.refs) && x.refs.length >= 2 && x.refs.every(refOk), (x.refs || []).filter((r) => !refOk(r)).join(", "));
}

// 4. Báo cáo
let md = "";
try {
  md = readFileSync(path.join(DIR, "core-audit.md"), "utf8");
} catch {}
rec("core-audit.md <= 150 dong, co de xuat lo trinh rut loi", md.length > 600 && md.split("\n").length <= 150 && /đề xuất|de xuat/i.test(md), `${md.split("\n").length} dong`);
done();
