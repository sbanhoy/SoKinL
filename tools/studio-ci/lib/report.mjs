// report.mjs — đọc kết quả TSV các cổng, in bảng tổng và ghi JSON. Exit 1 nếu có FAIL.
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "./common.mjs";

const a = parseArgs();
const IN = a.in;
const OUT = a.json || "tmp/ci/ci-report.json";
const startedAt = a.started || new Date().toISOString();
if (!IN || !fs.existsSync(IN)) {
  console.error("report: thiếu --in <file.tsv>");
  process.exit(64);
}

const gates = fs
  .readFileSync(IN, "utf8")
  .split("\n")
  .filter(Boolean)
  .map((l) => {
    const [name, status, ms, ...rest] = l.split("\t");
    return { name, status, ms: Number(ms) || 0, detail: rest.join("\t").slice(0, 500) };
  });

const count = (s) => gates.filter((g) => g.status === s).length;
const summary = { pass: count("PASS"), warn: count("WARN"), fail: count("FAIL"), skip: count("SKIP") };
const totalMs = gates.reduce((s, g) => s + g.ms, 0);
const payload = {
  base: a.base || null,
  home: a.home || null,
  stage: a.stage || null,
  startedAt,
  finishedAt: new Date().toISOString(),
  totalMs,
  summary,
  gates,
};

const wName = Math.max(10, ...gates.map((g) => g.name.length));
const ms = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}s` : `${n}ms`);
console.log(`\n${"CỔNG".padEnd(wName)}  KẾT QUẢ  THỜI GIAN  GHI CHÚ`);
for (const g of gates) {
  console.log(`${g.name.padEnd(wName)}  ${g.status.padEnd(7)}  ${ms(g.ms).padStart(8)}  ${g.detail}`);
}
console.log(`\nTỔNG: PASS ${summary.pass} · WARN ${summary.warn} · FAIL ${summary.fail} · SKIP ${summary.skip} — ${(totalMs / 1000).toFixed(1)}s`);

if (OUT) {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(payload, null, 2) + "\n");
  console.log(`JSON ${OUT}`);
}
process.exit(summary.fail > 0 ? 1 : 0);
