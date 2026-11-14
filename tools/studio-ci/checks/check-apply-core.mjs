#!/usr/bin/env node
// check-apply-core.mjs — Bộ kiểm của Claude cho việc nối lõi + lớp phủ vào studio (task c17-apply-core). DSH KHÔNG được sửa.
//   node tools/studio-ci/checks/check-apply-core.mjs
import { readFileSync, writeFileSync, existsSync, mkdtempSync, cpSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const CORE = path.join(WS, "sokinl-core");
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
const done = () => {
  console.log(`check-apply-core: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
  process.exit(fail ? 1 : 0);
};
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");
const skip = (p) => !/\/(renders|snapshots|out|node_modules|\.git)(\/|$)/.test(p);
function hashTree(d) {
  const h = createHash("sha256");
  (function walk(x) {
    for (const e of readdirSync(x, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(x, e.name);
      if (e.isDirectory()) walk(p);
      else if (statSync(p).size < 5e6) h.update(path.relative(d, p) + ":" + sha(p));
    }
  })(d);
  return h.digest("hex");
}

let mod;
try {
  mod = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/core-apply.mjs")).href);
} catch (e) {
  rec("import sokinl-ai/app/core-apply.mjs", false, e.message);
  done();
}
const { applyCore, readCoreConfig } = mod;
rec("export applyCore + readCoreConfig", typeof applyCore === "function" && typeof readCoreConfig === "function");
let cfg = null;
try {
  cfg = JSON.parse(readFileSync(path.join(CORE, "core.json"), "utf8"));
} catch {}
rec("sokinl-core/core.json co enabledKits (mang)", Array.isArray(cfg?.enabledKits), JSON.stringify(cfg));
const rc = readCoreConfig(CORE);
rec("readCoreConfig doc dung core.json", Array.isArray(rc?.enabledKits) && JSON.stringify(rc.enabledKits) === JSON.stringify(cfg?.enabledKits));
const missing = readCoreConfig(path.join(os.tmpdir(), "khong-co-loi-" + Date.now()));
rec("thieu core.json -> tat het (enabledKits rong)", Array.isArray(missing?.enabledKits) && missing.enabledKits.length === 0);

const manifest = JSON.parse(readFileSync(path.join(CORE, "pipeline/MANIFEST.json"), "utf8"));
const samples = JSON.parse(readFileSync(path.join(CORE, "engines/motion/overlays/SAMPLES.json"), "utf8"));
for (const kit of ["tech", "option-compare", "comic"]) {
  const src = path.join(WS, samples[kit]);
  // v1 ép tắt: không đổi gì
  const t1 = mkdtempSync(path.join(os.tmpdir(), `ac-v1-${kit}-`));
  cpSync(src, t1, { recursive: true, filter: skip });
  const h1 = hashTree(t1);
  const r1 = applyCore(t1, kit, { coreRoot: CORE, force: "v1" });
  rec(`${kit}: force v1 -> khong ap, project khong doi`, r1 && r1.applied === false && hashTree(t1) === h1, JSON.stringify(r1).slice(0, 120));

  // v2 ép bật
  const t2 = mkdtempSync(path.join(os.tmpdir(), `ac-v2-${kit}-`));
  cpSync(src, t2, { recursive: true, filter: skip });
  const r2 = applyCore(t2, kit, { coreRoot: CORE, force: "v2" });
  rec(`${kit}: force v2 -> ap`, r2 && r2.applied === true, JSON.stringify(r2).slice(0, 160));
  // mọi file lõi có đích tồn tại trong project phải giống hệt bản lõi
  const wrong = [];
  let copied = 0;
  for (const f of manifest.files || []) {
    for (const t of f.targets || []) {
      // lõi mô phỏng cấu trúc project: nguồn = sokinl-core/pipeline/<target>, nếu không có thì theo f.path
      const coreSrc = [path.join(CORE, "pipeline", t), f.path && path.join(CORE, "pipeline", f.path), f.path && path.join(CORE, "pipeline/scripts", f.path), path.join(CORE, "pipeline/scripts", f.name)].find((p) => p && existsSync(p));
      const dst = path.join(t2, t);
      if (!existsSync(path.join(src, t))) continue; // project gốc không có đích này -> không bắt buộc
      copied++;
      if (!existsSync(dst) || sha(dst) !== sha(coreSrc)) wrong.push(t);
    }
  }
  rec(`${kit}: ${copied} file script lay tu loi (giong het ban loi)`, copied >= 10 && wrong.length === 0, wrong.slice(0, 5).join(","));
  // lớp phủ
  const ovDir = path.join(CORE, "engines/motion/overlays", kit);
  const ovWrong = [];
  (function walk(d) {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name !== "roles.json") {
        const rel = path.relative(ovDir, p);
        if (!existsSync(path.join(t2, rel)) || sha(path.join(t2, rel)) !== sha(p)) ovWrong.push(rel);
      }
    }
  })(ovDir);
  rec(`${kit}: lop phu da chep dung`, ovWrong.length === 0, ovWrong.join(","));
  rec(`${kit}: khong chep roles.json vao project`, !existsSync(path.join(t2, "roles.json")));
  let eng = null;
  try {
    eng = JSON.parse(readFileSync(path.join(t2, "data/engine.json"), "utf8"));
  } catch {}
  rec(`${kit}: data/engine.json ghi engine motion-v2 + danh sach file`, eng?.engine === "motion-v2" && Array.isArray(eng.files) && eng.files.length >= copied, JSON.stringify(eng || {}).slice(0, 140));
  const badSyntax = [];
  (function walk(d) {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (p.endsWith(".mjs") && spawnSync(process.execPath, ["--check", p]).status !== 0) badSyntax.push(path.relative(t2, p));
    }
  })(path.join(t2, "scripts"));
  rec(`${kit}: moi scripts/*.mjs sau khi ap van node --check`, badSyntax.length === 0, badSyntax.join(","));
}

// theo cấu hình (không ép)
const fakeCore = mkdtempSync(path.join(os.tmpdir(), "ac-core-"));
cpSync(CORE, fakeCore, { recursive: true });
writeFileSync(path.join(fakeCore, "core.json"), JSON.stringify({ enabledKits: ["tech"], pipeline: true, overlays: true }));
const t3 = mkdtempSync(path.join(os.tmpdir(), "ac-cfg-"));
cpSync(path.join(WS, samples.tech), t3, { recursive: true, filter: skip });
const r3 = applyCore(t3, "tech", { coreRoot: fakeCore });
const t4 = mkdtempSync(path.join(os.tmpdir(), "ac-cfg2-"));
cpSync(path.join(WS, samples.comic), t4, { recursive: true, filter: skip });
const r4 = applyCore(t4, "comic", { coreRoot: fakeCore });
rec("theo core.json: tech (bat) -> ap, comic (tat) -> khong ap", r3?.applied === true && r4?.applied === false);

// nối dây trong studio
const pj = readFileSync(path.join(WS, "sokinl-ai/app/projects.mjs"), "utf8");
const i = pj.indexOf("export function createProject(");
const body = pj.slice(i, pj.indexOf("\n}\n", i));
rec("projects.mjs: createProject goi applyCore (moi nhanh tao project)", /from\s+["']\.\/core-apply\.mjs["']/.test(pj) && (body.match(/applyCore\(/g) || []).length >= 1 && /engine/.test(body.split("{")[1] || body));
const sv = readFileSync(path.join(WS, "sokinl-ai/app/server.mjs"), "utf8");
const q = sv.slice(sv.search(/route\("POST", \/\^\\\/api\\\/quickstart\$\//));
const qb = q.slice(0, q.indexOf("\nroute(", 10));
rec("server.mjs quickstart: nhan body.engine (chi 'v1'|'v2') va truyen vao createProject", /body\.engine/.test(qb) && /createProject\(\{[^}]*engine/.test(qb));
done();
