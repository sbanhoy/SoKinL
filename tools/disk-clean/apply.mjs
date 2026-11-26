#!/usr/bin/env node
// apply.mjs — helper xoá của disk-clean. Nhận report của disk-clean.sh và TỰ KIỂM LẠI từng dòng
// trước khi xoá; không tin report (report có thể bị sửa tay).
//
//   node tools/disk-clean/apply.mjs --root <dir> --report <file> --ledger <deleted.tsv> \
//        --min-age-days N --allowlist <file>
//
// Chỉ xoá FILE thường khi tất cả đúng: rel tương đối, không đoạn rỗng/./.., không thuộc vùng cấm,
// tên không chứa "master", khớp allowlist, lstat là file thường (không symlink), realpath của file
// đúng bằng realpath(root) + rel (cha không phải symlink), cũ hơn N ngày, và không tiến trình nào
// đang mở (lsof rỗng; không chạy được lsof thì bỏ qua file đó).
//
// In "DELETED <rel>" / "SKIP <rel> <lý do>"; riêng vùng cấm in "SKIP [vung-cam]" không kèm đường dẫn.
// Mỗi file đã xoá nối 1 dòng vào sổ: <ISO>\t<bytes>\t<rel>.
// Thoát 0 khi chạy xong (kể cả khi bỏ qua hết); 2 khi tham số/report sai.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const EXIT_USAGE = 2;

const FORBIDDEN_SUBSTR = [
  "/skills/minimal-talking-head/",
  "/sokinl-ai/",
  "/.agents/state/",
  "/history/",
  "/rm-bridge/",
  "/rm-snapshot/",
  "/.git/",
  "/data/company/",
  "/labs/vay-",
];

const WORK_INPUT_RE = /\/work\/[^/]+\/input\//;

function usage(msg) {
  if (msg) process.stderr.write(`lỗi: ${msg}\n`);
  process.stderr.write(
    "usage: node tools/disk-clean/apply.mjs --root <dir> --report <file> --ledger <file> --min-age-days N --allowlist <file>\n",
  );
  process.exit(EXIT_USAGE);
}

function parseArgs(argv) {
  const out = { root: "", report: "", ledger: "", minAgeDays: "", allowlist: "" };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const need = () => {
      if (i + 1 >= argv.length) usage(`${a} cần giá trị`);
      i += 1;
      return argv[i];
    };
    switch (a) {
      case "--root": out.root = need(); break;
      case "--report": out.report = need(); break;
      case "--ledger": out.ledger = need(); break;
      case "--min-age-days": out.minAgeDays = need(); break;
      case "--allowlist": out.allowlist = need(); break;
      case "-h":
      case "--help": usage(); break;
      default: usage(`tham số không hợp lệ: ${a}`);
    }
  }
  if (!out.root) usage("thiếu --root");
  if (!out.report) usage("thiếu --report");
  if (!out.ledger) usage("thiếu --ledger");
  if (!out.allowlist) usage("thiếu --allowlist");
  if (!/^\d+$/.test(out.minAgeDays)) usage("--min-age-days phải là số nguyên >= 0");
  return out;
}

