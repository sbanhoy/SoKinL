#!/usr/bin/env node
// secrets.mjs — cửa DUY NHẤT đọc khoá của workspace (Node, ESM, không thư viện ngoài).
//
//   import { loadSecrets, getSecret } from './tools/lib/secrets.mjs';
//   const khoa = loadSecrets();               // đọc ~/.config/sokinl/secrets.env
//   khoa.ANTHROPIC_API_KEY;                   // object đã đóng băng
//
//   node tools/lib/secrets.mjs --check-names [--file <path>] [--require A,B]
//
// Luật cứng: KHÔNG BAO GIỜ in giá trị khoá (kể cả tiền tố) ra stdout/stderr/log/lỗi.
// Chỉ in tên biến và độ dài. Mọi cảnh báo chỉ nêu SỐ DÒNG, không nêu nội dung dòng.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const HOME = (() => {
  try { return os.homedir(); } catch { return process.env.HOME || ''; }
})();

/** File khoá một cửa. Override bằng SOKINL_SECRETS_FILE (dùng cho test). */
export const DEFAULT_FILE = process.env.SOKINL_SECRETS_FILE
  ? String(process.env.SOKINL_SECRETS_FILE)
  : path.join(HOME, '.config', 'sokinl', 'secrets.env');

/** Hết hạn đọc file khoá cũ: từ mốc này trở đi bỏ qua legacyFiles. */
export const LEGACY_UNTIL = new Date('2026-12-24T00:00:00+07:00');

const NAME_RE = /^[A-Z][A-Z0-9_]*$/;
const PLAIN_KEY_PREFIX = 'sk-ant-';

function expandHome(p) {
  const s = String(p);
  if (s === '~') return HOME;
  if (s.startsWith('~/')) return path.join(HOME, s.slice(2));
  return s;
}

function trimSpace(s) {
  return s.replace(/^[ \t]+/, '').replace(/[ \t]+$/, '');
}

/** Bỏ một cặp ngoặc kép/đơn bao ngoài (chỉ một cặp). */
function stripOuterQuotes(v) {
  if (v.length < 2) return v;
  const first = v[0];
  const last = v[v.length - 1];
  if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
    return v.slice(1, -1);
  }
  return v;
}

/**
 * Parse nội dung file khoá. Không đọc/ghi process.env.
 * @param {string} text
 * @returns {{values: Record<string,string>, warnings: string[]}}
 */
export function parseSecrets(text) {
  const values = {};
  const warnings = [];
  let t = typeof text === 'string' ? text : String(text ?? '');
  if (t.charCodeAt(0) === 0xfeff) t = t.slice(1); // BOM UTF-8
  t = t.replace(/\r/g, ''); // CRLF → LF

  const lines = t.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const no = i + 1;
    const line = trimSpace(lines[i]);
    if (line === '' || line.startsWith('#')) continue;

    const eq = line.indexOf('=');
    if (eq === -1) {
      // Khoá trơn kiểu cũ: một dòng chỉ có sk-ant-...
      if (line.startsWith(PLAIN_KEY_PREFIX)) {
        values.ANTHROPIC_API_KEY = line;
        continue;
      }
      warnings.push(`dòng ${no}: không hợp lệ`);
      continue;
    }

    let name = trimSpace(line.slice(0, eq));
    if (name.startsWith('export') && /^export[ \t]/.test(name)) {
      name = trimSpace(name.slice('export'.length));
    }
    const value = trimSpace(stripOuterQuotes(trimSpace(line.slice(eq + 1))));

    if (!NAME_RE.test(name)) {
      warnings.push(`dòng ${no}: không hợp lệ`);
      continue;
    }
    values[name] = value;
  }
  return { values, warnings };
}

function readSecretsFile(file) {
  const p = expandHome(file);
  let text;
  try {
    text = fs.readFileSync(p, 'utf8');
  } catch {
    throw new Error(`thiếu file khoá: ${p}`);
  }
  return { text, path: p };
}

