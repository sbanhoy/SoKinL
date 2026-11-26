#!/usr/bin/env node
// tools/night/brief.mjs [--date YYYY-MM-DD] [--out <file>]
// Báo cáo sáng cho anh Long: việc chạy 24h, QC đỏ, sức khoẻ studio, đĩa, LaunchAgent, CI, việc chờ duyệt.
// Không gọi LLM, không gửi Telegram, không in bí mật.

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
} from "../brain/sections.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "../..");
const MAX_LINES = 60;

function parseArgs(argv) {
  const out = { date: null, out: null };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--date") out.date = argv[++i] ?? null;
    else if (a === "--out") out.out = argv[++i] ?? null;
    else if (a === "-h" || a === "--help") {
      console.log("usage: brief.mjs [--date YYYY-MM-DD] [--out <file>]");
      process.exit(0);
    } else {
      console.error(`brief: tham số lạ: ${a}`);
      process.exit(2);
    }
  }
  return out;
}

async function main() {
  const args = parseArgs(process.argv);
  const now = new Date();
  const dateLabel = args.date && /^\d{4}-\d{2}-\d{2}$/.test(args.date) ? args.date : localDate(now);
  const outFile = args.out
    ? path.resolve(ROOT, args.out)
    : path.join(ROOT, ".agents/reports", `brief-${dateLabel}.md`);

  const body = [];
  body.push(`# Báo cáo sáng ${dateLabel}`);
  body.push(
    `Sinh lúc ${localDate(now)} ${fmtTime(now)} · không gọi LLM, không gửi Telegram · nguồn: run-ledger, QC.json, /api/health, .studio/jobs, df, launchctl, tmp/ci.`,
  );
  body.push("");
  body.push(...sectionLedger({ root: ROOT, now }));
  body.push("");
  body.push(...sectionQcRed({ root: ROOT, now }));
  body.push("");
  body.push(...(await sectionHealth({ root: ROOT, now })));
  body.push("");
  body.push(...sectionDisk({ root: ROOT, now }));
  body.push("");
  body.push(...sectionLaunchAgents({ root: ROOT, now }));
  body.push("");
  body.push(...sectionCi({ root: ROOT, now }));
  body.push("");
  body.push(...sectionApproval({ root: ROOT, now }));

  const content = body.slice(0, MAX_LINES).join("\n") + "\n";
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, content);
  const rel = path.relative(ROOT, outFile);
  console.log(`brief: ${rel} (${content.split("\n").length - 1} dòng, trần ${MAX_LINES})`);
}

main().catch((err) => {
  console.error(`brief: lỗi ${err.message}`);
  process.exit(1);
});
