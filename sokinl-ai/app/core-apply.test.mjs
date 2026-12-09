// core-apply.test.mjs — test cho applyCore/readCoreConfig (task c17-apply-core).
// Toàn bộ dựng trong thư mục tạm; không đọc/ghi project thật.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
  rmSync,
  readdirSync,
} from "node:fs";
import { createHash } from "node:crypto";
import os from "node:os";
import path from "node:path";
import { applyCore, readCoreConfig } from "./core-apply.mjs";

const ROOT = mkdtempSync(path.join(os.tmpdir(), "core-apply-test-"));
process.on("exit", () => rmSync(ROOT, { recursive: true, force: true }));

let seq = 0;
const tmp = (name) => path.join(ROOT, `${name}-${++seq}`);

const MAIN_CORE = `// main (bản lõi)\nimport { helper } from "./lib/helper.mjs";\nexport const v = helper;\n`;
const HELPER_CORE = `// helper (bản lõi)\nexport const helper = "core";\n`;

/** Dựng một lõi giả tối thiểu đúng cấu trúc thật: pipeline/MANIFEST.json + pipeline/scripts + overlays. */
function makeCore({ enabledKits = [] } = {}) {
  const core = tmp("core");
  mkdirSync(path.join(core, "pipeline", "scripts", "lib"), { recursive: true });
  mkdirSync(path.join(core, "engines", "motion", "overlays", "tech", "scenes"), { recursive: true });
  writeFileSync(path.join(core, "pipeline", "scripts", "main.mjs"), MAIN_CORE);
  writeFileSync(path.join(core, "pipeline", "scripts", "lib", "helper.mjs"), HELPER_CORE);
  writeFileSync(path.join(core, "engines", "motion", "overlays", "tech", "scenes.css"), "/* overlay tech */\n");
  writeFileSync(path.join(core, "engines", "motion", "overlays", "tech", "scenes", "x.js"), "// x\n");
  writeFileSync(path.join(core, "engines", "motion", "overlays", "tech", "roles.json"), '{"roles":[]}\n');
  const manifest = {
    version: "1",
    files: [
      { name: "main.mjs", role: "family", targets: ["scripts/main.mjs"] },
      { name: "helper.mjs", role: "dep", path: "lib/helper.mjs" },
    ],
  };
  writeFileSync(path.join(core, "pipeline", "MANIFEST.json"), JSON.stringify(manifest, null, 1) + "\n");
  writeFileSync(path.join(core, "core.json"), JSON.stringify({ enabledKits, pipeline: true, overlays: true }) + "\n");
  return core;
}

/** Project tối thiểu: chỉ có scripts/main.mjs cũ + data/; scripts/lib CHƯA có (để test tạo thư mục). */
function makeProject() {
  const dir = tmp("proj");
  mkdirSync(path.join(dir, "scripts"), { recursive: true });
  mkdirSync(path.join(dir, "data"), { recursive: true });
  writeFileSync(path.join(dir, "scripts", "main.mjs"), "// main (bản cũ, project)\n");
  writeFileSync(path.join(dir, "data", "script.json"), "{}\n");
  return dir;
}

function hashTree(dir) {
  const h = createHash("sha256");
  (function walk(d) {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else h.update(path.relative(dir, p) + ":" + readFileSync(p).toString("base64"));
    }
  })(dir);
  return h.digest("hex");
}

const listTree = (dir) => {
  const out = [];
  (function walk(d) {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(d, e.name);
      const rel = path.relative(dir, p).split(path.sep).join("/");
      if (e.isDirectory()) walk(p);
      else out.push(rel);
    }
  })(dir);
  return out;
};

test("readCoreConfig đọc lại core.json MỖI lần gọi (không cache)", () => {
  const core = makeCore({ enabledKits: [] });
  assert.deepEqual(readCoreConfig(core).enabledKits, []);
  writeFileSync(path.join(core, "core.json"), JSON.stringify({ enabledKits: ["tech"], pipeline: true, overlays: true }));
  assert.deepEqual(readCoreConfig(core).enabledKits, ["tech"], "đổi file phải thấy ngay");
});

test("readCoreConfig: thiếu core.json -> tắt hết, pipeline/overlays vẫn bật", () => {
  const cfg = readCoreConfig(path.join(ROOT, "khong-ton-tai"));
  assert.deepEqual(cfg, { enabledKits: [], pipeline: true, overlays: true });
});

test("readCoreConfig: core.json hỏng -> mặc định tắt hết, không throw", () => {
  const core = tmp("core-broken");
  mkdirSync(core, { recursive: true });
  writeFileSync(path.join(core, "core.json"), "{ khong phai json");
  assert.deepEqual(readCoreConfig(core), { enabledKits: [], pipeline: true, overlays: true });
});

