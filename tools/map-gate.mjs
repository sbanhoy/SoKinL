#!/usr/bin/env node
// map-gate.mjs — cổng bản đồ: giữ `map/` (Obsidian) và graphify luôn mới.
// Spec: docs/superpowers/specs/2026-11-26-cong-ban-do-design.md
//
//   node tools/map-gate.mjs check [--since <ISO>] [--json]   # 0 sạch · 1 thiếu map · 2 lỗi môi trường
//   node tools/map-gate.mjs graph-due [--log <file>]         # 0 + "due" · 1 + "fresh"
//   node tools/map-gate.mjs stale [--out <file>] [--json]    # luôn 0 (2 khi không phải git)
//
// Cờ chung: --root <dir> (mặc định gốc repo theo vị trí script).
// Node thuần, không npm. Mọi lệnh git chạy với -c core.quotePath=false để tên tiếng Việt
// (kể cả có khoảng trắng) không bị bọc nháy.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(HERE, "..");
const DEFAULT_GRAPH_LOG = path.join(os.homedir(), "BAN_DO/graph/build-log.txt");
const HOURS_8 = 8 * 60 * 60 * 1000;
const MAX_LIST = 10;
const MAX_SUGGEST = 3;

const SYSTEM_PREFIXES = ["tools/", "sokinl-ai/", "kits/", "hypit-lab/", ".agents/config/"];
const SYSTEM_FILES = [
  "AGENTS.md",
  ".agents/PROTOCOL.md",
  ".agents/WORKER.md",
  ".agents/MODEL-ROUTING.md",
  ".agents/task-template.md",
];
const GRAPH_PREFIXES = ["sokinl-ai/", "tools/", "kits/", "hypit-lab/"];
const STALE_SKIP = /^\.agents\/(state|runs|tasks|logs)(\/|$)/;

/** Tách danh sách đường dẫn đã đổi thành {system, map}. Hàm thuần, dùng cho test. */
export function classify(paths) {
  const system = [];
  const map = [];
  for (const raw of paths || []) {
    const p = String(raw || "").replace(/^\.\//, "");
    if (!p || p.startsWith("/")) continue;
    if (p === "map" || p.startsWith("map/")) {
      map.push(p);
      continue;
    }
    if (p.includes(".test.")) continue;
    if (p.split("/").includes("fixtures")) continue;
    if (p.startsWith("tools/night/checks/")) continue;
    if (SYSTEM_FILES.includes(p) || SYSTEM_PREFIXES.some((pre) => p.startsWith(pre))) {
      system.push(p);
    }
  }
  return { system: uniq(system), map: uniq(map) };
}

function uniq(arr) {
  return [...new Set(arr)];
}

function git(root, args) {
  const r = spawnSync("git", ["-c", "core.quotePath=false", "-C", root, ...args], {
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
  });
  return { ok: r.status === 0, status: r.status, out: r.stdout || "", err: r.stderr || "" };
}

function isGitRepo(root) {
  if (!fs.existsSync(root)) return false;
  return git(root, ["rev-parse", "--git-dir"]).ok;
}

/** Đọc --root ở bất kỳ vị trí nào trong argv. */
function takeRoot(argv) {
  const i = argv.indexOf("--root");
  let root = DEFAULT_ROOT;
  if (i >= 0 && argv[i + 1]) {
    root = path.resolve(process.cwd(), argv[i + 1]);
    argv.splice(i, 2);
  }
  return root;
}

function takeFlag(argv, name) {
  const i = argv.indexOf(name);
  if (i < 0) return null;
  const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : null;
  if (v) argv.splice(i, 2);
  else argv.splice(i, 1);
  return v;
}

// ---------- check ----------

function changedSince(root, sinceIso) {
  const paths = [];
  const log = git(root, [
    "log",
    `--since=${sinceIso}`,
    "--name-only",
    "--format=",
    "-z",
    "--no-renames",
  ]);
  if (log.ok) {
    for (const tok of log.out.split("\0")) if (tok) paths.push(tok);
  }
  const st = git(root, ["status", "--porcelain=v1", "-z", "--untracked-files=all"]);
  if (!st.ok) throw new Error(st.err.trim() || "git status lỗi");
  // File chưa commit chỉ tính khi sửa TRONG cửa sổ (mtime >= since). Đồ dở cũ của chat khác
  // nằm lại hàng trăm file (26/11: 845/868) sẽ làm cổng chặn mọi chat → ai cũng --map-ok.
  // File đã xoá (không stat được) bỏ qua; khi commit, git log vẫn bắt.
  const sinceMs = Date.parse(sinceIso);
  const recent = (p) => {
    try { return fs.statSync(path.join(root, p)).mtimeMs >= sinceMs; } catch { return false; }
  };
  const toks = st.out.split("\0");
  for (let i = 0; i < toks.length; i++) {
    const tok = toks[i];
    if (!tok) continue;
    const code = tok.slice(0, 2);
    const p = tok.slice(3);
    if (p && recent(p)) paths.push(p);
    // R/C trong -z: token sau là đường dẫn gốc, bỏ qua
    if (code[0] === "R" || code[0] === "C" || code[1] === "R" || code[1] === "C") i++;
  }
  return uniq(paths);
}

function mapNoteFiles(root) {
  const dir = path.join(root, "map");
  const out = [];
  const walk = (d) => {
    let entries;
    try {
      entries = fs.readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile() && e.name.endsWith(".md")) out.push(p);
    }
  };
  walk(dir);
  return out.sort();
}