// Mẫu allowlist: glob kiểu bash, chỉ "*" là ký tự đại diện và khớp cả "/".
// So với "/<rel>" giống disk-clean.sh.
function compileGlob(pat) {
  const body = pat
    .split("*")
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${body}$`);
}

function loadAllowlist(file) {
  const text = fs.readFileSync(file, "utf8");
  const pats = [];
  for (const raw of text.split("\n")) {
    if (!raw || raw.startsWith("#")) continue;
    pats.push(compileGlob(raw));
  }
  return pats;
}

function isForbiddenRel(rel) {
  const p = `/${rel}/`;
  if (FORBIDDEN_SUBSTR.some((s) => p.includes(s))) return true;
  return WORK_INPUT_RE.test(p);
}

function hasBadSegment(rel) {
  if (rel === "") return true;
  if (path.isAbsolute(rel)) return true;
  return rel.split("/").some((s) => s === "" || s === "." || s === "..");
}

function baseName(rel) {
  const i = rel.lastIndexOf("/");
  return i === -1 ? rel : rel.slice(i + 1);
}

function findLsof() {
  for (const cand of ["/usr/sbin/lsof", "/usr/bin/lsof"]) {
    try {
      if (fs.statSync(cand).isFile()) return cand;
    } catch {
      // thử đường khác
    }
  }
  const which = spawnSync("sh", ["-c", "command -v lsof"], { encoding: "utf8" });
  const p = (which.stdout || "").trim();
  return p || "";
}

// true = đang có tiến trình mở file; null = không chạy được lsof (bỏ qua file)
function isOpen(lsofBin, abs) {
  if (!lsofBin) return null;
  const r = spawnSync(lsofBin, ["-t", abs], { encoding: "utf8" });
  if (r.error) return null;
  if (r.status !== 0 && r.status !== 1) return null;
  return (r.stdout || "").trim() !== "";
}

function main() {
  const args = parseArgs(process.argv.slice(2));

  if (!fs.existsSync(args.root) || !fs.statSync(args.root).isDirectory()) {
    usage(`root không tồn tại hoặc không phải thư mục: ${args.root}`);
  }
  if (!fs.existsSync(args.report)) usage(`không thấy report: ${args.report}`);

  const rootReal = fs.realpathSync(args.root);
  const allowPats = loadAllowlist(args.allowlist);
  const lsofBin = findLsof();
  const minAgeMs = Number(args.minAgeDays) * 86400000;
  const now = Date.now();

  const lines = fs.readFileSync(args.report, "utf8").split("\n");
  const seen = new Set();
  let deleted = 0;
  let deletedBytes = 0;
  let skipped = 0;
  const ledgerRows = [];

  const skip = (rel, reason) => {
    skipped += 1;
    process.stdout.write(`SKIP ${rel} ${reason}\n`);
  };

  for (const line of lines) {
    if (!line.startsWith("CANDIDATE\t")) continue;
    const parts = line.split("\t");
    if (parts.length !== 3) continue;
    const rel = parts[2];
    if (rel === "" || seen.has(rel)) continue;
    seen.add(rel);

    if (path.isAbsolute(rel)) { skip(rel, "duong-dan-tuyet-doi"); continue; }
    if (hasBadSegment(rel)) { skip(rel, "doan-duong-dan-khong-hop-le"); continue; }
    if (isForbiddenRel(rel)) {
      skipped += 1;
      process.stdout.write("SKIP [vung-cam]\n");
      continue;
    }
    if (baseName(rel).toLowerCase().includes("master")) { skip(rel, "ten-co-master"); continue; }

    const hay = `/${rel}`;
    if (!allowPats.some((re) => re.test(hay))) { skip(rel, "ngoai-allowlist"); continue; }

    const abs = path.join(rootReal, rel);
    let st;
    try {
      st = fs.lstatSync(abs);
    } catch {
      skip(rel, "khong-thay-file");
      continue;
    }
    if (st.isSymbolicLink()) { skip(rel, "la-symlink"); continue; }
    if (!st.isFile()) { skip(rel, "khong-phai-file-thuong"); continue; }

    let real;
    try {
      real = fs.realpathSync(abs);
    } catch {
      skip(rel, "khong-doc-duoc-realpath");
      continue;
    }
    if (real !== abs) { skip(rel, "realpath-lech-khoi-root"); continue; }

    if (now - st.mtimeMs <= minAgeMs) { skip(rel, "con-moi"); continue; }

    const opened = isOpen(lsofBin, abs);
    if (opened === null) { skip(rel, "khong-chay-duoc-lsof"); continue; }
    if (opened) { skip(rel, "dang-mo"); continue; }

    try {
      fs.unlinkSync(abs);
    } catch (err) {
      skip(rel, `loi-xoa(${err && err.code ? err.code : "unknown"})`);
      continue;
    }
    deleted += 1;
    deletedBytes += st.size;
    process.stdout.write(`DELETED ${rel}\n`);
    ledgerRows.push(`${new Date().toISOString()}\t${st.size}\t${rel}\n`);
  }

  if (ledgerRows.length > 0) {
    fs.mkdirSync(path.dirname(args.ledger), { recursive: true });
    fs.appendFileSync(args.ledger, ledgerRows.join(""));
  }

  process.stdout.write(`APPLY: xoá ${deleted} file, ${deletedBytes} byte, bỏ qua ${skipped}\n`);
  process.exit(0);
}

main();
