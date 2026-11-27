#!/usr/bin/env node
// P3.5 (27/11) — tổng hợp token theo nguồn từ các <runDir>/token-nguon.json.
// Đọc mọi <runs>/*/token-nguon.json có `finished` (epoch trong cùng thư mục run)
// >= 00:00 giờ máy của --since. Không mạng, không LLM.
// Dùng: node tools/night/token-nguon.mjs [--runs .agents/runs] [--since YYYY-MM-DD] [--json]
import fs from 'node:fs';
import path from 'node:path';

const USAGE = 'Dùng: node tools/night/token-nguon.mjs [--runs .agents/runs] [--since YYYY-MM-DD] [--json]';

function parseArgs(argv) {
  const o = { runs: '.agents/runs', since: '', json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--runs') o.runs = argv[++i];
    else if (a === '--since') o.since = argv[++i];
    else if (a === '--json') o.json = true;
  }
  return o;
}

// 00:00 giờ máy của ngày YYYY-MM-DD.
function localMidnight(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, 0, 0, 0);
  return Number.isFinite(d.getTime()) ? d.getTime() : null;
}

function defaultSince() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - 7);
  return d.getTime();
}

const numOr = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const round4 = (x) => Math.round(x * 10000) / 10000;
const pct1 = (x) => `${(x * 100).toFixed(1)}%`;

const args = parseArgs(process.argv.slice(2));
if (!args.runs) {
  console.log(USAGE);
  process.exit(2);
}
let sinceMs;
if (args.since) {
  sinceMs = localMidnight(args.since);
  if (sinceMs === null) {
    console.error(`token-nguon: --since phải là YYYY-MM-DD (nhận "${args.since}")`);
    process.exit(2);
  }
} else {
  sinceMs = defaultSince();
}

function readEpochFile(p) {
  try {
    const t = Number(fs.readFileSync(p, 'utf8').trim());
    return Number.isFinite(t) ? t : null;
  } catch {
    return null;
  }
}

function loadRuns(dir) {
  let names;
  try {
    names = fs.readdirSync(dir);
  } catch {
    return [];
  }
  const out = [];
  for (const name of names) {
    const runDir = path.join(dir, name);
    let st;
    try {
      st = fs.statSync(runDir);
    } catch {
      continue;
    }
    if (!st.isDirectory()) continue;
    const nguonFile = path.join(runDir, 'token-nguon.json');
    let j;
    try {
      j = JSON.parse(fs.readFileSync(nguonFile, 'utf8'));
    } catch {
      continue;
    }
    const finished = readEpochFile(path.join(runDir, 'finished'));
    if (finished === null) continue;
    if (finished * 1000 < sinceMs) continue;
    out.push({ ...j, run_id: typeof j.run_id === 'string' && j.run_id ? j.run_id : name, finished });
  }
  out.sort((a, b) => String(a.run_id).localeCompare(String(b.run_id)));
  return out;
}

const runs = loadRuns(args.runs);
const tong = { so_run: runs.length, total: 0, luat_tong: 0, task_tong: 0, uncached: 0, output: 0, cache_read: 0 };
for (const r of runs) {
  const t = r.tong || {};
  tong.uncached += numOr(t.uncached);
  tong.output += numOr(t.output);
  tong.cache_read += numOr(t.cache_read);
  tong.total += numOr(t.total);
  const u = r.uoc_tinh || {};
  tong.luat_tong += numOr(u.luat_tong);
  tong.task_tong += numOr(u.task_tong);
}
for (const r of runs) {
  r.ty_le_luat = numOr(r.tong?.total) > 0 ? round4(numOr(r.uoc_tinh?.luat_tong) / numOr(r.tong?.total)) : 0;
  r.ty_le_task = numOr(r.tong?.total) > 0 ? round4(numOr(r.uoc_tinh?.task_tong) / numOr(r.tong?.total)) : 0;
}
tong.ty_le_luat = tong.total > 0 ? round4(tong.luat_tong / tong.total) : 0;
tong.ty_le_task = tong.total > 0 ? round4(tong.task_tong / tong.total) : 0;

if (args.json) {
  console.log(JSON.stringify({ runs, tong }, null, 2));
  process.exit(0);
}

const so = (v) => (v === null || v === undefined || v === '' ? '-' : String(v));
const header = ['run_id', 'model', 'buoc', 'total', '% luật', '% task'];
const body = runs.map((r) => [
  String(r.run_id),
  so(r.model),
  so(r.buoc),
  String(numOr(r.tong?.total)),
  pct1(r.ty_le_luat),
  pct1(r.ty_le_task),
]);

const widths = header.map((h, i) => Math.max(h.length, ...body.map((b) => b[i].length)));
const fmtRow = (cols) => cols.map((c, i) => (i === cols.length - 1 ? c : c.padEnd(widths[i]))).join('  ');
console.log(fmtRow(header));
console.log(widths.map((w) => '-'.repeat(w)).join('  '));
for (const b of body) console.log(fmtRow(b));
console.log(
  `TỔNG: ${tong.so_run} run, total=${tong.total}, luật≈${tong.luat_tong} (${pct1(tong.ty_le_luat)}), task≈${tong.task_tong} (${pct1(tong.ty_le_task)})`,
);
process.exit(0);
