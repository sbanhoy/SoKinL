#!/usr/bin/env node
// listener.mjs — tiến trình DUY NHẤT đọc tin Telegram (long-poll getUpdates) của workspace.
//
//   node tools/tg/listener.mjs                 # vòng lặp mãi (chưa có plist — chưa bật)
//   node tools/tg/listener.mjs --once          # một vòng rồi thoát (dùng cho test/kiểm)
//   node tools/tg/listener.mjs --selftest      # Telegram GIẢ 127.0.0.1, root tạm, file khoá giả
//
// Lệnh của anh (chỉ chat_id trong file khoá): /dung, /chay, /huy <id>,
// /pro <việc>, /gem <việc>: ghi phiếu NHÁP vào .agents/inbox/tg-nhap/, chỉ huy soát rồi mới
// chép thành PHIEU-PRO-*/PHIEU-GEM-* (kế hoạch 1a, anh Long duyệt 15/12/2026).
// Khoá đọc MỘT cửa qua ../lib/secrets.mjs. Không bao giờ in token, không ghi token ra file.
// Tài liệu: map/he-thong/house.md mục "Bot Telegram".
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadSecrets } from '../lib/secrets.mjs';

const SELF = fileURLToPath(import.meta.url);
const WS = path.resolve(path.dirname(SELF), '..', '..');
const API_DEFAULT = 'https://api.telegram.org';
const CMD_RE = /^\/(dung|chay|huy|pro|gem)(@[A-Za-z0-9_]+)?(?:\s+(.*))?$/;
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function parseArgs(argv) {
  const o = {
    once: false,
    selftest: false,
    root: WS,
    apiBase: API_DEFAULT,
    secretsFile: null,
    pollTimeout: 25,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const take = (name) => {
      if (i + 1 >= argv.length) throw new Error(`${name} cần một giá trị`);
      i += 1;
      return argv[i];
    };
    if (a === '--once') o.once = true;
    else if (a === '--selftest') o.selftest = true;
    else if (a === '--root') o.root = path.resolve(take('--root'));
    else if (a.startsWith('--root=')) o.root = path.resolve(a.slice('--root='.length));
    else if (a === '--api-base') o.apiBase = take('--api-base');
    else if (a.startsWith('--api-base=')) o.apiBase = a.slice('--api-base='.length);
    else if (a === '--secrets-file') o.secretsFile = path.resolve(take('--secrets-file'));
    else if (a.startsWith('--secrets-file=')) o.secretsFile = path.resolve(a.slice('--secrets-file='.length));
    else if (a === '--poll-timeout') o.pollTimeout = Number(take('--poll-timeout'));
    else if (a.startsWith('--poll-timeout=')) o.pollTimeout = Number(a.slice('--poll-timeout='.length));
    else if (a === '--help' || a === '-h') o.help = true;
    else throw new Error(`tham số lạ: ${a}`);
  }
  if (!Number.isFinite(o.pollTimeout) || o.pollTimeout < 0) o.pollTimeout = 25;
  return o;
}

const paths = (root) => ({
  stop: path.join(root, '.agents/STOP'),
  stateDir: path.join(root, '.agents/state'),
  heartbeat: path.join(root, '.agents/state/tg-listener.json'),
  alarm: path.join(root, '.agents/state/tg-listener-alarm.json'),
  cancelDir: path.join(root, '.agents/state/publish-cancel'),
  nhapDir: path.join(root, '.agents/inbox/tg-nhap'),
  legacySecrets: path.join(root, '.agents/state/telegram.env'),
});

