#!/usr/bin/env node
// tools/brain/now.mjs [--root <dir>] [--out <file>] [--no-net]
// Sinh NOW.md — "não chung" cho mọi vai: trạng thái hiện tại, trần cứng 40 dòng.
// Chỉ đọc; chỉ ghi đúng file --out. Không gọi LLM, không gửi Telegram, không in bí mật.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  localDate,
  fmtTime,
  sectionLedger,
  sectionQcRed,
  sectionHealth,
  sectionDisk,
  sectionLaunchAgents,
  sectionCi,
  sectionApproval,
} from "./sections.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, "../..");
const MAX_LINES = 40;
const CUT_LINE = "… (cắt bớt, xem brief)";

function usage() {
  console.log("usage: now.mjs [--root <dir>] [--out <file>] [--no-net]");
}

function parseArgs(argv) {
  const out = { root: null, out: null, net: true };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--root") out.root = argv[++i] ?? null;
    else if (a === "--out") out.out = argv[++i] ?? null;
    else if (a === "--no-net") out.net = false;
    else if (a === "-h" || a === "--help") {
      usage();
      process.exit(0);
    } else {
      console.error(`now: tham số lạ: ${a}`);
      process.exit(2);
    }
  }
  return out;
}

function readText(file) {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

function lineStop(root) {
  return fs.existsSync(path.join(root, ".agents/STOP")) ? "STOP: có" : "STOP: không";
}

function lineBaton(root, now) {
  const file = path.join(root, ".agents/state/baton.json");
  if (!fs.existsSync(file)) return "Gậy: trống";
  const raw = readText(file);
  if (raw === null) return "Gậy: lỗi đọc baton.json";
  let baton;
  try {
    baton = JSON.parse(raw);
  } catch {
    return "Gậy: lỗi đọc baton.json";
  }
  if (!baton || typeof baton !== "object") return "Gậy: lỗi đọc baton.json";
  const holder = typeof baton.holder === "string" ? baton.holder.trim() : "";
  if (!holder) return "Gậy: trống";
  const until = Date.parse(String(baton.until ?? ""));
  if (Number.isNaN(until) || until <= now.getTime()) return "Gậy: trống";
  return `Gậy: ${holder} tới ${fmtTime(new Date(until))}`;
}

function readMocIds(root) {
  const file = path.join(root, "map/kenh/lo-trinh.md");
  const text = readText(file);
  if (text === null) return null;
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => l.trim() === "## Mốc");
  if (start < 0) return null;
  const ids = [];
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith("## ")) break;
    if (!line.startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1);
    if (cells.length === 0) continue;
    const first = String(cells[0] ?? "").replace(/`/g, "").trim();
    if (!first || first === "ID") continue;
    if (!/^[A-Z][A-Z0-9-]*$/.test(first)) continue;
    ids.push(first);
  }
  return ids;
}

function lineMoc(root) {
  const ids = readMocIds(root);
  if (!ids || ids.length === 0) return "Mốc: (không đọc được map/kenh/lo-trinh.md)";
  return `Mốc: ${ids.join(" ")}`;
}

function lineQueue(root) {
  let count = 0;
  try {
    count = fs
      .readdirSync(path.join(root, ".agents/night-queue"), { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith(".md") && e.name !== "README.md" && !/^[._]/.test(e.name)).length;
  } catch {
    count = 0;
  }
  return `Hàng đợi: ${count} task chờ`;
}

function lineBrainOff(root) {
  return fs.existsSync(path.join(root, ".agents/BRAIN_OFF")) ? "BRAIN_OFF: có" : "BRAIN_OFF: không";
}

function sectionOpenAssets(root, maxItems = 5) {
  let raw = "";
  try {
    raw = fs.readFileSync(path.join(root, ".agents/state/tai-nguyen-mo.md"), "utf8");
  } catch {
    return [];
  }
  const items = raw
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("- "))
    .slice(0, maxItems);
  return items.length ? ["## 8. Tài nguyên mở (đã xong, chưa dùng hết)", ...items] : [];
}

async function buildNow({ root, now, net }) {
  const body = [];
  body.push(`# NOW ${localDate(now)} ${fmtTime(now)}`);
  body.push(lineStop(root));
  body.push(lineBaton(root, now));
  body.push(lineMoc(root));
  body.push(lineQueue(root));
  body.push(lineBrainOff(root));

  body.push(...sectionLedger({ root, now, maxItems: 4 }));
  body.push(...sectionQcRed({ root, now, maxItems: 3 }));
  body.push(...sectionApproval({ root, now, maxItems: 4 }));
  body.push(...sectionDisk({ root, now }));
  body.push(...sectionLaunchAgents({ root, now, maxItems: 3 }));
  body.push(...(await sectionHealth({ root, now, net })));
  body.push(...sectionCi({ root, now, maxItems: 2 }));
  body.push(...sectionOpenAssets(root, 5));

  if (body.length > MAX_LINES) {
    const cut = body.slice(0, MAX_LINES - 1);
    cut.push(CUT_LINE);
    return cut;
  }
  return body;
}

async function main() {
  const args = parseArgs(process.argv);
  const root = args.root ? path.resolve(args.root) : DEFAULT_ROOT;
  const outFile = args.out ? path.resolve(root, args.out) : path.join(root, "NOW.md");

  let lines;
  try {
    lines = await buildNow({ root, now: new Date(), net: args.net });
  } catch {
    // Thiếu dữ liệu nào cũng exit 0: vẫn ra một NOW.md tối thiểu.
    lines = [`# NOW ${localDate()} ${fmtTime(new Date())}`, lineStop(root), "Gậy: trống"];
  }
  const content = lines.join("\n") + "\n";
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, content, "utf8");
  const n = lines.length;
  console.log(`now: ${outFile} (${n} dòng, trần ${MAX_LINES})`);
}

main().catch((err) => {
  console.error(`now: lỗi ${err.message}`);
  process.exit(1);
});
