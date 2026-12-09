#!/usr/bin/env node
// P18 — ghi số token của một run vào .agents/state/token-usage.csv.
// P3.5 (27/11) — thêm cột model + num_turns (số bước) và file <runDir>/token-nguon.json.
// Nguồn: ~/.dsh/storages/session_projcache/sessions/session-<uuid>.json
// Chỉ đọc identity.cwd, identity.createdAt, tokenUsage (totals + last.step),
// modelSelection.val.lastUsed.model và contextBreakdown.val. KHÔNG đọc nội dung tin nhắn.
//
// ĐỊNH NGHĨA total_tokens = uncached + output + cache_read (không tính thinking, cache_write).
// (Bản 24/11 giữ nguyên cách tính này; P3.5 chỉ thêm số đo, không đổi định nghĩa.)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HEADER = 'timestamp,run_id,task,status,model,conversation_id,input_tokens,output_tokens,thinking_tokens,cache_read_tokens,total_tokens,duration_seconds,num_turns,exit_code';
const USAGE = 'Dùng: node tools/night/token-log.mjs <runDir> [--sessions <dir>] [--out <csv>] [--cwd <path>] [--dsh-home <dir>] [--chi-nguon]';
const CACH_UOC_TINH = 'ceil(bytes/3.5) mỗi bước × số bước';
function parseArgs(argv) {
  const o = {
    runDir: '',
    sessions: '',
    out: '.agents/state/token-usage.csv',
    cwd: process.cwd(),
    dshHome: path.join(os.homedir(), '.dsh'),
    chiNguon: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--sessions') o.sessions = argv[++i];
    else if (a === '--out') o.out = argv[++i];
    else if (a === '--cwd') o.cwd = argv[++i];
    else if (a === '--dsh-home') o.dshHome = argv[++i];
    else if (a === '--chi-nguon') o.chiNguon = true;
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
    if (!best || dist < best.dist) best = { name, rec, dist };
  }
  return best;
}

const num = (v) => (Number.isFinite(Number(v)) ? String(Number(v)) : '');
const intOrNull = (v) => (Number.isInteger(v) ? v : null);
const ceilToken = (bytes) => Math.ceil(bytes / 3.5);
const round4 = (x) => Math.round(x * 10000) / 10000;

function fileBytes(p) {
  try {
    const st = fs.statSync(p);
    return st.isFile() ? st.size : null;
  } catch {
    return null;
  }
}

// File luật nạp lại mỗi bước LLM (bỏ file không có).
function ruleFiles(cwd, dshHome) {
  const cand = [
    path.join(cwd, 'AGENTS.md'),
    path.join(cwd, 'AGENTS.local.md'),
    path.join(cwd, '.agents/WORKER.md'),
    path.join(cwd, '.agents/PROTOCOL.md'),
    path.join(dshHome, 'AGENTS.md'),
  ];
  const out = [];
  for (const p of cand) {
    const bytes = fileBytes(p);
    if (bytes !== null) out.push({ path: p, bytes });
  }
  return out;
}