/** Ghi JSON kiểu tạm rồi rename (một lần ghi nguyên vẹn). */
function writeJsonAtomic(file, obj) {
  const dir = path.dirname(file);
  fs.mkdirSync(dir, { recursive: true });
  const tmp = path.join(dir, `.tmp-${process.pid}-${Math.random().toString(36).slice(2, 10)}`);
  try {
    fs.writeFileSync(tmp, `${JSON.stringify(obj)}\n`, { mode: 0o600 });
    fs.renameSync(tmp, file);
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch { /* không có thì thôi */ }
    throw e;
  }
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

/** Mọi thứ in ra đều phải qua hàm này: token không bao giờ lọt. */
function makeRedactor(token) {
  const t = token ? String(token) : '';
  return (s) => {
    let out = String(s == null ? '' : s);
    if (t) out = out.split(t).join('<token>');
    return out;
  };
}

/** Một lần gọi Bot API. Không ném lỗi, không log URL (URL có token). */
async function tgCall(apiBase, token, method, params, timeoutMs) {
  const base = String(apiBase || API_DEFAULT).replace(/\/+$/, '');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), Math.max(1000, timeoutMs));
  try {
    const res = await fetch(`${base}/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(params || {}),
      signal: ctrl.signal,
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* body không phải JSON */ }
    return { status: res.status, json };
  } catch (e) {
    const code = (e && (e.code || e.name)) || 'loi-mang';
    return { status: 0, error: String(code) };
  } finally {
    clearTimeout(timer);
  }
}

function moTaHttp(status, json) {
  const d = json && typeof json.description === 'string' ? json.description : '';
  if (status === 409) return 'có tiến trình khác đang getUpdates (Conflict)' + (d ? ` — ${d}` : '');
  if (status === 401) return 'token bị Telegram từ chối (Unauthorized)' + (d ? ` — ${d}` : '');
  if (status === 404) return 'sai token hoặc bot không tồn tại (Not Found)' + (d ? ` — ${d}` : '');
  return `Telegram trả HTTP ${status}` + (d ? ` — ${d}` : '');
}

/** Ghi file báo động + một dòng stderr. Không có token trong nội dung. */
function baoDong(P, status, redact) {
  const moTa = moTaHttp(status, null);
  try {
    writeJsonAtomic(P.alarm, { ma: status, at: new Date().toISOString(), mo_ta: moTa });
  } catch {
    /* không ghi được file báo động thì vẫn phải hét lên stderr */
  }
  process.stderr.write(redact(`CẢNH BÁO ${status}: ${moTa}\n`));
}

function traLoi(ctx, text) {
  const { apiBase, token, ownerChat, redact } = ctx;
  return tgCall(apiBase, token, 'sendMessage', { chat_id: String(ownerChat), text }, 20000).then((r) => {
    if (r.status && r.status >= 400) {
      process.stderr.write(redact(`listener: không trả lời được anh (HTTP ${r.status})\n`));
    }
  });
}

const NHAP_MAX = 3000;

/** Ghi phiếu nháp từ lời anh. Lời anh rào trong khối code: là dữ liệu, chỉ huy đọc rồi viết phiếu thật. */
function ghiNhap(P, dich, loi, updateId) {
  const d = new Date();
  const p2 = (n) => String(n).padStart(2, '0');
  const ngay = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}`;
  const gio = `${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`;
  const uid = Number.isSafeInteger(updateId) ? updateId : 0;
  const ten = `NHAP-${dich.toUpperCase()}-${ngay}-${gio}-${uid}.md`;
  const sach = loi.slice(0, NHAP_MAX).replace(/```/g, "'''");
  const nd = [
    '---',
    `dich: ${dich}`,
    'nguon: telegram (chat_id của anh trong file khoá)',
    `luc: ${d.toISOString()}`,
    'trang_thai: cho-chi-huy-soat',
    '---',
    `# Phiếu nháp cho ${dich === 'pro' ? 'Pro' : 'Gem'} (từ tin Telegram của anh)`,
    '',
    'Chỉ huy: đọc lời anh, viết phiếu thật theo mẫu vào `.agents/inbox/' + dich + '/`, rồi đổi trang_thai thành `da-giao <tên phiếu>` hoặc `bo <lý do>`.',
    '',
    'Lời anh:',
    '```',
    sach,
    '```',
    '',
  ].join('\n');
  fs.mkdirSync(P.nhapDir, { recursive: true });
  const file = path.join(P.nhapDir, ten);
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, nd, { mode: 0o600 });
  fs.renameSync(tmp, file);
  return file;
}

