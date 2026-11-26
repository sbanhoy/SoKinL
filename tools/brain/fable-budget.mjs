#!/usr/bin/env node
// fable-budget — ngân sách Fable: đọc sổ chi, tính đã chi theo quỹ/tháng/ngày (giờ VN UTC+7),
// chặn trước khi gọi (canSpend). Chỉ module có sẵn của Node: không SDK, không fetch, không đọc khoá.
// Task: .agents/tasks/p20-fable-so-chi-2711.md (P2.0 plan sokinl-tu-chay).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '..', '..');
export const DEFAULT_CONFIG = path.join(ROOT, 'tools', 'brain', 'fable.json');

const VN_OFFSET_MS = 7 * 60 * 60 * 1000; // giờ Việt Nam cố định, không theo múi giờ máy
const QUY = ['van_hanh', 'du_phong'];

const die = (msg, code = 2) => {
  console.error(`fable-budget: ${msg}`);
  process.exit(code);
};

// Làm tròn 6 chữ số thập phân (so sánh tiền dùng số đã làm tròn).
export const r6 = (n) => Math.round((Number(n) + Number.EPSILON) * 1e6) / 1e6;
// a vượt b thật sự (bằng nhau vẫn tính là không vượt).
const gt = (a, b) => r6(a) - r6(b) > 1e-9;

