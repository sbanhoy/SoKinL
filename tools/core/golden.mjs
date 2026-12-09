#!/usr/bin/env node
// golden.mjs — so khớp pipeline CŨ của một project với LÕI sokinl-core/pipeline, không đụng project gốc.
//
// Cách làm: chép project ra 2 thư mục tạm (A = scripts gốc, B = thay các file thuộc MANIFEST bằng bản lõi),
// chạy ở cả hai những bước KHÔNG gọi TTS/whisper/render/LLM (mặc định build-timeline --no-audio; cảnh báo
// check-storyboard nằm trong output của bước đó), rồi so đầu ra.
//
//   node tools/core/golden.mjs --project <dir> --kit <id> [--json <file>|-] [--keep] [--steps build-timeline]
//
// JSON in ra: { project, kit, match, steps, files: [{ file, status: "khop"|"lech"|"thieu", detail }] }
// exit: 0 mọi file khớp · 1 có lệch · 2 không chạy được (thiếu project/MANIFEST, bước không chạy).
import { readFileSync, writeFileSync, mkdtempSync, cpSync, rmSync, existsSync, statSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deepDiff, normalizePaths, storyboardWarnings } from "./compare.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const CORE = path.join(WS, "sokinl-core/pipeline");
const MANIFEST = path.join(CORE, "MANIFEST.json");
const SKIP = new Set(["renders", "snapshots", "out", "node_modules", ".git", "history"]);
// Bỏ audio: bước chạy offline không đọc file tiếng (--no-audio giữ nguyên data/vo-envelope.json có sẵn).
const SKIP_REL = ["assets/audio", "assets/video"];

function fail(msg) {
  console.error(`golden: ${msg}`);
  process.exit(2);
}

function parseArgv(argv) {
  const args = { json: null, keep: false, steps: ["build-timeline"] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--project") args.project = argv[++i];
    else if (a === "--kit") args.kit = argv[++i];
    else if (a === "--json") args.json = argv[++i];
    else if (a === "--keep") args.keep = true;
    else if (a === "--steps") args.steps = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    else fail(`tham số lạ: ${a}`);
  }
  return args;
}

/** Chép project, bỏ thư mục nặng/không cần cho bước offline. */
function copyProject(src, dst) {
  cpSync(src, dst, {
    recursive: true,
    filter: (from) => {
      const rel = path.relative(src, from);
      if (!rel) return true;
      const parts = rel.split(path.sep);
      if (parts.some((p) => SKIP.has(p))) return false;
      return !SKIP_REL.some((s) => rel === s || rel.startsWith(s + path.sep));
    },
  });
}

/** B: thay đúng các file họ (role=family) bằng bản lõi, ở mọi đích mà project có. */
function applyCore(dir, manifest) {
  const applied = [];
  for (const f of manifest.files.filter((x) => x.role === "family")) {
    for (const rel of f.targets || []) {
      const dest = path.join(dir, rel);
      if (!existsSync(dest)) continue;
      writeFileSync(dest, readFileSync(path.join(CORE, "scripts", f.name)));
      applied.push(rel);
    }
  }
  return applied;
}

function runStep(dir, step) {
  if (step === "build-timeline") {
    const r = spawnSync(process.execPath, ["scripts/build-timeline.mjs", "--no-audio"], { cwd: dir, encoding: "utf8", timeout: 180000 });
    return { exit: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
  }
  throw new Error(`bước chưa hỗ trợ: ${step}`);
}

const args = parseArgv(process.argv.slice(2));
if (!args.project || !args.kit) fail("cần --project <dir> và --kit <id>");
const projectDir = path.resolve(WS, args.project);
if (!existsSync(projectDir) || !statSync(projectDir).isDirectory()) fail(`project không tồn tại: ${args.project}`);
if (!existsSync(MANIFEST)) fail("thiếu sokinl-core/pipeline/MANIFEST.json");
const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));