/** Xử lý một update. Trả về true nếu có thay đổi trạng thái do lệnh của anh. */
async function xuLyUpdate(ctx, upd) {
  const P = ctx.P;
  const m = upd && upd.message;
  if (!m || !m.chat) return false;

  if (String(m.chat.id) !== String(ctx.ownerChat)) {
    ctx.boQua += 1; // chat lạ: im lặng, không ghi nội dung, không trả lời
    return false;
  }

  const text = typeof m.text === 'string' ? m.text.trim() : '';
  if (!text) return false;
  const mm = CMD_RE.exec(text);
  if (!mm) return false; // lệnh nằm giữa câu, hoặc chỉ là tin thường

  const lenh = mm[1];
  const thamSo = mm[3] == null ? '' : String(mm[3]).trim();

  if (lenh === 'dung') {
    writeJsonAtomic(P.stop, { by: 'tg', at: new Date().toISOString() });
    await traLoi(ctx, 'Đã đặt STOP. Máy dừng nhận việc mới. Gỡ bằng /chay.');
    return true;
  }

  if (lenh === 'chay') {
    let coStop = false;
    try { fs.unlinkSync(P.stop); coStop = true; } catch { coStop = false; }
    await traLoi(ctx, coStop ? 'Đã gỡ STOP. Chạy tiếp.' : 'Không có STOP, máy vẫn đang chạy.');
    return true;
  }

  if (lenh === 'pro' || lenh === 'gem') {
    if (!thamSo) {
      await traLoi(ctx, `Thiếu nội dung. Dùng /${lenh} <việc cần làm>.`);
      return false;
    }
    const file = ghiNhap(P, lenh, thamSo, upd.update_id);
    await traLoi(ctx, `Đã ghi phiếu nháp ${path.basename(file)}. Chỉ huy soát xong mới giao ${lenh === 'pro' ? 'Pro' : 'Gem'}.`);
    return true;
  }

  // lenh === 'huy'
  if (!ID_RE.test(thamSo)) {
    await traLoi(ctx, 'Mã không hợp lệ. Dùng /huy <id> với chữ, số, gạch dưới hoặc gạch ngang.');
    return false;
  }
  writeJsonAtomic(path.join(P.cancelDir, `${thamSo}.json`), {
    id: thamSo,
    by: 'tg',
    at: new Date().toISOString(),
  });
  await traLoi(ctx, `Đã ghi phiếu huỷ ${thamSo}.`);
  return true;
}

/** Một vòng getUpdates + xử lý. Trả {kind}. */
async function motVong(ctx) {
  const { apiBase, token, redact, P } = ctx;
  const r = await tgCall(
    apiBase,
    token,
    'getUpdates',
    { offset: ctx.offset, timeout: ctx.pollTimeout, allowed_updates: ['message'] },
    (ctx.pollTimeout + 15) * 1000,
  );

  if (r.status === 409) {
    baoDong(P, 409, redact);
    return { kind: 'conflict' };
  }
  if (r.status === 401 || r.status === 404) {
    baoDong(P, r.status, redact);
    return { kind: 'auth', status: r.status };
  }
  if (r.status === 0) {
    process.stderr.write(redact(`listener: lỗi mạng (${r.error}) — thử lại sau\n`));
    return { kind: 'retry' };
  }
  if (r.status !== 200) {
    process.stderr.write(redact(`listener: Telegram HTTP ${r.status} — thử lại sau\n`));
    return { kind: 'retry' };
  }
  if (!r.json || r.json.ok !== true || !Array.isArray(r.json.result)) {
    const ec = r.json && Number(r.json.error_code);
    if (ec === 409) { baoDong(P, 409, redact); return { kind: 'conflict' }; }
    if (ec === 401 || ec === 404) { baoDong(P, ec, redact); return { kind: 'auth', status: ec }; }
    process.stderr.write(redact('listener: Telegram trả dữ liệu lạ — thử lại sau\n'));
    return { kind: 'retry' };
  }

  const now = new Date().toISOString();
  for (const upd of r.json.result) {
    const id = Number(upd && upd.update_id);
    if (Number.isFinite(id)) ctx.offset = Math.max(ctx.offset, id + 1);
    try {
      await xuLyUpdate(ctx, upd);
    } catch (e) {
      process.stderr.write(redact(`listener: lỗi xử lý một tin (${e && e.name ? e.name : 'loi'})\n`));
    }
  }

  try {
    writeJsonAtomic(P.heartbeat, {
      pid: process.pid,
      last_poll_at: now,
      last_ok_at: now,
      offset: ctx.offset,
      bo_qua: ctx.boQua,
    });
  } catch (e) {
    process.stderr.write(redact(`listener: không ghi được nhịp tim (${e && e.name ? e.name : 'loi'})\n`));
  }

  return { kind: 'ok', soTin: r.json.result.length };
}