function suggestNotes(root, systemPaths) {
  const notes = mapNoteFiles(root);
  if (!notes.length) return [];
  const bodies = notes.map((p) => ({ rel: path.relative(root, p), src: fs.readFileSync(p, "utf8") }));
  const hints = [];
  for (const p of systemPaths) {
    const parts = p.split("/");
    if (parts.length >= 2) hints.push(parts.slice(0, 2).join("/"));
    hints.push(p);
  }
  const found = [];
  for (const h of uniq(hints)) {
    for (const n of bodies) {
      if (n.src.includes(h) && !found.includes(n.rel)) found.push(n.rel);
      if (found.length >= MAX_SUGGEST) return found;
    }
  }
  return found.slice(0, MAX_SUGGEST);
}

function cmdCheck(root, argv) {
  if (!isGitRepo(root)) {
    console.error(`cổng bản đồ: ${root} không phải repo git — bỏ qua kiểm.`);
    console.error("exit 2: lỗi môi trường, không phải vi phạm.");
    return 2;
  }
  const sinceArg = takeFlag(argv, "--since");
  const asJson = argv.includes("--json");
  const sinceIso = sinceArg || new Date(Date.now() - HOURS_8).toISOString();
  if (Number.isNaN(Date.parse(sinceIso))) {
    console.error(`--since không phải ngày ISO hợp lệ: ${sinceIso}`);
    return 2;
  }
  let changed;
  try {
    changed = changedSince(root, sinceIso);
  } catch (e) {
    console.error(`cổng bản đồ: ${e.message}`);
    return 2;
  }
  const { system, map } = classify(changed);
  const hasMapDir = fs.existsSync(path.join(root, "map"));
  const ok = hasMapDir ? map.length > 0 || system.length === 0 : true;
  const suggest = ok ? [] : suggestNotes(root, system);

  if (asJson) {
    process.stdout.write(JSON.stringify({ ok, since: sinceIso, system, map, suggest }, null, 2) + "\n");
    return ok ? 0 : 1;
  }

  if (!hasMapDir) {
    console.log("cổng bản đồ: repo chưa có map/ — bỏ qua (exit 0).");
    return 0;
  }
  if (ok) {
    console.log(
      map.length
        ? `cổng bản đồ: sạch (${system.length} file hệ thống đổi, map/ có ${map.length} file đổi).`
        : "cổng bản đồ: sạch (không đổi file hệ thống).",
    );
    return 0;
  }
  console.log(`cổng bản đồ: ${system.length} file hệ thống đổi mà map/ không đổi.`);
  for (const p of system.slice(0, MAX_LIST)) console.log(`  - ${p}`);
  if (system.length > MAX_LIST) console.log(`  … và ${system.length - MAX_LIST} file nữa`);
  if (suggest.length) {
    console.log("Sửa một trong các ghi chú (hoặc ghi chú mới) rồi đổi cap_nhat:");
    for (const p of suggest) console.log(`  - ${p}`);
  } else {
    console.log("Chưa thấy ghi chú nào nhắc tới các thư mục trên — tạo ghi chú mới trong map/.");
  }
  return 1;
}