const work = mkdtempSync(path.join(tmpdir(), "sokinl-golden-"));
const A = path.join(work, "A");
const B = path.join(work, "B");
let report;
try {
  copyProject(projectDir, A);
  copyProject(projectDir, B);
  const applied = applyCore(B, manifest);

  const runs = {};
  for (const step of args.steps) {
    for (const [side, dir] of [["A", A], ["B", B]]) {
      try {
        runs[`${side}:${step}`] = runStep(dir, step);
      } catch (e) {
        runs[`${side}:${step}`] = { exit: null, stdout: "", stderr: String(e.message) };
      }
    }
  }

  const roots = [A, B];
  const files = [];
  const compared = ["data/timeline.json", "data/vo-lines.json", "data/captions.json"];
  for (const rel of compared) {
    const pa = path.join(A, rel);
    const pb = path.join(B, rel);
    const ea = existsSync(pa);
    const eb = existsSync(pb);
    if (!ea && !eb) continue;
    if (ea !== eb) {
      files.push({ file: rel, status: "thieu", detail: ea ? "chỉ A có" : "chỉ B có (bản lõi sinh thêm)" });
      continue;
    }
    const rawA = readFileSync(pa, "utf8");
    const rawB = readFileSync(pb, "utf8");
    if (rawA === rawB) {
      files.push({ file: rel, status: "khop", detail: "giống nguyên văn sau khi cả hai bên chạy" });
      continue;
    }
    let a;
    let b;
    try {
      a = JSON.parse(readFileSync(pa, "utf8"));
      b = JSON.parse(readFileSync(pb, "utf8"));
    } catch (e) {
      files.push({ file: rel, status: "lech", detail: `không đọc được JSON: ${e.message}` });
      continue;
    }
    const diffs = deepDiff(normalizePaths(a, roots), normalizePaths(b, roots));
    files.push({
      file: rel,
      status: diffs.length ? "lech" : "khop",
      detail: diffs.length ? `${diffs.length} khác biệt; đầu tiên: ${diffs.slice(0, 3).join(" | ")}` : "giống sau khi chuẩn hoá đường dẫn/số ≤0,05s",
    });
  }

  // Mã thoát + cảnh báo check-storyboard của từng bước.
  for (const step of args.steps) {
    const a = runs[`A:${step}`];
    const b = runs[`B:${step}`];
    const wa = a.exit === 0 ? storyboardWarnings(a.stdout, a.stderr).join("\n") : "không có (A lỗi)";
    const wb = b.exit === 0 ? storyboardWarnings(b.stdout, b.stderr).join("\n") : "không có (B lỗi)";
    const sameExit = a.exit === b.exit;
    const sameWarn = wa === wb || (a.exit !== 0 && b.exit !== 0);
    files.push({
      file: `${step}:exit+warnings`,
      status: sameExit && sameWarn ? "khop" : "lech",
      detail: `exit A=${a.exit} B=${b.exit}${sameExit ? "" : " (mã thoát khác)"}${sameWarn ? "" : `; cảnh báo khác: A[${wa}] B[${wb}]`}${sameWarn && wa.length ? `; cảnh báo: ${wa}` : ""}`,
    });
    if (a.exit === -1 || b.exit === -1) throw new Error(`bước ${step} chết hoặc quá thời gian`);
  }

  const match = files.every((f) => f.status === "khop");
  report = { project: path.relative(WS, projectDir) || ".", kit: args.kit, match, steps: args.steps, appliedFiles: applied.sort(), files };
} catch (e) {
  console.error(`golden: ${e.stack || e.message}`);
  if (!args.keep) rmSync(work, { recursive: true, force: true });
  process.exit(2);
}

if (!args.keep) rmSync(work, { recursive: true, force: true });
if (args.json === "-") console.log(JSON.stringify(report));
else if (args.json) {
  mkdirSync(path.dirname(path.resolve(args.json)), { recursive: true });
  writeFileSync(path.resolve(args.json), JSON.stringify(report, null, 1) + "\n");
  console.log(`${report.match ? "KHỚP" : "LỆCH"} ${report.project} (${report.kit}) -> ${args.json}`);
} else {
  console.log(JSON.stringify(report, null, 1));
}
process.exit(report.match ? 0 : 1);
