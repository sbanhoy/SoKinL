#!/usr/bin/env node
// P18 — ghi số token của một run vào .agents/state/token-usage.csv.
// Nguồn: ~/.dsh/storages/session_projcache/sessions/session-<uuid>.json
// Chỉ đọc identity.cwd, identity.createdAt và tokenUsage.totals.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HEADER = 'timestamp,run_id,task,status,model,conversation_id,input_tokens,output_tokens,thinking_tokens,cache_read_tokens,total_tokens,duration_seconds,num_turns,exit_code';
const USAGE = 'Dùng: node tools/night/token-log.mjs <runDir> [--sessions <dir>] [--out <csv>] [--cwd <path>]';
function parseArgs(argv) {
  const o = {
    runDir: '',
    sessions: path.join(os.homedir(), '.dsh/storages/session_projcache/sessions'),
    out: '.agents/state/token-usage.csv',
    cwd: process.cwd(),
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--sessions') o.sessions = argv[++i];
    else if (a === '--out') o.out = argv[++i];
    else if (a === '--cwd') o.cwd = argv[++i];
    else if (!a.startsWith('--') && !o.runDir) o.runDir = a;
  }
  return o;
}

const pad = (n) => String(n).padStart(2, '0');

function fmtTime(sec) {
  const d = new Date(sec * 1000);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
function readEpoch(file) {
  const t = Number(fs.readFileSync(file, 'utf8').trim());
  if (!Number.isFinite(t)) throw new Error(`epoch không hợp lệ: ${file}`);
  return t;
}

function readStatus(runDir) {
  try {
    const s = JSON.parse(fs.readFileSync(path.join(runDir, 'RESULT.json'), 'utf8'))?.status;
    return typeof s === 'string' && s ? s : 'missing';
  } catch {
    return 'missing';
  }
}

function findSession(dir, cwd, started, finished) {
  let names;
  try {
    names = fs.readdirSync(dir);
  } catch {
    return null;
  }
  const lo = started * 1000 - 1000;
  const hi = finished * 1000 + 2000;
  let best = null;
  for (const name of names) {
    if (!name.endsWith('.json')) continue;
    let rec;
    try {
      rec = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
    } catch {
      continue;
    }
    const id = rec?.record?.identity;
    const totals = rec?.record?.rows?.tokenUsage?.val?.totals;
    if (!id || !totals || typeof id.cwd !== 'string' || !Number.isFinite(id.createdAt)) continue;
    if (id.cwd !== cwd || id.createdAt < lo || id.createdAt > hi) continue;
    const dist = Math.abs(id.createdAt - started * 1000);
    if (!best || dist < best.dist) best = { name, totals, dist };
  }
  return best;
}

const args = parseArgs(process.argv.slice(2));
if (!args.runDir || args.sessions === undefined || args.out === undefined || args.cwd === undefined) {
  console.log(USAGE);
  process.exit(2);
}

const runDir = args.runDir;
const runId = path.basename(path.resolve(runDir));
const exitFile = path.join(runDir, 'exit');
if (!fs.existsSync(exitFile)) {
  console.log(`token-log: ${runId} chưa xong (không có exit)`);
  process.exit(3);
}

const outFile = args.out;
let lines = null;
if (fs.existsSync(outFile)) {
  const text = fs.readFileSync(outFile, 'utf8');
  if (text.trim()) lines = text.split(/\r?\n/).filter((l) => l.length > 0);
}
if (lines) {
  const old = lines.find((l) => l.split(',')[1] === runId);
  if (old) {
    console.log(`token-log: ${runId} ${old.split(',')[10] || 'không thấy phiên'}`);
    process.exit(0);
  }
}

let started, finished, exitCode;
try {
  started = readEpoch(path.join(runDir, 'started'));
  finished = readEpoch(path.join(runDir, 'finished'));
  exitCode = fs.readFileSync(exitFile, 'utf8').trim();
} catch (e) {
  console.error(`token-log: lỗi đọc run ${runId}: ${e.message}`);
  process.exit(4);
}

const status = readStatus(runDir);
const task = `.agents/tasks/${runId}.md`;
const duration = String(Math.round(finished - started));
const session = findSession(args.sessions, args.cwd, started, finished);

let row;
let summary;
if (session) {
  const t = session.totals;
  const num = (v) => (Number.isFinite(Number(v)) ? String(Number(v)) : '');
  const input = num(t.uncachedInputTokens);
  const output = num(t.outputTokens);
  const cacheRead = num(t.cacheReadTokens);
  const total = String(
    [t.uncachedInputTokens, t.outputTokens, t.cacheReadTokens].reduce((s, v) => s + (Number(v) || 0), 0),
  );
  const conv = session.name.replace(/^session-/, '').replace(/\.json$/, '');
  row = [fmtTime(finished), runId, task, status, '', conv, input, output, '0', cacheRead, total, duration, '', exitCode];
  summary = total;
} else {
  row = [fmtTime(finished), runId, task, status, '', '', '', '', '', '', '', duration, '', exitCode];
  summary = 'không thấy phiên';
}

let chunk = '';
if (!lines) {
  chunk += HEADER + '\n';
} else {
  const raw = fs.readFileSync(outFile, 'utf8');
  if (!raw.endsWith('\n')) chunk += '\n';
}
chunk += row.join(',') + '\n';
fs.appendFileSync(outFile, chunk);

console.log(`token-log: ${runId} ${summary}`);
