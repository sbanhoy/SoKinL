#!/usr/bin/env node
// fable-gate.mjs — CỬA DUY NHẤT được gọi claude-fable-5-2 (P2.3b plan sokinl-tu-chay §3).
//
//   import { goiFable, MODEL, VIEC, GIA, mucXauNhat } from './tools/llm/fable-gate.mjs';
//   const r = await goiFable({ viec: 'duyet-dang', prompt, schema });
//
// Luật cứng:
//   - Chỉ 4 mã việc trong VIEC; mã khác bị chặn trước khi đụng client/sổ.
//   - Cộng mức chi XẤU NHẤT qua canSpend trước khi gọi; trần nằm trong sổ chi (task p20).
//   - Không tự thử lại (maxRetries 0), gọi đúng một lần, không stream.
//   - stop_reason xét TRƯỚC content: refusal / max_tokens / khác end_turn → chuyển anh.
//   - Không bao giờ ném lỗi, không in khoá, không gửi thinking/temperature/fallbacks.
//   - SDK + sổ chi import LƯỜI: import module này không cần @anthropic-ai/sdk đã cài.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { getSecret } from '../lib/secrets.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** Gốc workspace: tools/llm → ../.. */
export const WS = path.resolve(HERE, '..', '..');
const BRAIN_DIR = path.join(WS, 'tools', 'brain');
const BRAIN_PKG = path.join(BRAIN_DIR, 'package.json');
const FABLE_JSON = path.join(BRAIN_DIR, 'fable.json');
const BUDGET_MODULE = path.join(BRAIN_DIR, 'fable-budget.mjs');
export const LEDGER_FILE = path.join(WS, '.agents', 'state', 'fable-spend.jsonl');

/** Model ghi cứng: không đọc biến môi trường, không đọc file. */
export const MODEL = 'claude-fable-5-2';

/** 4 mã việc duy nhất được qua cổng. */
export const VIEC = Object.freeze({
  'duyet-dang': Object.freeze({ max_tokens: 10000, effort: 'medium' }),
  'ke-hoach-tuan': Object.freeze({ max_tokens: 12000, effort: 'medium' }),
  'leo-thang': Object.freeze({ max_tokens: 5000, effort: 'low' }),
  'kiem-toan-thang': Object.freeze({ max_tokens: 16000, effort: 'medium' }),
});

/** Giá USD/MTok — hằng số sàn; fable.json chỉ được NÂNG, không bao giờ hạ. */
export const GIA = Object.freeze({ input: 8, output: 40, cache_read: 0.2, cache_write: 10 });

const QUY = Object.freeze(['van_hanh', 'du_phong']);

const r6 = (n) => Math.round((Number(n) + Number.EPSILON) * 1e6) / 1e6;
const soDuong = (n) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0);

/** Giá hiện hành: hằng số, nâng lên theo tools/brain/fable.json nếu file khai cao hơn. */
function giaHienHanh() {
  const gia = { ...GIA };
  try {
    const cfg = JSON.parse(fs.readFileSync(FABLE_JSON, 'utf8'));
    const fin = soDuong(cfg?.gia?.input);
    const fout = soDuong(cfg?.gia?.output);
    if (fin > gia.input) gia.input = fin;
    if (fout > gia.output) gia.output = fout;
  } catch {
    // thiếu/hỏng → dùng hằng số
  }
  return gia;
}

/**
 * Mức chi xấu nhất (USD) cho một lần gọi.
 * 1 token ≤ 1 byte nên byte vào là cận trên chặt; đầu ra lấy trần max_tokens.
 */
export function mucXauNhat({ viec, system = '', prompt = '', schema } = {}) {
  const gia = giaHienHanh();
  const maxTokens = soDuong(VIEC[viec]?.max_tokens);
  const byteVao =
    Buffer.byteLength(String(system ?? ''), 'utf8') +
    Buffer.byteLength(String(prompt ?? ''), 'utf8') +
    Buffer.byteLength(String(JSON.stringify(schema ?? '')), 'utf8');
  return r6((byteVao * gia.input + maxTokens * gia.output) / 1e6);
}

/** SDK chỉ resolve từ tools/brain/package.json, import lười. */
async function napSdk() {
  const req = createRequire(BRAIN_PKG);
  const file = req.resolve('@anthropic-ai/sdk');
  const mod = await import(pathToFileURL(file).href);
  const Anthropic = mod?.default ?? mod?.Anthropic;
  if (typeof Anthropic !== 'function') throw new Error('sdk-khong-hop-le');
  return Anthropic;
}

function chan(lyDo, them) {
  return { trang_thai: 'chan', ly_do: lyDo, ...(them || {}) };
}
function loi(lyDo, them) {
  return { trang_thai: 'loi', ly_do: lyDo, ...(them || {}) };
}
function chuyenAnh(lyDo, them) {
  return { trang_thai: 'chuyen-anh', ly_do: lyDo, ...(them || {}) };
}