// ---------- graph-due ----------

function newestCommitSec(root, prefixes) {
  const r = git(root, ["log", "-1", "--format=%ct", "--", ...prefixes]);
  if (!r.ok || !r.out.trim()) return 0;
  const n = Number(r.out.trim());
  return Number.isFinite(n) ? n : 0;
}

function cmdGraphDue(root, argv) {
  if (!isGitRepo(root)) {
    console.error(`graph-due: ${root} không phải repo git.`);
    return 2;
  }
  const logArg = takeFlag(argv, "--log");
  const logFile = logArg ? path.resolve(process.cwd(), logArg) : DEFAULT_GRAPH_LOG;
  let mtimeSec = 0;
  try {
    mtimeSec = Math.floor(fs.statSync(logFile).mtimeMs / 1000);
  } catch {
    process.stdout.write("due\n");
    return 0;
  }
  const commitSec = newestCommitSec(root, GRAPH_PREFIXES);
  if (commitSec > mtimeSec) {
    process.stdout.write("due\n");
    return 0;
  }
  process.stdout.write("fresh\n");
  return 1;
}

// ---------- stale ----------

function frontmatter(src) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(src);
  return m ? m[1] : "";
}

function capNhatOf(src) {
  const fm = frontmatter(src);
  const m = /^cap_nhat:\s*(\d{4}-\d{2}-\d{2})\s*$/m.exec(fm);
  return m ? m[1] : null;
}

const TRAILING = /[)\],.;:'"”’]+$/;
const CUT_AT = /\s+§/;

