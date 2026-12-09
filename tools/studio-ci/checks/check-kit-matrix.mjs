#!/usr/bin/env node
// check-kit-matrix.mjs — Bộ kiểm của Claude cho task c14-kit-matrix (DSH KHÔNG được sửa file này).
// Kiểm kit-matrix.json có đủ 41 kit, đúng với registry, số liệu tự kiểm lại được.
//   node tools/studio-ci/checks/check-kit-matrix.mjs [thu-muc-bao-cao]
import { readFileSync, existsSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const DIR = path.resolve(WS, process.argv[2] || ".agents/reports/claude-2026-11-13/kit-matrix");
const results = [];
const rec = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};
const done = () => {
  const f = results.filter((x) => !x).length;
  console.log(`check-kit-matrix: ${results.length - f}/${results.length} PASS`);
  process.exit(f ? 1 : 0);
};

let m = null;
try {
  m = JSON.parse(readFileSync(path.join(DIR, "kit-matrix.json"), "utf8"));
} catch (e) {
  rec("doc kit-matrix.json", false, String(e.message));
  done();
}
const { KITS } = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/kits.mjs")).href);
const regIds = Object.keys(KITS).sort();
const kits = Array.isArray(m.kits) ? m.kits : [];
const ids = kits.map((k) => k.id).sort();
rec("du so kit, dung id voi registry", JSON.stringify(ids) === JSON.stringify(regIds), `matrix ${ids.length} · registry ${regIds.length}`);

// 1. Trường bắt buộc + khớp registry
const VOICE = new Set(["tts", "vo", "footage", "music-only"]);
const bad = [];
let withDir = 0;
for (const k of kits) {
  const reg = KITS[k.id];
  if (!reg) continue;
  const p = [];
  const regSteps = (reg.steps || []).map((s) => s.id);
  if (JSON.stringify(k.steps) !== JSON.stringify(regSteps)) p.push("steps lech registry");
  if (typeof k.renderer !== "string" || !k.renderer) p.push("thieu renderer");
  if (!Array.isArray(k.libs)) p.push("thieu libs[]");
  if (!Array.isArray(k.sceneTypes)) p.push("thieu sceneTypes[]");
  if (!VOICE.has(k.voice)) p.push("voice sai");
  if (!Array.isArray(k.scripts)) p.push("thieu scripts[]");
  if (!k.jobs || !Number.isInteger(k.jobs.n) || !Number.isInteger(k.jobs.done) || !Number.isInteger(k.jobs.failed)) p.push("thieu jobs{n,done,failed}");
  if (typeof k.ownLines !== "number" || typeof k.sharedLines !== "number") p.push("thieu ownLines/sharedLines");
  if (k.templateDir) {
    const abs = path.isAbsolute(k.templateDir) ? k.templateDir : path.join(WS, k.templateDir);
    if (existsSync(abs) && statSync(abs).isDirectory()) withDir++;
    else p.push("templateDir khong ton tai");
  } else if (!k.templateMissingReason) p.push("khong co templateDir ma khong ghi ly do");
  if (p.length) bad.push(`${k.id}: ${p.join(", ")}`);
}
rec("moi kit du truong va khop registry", bad.length === 0, bad.slice(0, 6).join(" | "));
rec("it nhat 37/41 kit tim duoc thu muc template", withDir >= 37, `${withDir}/41`);

// 2. Tự kiểm lại sha256 (không tin số DSH báo): mọi script của 8 kit rải đều
let checked = 0;
const wrong = [];
const sample = kits.filter((_, i) => i % 5 === 0);
for (const k of sample) {
  if (!k.templateDir || !Array.isArray(k.scripts)) continue;
  const base = path.isAbsolute(k.templateDir) ? k.templateDir : path.join(WS, k.templateDir);
  for (const s of k.scripts) {
    const f = path.join(base, s.path || path.join("scripts", s.name || ""));
    if (!existsSync(f)) {
      wrong.push(`${k.id}/${s.name}: khong thay file`);
      continue;
    }
    const sha = createHash("sha256").update(readFileSync(f)).digest("hex");
    checked++;
    if (sha !== s.sha256) wrong.push(`${k.id}/${s.name}: sha lech`);
  }
}
rec("sha256 script tu tinh lai khop", checked >= 10 && wrong.length === 0, `kiem ${checked} file` + (wrong.length ? " · " + wrong.slice(0, 5).join(" | ") : ""));

// 3. Họ script trùng lặp
const fam = Array.isArray(m.scriptFamilies) ? m.scriptFamilies : [];
const famOk = fam.length >= 3 && fam.every((f) => typeof f.name === "string" && Number.isInteger(f.copies) && Number.isInteger(f.distinct) && f.distinct >= 1 && f.distinct <= f.copies && Array.isArray(f.variants));
rec("scriptFamilies hop le (ten, so ban sao, so bien the, variants[])", famOk, `${fam.length} ho`);
// đối chiếu 1 họ với dữ liệu kit
if (famOk) {
  const f0 = [...fam].sort((a, b) => b.copies - a.copies)[0];
  const copies = kits.filter((k) => (k.scripts || []).some((s) => s.name === f0.name)).length;
  const distinct = new Set(kits.flatMap((k) => (k.scripts || []).filter((s) => s.name === f0.name).map((s) => s.sha256))).size;
  rec(`ho lon nhat "${f0.name}" khop du lieu kit`, copies === f0.copies && distinct === f0.distinct, `bao ${f0.copies}/${f0.distinct} · tinh lai ${copies}/${distinct}`);
}

// 4. Cụm kỹ thuật: mỗi kit đúng 1 cụm
const clusters = Array.isArray(m.clusters) ? m.clusters : [];
const seen = new Map();
for (const c of clusters) for (const id of c.kits || []) seen.set(id, (seen.get(id) || 0) + 1);
const missing = regIds.filter((id) => !seen.has(id));
const dup = [...seen].filter(([, n]) => n > 1).map(([id]) => id);
const cOk = clusters.length >= 3 && clusters.length <= 14 && missing.length === 0 && dup.length === 0 && clusters.every((c) => c.id && c.technique && Array.isArray(c.evidence) && c.evidence.length >= 1);
rec("clusters: 3-14 cum, moi kit dung 1 cum, co technique + evidence", cOk, `${clusters.length} cum` + (missing.length ? ` · thieu: ${missing.join(",")}` : "") + (dup.length ? ` · trung: ${dup.join(",")}` : ""));

// 5. Báo cáo
let md = "";
try {
  md = readFileSync(path.join(DIR, "kit-matrix.md"), "utf8");
} catch {}
const lines = md.split("\n").length;
rec("kit-matrix.md ton tai, <= 170 dong, nhac du cac cum", md.length > 500 && lines <= 170 && clusters.every((c) => md.includes(c.id)), `${lines} dong`);
done();