function loadDetailed({ file = DEFAULT_FILE, legacyFiles = [], now = new Date() } = {}) {
  const main = readSecretsFile(file);
  const parsed = parseSecrets(main.text);
  const values = { ...parsed.values };
  const warnings = [...parsed.warnings];
  const legacyUsed = [];

  const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime();
  if (nowMs < LEGACY_UNTIL.getTime()) {
    for (const raw of Array.isArray(legacyFiles) ? legacyFiles : []) {
      const lp = expandHome(raw);
      let ltext;
      try {
        ltext = fs.readFileSync(lp, 'utf8');
      } catch {
        continue; // file cũ không còn thì bỏ qua, không ồn
      }
      const lv = parseSecrets(ltext).values;
      for (const name of Object.keys(lv)) {
        if (values[name] !== undefined) continue; // file chính luôn thắng
        values[name] = lv[name];
        legacyUsed.push({ name, file: lp });
        process.stderr.write(
          `secrets: dùng file cũ ${lp} cho ${name} (bỏ từ 24/12)\n`,
        );
      }
    }
  }
  return { values, warnings, legacyUsed };
}

/**
 * Nạp toàn bộ khoá từ file chính (+ file cũ trước hạn). Trả object đã đóng băng.
 * Không đọc, không ghi process.env.
 */
export function loadSecrets(opts = {}) {
  return Object.freeze({ ...loadDetailed(opts).values });
}

/** Lấy một khoá; không có → undefined. */
export function getSecret(name, opts = {}) {
  const all = loadSecrets(opts);
  return Object.prototype.hasOwnProperty.call(all, name) ? all[name] : undefined;
}

function splitList(s) {
  return String(s ?? '')
    .split(',')
    .map((x) => trimSpace(x))
    .filter(Boolean);
}

function usage() {
  process.stdout.write(
    'dùng: node tools/lib/secrets.mjs --check-names [--file <path>] [--require A,B]\n',
  );
}

function runCli(argv) {
  let checkNames = false;
  let file = DEFAULT_FILE;
  let require = ['ANTHROPIC_API_KEY'];

  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--check-names') checkNames = true;
    else if (a === '--help' || a === '-h') { usage(); return 0; }
    else if (a === '--file') { if (!argv[i + 1]) { process.stderr.write('secrets: --file cần đường dẫn\n'); return 2; } file = argv[i + 1]; i += 1; }
    else if (a.startsWith('--file=')) file = a.slice('--file='.length);
    else if (a === '--require') { require = splitList(argv[i + 1]); i += 1; }
    else if (a.startsWith('--require=')) require = splitList(a.slice('--require='.length));
    else { process.stderr.write(`secrets: tham số lạ: ${a}\n`); return 2; }
  }

  if (!checkNames) { usage(); return 0; }

  let detail;
  try {
    detail = loadDetailed({ file, legacyFiles: [], now: new Date() });
  } catch (e) {
    // Một dòng lỗi, không stack trace, không nội dung file.
    process.stderr.write(`secrets: ${e && e.message ? e.message : 'không đọc được file khoá'}\n`);
    return 2;
  }

  for (const w of detail.warnings) process.stderr.write(`secrets: ${w}\n`);

  const names = Object.keys(detail.values).sort();
  for (const n of names) {
    const len = Array.from(detail.values[n]).length;
    process.stdout.write(`${n}: có (${len} ký tự)\n`);
  }

  const missing = require.filter((n) => detail.values[n] === undefined);
  for (const n of missing) process.stdout.write(`thiếu: ${n}\n`);
  return missing.length > 0 ? 1 : 0;
}

const invokedDirectly = (() => {
  const entry = process.argv[1];
  if (!entry) return false;
  try { return pathToFileURL(fs.realpathSync(entry)).href === import.meta.url; } catch { return false; }
})();

if (invokedDirectly) {
  process.exitCode = runCli(process.argv.slice(2));
}
