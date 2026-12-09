#!/usr/bin/env node
// tools/night/gate-lock.mjs — chụp/so hash các file bộ kiểm, để phát hiện worker sửa bộ kiểm.
// Dùng: snapshot [--root <dir>] --out <file>
//       verify   [--root <dir>] --lock <file>
// Exit: 0 thành công/khớp · 1 lệch · 2 dùng sai hoặc không đọc được lock.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WATCH = ["tools/night/checks", "tools/studio-ci/checks", "tools/kit-gate"];
const SKIP = new Set(["node_modules", ".DS_Store"]);

const USAGE = [
  "usage: gate-lock.mjs snapshot [--root <dir>] --out <file>",
  "       gate-lock.mjs verify   [--root <dir>] --lock <file>",
].join("\n");

function workspaceRoot() {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
}

function parseArgs(argv) {
  const cmd = argv[0];
  if (cmd !== "snapshot" && cmd !== "verify") return null;
  const opts = { cmd, root: workspaceRoot(), out: null, lock: null };
  for (let i = 1; i < argv.length; i += 1) {
    const flag = argv[i];
    const value = argv[i + 1];
    if (flag !== "--root" && flag !== "--out" && flag !== "--lock") return null;
    if (!value || value.startsWith("--")) return null;
    if (flag === "--root") opts.root = path.resolve(value);
    if (flag === "--out") opts.out = path.resolve(value);
    if (flag === "--lock") opts.lock = path.resolve(value);
    i += 1;
  }
  return opts;
}

function hashFile(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function walk(root, relDir, files) {
  let entries;
  try {
    entries = fs.readdirSync(path.join(root, relDir), { withFileTypes: true });
  } catch (err) {
    if (err.code === "ENOENT") return;
    throw err;
  }
  entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    if (SKIP.has(entry.name)) continue;
    const rel = `${relDir}/${entry.name}`;
    if (entry.isDirectory()) walk(root, rel, files);
    else if (entry.isFile()) files[rel] = hashFile(path.join(root, rel));
  }
}

function snapshotFiles(root) {
  const files = {};
  for (const dir of WATCH) walk(root, dir, files);
  return files;
}

function writeSnapshot(root, out) {
  const files = snapshotFiles(root);
  const sorted = {};
  for (const key of Object.keys(files).sort()) sorted[key] = files[key];
  const doc = { createdAt: new Date().toISOString(), files: sorted };
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `${JSON.stringify(doc, null, 2)}\n`);
  console.log(`gate-lock: ghi ${Object.keys(sorted).length} file → ${out}`);
  return 0;
}

function verify(root, lockPath) {
  let lock;
  try {
    lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
  } catch (err) {
    console.error(`gate-lock: không đọc được lock ${lockPath}: ${err.message}`);
    return 2;
  }
  const locked = lock && typeof lock === "object" ? lock.files : null;
  if (!locked || typeof locked !== "object" || Array.isArray(locked)) {
    console.error(`gate-lock: lock ${lockPath} thiếu object "files"`);
    return 2;
  }
  const current = snapshotFiles(root);
  const paths = [...new Set([...Object.keys(locked), ...Object.keys(current)])].sort();
  const lines = [];
  for (const p of paths) {
    if (!(p in current)) lines.push(`MẤT ${p}`);
    else if (!(p in locked)) lines.push(`THÊM ${p}`);
    else if (locked[p] !== current[p]) lines.push(`SỬA ${p}`);
  }
  if (lines.length === 0) {
    console.log(`gate-lock: OK (${paths.length} file)`);
    return 0;
  }
  for (const line of lines) console.log(line);
  return 1;
}

function main(argv) {
  const args = parseArgs(argv);
  const target = args ? (args.cmd === "snapshot" ? args.out : args.lock) : null;
  const other = args ? (args.cmd === "snapshot" ? args.lock : args.out) : true;
  if (!target || other) {
    console.error(USAGE);
    return 2;
  }
  return args.cmd === "snapshot" ? writeSnapshot(args.root, args.out) : verify(args.root, args.lock);
}

process.exit(main(process.argv.slice(2)));
