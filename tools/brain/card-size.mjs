#!/usr/bin/env node
// tools/brain/card-size.mjs [--dir .agents/roles] [--max-bytes 8000] [--require a,b,c]
// Kiểm trần BYTE (UTF-8) của thẻ vai CARD.md. Chỉ đọc.
// Exit 0 = mọi thẻ qua, 1 = có FAIL, 2 = tham số sai.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "../..");
const DEFAULT_DIR = ".agents/roles";
const DEFAULT_MAX = 8000;
const DEFAULT_REQUIRE = ["truc-ca", "tho", "chi-huy", "team-nen", "fable"];

function usage() {
  console.log("usage: card-size.mjs [--dir .agents/roles] [--max-bytes 8000] [--require a,b,c]");
}

function parseArgs(argv) {
  const out = { dir: DEFAULT_DIR, maxBytes: DEFAULT_MAX, require: [...DEFAULT_REQUIRE] };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dir") {
      const v = argv[++i];
      if (!v) {
        console.error("card-size: --dir thiếu giá trị");
        process.exit(2);
      }
      out.dir = v;
    } else if (a === "--max-bytes") {
      const v = argv[++i];
      if (v === undefined || !/^\d+$/.test(String(v)) || Number(v) <= 0) {
        console.error(`card-size: --max-bytes không phải số nguyên dương: ${v ?? ""}`);
        process.exit(2);
      }
      out.maxBytes = Number(v);
    } else if (a === "--require") {
      const v = argv[++i];
      if (v === undefined) {
        console.error("card-size: --require thiếu giá trị");
        process.exit(2);
      }
      out.require = String(v)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (a === "-h" || a === "--help") {
      usage();
      process.exit(0);
    } else {
      console.error(`card-size: tham số lạ: ${a}`);
      process.exit(2);
    }
  }
  return out;
}

function byteSize(file) {
  try {
    return fs.statSync(file).size;
  } catch {
    return null;
  }
}

function subdirs(dir) {
  try {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith("."))
      .map((e) => e.name)
      .sort();
  } catch {
    return [];
  }
}

function main() {
  const args = parseArgs(process.argv);
  const baseDir = path.isAbsolute(args.dir) ? args.dir : path.resolve(ROOT, args.dir);

  const names = [];
  for (const n of args.require) if (!names.includes(n)) names.push(n);
  for (const n of subdirs(baseDir)) if (!names.includes(n)) names.push(n);

  const lines = [];
  let fail = false;
  for (const name of names) {
    const file = path.join(baseDir, name, "CARD.md");
    const bytes = byteSize(file);
    if (bytes === null) {
      if (args.require.includes(name)) {
        lines.push(`FAIL ${name} thiếu CARD.md`);
        fail = true;
      }
      // Thư mục con không có CARD.md và không nằm trong --require: bỏ qua.
      continue;
    }
    if (bytes > args.maxBytes) {
      lines.push(`FAIL ${name} ${bytes} > ${args.maxBytes}`);
      fail = true;
    } else {
      lines.push(`PASS ${name} ${bytes}`);
    }
  }
  lines.push(fail ? "KẾT LUẬN: FAIL" : "KẾT LUẬN: PASS");
  console.log(lines.join("\n"));
  process.exit(fail ? 1 : 0);
}

main();
