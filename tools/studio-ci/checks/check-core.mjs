#!/usr/bin/env node
// check-core.mjs — Bộ kiểm của Claude cho sokinl-core/pipeline + tools/core/golden.mjs (task c17-core-extract).
// DSH KHÔNG được sửa file này.   node tools/studio-ci/checks/check-core.mjs
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const CORE = path.join(WS, "sokinl-core/pipeline");
const SCR = path.join(CORE, "scripts");
const FAMS = ["render-and-verify.mjs", "snapshot-scenes.mjs", "build-timeline.mjs", "timeline-config.mjs", "check-storyboard.mjs", "generate-voiceover.mjs", "inject-timing.mjs", "match-script-words.mjs", "project-io.mjs", "resolve-sfx-cues.mjs", "schedule-voice-lines.mjs", "tts-engines.mjs", "vieneu-env.mjs", "align-voiceover.mjs"];
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
const done = () => {
  console.log(`check-core: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
  process.exit(fail ? 1 : 0);
};
const sha = (buf) => createHash("sha256").update(buf).digest("hex");
const lf = (s) => s.replace(/\r\n/g, "\n");

// 1. đủ file, LF, cú pháp
const missing = FAMS.filter((f) => !existsSync(path.join(SCR, f)));
rec("du 14 ho trong sokinl-core/pipeline/scripts", missing.length === 0, missing.join(","));
if (missing.length) done();
const all = [];
(function walk(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else all.push(p);
  }
})(CORE);
const crlf = all.filter((p) => /\.(m?js|py|sh|json)$/.test(p) && readFileSync(p, "utf8").includes("\r\n"));
rec("moi file trong loi deu LF (khong CRLF)", crlf.length === 0, crlf.map((p) => path.relative(CORE, p)).join(","));
const bad = all.filter((p) => p.endsWith(".mjs") && spawnSync(process.execPath, ["--check", p]).status !== 0);
rec("node --check moi .mjs", bad.length === 0, bad.map((p) => path.relative(CORE, p)).join(","));

// 2. import tương đối phải nằm trong lõi
const unresolved = [];
for (const p of all.filter((p) => p.endsWith(".mjs"))) {
  for (const m of readFileSync(p, "utf8").matchAll(/(?:import\s[^'"]*?from\s*|import\s*\(\s*|export\s[^'"]*?from\s*)["'](\.{1,2}\/[^"']+)["']/g)) {
    const target = path.resolve(path.dirname(p), m[1]);
    if (!existsSync(target)) unresolved.push(`${path.relative(CORE, p)} -> ${m[1]}`);
    else if (!target.startsWith(CORE)) unresolved.push(`${path.relative(CORE, p)} -> ra ngoai loi ${m[1]}`);
  }
}
rec("moi import tuong doi tro toi file co that, nam trong loi", unresolved.length === 0, unresolved.slice(0, 6).join(" | "));

// 3. MANIFEST đối chiếu bản chuẩn của báo cáo đo lõi
let man = null;
try {
  man = JSON.parse(readFileSync(path.join(CORE, "MANIFEST.json"), "utf8"));
} catch (e) {
  rec("doc MANIFEST.json", false, e.message);
  done();
}
const audit = JSON.parse(readFileSync(path.join(WS, ".agents/reports/claude-2026-11-14/core-audit/core-audit.json"), "utf8"));
const matrix = JSON.parse(readFileSync(path.join(WS, ".agents/reports/claude-2026-11-13/kit-matrix/kit-matrix.json"), "utf8"));
const kitDir = Object.fromEntries(matrix.kits.map((k) => [k.id, k.templateDir]));
const probs = [];
for (const f of FAMS) {
  const m = (man.files || []).find((x) => x.name === f);
  const fam = audit.families.find((x) => x.name === f);
  if (!m || !fam) {
    probs.push(`${f}: thieu trong MANIFEST/audit`);
    continue;
  }
  const base8 = String(fam.canonical.base).slice(0, 8);
  if (!String(m.baseSha || "").startsWith(base8)) probs.push(`${f}: baseSha ${String(m.baseSha).slice(0, 8)} != chuan ${base8}`);
  const coreLf = lf(readFileSync(path.join(SCR, f), "utf8"));
  const variant = fam.variants.find((v) => String(v.sha256).startsWith(base8));
  const kit = variant?.kits?.[0];
  // Đường dẫn thật của file trong kit lấy từ ma trận (nhiều họ nằm ở scripts/lib/, không phải scripts/).
  const kitScript = kit ? (matrix.kits.find((k) => k.id === kit)?.scripts || []).find((s) => s.name === f) : null;
  const src = kit && kitDir[kit] ? path.join(kitDir[kit], kitScript?.path || path.join("scripts", f)) : null;
  const baseLf = src && existsSync(src) ? lf(readFileSync(src, "utf8")) : null;
  const merged = Array.isArray(m.merged) ? m.merged : [];
  if (!baseLf) probs.push(`${f}: khong tim duoc ban chuan de doi chieu`);
  else if (!merged.length && sha(coreLf) !== sha(baseLf)) probs.push(`${f}: khong khai bao gop gi nhung noi dung khac ban chuan`);
  else if (merged.length && (!m.mergeNotes || !existsSync(path.join(CORE, "merges", f + ".diff")))) probs.push(`${f}: co gop nhung thieu mergeNotes hoac merges/${f}.diff`);
}
rec("MANIFEST khop ban chuan cua bao cao do loi (khong gop thi giong het, co gop thi co ghi chu + diff)", probs.length === 0, probs.slice(0, 6).join(" | "));

// 4. golden: chạy thật, không được đụng project gốc
let golden = null;
try {
  golden = JSON.parse(readFileSync(path.join(CORE, "GOLDEN.json"), "utf8"));
} catch (e) {
  rec("doc GOLDEN.json", false, e.message);
  done();
}
const projects = Array.isArray(golden.projects) ? golden.projects : [];
rec("GOLDEN.json co >= 4 project, >= 3 kit khac nhau", projects.length >= 4 && new Set(projects.map((p) => p.kit)).size >= 3, projects.map((p) => `${p.kit}:${p.dir}`).join(", "));
const hashDir = (d) => {
  const h = createHash("sha256");
  (function walk(x) {
    for (const e of readdirSync(x, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (["node_modules", "renders", "snapshots", "out", ".git"].includes(e.name)) continue;
      const p = path.join(x, e.name);
      if (e.isDirectory()) walk(p);
      else if (statSync(p).size < 5e6) h.update(path.relative(d, p) + ":" + sha(readFileSync(p)));
    }
  })(d);
  return h.digest("hex");
};
let matched = 0;
for (const p of projects) {
  const dir = path.isAbsolute(p.dir) ? p.dir : path.join(WS, p.dir);
  if (!existsSync(dir)) {
    rec(`golden ${p.kit}: thu muc ton tai`, false, p.dir);
    continue;
  }
  const before = hashDir(dir);
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [path.join(WS, "tools/core/golden.mjs"), "--project", dir, "--kit", p.kit, "--json", "-"], { encoding: "utf8", timeout: 300000 });
  let rep = null;
  try {
    rep = JSON.parse(r.stdout);
  } catch {}
  const after = hashDir(dir);
  rec(`golden ${p.kit} (${path.basename(dir)}): chay xong, khong sua project goc`, rep && Array.isArray(rep.files) && before === after, `exit ${r.status} ${Math.round((Date.now() - t0) / 1000)}s ${before === after ? "" : "PROJECT GOC BI DOI"} ${String(r.stderr).slice(-150)}`);
  if (rep?.match === true) matched++;
  if (rep) console.log(`      ${p.kit}: match=${rep.match} · ${rep.files.map((f) => `${f.file}:${f.status}`).join(" ")}${rep.match ? "" : " · giai thich: " + String(p.expected || "").slice(0, 160)}`);
  if (rep && rep.match !== true) rec(`golden ${p.kit}: lech da duoc giai thich trong GOLDEN.json (expected)`, typeof p.expected === "string" && p.expected.length > 30);
}
rec(">= 2 project khop hoan toan giua script cu va loi", matched >= 2, `${matched} khop`);
done();