/** Tính USD từ usage theo bảng giá hiện hành. */
function tinhUsd(usage) {
  const gia = giaHienHanh();
  const vao = soDuong(usage?.input_tokens);
  const ra = soDuong(usage?.output_tokens);
  const docCache = soDuong(usage?.cache_read_input_tokens);
  const ghiCache = soDuong(usage?.cache_creation_input_tokens);
  return r6((vao * gia.input + ra * gia.output + docCache * gia.cache_read + ghiCache * gia.cache_write) / 1e6);
}

/** Khối text đầu tiên; bỏ qua khối thinking rỗng đứng trước. */
function layText(content) {
  if (!Array.isArray(content)) return null;
  for (const b of content) {
    if (b && b.type === 'text' && typeof b.text === 'string') return b.text;
  }
  return null;
}

/**
 * Công tắc Fable: `fable.json` có `enabled:false` thì tắt hẳn.
 * Thiếu file / thiếu khoá / hỏng → coi như BẬT (hành vi cũ).
 * @param {string} file
 * @returns {boolean}
 */
function fableDangBat(file) {
  let cfg;
  try {
    cfg = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return true;
  }
  if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) return true;
  if (!Object.hasOwn(cfg, 'enabled')) return true;
  return cfg.enabled !== false;
}

/**
 * Gọi Fable qua cổng. KHÔNG BAO GIỜ ném lỗi.
 * @returns {Promise<{trang_thai:'ok'|'chan'|'chuyen-anh'|'loi', [k:string]:any}>}
 */
export async function goiFable(opts = {}) {
  const {
    viec,
    quy = 'van_hanh',
    duPhong = false,
    system = '',
    prompt,
    schema,
    client,
    budget,
    fableJson = FABLE_JSON,
  } = opts || {};

  // 1. mã việc
  if (typeof viec !== 'string' || !Object.hasOwn(VIEC, viec)) {
    return chan('viec-khong-hop-le');
  }
  // 1b. công tắc: enabled:false → chặn trước mọi bước sổ/client
  if (!fableDangBat(fableJson)) return chan('fable-tat');
  // 2. quỹ
  if (!QUY.includes(quy)) return chan('quy-khong-hop-le');
  if (quy === 'du_phong' && duPhong !== true) return chan('du-phong-can-co');
  // 3. schema
  if (!schema || typeof schema !== 'object' || Array.isArray(schema)) return chan('thieu-schema');

  let so = null;
  try {
    // 4. sổ chi + hàm ghi sổ
    if (budget) {
      so = budget;
    } else {
      try {
        const mod = await import(pathToFileURL(BUDGET_MODULE).href);
        so = mod?.default && typeof mod.default === 'object' ? mod.default : mod;
      } catch {
        return chan('khong-co-so-chi');
      }
    }
    if (!so || typeof so.canSpend !== 'function') return chan('khong-co-so-chi');

    const ghiSo =
      typeof so.recordSpend === 'function'
        ? so.recordSpend.bind(so)
        : typeof so.appendSpend === 'function'
          ? so.appendSpend.bind(so)
          : null;
    if (!ghiSo) return chan('khong-ghi-duoc-so');

    // 5. trần trước khi gọi
    const xau = mucXauNhat({ viec, system, prompt, schema });
    let cho;
    try {
      cho = await so.canSpend(xau, { quy, viec });
    } catch {
      return chan('vuot-tran', { xau_nhat_usd: xau });
    }
    const duocChi = cho === true || (!!cho && typeof cho === 'object' && cho.ok === true);
    if (!duocChi) return chan('vuot-tran', { xau_nhat_usd: xau });

    // 6. client
    let cli = client;
    if (!cli) {
      let Anthropic;
      try {
        Anthropic = await napSdk();
      } catch {
        return loi('thieu-sdk');
      }
      let apiKey;
      try {
        apiKey = getSecret('ANTHROPIC_API_KEY');
      } catch {
        return loi('thieu-khoa');
      }
      if (!apiKey) return loi('thieu-khoa');
      cli = new Anthropic({ apiKey, maxRetries: 0 });
    }

    // 7. gọi đúng một lần
    const v = VIEC[viec];
    let phanHoi;
    try {
      phanHoi = await cli.messages.create({
        model: MODEL,
        max_tokens: v.max_tokens,
        system,
        output_config: { effort: v.effort, format: { type: 'json_schema', schema } },
        messages: [{ role: 'user', content: prompt }],
      });
    } catch (e) {
      return loi('api-loi', { ma: e && typeof e.status === 'number' ? e.status : null });
    }

    // 8. tính tiền + LUÔN ghi sổ (kể cả refusal/max_tokens)
    const stopReason = phanHoi?.stop_reason ?? null;
    const usage = phanHoi?.usage || {};
    const usd = tinhUsd(usage);
    const entry = {
      at: new Date().toISOString(),
      viec,
      quy,
      model: MODEL,
      usd,
      input_tokens: soDuong(usage.input_tokens),
      output_tokens: soDuong(usage.output_tokens),
      stop_reason: stopReason,
    };
    let canhBao;
    try {
      await ghiSo(entry, { ledgerFile: LEDGER_FILE });
    } catch {
      canhBao = 'khong-ghi-duoc-so-sau-goi';
      try {
        process.stderr.write('fable-gate: khong ghi duoc so chi sau goi\n');
      } catch {
        // không để lỗi stderr làm hỏng kết quả
      }
    }
    const them = canhBao ? { canh_bao: canhBao } : {};

    // 9. stop_reason trước content
    if (stopReason === 'refusal') {
      const category = phanHoi?.stop_details?.category ?? null;
      return chuyenAnh('refusal', { category, usd, ...them });
    }
    if (stopReason === 'max_tokens') return chuyenAnh('max-tokens', { usd, ...them });
    if (stopReason !== 'end_turn') return chuyenAnh(`stop-${stopReason}`, { usd, ...them });

    const text = layText(phanHoi?.content);
    if (typeof text !== 'string') return chuyenAnh('json-hong', { usd, ...them });
    try {
      return { trang_thai: 'ok', ket_qua: JSON.parse(text), usd, ...them };
    } catch {
      return chuyenAnh('json-hong', { usd, ...them });
    }
  } catch {
    // Lưới cuối: không bao giờ ném ra ngoài.
    return loi('loi-noi-bo');
  }
}