async function main() {
  let opt;
  try {
    opt = parseArgs(process.argv.slice(2));
  } catch (e) {
    process.stderr.write(`listener: ${e.message}\n`);
    process.exitCode = 2;
    return;
  }

  if (opt.help) {
    process.stdout.write(
      'dùng: node tools/tg/listener.mjs [--once] [--root <dir>] [--api-base <url>]\n'
      + '       [--secrets-file <path>] [--poll-timeout <giây>] [--selftest]\n',
    );
    return;
  }

  if (opt.selftest) {
    const rc = await runSelftest();
    process.exitCode = rc;
    return;
  }

  const P = paths(opt.root);

  let khoa;
  try {
    khoa = loadSecrets({
      file: opt.secretsFile || undefined,
      legacyFiles: [P.legacySecrets],
    });
  } catch (e) {
    // Một dòng, không stack, không nội dung file khoá.
    process.stderr.write(`listener: ${e && e.message ? e.message : 'không đọc được file khoá'}\n`);
    process.exitCode = 2;
    return;
  }

  const token = khoa.TELEGRAM_BOT_TOKEN;
  const ownerChat = khoa.TELEGRAM_CHAT_ID;
  if (!token || !ownerChat) {
    const thieu = [!token ? 'TELEGRAM_BOT_TOKEN' : null, !ownerChat ? 'TELEGRAM_CHAT_ID' : null]
      .filter(Boolean).join(', ');
    process.stderr.write(`listener: file khoá thiếu ${thieu} — không chạy\n`);
    process.exitCode = 2;
    return;
  }

  const redact = makeRedactor(token);

  const hb = readJson(P.heartbeat);
  const ctx = {
    apiBase: opt.apiBase,
    token,
    ownerChat,
    redact,
    P,
    pollTimeout: opt.pollTimeout,
    offset: hb && Number.isFinite(Number(hb.offset)) ? Number(hb.offset) : 0,
    boQua: hb && Number.isFinite(Number(hb.bo_qua)) ? Number(hb.bo_qua) : 0,
  };

  if (opt.once) {
    const r = await motVong(ctx);
    if (r.kind === 'conflict') process.exitCode = 3;
    else if (r.kind === 'auth') process.exitCode = 4;
    else if (r.kind === 'retry') process.exitCode = 5;
    else process.exitCode = 0;
    return;
  }

  // Vòng lặp thật (chưa có plist — không tự bật).
  let backoff = 1;
  let conflictLienTiep = 0;
  for (;;) {
    const r = await motVong(ctx);
    if (r.kind === 'ok') {
      backoff = 1;
      conflictLienTiep = 0;
      if (ctx.pollTimeout === 0) await sleep(1000);
      continue;
    }
    if (r.kind === 'auth') { process.exitCode = 4; return; }
    if (r.kind === 'conflict') {
      conflictLienTiep += 1;
      if (conflictLienTiep >= 3) { process.exitCode = 3; return; }
      await sleep(60000);
      continue;
    }
    // retry: lùi dần 1 → 60 giây
    await sleep(backoff * 1000);
    backoff = Math.min(60, backoff * 2);
  }
}

// ─────────────────────────── selftest (Telegram GIẢ) ───────────────────────────

function fakeTelegram(token) {
  const state = { status: 200, updates: [] };
  const reqs = [];
  const srv = http.createServer((req, res) => {
    let body = '';
    req.on('data', (d) => { body += d; });
    req.on('end', () => {
      const u = new URL(req.url, 'http://x');
      let parsed = {};
      try { parsed = JSON.parse(body || '{}'); } catch { parsed = {}; }
      const m = u.pathname.match(/^\/bot([^/]+)\/(\w+)$/);
      const rec = {
        method: m ? m[2] : null,
        tokenOk: Boolean(m) && m[1] === token,
        query: Object.fromEntries(u.searchParams),
        body: parsed,
      };
      reqs.push(rec);
      const send = (code, obj) => {
        res.writeHead(code, { 'content-type': 'application/json' });
        res.end(JSON.stringify(obj));
      };
      if (!rec.tokenOk) return send(404, { ok: false, error_code: 404, description: 'Not Found' });
      if (rec.method === 'getUpdates') {
        if (state.status === 409) {
          return send(409, { ok: false, error_code: 409, description: 'Conflict: terminated by other getUpdates request' });
        }
        if (state.status === 401) return send(401, { ok: false, error_code: 401, description: 'Unauthorized' });
        const off = Number(rec.query.offset != null ? rec.query.offset : parsed.offset) || 0;
        return send(200, { ok: true, result: state.updates.filter((x) => x.update_id >= off) });
      }
      if (rec.method === 'sendMessage') return send(200, { ok: true, result: { message_id: reqs.length } });
      return send(200, { ok: true, result: true });
    });
  });
  return { state, reqs, srv };
}