function cleanToken(tok) {
  let p = String(tok || "").trim();
  if (!p) return null;
  p = p.split(CUT_AT)[0].trim();
  p = p.replace(/^`+|`+$/g, "").trim();
  p = p.replace(/^\$WS\//, "").replace(/^\.\//, "");
  p = p.replace(TRAILING, "");
  if (!p || p.startsWith("/") || p.includes("\n")) return null;
  if (p === "map" || p.startsWith("map/")) return null;
  if (STALE_SKIP.test(p)) return null;
  if (/[*?[\]{}<>|$]/.test(p)) return null;
  return p;
}

function mentionedPaths(src) {
  const found = [];
  const push = (t) => {
    const p = cleanToken(t);
    if (p && !found.includes(p)) found.push(p);
  };
  for (const line of src.split(/\r?\n/)) {
    const m = /^\s*nguon:\s*(.*)$/.exec(line);
    if (!m) continue;
    for (const part of m[1].split(/[,;]/)) push(part);
  }
  for (const m of src.matchAll(/`([^`\n]+)`/g)) push(m[1]);
  return found;
}

function trackedCache(root) {
  // Một lần `git ls-files -z` thay vì một lần mỗi đường dẫn: repo thật 44 ghi chú,
  // ~1600 token backtick → gọi lẻ mất ~11 s (ngưỡng plan là 20 s, nhưng để hở ít).
  const all = new Set();
  const r = git(root, ["ls-files", "-z"]);
  if (r.ok) for (const p of r.out.split("\0")) if (p) all.add(p);
  const cache = new Map();
  const dateCache = new Map();
  return {
    tracked(p) {
      if (!cache.has(p)) {
        let hit = all.has(p);
        if (!hit && !p.endsWith("/")) {
          // ghi chú hay nhắc thư mục (vd `tools/trends`) — tính là có nếu có file bên trong
          const pre = p + "/";
          for (const f of all) if (f.startsWith(pre)) { hit = true; break; }
        }
        cache.set(p, hit);
      }
      return cache.get(p);
    },
    lastCommit(p) {
      if (!dateCache.has(p)) {
        const r = git(root, ["log", "-1", "--format=%h\t%cs", "--", p]);
        const line = r.out.trim();
        if (!line) dateCache.set(p, null);
        else {
          const [commit, date] = line.split("\t");
          dateCache.set(p, date ? { commit, date } : null);
        }
      }
      return dateCache.get(p);
    },
  };
}

function findStale(root) {
  const notes = mapNoteFiles(root);
  const cache = trackedCache(root);
  const rows = [];
  for (const abs of notes) {
    const rel = path.relative(root, abs).split(path.sep).join("/");
    let src;
    try {
      src = fs.readFileSync(abs, "utf8");
    } catch {
      continue;
    }
    const capNhat = capNhatOf(src);
    if (!capNhat) continue;
    for (const p of mentionedPaths(src)) {
      if (!cache.tracked(p)) continue;
      const last = cache.lastCommit(p);
      if (!last) continue;
      if (last.date > capNhat) {
        rows.push({ note: rel, cap_nhat: capNhat, path: p, date: last.date, commit: last.commit });
      }
    }
  }
  return rows;
}

function renderStaleTable(rows) {
  const notes = uniq(rows.map((r) => r.note));
  const lines = [
    `# Bản đồ cũ: ${notes.length} ghi chú`,
    "",
    "Ghi chú có `cap_nhat` cũ hơn commit cuối của đường dẫn nó nhắc tới. Sửa ghi chú, đổi `cap_nhat`.",
    `Dựng lúc: ${new Date().toISOString()}`,
    "",
    "| ghi chú | cap_nhat | đường dẫn | ngày | commit |",
    "|---|---|---|---|---|",
  ];
  for (const r of rows) {
    lines.push(`| \`${r.note}\` | ${r.cap_nhat} | \`${r.path}\` | ${r.date} | ${r.commit} |`);
  }
  if (!rows.length) lines.push("| _(không có)_ | - | - | - | - |");
  return lines.join("\n") + "\n";
}

function cmdStale(root, argv) {
  if (!isGitRepo(root)) {
    console.error(`stale: ${root} không phải repo git.`);
    return 2;
  }
  const outArg = takeFlag(argv, "--out");
  const asJson = argv.includes("--json");
  const rows = findStale(root);
  if (outArg) {
    const out = path.resolve(process.cwd(), outArg);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, renderStaleTable(rows));
    if (!asJson) {
      const n = uniq(rows.map((r) => r.note)).length;
      console.log(`stale: ${n} ghi chú cũ → ${out}`);
    }
  }
  if (asJson) {
    process.stdout.write(JSON.stringify(rows, null, 2) + "\n");
    return 0;
  }
  if (!outArg) {
    const n = uniq(rows.map((r) => r.note)).length;
    console.log(`stale: ${n} ghi chú cũ (${rows.length} cặp ghi chú/đường dẫn)`);
    for (const r of rows) console.log(`  - ${r.note} · ${r.path} · ${r.date}`);
  }
  return 0;
}

// ---------- main ----------

function main() {
  const argv = process.argv.slice(2);
  const root = takeRoot(argv);
  const cmd = argv.shift();
  switch (cmd) {
    case "check":
      return cmdCheck(root, argv);
    case "graph-due":
      return cmdGraphDue(root, argv);
    case "stale":
      return cmdStale(root, argv);
    default:
      console.error("usage: map-gate.mjs check [--since ISO] [--json] | graph-due [--log f] | stale [--out f] [--json]");
      console.error("       cờ chung: --root <dir>");
      return 2;
  }
}

function isMain() {
  try {
    const self = fs.realpathSync(fileURLToPath(import.meta.url));
    const arg = process.argv[1] ? fs.realpathSync(path.resolve(process.argv[1])) : "";
    return arg === self;
  } catch {
    return false;
  }
}

if (isMain()) {
  process.exit(main());
}
