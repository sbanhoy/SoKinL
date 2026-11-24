#!/usr/bin/env node
// Dựng .agents/state/run-ledger.csv từ chính các thư mục trong .agents/runs.
// Chỉ đọc: started, finished, exit, RESULT.json, QC.json. Không đọc log/prompt.
import fs from 'node:fs';
import path from 'node:path';

const HEADER = ['id', 'started', 'finished', 'sec', 'exit', 'result_status', 'qc_pass', 'qc_total', 'note'];

function die(msg) {
  console.error(`ledger-sync: ${msg}`);
  process.exit(2);
}

function parseArgs(argv) {
  const opts = { runs: '.agents/runs', out: '.agents/state/run-ledger.csv' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const eq = a.indexOf('=');
    const key = eq > -1 ? a.slice(0, eq) : a;
    const inline = eq > -1 ? a.slice(eq + 1) : null;
    if (key === '--runs' || key === '--out') {
      const val = inline !== null ? inline : argv[++i];
      if (!val) die(`thiếu giá trị cho ${key}`);
      opts[key.slice(2)] = val;
    } else if (a === '-h' || a === '--help') {
      console.log('usage: node tools/night/ledger-sync.mjs [--runs <dir>] [--out <file>]');
      process.exit(0);
    } else {
      die(`tham số lạ: ${a}`);
    }
  }
  return opts;
}

function parseCsv(text) {
  const rows = [];
  let row = [], rawRow = [], field = '', quoted = false;
  let rowStart = 0, fieldStart = 0;
  const pushField = (end) => {
    row.push(field);
    rawRow.push(text.slice(fieldStart, end));
    field = '';
    fieldStart = end + 1;
  };
  const pushRow = (end) => {
    rows.push({ fields: row, rawFields: rawRow, raw: text.slice(rowStart, end).replace(/\r$/, '') });
    row = []; rawRow = [];
    rowStart = end + 1; fieldStart = end + 1;
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else { quoted = false; }
      } else field += c;
    } else if (c === '"') {
      if (field === '') fieldStart = i;
      quoted = true;
    } else if (c === ',') pushField(i);
    else if (c === '\n') { pushField(i); pushRow(i); }
    else if (c === '\r') { /* bỏ CR */ }
    else field += c;
  }
  if (field !== '' || row.length) { pushField(text.length); pushRow(text.length); }
  return rows.filter((r) => r.fields.length > 1 || r.fields[0] !== '');
}

function csvField(v) {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const pad = (n) => String(n).padStart(2, '0');

function readText(file) {
  try { return fs.readFileSync(file, 'utf8'); } catch { return null; }
}

function readEpoch(dir, name) {
  const raw = readText(path.join(dir, name));
  if (raw == null) return null;
  const t = raw.trim();
  if (!/^\d+$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

function fmtTime(sec) {
  const d = new Date(sec * 1000);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function readResultStatus(dir, started, exit) {
  const raw = readText(path.join(dir, 'RESULT.json'));
  if (raw != null) {
    try {
      const j = JSON.parse(raw);
      if (j && typeof j.status === 'string') return j.status;
    } catch { /* rơi xuống dưới */ }
  }
  if (started !== '' && exit === '') return 'running';
  return 'missing';
}

function readQc(dir) {
  const raw = readText(path.join(dir, 'QC.json'));
  if (raw == null) return { pass: '', total: '' };
  try {
    const j = JSON.parse(raw);
    const total = Number(j?.total);
    if (j == null || j.total == null || !Number.isFinite(total)) return { pass: '', total: '' };
    const failed = Number(j.failed);
    return { pass: String(total - (Number.isFinite(failed) ? failed : 0)), total: String(total) };
  } catch { return { pass: '', total: '' }; }
}

function readOld(file) {
  const raw = readText(file);
  const map = new Map();
  if (raw == null) return map;
  const rows = parseCsv(raw);
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i].fields;
    if (i === 0 && r[0] === 'id') continue;
    const id = r[0];
    if (!id) continue;
    if (!map.has(id)) {
      map.set(id, { id, noteRaw: rows[i].rawFields[8] ?? '', startedRaw: r[1] ?? '', line: rows[i].raw });
    }
  }
  return map;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const runsDir = path.resolve(opts.runs);
  const outFile = path.resolve(opts.out);
  let entries;
  try { entries = fs.readdirSync(runsDir, { withFileTypes: true }); } catch {
    die(`không đọc được thư mục runs: ${opts.runs}`);
  }
  const ids = entries.filter((e) => e.isDirectory()).map((e) => e.name)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const old = readOld(outFile);
  const idSet = new Set(ids);
  const items = [];
  let fresh = 0, updated = 0;

  for (const id of ids) {
    const dir = path.join(runsDir, id);
    const s = readEpoch(dir, 'started');
    const f = readEpoch(dir, 'finished');
    const started = s == null ? '' : fmtTime(s);
    const finished = f == null ? '' : fmtTime(f);
    const sec = s != null && f != null ? String(f - s) : '';
    const exit = (readText(path.join(dir, 'exit')) ?? '').trim();
    const status = readResultStatus(dir, started, exit);
    const qc = readQc(dir);
    const prev = old.get(id);
    if (prev) updated++; else fresh++;
    const head = [id, started, finished, sec, exit, status, qc.pass, qc.total].map(csvField).join(',');
    items.push({ id, started, line: `${head},${prev ? prev.noteRaw : ''}` });
  }

  let keptCount = 0;
  for (const [id, rec] of old) {
    if (idSet.has(id)) continue;
    items.push({ id, started: rec.startedRaw, line: rec.line });
    keptCount++;
  }

  const cmpId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  items.sort((a, b) => {
    const A = a.started || '', B = b.started || '';
    if (A && B && A !== B) return A < B ? -1 : 1;
    if (A && !B) return -1;
    if (!A && B) return 1;
    return cmpId(a, b);
  });

  const body = [HEADER.join(','), ...items.map((it) => it.line)].join('\n') + '\n';
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const tmp = path.join(path.dirname(outFile), `.${path.basename(outFile)}.tmp-${process.pid}`);
  fs.writeFileSync(tmp, body, 'utf8');
  fs.renameSync(tmp, outFile);

  console.log(`ledger: ${items.length} dòng (mới ${fresh}, cập nhật ${updated}, giữ ${keptCount})`);
}

main();