async function runSelftest() {
  const MARK = 'ZZSELFTESTTOKEN';
  const TOKEN = `7000000000:${MARK}tgXYZ`;
  const OWNER = '111222333';
  const STRANGER = '999888777';
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'tg-listener-selftest-'));
  const outAll = [];
  let fail = 0;
  const ok = (ten, dieuKien, chiTiet = '') => {
    if (!dieuKien) fail += 1;
    process.stdout.write(`${dieuKien ? 'PASS' : 'FAIL'} ${ten}${!dieuKien && chiTiet ? ` — ${String(chiTiet).slice(0, 240)}` : ''}\n`);
  };

  const fake = fakeTelegram(TOKEN);
  let srv = fake.srv;
  let API = '';
  try {
    await new Promise((r) => srv.listen(0, '127.0.0.1', r));
    API = `http://127.0.0.1:${srv.address().port}`;

    const SECRETS = path.join(T, 'secrets.env');
    fs.writeFileSync(SECRETS, `TELEGRAM_BOT_TOKEN=${TOKEN}\nTELEGRAM_CHAT_ID=${OWNER}\n`);
    const R = path.join(T, 'root');
    fs.mkdirSync(path.join(R, '.agents/state'), { recursive: true });
    const STOP = path.join(R, '.agents/STOP');
    const CANCEL = path.join(R, '.agents/state/publish-cancel');
    const ENV = { ...process.env, SOKINL_SECRETS_FILE: path.join(T, 'khong-co.env'), TELEGRAM_BOT_TOKEN: '', TELEGRAM_CHAT_ID: '' };

    const runChild = (args) => new Promise((resolve) => {
      const p = spawn(process.execPath, [SELF, ...args], { env: ENV });
      let out = '';
      p.stdout.on('data', (d) => { out += d; });
      p.stderr.on('data', (d) => { out += d; });
      const k = setTimeout(() => p.kill('SIGKILL'), 30000);
      p.on('close', (code) => { clearTimeout(k); outAll.push(out); resolve({ code, out }); });
    });
    const once = () => runChild(['--once', '--root', R, '--api-base', API, '--secrets-file', SECRETS, '--poll-timeout', '0']);
    const msg = (id, chat, text) => ({
      update_id: id,
      message: { message_id: id, date: 1764200000, chat: { id: Number(chat), type: 'private' }, from: { id: Number(chat), is_bot: false, first_name: 'x' }, text },
    });
    const sendsTu = (i) => fake.reqs.slice(i).filter((r) => r.method === 'sendMessage');

    // 1. /dung của anh → có STOP, trả lời đúng chat anh.
    let moc = fake.reqs.length;
    fake.state.updates = [msg(1, OWNER, '/dung')];
    let r = await once();
    ok('dung-exit0', r.code === 0, `rc=${r.code}`);
    ok('dung-tao-STOP', fs.existsSync(STOP));
    ok('dung-tra-loi-anh', sendsTu(moc).length >= 1 && sendsTu(moc).every((s) => String(s.body.chat_id) === OWNER));

    // 2. /chay → mất STOP.
    fake.state.updates = [msg(2, OWNER, '/chay')];
    r = await once();
    ok('chay-go-STOP', r.code === 0 && !fs.existsSync(STOP), `rc=${r.code}`);

    // 3. Chat lạ /dung → không STOP, không gửi tin cho người lạ.
    moc = fake.reqs.length;
    fake.state.updates = [msg(3, STRANGER, '/dung')];
    r = await once();
    ok('nguoi-la-khong-tao-STOP', r.code === 0 && !fs.existsSync(STOP), `rc=${r.code}`);
    ok('khong-gui-tin-cho-nguoi-la', !fake.reqs.some((q) => q.method === 'sendMessage' && String(q.body.chat_id) === STRANGER));

    // 4. /huy abc_1 → có phiếu huỷ.
    fake.state.updates = [msg(4, OWNER, '/huy abc_1')];
    r = await once();
    ok('huy-hop-le', r.code === 0 && fs.existsSync(path.join(CANCEL, 'abc_1.json')), `rc=${r.code}`);

    // 5. /huy ../x → không ghi gì (không có file bẩn, không thoát ra ngoài).
    fake.state.updates = [msg(5, OWNER, '/huy ../x')];
    r = await once();
    const themFile = fs.existsSync(CANCEL) ? fs.readdirSync(CANCEL).filter((f) => f !== 'abc_1.json') : [];
    ok('huy-id-ban-bi-tu-choi', r.code === 0 && themFile.length === 0 && !fs.existsSync(path.join(R, '..', 'x')) && !fs.existsSync(path.join(T, 'x')), themFile.join(','));

    // 5b. /pro <việc> của anh → phiếu NHÁP trong hộp chờ soát, không vào thẳng inbox/pro.
    const NHAP = path.join(R, '.agents/inbox/tg-nhap');
    fake.state.updates = [msg(51, OWNER, '/pro Dựng thử bản Brooks v2 với font mới')];
    r = await once();
    const nhap1 = fs.existsSync(NHAP) ? fs.readdirSync(NHAP) : [];
    ok('pro-tao-nhap', r.code === 0 && nhap1.length === 1 && /^NHAP-PRO-\d{8}-\d{6}-51\.md$/.test(nhap1[0] || ''), nhap1.join(','));
    const nd1 = nhap1[0] ? fs.readFileSync(path.join(NHAP, nhap1[0]), 'utf8') : '';
    ok('pro-nhap-co-loi-anh-va-dich', nd1.includes('Dựng thử bản Brooks v2 với font mới') && nd1.includes('dich: pro') && nd1.includes('trang_thai: cho-chi-huy-soat'), nd1.slice(0, 200));
    ok('pro-khong-vao-thang-inbox', !fs.existsSync(path.join(R, '.agents/inbox/pro')));

    // 5c. /gem rỗng → không ghi; chat lạ /gem → không ghi.
    fake.state.updates = [msg(52, OWNER, '/gem'), msg(53, STRANGER, '/gem việc lạ')];
    r = await once();
    const nhap2 = fs.readdirSync(NHAP);
    ok('gem-rong-va-nguoi-la-khong-ghi', r.code === 0 && nhap2.length === 1, nhap2.join(','));

    // 5d. /gem quá dài bị cắt ≤ 3000 ký tự, chữ lệnh bên trong chỉ là dữ liệu (rào khối).
    fake.state.updates = [msg(54, OWNER, `/gem ${'a'.repeat(5000)}`)];
    r = await once();
    const f54 = fs.readdirSync(NHAP).find((f) => f.startsWith('NHAP-GEM-'));
    const nd54 = f54 ? fs.readFileSync(path.join(NHAP, f54), 'utf8') : '';
    ok('gem-cat-dai', r.code === 0 && !!f54 && Math.max(0, ...(nd54.match(/a+/g) || []).map((x) => x.length)) === 3000 && nd54.includes('```'), `f=${f54}`);

    // 6. 409 → exit ≠ 0 + dòng CẢNH BÁO 409.
    fake.state.status = 409;
    fake.state.updates = [];
    r = await once();
    ok('409-exit-khac-0', r.code !== 0 && r.code !== null, `rc=${r.code}`);
    ok('409-dong-canh-bao', /CẢNH BÁO[^\n]*409/.test(r.out), r.out.trim().split('\n').slice(-2).join(' | '));

    // 7. Không lộ token ở bất kỳ output nào.
    ok('khong-in-token', !outAll.some((o) => o.includes(MARK)));

    fake.state.status = 200;
  } catch (e) {
    ok('selftest-khong-nem-loi', false, e && e.message);
  } finally {
    try { srv.close(); } catch { /* đã đóng */ }
    try { fs.rmSync(T, { recursive: true, force: true }); } catch { /* không xoá được thì thôi */ }
  }

  process.stdout.write(fail === 0 ? 'KẾT LUẬN: PASS\n' : 'KẾT LUẬN: FAIL\n');
  return fail === 0 ? 0 : 1;
}

await main();