// Ngày/tháng theo giờ VN của một mốc thời gian.
export function vnParts(date = new Date()) {
  const d = new Date(date.getTime() + VN_OFFSET_MS);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  return {
    thang: `${y}-${String(m).padStart(2, '0')}`,
    ngay: `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
  };
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

export function loadConfig(file = DEFAULT_CONFIG) {
  let cfg;
  try {
    cfg = readJson(file);
  } catch (e) {
    throw new Error(`không đọc được cấu hình ${file}: ${e.message}`);
  }
  if (!cfg || typeof cfg !== 'object') throw new Error(`cấu hình ${file} không phải object`);
  const thieu = [];
  if (!cfg.gia || typeof cfg.gia !== 'object') thieu.push('gia.input', 'gia.output');
  else {
    if (typeof cfg.gia.input !== 'number') thieu.push('gia.input');
    if (typeof cfg.gia.output !== 'number') thieu.push('gia.output');
  }
  for (const k of ['van_hanh', 'du_phong', 'nguong', 'tran_ngay', 'tran_leo_thang_thang']) {
    if (typeof cfg[k] !== 'number' || !Number.isFinite(cfg[k])) thieu.push(k);
  }
  if (!cfg.viec || typeof cfg.viec !== 'object') thieu.push('viec');
  if (typeof cfg.so_chi !== 'string' || !cfg.so_chi) thieu.push('so_chi');
  if (thieu.length) throw new Error(`cấu hình thiếu khoá bắt buộc: ${thieu.join(', ')}`);
  return cfg;
}

export function readLedger(file) {
  const out = { entries: [], errors: [] };
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    if (e.code === 'ENOENT') return out; // sổ chưa có = chưa chi đồng nào
    throw e;
  }
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (!raw.trim()) continue;
    const soDong = i + 1; // đếm theo dòng vật lý của file
    let e;
    try {
      e = JSON.parse(raw);
    } catch {
      out.errors.push(`dòng ${soDong}: không phải JSON`);
      continue;
    }
    if (!e || typeof e !== 'object' || Array.isArray(e)) {
      out.errors.push(`dòng ${soDong}: không phải object JSON`);
      continue;
    }
    const at = typeof e.at === 'string' && e.at.trim() ? Date.parse(e.at) : NaN;
    const quySai = !QUY.includes(e.quy);
    const usdSai = typeof e.usd !== 'number' || !Number.isFinite(e.usd) || e.usd < 0;
    if (Number.isNaN(at)) out.errors.push(`dòng ${soDong}: at sai hoặc thiếu`);
    if (quySai) out.errors.push(`dòng ${soDong}: quy sai (cần van_hanh hoặc du_phong)`);
    if (usdSai) out.errors.push(`dòng ${soDong}: usd sai (cần số >= 0)`);
    if (Number.isNaN(at) || quySai || usdSai) continue;
    out.entries.push(e);
  }
  return out;
}

export function spent(entries, { now = new Date(), quy } = {}) {
  const { thang, ngay } = vnParts(now);
  let tongThang = 0;
  let tongNgay = 0;
  let leoThang = 0;
  for (const e of entries || []) {
    const p = vnParts(new Date(Date.parse(e.at)));
    if (p.thang !== thang) continue;
    if (e.viec === 'leo-thang') leoThang += 1; // đếm mọi quỹ
    if (quy && e.quy !== quy) continue;
    tongThang += e.usd;
    if (p.ngay === ngay) tongNgay += e.usd;
  }
  return { thang: r6(tongThang), ngay: r6(tongNgay), leo_thang_thang: leoThang };
}

export function worstCaseUsd(viec, { inputTokens, cfg = loadConfig() } = {}) {
  const v = cfg.viec?.[viec];
  if (!v) throw new Error(`việc lạ: ${viec}`);
  const vao = inputTokens ?? v.input_uoc;
  if (typeof vao !== 'number' || !Number.isFinite(vao) || vao < 0) {
    throw new Error(`inputTokens sai: ${inputTokens}`);
  }
  return r6((vao * cfg.gia.input) / 1e6 + (v.max_tokens * cfg.gia.output) / 1e6);
}

export function canSpend(worstCaseUsdValue, opts = {}) {
  const { quy = 'van_hanh', viec, now = new Date(), cfg = loadConfig(), ledgerFile } = opts;
  const file = ledgerFile || path.join(ROOT, cfg.so_chi);

  const base = (daChiThang, daChiNgay, tran) => ({
    da_chi_thang: r6(daChiThang),
    da_chi_ngay: r6(daChiNgay),
    con_lai_thang: r6(tran - r6(daChiThang)),
  });

  // 1. tham số tiền
  if (typeof worstCaseUsdValue !== 'number' || !Number.isFinite(worstCaseUsdValue) || !(worstCaseUsdValue > 0)) {
    return { ok: false, ly_do: 'tham-so-sai', da_chi_thang: 0, da_chi_ngay: 0, con_lai_thang: 0 };
  }
  // 2. quỹ
  if (!QUY.includes(quy)) {
    return { ok: false, ly_do: 'quy-la', da_chi_thang: 0, da_chi_ngay: 0, con_lai_thang: 0 };
  }
  const tran = cfg[quy];
  // 3. sổ hỏng thì chặn (fail-closed)
  const ledger = readLedger(file);
  if (ledger.errors.length) {
    return { ok: false, ly_do: 'so-chi-hong', da_chi_thang: 0, da_chi_ngay: 0, con_lai_thang: r6(tran) };
  }
  const tongQuy = spent(ledger.entries, { now, quy });
  const chiTiet = base(tongQuy.thang, tongQuy.ngay, tran);

  // 4. trần tháng của quỹ
  if (gt(r6(tongQuy.thang) + r6(worstCaseUsdValue), tran)) {
    return { ok: false, ly_do: 'vuot-tran-thang', ...chiTiet };
  }
  // 5. ngưỡng mềm 80% quỹ vận hành
  if (quy === 'van_hanh' && gt(r6(tongQuy.thang) + r6(worstCaseUsdValue), r6(cfg.nguong * cfg.van_hanh))) {
    return { ok: false, ly_do: 'cham-nguong', ...chiTiet };
  }
  // 6. trần ngày, chỉ quỹ vận hành
  if (quy === 'van_hanh' && gt(r6(tongQuy.ngay) + r6(worstCaseUsdValue), cfg.tran_ngay)) {
    return { ok: false, ly_do: 'vuot-tran-ngay', ...chiTiet };
  }
  // 7. trần leo thang trong tháng
  if (viec === 'leo-thang' && tongQuy.leo_thang_thang >= cfg.tran_leo_thang_thang) {
    return { ok: false, ly_do: 'vuot-tran-leo-thang', ...chiTiet };
  }
  // 8. được chi
  return { ok: true, ly_do: 'ok', ...chiTiet };
}

export function appendSpend(entry, { ledgerFile, cfg = loadConfig() } = {}) {
  if (!ledgerFile) throw new Error('thiếu ledgerFile');
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) throw new Error('entry không phải object');
  const at = typeof entry.at === 'string' ? Date.parse(entry.at) : NaN;
  if (Number.isNaN(at)) throw new Error('at sai hoặc thiếu (cần ISO 8601 có múi giờ)');
  if (!QUY.includes(entry.quy)) throw new Error(`quy sai: ${entry.quy}`);
  if (typeof entry.usd !== 'number' || !Number.isFinite(entry.usd) || entry.usd < 0) {
    throw new Error(`usd sai: ${entry.usd}`);
  }
  if (typeof entry.viec !== 'string' || !entry.viec.trim()) throw new Error('viec trống');

  const ghi = { ...entry };
  if (!ghi.model) ghi.model = cfg.model;
  fs.mkdirSync(path.dirname(path.resolve(ledgerFile)), { recursive: true });
  let prefix = '';
  try {
    const cu = fs.readFileSync(ledgerFile, 'utf8');
    if (cu.length && !cu.endsWith('\n')) prefix = '\n';
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  fs.appendFileSync(ledgerFile, `${prefix}${JSON.stringify(ghi)}\n`);
  return ghi;
}

// ---------- CLI ----------
function parseArgs(argv) {
  const opts = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--now' || a === '--ledger' || a === '--config' || a === '--quy' || a === '--viec') {
      const v = argv[++i];
      if (v === undefined) die(`thiếu giá trị cho ${a}`);
      opts[a.slice(2)] = v;
    } else if (a.startsWith('--') && a.includes('=')) {
      const k = a.slice(2, a.indexOf('='));
      const v = a.slice(a.indexOf('=') + 1);
      if (!['now', 'ledger', 'config', 'quy', 'viec'].includes(k)) die(`cờ lạ: --${k}`);
      opts[k] = v;
    } else if (a === '-h' || a === '--help') {
      console.log(
        'usage: node tools/brain/fable-budget.mjs status [--json] [--now <ISO>] [--ledger <file>] [--config <file>]\n' +
          '       node tools/brain/fable-budget.mjs check <usd> [--quy van_hanh|du_phong] [--viec <mã>] [--now <ISO>] [--ledger <file>] [--config <file>]',
      );
      process.exit(0);
    } else {
      opts._.push(a);
    }
  }
  return opts;
}

function runCli(argv) {
  const o = parseArgs(argv);
  const lenh = o._[0];
  if (!lenh) die('thiếu lệnh (status | check <usd>)');

  let cfg;
  try {
    cfg = loadConfig(o.config || DEFAULT_CONFIG);
  } catch (e) {
    die(e.message);
  }
  const ledgerFile = o.ledger || path.join(ROOT, cfg.so_chi);
  let now = new Date();
  if (o.now !== undefined) {
    const t = Date.parse(o.now);
    if (Number.isNaN(t)) die(`--now không phải mốc ISO: ${o.now}`);
    now = new Date(t);
  }
  const ky = vnParts(now);

  if (lenh === 'status') {
    const ledger = readLedger(ledgerFile);
    const vh = spent(ledger.entries, { now, quy: 'van_hanh' });
    const dp = spent(ledger.entries, { now, quy: 'du_phong' });
    const leo = spent(ledger.entries, { now });
    if (o.json) {
      const ra = {
        thang: ky.thang,
        ngay: ky.ngay,
        quy: {
          van_hanh: {
            tran: r6(cfg.van_hanh),
            da_chi_thang: r6(vh.thang),
            con_lai: r6(cfg.van_hanh - r6(vh.thang)),
            nguong_usd: r6(cfg.nguong * cfg.van_hanh),
            da_chi_ngay: r6(vh.ngay),
            tran_ngay: r6(cfg.tran_ngay),
          },
          du_phong: {
            tran: r6(cfg.du_phong),
            da_chi_thang: r6(dp.thang),
            con_lai: r6(cfg.du_phong - r6(dp.thang)),
          },
        },
        leo_thang_thang: leo.leo_thang_thang,
        tran_leo_thang_thang: r6(cfg.tran_leo_thang_thang),
        loi_so: ledger.errors,
      };
      console.log(JSON.stringify(ra));
      return 0;
    }
    console.log(`Kỳ: tháng ${ky.thang}, ngày ${ky.ngay} (giờ VN UTC+7)`);
    const vn = (n) => `${String(r6(n)).replace('.', ',')}$`;
    console.log(
      `Quỹ vận hành: trần ${vn(cfg.van_hanh)}, ngưỡng ${vn(cfg.nguong * cfg.van_hanh)}, ` +
        `đã chi tháng ${vn(vh.thang)}, còn ${vn(cfg.van_hanh - r6(vh.thang))}, ` +
        `hôm nay ${vn(vh.ngay)} / trần ngày ${vn(cfg.tran_ngay)}`,
    );
    console.log(
      `Quỹ dự phòng: trần ${vn(cfg.du_phong)}, đã chi tháng ${vn(dp.thang)}, còn ${vn(cfg.du_phong - r6(dp.thang))}`,
    );
    console.log(`Leo thang: ${leo.leo_thang_thang}/${cfg.tran_leo_thang_thang} lần trong tháng`);
    console.log(
      `Sổ chi: ${path.relative(ROOT, path.resolve(ledgerFile)) || ledgerFile} ` +
        `(${ledger.entries.length} dòng hợp lệ, ${ledger.errors.length} lỗi)`,
    );
    for (const e of ledger.errors) console.log(`  lỗi ${e}`);
    return 0;
  }

  if (lenh === 'check') {
    const raw = o._[1];
    if (raw === undefined) die('check cần <usd>');
    const usd = Number(raw);
    if (!Number.isFinite(usd)) die(`<usd> không phải số: ${raw}`);
    const r = canSpend(usd, { quy: o.quy || 'van_hanh', viec: o.viec, now, cfg, ledgerFile });
    console.log(r.ly_do);
    return r.ok ? 0 : 1;
  }

  die(`lệnh lạ: ${lenh}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const rc = runCli(process.argv.slice(2));
  process.exit(rc ?? 0);
}