test("force v1: không đổi một byte nào, không ghi engine.json", () => {
  const core = makeCore();
  const project = makeProject();
  const before = hashTree(project);
  const r = applyCore(project, "tech", { coreRoot: core, force: "v1" });
  assert.equal(r.applied, false);
  assert.equal(hashTree(project), before);
  assert.equal(existsSync(path.join(project, "data", "engine.json")), false);
});

test("force v2: chép script, tự tạo scripts/lib cho file phụ thuộc, chép lớp phủ trừ roles.json", () => {
  const core = makeCore();
  const project = makeProject();
  const r = applyCore(project, "tech", { coreRoot: core, force: "v2" });
  assert.equal(r.applied, true);
  assert.equal(readFileSync(path.join(project, "scripts", "main.mjs"), "utf8"), MAIN_CORE);
  assert.equal(readFileSync(path.join(project, "scripts", "lib", "helper.mjs"), "utf8"), HELPER_CORE, "file lõi import phải có mặt");
  assert.equal(readFileSync(path.join(project, "scenes.css"), "utf8"), "/* overlay tech */\n");
  assert.equal(existsSync(path.join(project, "scenes", "x.js")), true);
  assert.equal(existsSync(path.join(project, "roles.json")), false, "roles.json chỉ để đo, không thuộc project");
  assert.equal(r.overlays.length, 2);
});

test("force v2: data/engine.json đủ trường, core = sha256 của MANIFEST.json", () => {
  const core = makeCore();
  const project = makeProject();
  const r = applyCore(project, "tech", { coreRoot: core, force: "v2" });
  const eng = JSON.parse(readFileSync(path.join(project, "data", "engine.json"), "utf8"));
  assert.equal(eng.engine, "motion-v2");
  assert.equal(eng.kit, "tech");
  assert.equal(
    eng.core,
    createHash("sha256").update(readFileSync(path.join(core, "pipeline", "MANIFEST.json"))).digest("hex"),
  );
  assert.deepEqual(eng.files.sort(), r.scripts.sort());
  assert.ok(eng.files.includes("scripts/main.mjs"));
  assert.ok(eng.files.includes("scripts/lib/helper.mjs"));
  assert.ok(!Number.isNaN(Date.parse(eng.at)), "at phải là thời điểm đọc được");
});

test("force v2: không thêm script mà project chưa có (chỉ chép đè file đang tồn tại)", () => {
  const core = makeCore();
  const project = makeProject();
  rmSync(path.join(project, "scripts", "main.mjs"));
  const r = applyCore(project, "tech", { coreRoot: core, force: "v2" });
  assert.equal(r.applied, true);
  assert.equal(existsSync(path.join(project, "scripts", "main.mjs")), false);
  assert.ok(!listTree(project).includes("scripts/main.mjs"));
});

test("theo core.json: kit bật thì áp, kit tắt thì không đụng project", () => {
  const core = makeCore({ enabledKits: ["tech"] });
  const on = makeProject();
  const off = makeProject();
  const before = hashTree(off);
  const rOn = applyCore(on, "tech", { coreRoot: core });
  const rOff = applyCore(off, "comic", { coreRoot: core });
  assert.equal(rOn.applied, true);
  assert.equal(rOff.applied, false);
  assert.match(rOff.reason, /chưa bật/);
  assert.equal(hashTree(off), before);
});

test("overlays:false trong core.json -> chỉ áp pipeline", () => {
  const core = makeCore({ enabledKits: ["tech"] });
  writeFileSync(path.join(core, "core.json"), JSON.stringify({ enabledKits: ["tech"], pipeline: true, overlays: false }));
  const project = makeProject();
  const r = applyCore(project, "tech", { coreRoot: core });
  assert.equal(r.applied, true);
  assert.equal(r.overlays.length, 0);
  assert.equal(existsSync(path.join(project, "scenes.css")), false);
  assert.equal(readFileSync(path.join(project, "scripts", "main.mjs"), "utf8"), MAIN_CORE);
});

test("không bao giờ throw: project sai, core thiếu, MANIFEST hỏng, force lạ", () => {
  const project = makeProject();
  for (const [dir, opts] of [
    [path.join(ROOT, "khong-co"), { coreRoot: makeCore(), force: "v2" }],
    [project, { coreRoot: path.join(ROOT, "core-khong-co"), force: "v2" }],
    [project, { coreRoot: makeCore({ enabledKits: ["tech"] }), force: "v3" }],
  ]) {
    const r = applyCore(dir, "tech", opts);
    assert.equal(r.applied, false);
    assert.equal(typeof r.reason, "string");
    assert.ok(r.reason.length > 0);
  }
  const brokenCore = makeCore();
  writeFileSync(path.join(brokenCore, "pipeline", "MANIFEST.json"), "khong-phai-json");
  const r = applyCore(project, "tech", { coreRoot: brokenCore, force: "v2" });
  assert.equal(r.applied, false);
  assert.match(r.reason, /JSON/i);
  assert.equal(typeof applyCore(undefined, "tech", {}).reason, "string");
});