function buildNguon(runId, rec, cwd, dshHome) {
  const rows = rec?.record?.rows || {};
  const t = rows?.tokenUsage?.val?.totals || {};
  const uncached = Number(t.uncachedInputTokens) || 0;
  const output = Number(t.outputTokens) || 0;
  const cacheRead = Number(t.cacheReadTokens) || 0;
  const total = uncached + output + cacheRead;

  const model = typeof rows?.modelSelection?.val?.lastUsed?.model === 'string'
    ? rows.modelSelection.val.lastUsed.model
    : '';
  const buoc = intOrNull(rows?.tokenUsage?.val?.last?.step);

  const cb = rows?.contextBreakdown?.val;
  let nguCanhCuoi = null;
  if (cb && typeof cb === 'object') {
    const b = cb.breakdown && typeof cb.breakdown === 'object' ? cb.breakdown : {};
    const pick = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
    nguCanhCuoi = {
      system: pick(b.systemTokens),
      tools: pick(b.toolsTokens),
      messages: pick(b.messageTokens),
      surface: pick(cb.surfaceTokens),
    };
  }

  const files = ruleFiles(cwd, dshHome);
  const luatBytes = files.reduce((s, f) => s + f.bytes, 0);
  const luatMoiBuoc = ceilToken(luatBytes);
  const taskBytes = fileBytes(path.join(cwd, '.agents/tasks', `${runId}.md`));
  const taskMoiBuoc = taskBytes === null ? 0 : ceilToken(taskBytes);
  const luatTong = buoc ? luatMoiBuoc * buoc : 0;
  const taskTong = buoc ? taskMoiBuoc * buoc : 0;

  return {
    run_id: runId,
    model,
    buoc: buoc ?? null,
    tong: { uncached, output, cache_read: cacheRead, total },
    ngu_canh_cuoi: nguCanhCuoi,
    uoc_tinh: {
      cach: CACH_UOC_TINH,
      luat_moi_buoc: luatMoiBuoc,
      task_moi_buoc: taskMoiBuoc,
      luat_tong: luatTong,
      task_tong: taskTong,
      ty_le_luat: total > 0 ? round4(luatTong / total) : 0,
      ty_le_task: total > 0 ? round4(taskTong / total) : 0,
    },
    file_luat: files,
  };
}

function writeNguon(runDir, data) {
  fs.writeFileSync(path.join(runDir, 'token-nguon.json'), JSON.stringify(data, null, 2) + '\n');
}

const args = parseArgs(process.argv.slice(2));
if (!args.runDir || args.sessions === undefined || args.out === undefined || args.cwd === undefined || args.dshHome === undefined) {
  console.log(USAGE);
  process.exit(2);
}
if (!args.sessions) args.sessions = path.join(args.dshHome, 'storages/session_projcache/sessions');

const runDir = args.runDir;
const runId = path.basename(path.resolve(runDir));
const exitFile = path.join(runDir, 'exit');
if (!fs.existsSync(exitFile)) {
  console.log(`token-log: ${runId} chưa xong (không có exit)`);
  process.exit(3);
}

const outFile = args.out;
let lines = null;
let oldRow = null;
if (!args.chiNguon && fs.existsSync(outFile)) {
  const text = fs.readFileSync(outFile, 'utf8');
  if (text.trim()) lines = text.split(/\r?\n/).filter((l) => l.length > 0);
}
if (lines) {
  oldRow = lines.find((l) => l.split(',')[1] === runId) || null;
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

if (args.chiNguon) {
  if (!session) {
    console.log(`token-log: ${runId} không thấy phiên`);
    process.exit(3);
  }
  writeNguon(runDir, buildNguon(runId, session.rec, args.cwd, args.dshHome));
  console.log(`token-log: ${runId} token-nguon.json (chi-nguon)`);
  process.exit(0);
}

if (oldRow) {
  // Dòng CSV đã có nhưng vẫn bù token-nguon.json (hợp đồng P3.5 mục 4).
  if (session) writeNguon(runDir, buildNguon(runId, session.rec, args.cwd, args.dshHome));
  console.log(`token-log: ${runId} ${oldRow.split(',')[10] || 'không thấy phiên'}`);
  process.exit(0);
}

let row;
let summary;
if (session) {
  const t = session.rec?.record?.rows?.tokenUsage?.val?.totals || {};
  const rows = session.rec?.record?.rows || {};
  const input = num(t.uncachedInputTokens);
  const output = num(t.outputTokens);
  const cacheRead = num(t.cacheReadTokens);
  const total = String(
    [t.uncachedInputTokens, t.outputTokens, t.cacheReadTokens].reduce((s, v) => s + (Number(v) || 0), 0),
  );
  const model = typeof rows?.modelSelection?.val?.lastUsed?.model === 'string'
    ? rows.modelSelection.val.lastUsed.model
    : '';
  const buoc = intOrNull(rows?.tokenUsage?.val?.last?.step);
  const conv = session.name.replace(/^session-/, '').replace(/\.json$/, '');
  row = [fmtTime(finished), runId, task, status, model, conv, input, output, '0', cacheRead, total, duration, buoc === null ? '' : String(buoc), exitCode];
  summary = total;
  writeNguon(runDir, buildNguon(runId, session.rec, args.cwd, args.dshHome));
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
