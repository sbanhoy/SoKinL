#!/usr/bin/env node
// tools/brain/ecc-index.mjs — chỉ mục kho ký ức ECC (khu 7 của chuẩn harness).
//
// Kho bài học ở `.ecc/memory/project/lessons/*.md` (gitignored, ghi bằng tools/brain/ecc.sh).
// Chỉ mục là `.ecc/memory/INDEX.md`: mỗi bài một dòng, đầu phiên đọc một lần là biết có gì,
// khỏi `search` mò. Sinh lại được nhiều lần, không nhân đôi dòng.
//
// Lệnh:
//   node tools/brain/ecc-index.mjs [--root <thư-mục-kho>] [--json]
//
// Mặc định kho là `$WS/.ecc/memory`. Không gọi mạng, không đọc bí mật.
// Chỉ module có sẵn của Node.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS_ROOT = path.resolve(HERE, "..", "..");
const MAC_DINH = path.join(WS_ROOT, ".ecc", "memory");

// Đọc frontmatter YAML dạng phẳng (khoá: giá trị), đủ cho file ECC sinh ra.
function readFrontmatter(raw) {
  if (!raw.startsWith("---")) return null;
  const end = raw.indexOf("\n---", 3);
  if (end < 0) return null;
  const head = raw.slice(3, end);
  const out = {};
  for (const line of head.split("\n")) {
    const m = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
    out[m[1]] = v;
  }
  return out;
}

function parseTags(raw) {
  if (!raw) return [];
  // tags: ["a","b"] hoặc tags: [a, b] hoặc để trống
  const inner = raw.replace(/^\s*\[/, "").replace(/\]\s*$/, "").trim();
  if (!inner) return [];
  return inner
    .split(",")
    .map((t) => t.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
}

export function buildIndex(rootDir = MAC_DINH) {
  const dir = path.join(rootDir, "project", "lessons");
  let names = [];
  try {
    names = fs.readdirSync(dir).filter((n) => n.endsWith(".md") && !n.startsWith("."));
  } catch {
    return [];
  }
  const rows = [];
  for (const name of names) {
    let raw;
    try {
      raw = fs.readFileSync(path.join(dir, name), "utf8");
    } catch {
      continue;
    }
    const fm = readFrontmatter(raw);
    if (!fm || !fm.id) continue;
    rows.push({
      id: fm.id,
      title: fm.title || "(không tiêu đề)",
      kind: fm.kind || "lesson",
      tags: parseTags(fm.tags),
      file: name,
    });
  }
  // Sắp theo id: id mang mốc thời gian nên thứ tự ổn định giữa các lần chạy.
  rows.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return rows;
}

export function renderIndex(rows) {
  const esc = (s) => String(s).replace(/\|/g, "\\|").trim();
  const lines = [
    "# Chỉ mục kho ký ức (khu 7)",
    "",
    `Máy sinh bởi \`tools/brain/ecc-index.mjs\`. Không sửa tay; \`${rows.length} bài\`.`,
    "",
    "| id | tiêu đề | loại | tag |",
    "|---|---|---|---|",
  ];
  for (const r of rows) {
    lines.push(`| ${esc(r.id)} | ${esc(r.title)} | ${esc(r.kind)} | ${esc(r.tags.join(", "))} |`);
  }
  lines.push("");
  lines.push("Đọc chi tiết: `bash tools/brain/ecc.sh memory read <id>` · tìm: `... memory search \"<từ khoá>\"`");
  lines.push("");
  return lines.join("\n");
}

export function writeIndex(rootDir = MAC_DINH) {
  const rows = buildIndex(rootDir);
  const file = path.join(rootDir, "INDEX.md");
  fs.mkdirSync(rootDir, { recursive: true });
  fs.writeFileSync(file, renderIndex(rows), "utf8");
  return file;
}

function main(argv) {
  let root = MAC_DINH;
  let json = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--root") root = path.resolve(argv[++i] || ".");
    else if (argv[i] === "--json") json = true;
    else if (argv[i] === "-h" || argv[i] === "--help") {
      console.log("node tools/brain/ecc-index.mjs [--root <thư-mục-kho>] [--json]");
      return 0;
    }
  }
  const file = writeIndex(root);
  const rows = buildIndex(root);
  if (json) {
    console.log(JSON.stringify({ file, count: rows.length, rows }, null, 1));
  } else {
    console.log(`ecc-index: ${rows.length} bài → ${file}`);
  }
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)));
}