// ---------- CLI ----------
const EXIT = Object.freeze({ ok: 0, 'chuyen-anh': 3, chan: 4, loi: 1 });

function docFile(p, ten) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    const e = new Error(`khong doc duoc ${ten}`);
    e.ma_gon = `thieu-${ten}`;
    throw e;
  }
}

function thamSo(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--du-phong') o.duPhong = true;
    else if (a === '--viec' || a === '--quy' || a === '--prompt-file' || a === '--schema-file' || a === '--system-file') {
      const v = argv[i + 1];
      if (v === undefined) return { loi: `thieu-gia-tri-${a.slice(2)}` };
      o[a.slice(2)] = v;
      i += 1;
    } else if (a.startsWith('--') && a.includes('=')) {
      const k = a.slice(2, a.indexOf('='));
      if (!['viec', 'quy', 'prompt-file', 'schema-file', 'system-file'].includes(k)) return { loi: 'co-la' };
      o[k] = a.slice(a.indexOf('=') + 1);
    } else if (a === '-h' || a === '--help') {
      return { giup: true };
    } else {
      return { loi: 'co-la' };
    }
  }
  return o;
}

async function chayCli(argv) {
  const o = thamSo(argv);
  if (o.giup) {
    process.stdout.write(
      'dung: node tools/llm/fable-gate.mjs --viec <ma> [--quy van_hanh|du_phong] [--du-phong] ' +
        '--prompt-file <f> --schema-file <f> [--system-file <f>]\n',
    );
    return 0;
  }
  if (o.loi) return inKetQua(chan('tham-so-sai', { ly_do_chi_tiet: o.loi }));
  if (!o['prompt-file']) return inKetQua(chan('thieu-prompt-file'));
  if (!o['schema-file']) return inKetQua(chan('thieu-schema-file'));

  let prompt;
  let schema;
  let system = '';
  try {
    prompt = docFile(o['prompt-file'], 'prompt-file');
    schema = JSON.parse(docFile(o['schema-file'], 'schema-file'));
    if (o['system-file']) system = docFile(o['system-file'], 'system-file');
  } catch (e) {
    return inKetQua(chan(e && e.ma_gon ? e.ma_gon : 'thieu-file'));
  }

  const r = await goiFable({
    viec: o.viec,
    quy: o.quy,
    duPhong: o.duPhong === true,
    system,
    prompt,
    schema,
  });
  return inKetQua(r);
}

function inKetQua(r) {
  try {
    process.stdout.write(`${JSON.stringify(r)}\n`);
  } catch {
    process.stdout.write('{"trang_thai":"loi","ly_do":"loi-noi-bo"}\n');
    return EXIT.loi;
  }
  return EXIT[r && r.trang_thai] ?? EXIT.loi;
}

const chayTrucTiep = (() => {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return pathToFileURL(fs.realpathSync(entry)).href === import.meta.url;
  } catch {
    return false;
  }
})();

if (chayTrucTiep) {
  chayCli(process.argv.slice(2)).then(
    (code) => {
      process.exitCode = code;
    },
    () => {
      process.stdout.write('{"trang_thai":"loi","ly_do":"loi-noi-bo"}\n');
      process.exitCode = EXIT.loi;
    },
  );
}
