// Test fable-budget: ranh giới tháng/ngày giờ VN, reset ngày 1, đủ 8 lý do chặn, biên bằng trần,
// sổ hỏng (fail-closed), appendSpend sai không ghi, worstCaseUsd 4 việc.
// Chạy: node --test tools/brain/fable-budget.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  loadConfig,
  readLedger,
  spent,
  worstCaseUsd,
  canSpend,
  appendSpend,
  vnParts,
  DEFAULT_CONFIG,
  ROOT,
} from './fable-budget.mjs';

const cfg = loadConfig();
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'fable-budget-'));
let seq = 0;

function ledger(rows) {
  const f = path.join(TMP, `so-${seq++}.jsonl`);
  const text = rows.map((r) => (typeof r === 'string' ? r : JSON.stringify(r))).join('\n');
  fs.writeFileSync(f, text + (text ? '\n' : ''));
  return f;
}

const E = (at, usd, quy = 'van_hanh', viec = 'duyet-dang') => ({ at, usd, quy, viec, model: cfg.model });
const nowVN = (s) => new Date(s);
const gan = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: ${a} != ${b}`);

test('vnParts: giờ VN cố định, không theo múi giờ máy', () => {
  assert.deepEqual(vnParts(new Date('2026-11-30T17:30:00Z')), { thang: '2026-12', ngay: '2026-12-01' });
  assert.deepEqual(vnParts(new Date('2026-11-30T16:59:59Z')), { thang: '2026-11', ngay: '2026-11-30' });
  assert.deepEqual(vnParts(new Date('2026-11-26T12:00:00+07:00')), { thang: '2026-11', ngay: '2026-11-26' });
});

test('loadConfig: đọc cấu hình thật, đủ khoá', () => {
  assert.equal(cfg.model, 'claude-fable-5-2');
  assert.equal(cfg.van_hanh, 15);
  assert.equal(cfg.du_phong, 5);
  assert.equal(cfg.nguong, 0.8);
  assert.equal(cfg.tran_ngay, 1.5);
  assert.equal(cfg.tran_leo_thang_thang, 10);
  assert.equal(cfg.gia.input, 8);
  assert.equal(cfg.gia.output, 40);
  assert.equal(DEFAULT_CONFIG, path.join(ROOT, 'tools', 'brain', 'fable.json'));
});

test('loadConfig: thiếu khoá bắt buộc thì ném lỗi nêu tên khoá', () => {
  const f = path.join(TMP, 'cfg-thieu.json');
  fs.writeFileSync(f, JSON.stringify({ gia: { input: 8 }, van_hanh: 15 }));
  assert.throws(() => loadConfig(f), /gia\.output/);
  const g = path.join(TMP, 'cfg-thieu2.json');
  fs.writeFileSync(g, JSON.stringify({ ...cfg, so_chi: '' }));
  assert.throws(() => loadConfig(g), /so_chi/);
});

test('readLedger: file chưa có = rỗng, không lỗi', () => {
  const r = readLedger(path.join(TMP, 'khong-ton-tai.jsonl'));
  assert.deepEqual(r, { entries: [], errors: [] });
});

test('readLedger: bỏ dòng trống, đếm dòng vật lý, tách dòng hỏng', () => {
  const f = ledger([
    E('2026-11-02T10:00:00+07:00', 0.1),
    '',
    '{hong',
    E('2026-11-03T10:00:00+07:00', 0.2),
    '{"at":"khong-phai-ngay","viec":"x","quy":"van_hanh","usd":1}',
    '{"at":"2026-11-04T10:00:00+07:00","viec":"x","quy":"khac","usd":1}',
    '{"at":"2026-11-05T10:00:00+07:00","viec":"x","quy":"van_hanh","usd":-1}',
  ]);
  const r = readLedger(f);
  assert.equal(r.entries.length, 2);
  assert.equal(r.errors.length, 4);
  assert.match(r.errors[0], /^dòng 3/);
  assert.match(r.errors[1], /^dòng 5/);
  assert.match(r.errors[2], /^dòng 6/);
  assert.match(r.errors[3], /^dòng 7/);
});

test('spent: ranh giới tháng/ngày giờ VN + reset ngày 1', () => {
  const f = ledger([
    E('2026-10-20T10:00:00+07:00', 5),
    E('2026-11-30T16:30:00Z', 0.4), // 23:30 ngày 30/11 giờ VN
    E('2026-11-30T17:30:00Z', 0.7), // 00:30 ngày 01/12 giờ VN
  ]);
  const { entries } = readLedger(f);
  const thang12 = spent(entries, { now: nowVN('2026-12-01T08:00:00+07:00'), quy: 'van_hanh' });
  gan(thang12.thang, 0.7, 'reset tháng 1/12');
  gan(thang12.ngay, 0.7, 'ngày 1/12');
  const thang11 = spent(entries, { now: nowVN('2026-11-30T23:50:00+07:00'), quy: 'van_hanh' });
  gan(thang11.thang, 0.4, 'tháng 11');
  gan(thang11.ngay, 0.4, 'ngày 30/11');
  const thang10 = spent(entries, { now: nowVN('2026-10-31T23:00:00+07:00'), quy: 'van_hanh' });
  gan(thang10.thang, 5, 'tháng 10');
});

test('spent: lọc theo quỹ; leo_thang_thang đếm mọi quỹ trong tháng', () => {
  const f = ledger([
    E('2026-11-02T10:00:00+07:00', 1, 'van_hanh'),
    E('2026-11-02T11:00:00+07:00', 2, 'du_phong'),
    E('2026-11-03T10:00:00+07:00', 0.01, 'van_hanh', 'leo-thang'),
    E('2026-11-04T10:00:00+07:00', 0.01, 'du_phong', 'leo-thang'),
    E('2026-10-04T10:00:00+07:00', 0.01, 'van_hanh', 'leo-thang'),
  ]);
  const { entries } = readLedger(f);
  const now = nowVN('2026-11-20T10:00:00+07:00');
  gan(spent(entries, { now, quy: 'van_hanh' }).thang, 1.01, 'quỹ vận hành');
  gan(spent(entries, { now, quy: 'du_phong' }).thang, 2.01, 'quỹ dự phòng');
  gan(spent(entries, { now }).thang, 3.02, 'cả hai quỹ');
  assert.equal(spent(entries, { now }).leo_thang_thang, 2);
});

test('worstCaseUsd: 4 mã việc khớp bảng plan', () => {
  const want = { 'duyet-dang': 0.496, 'ke-hoach-tuan': 0.624, 'leo-thang': 0.248, 'kiem-toan-thang': 0.896 };
  for (const [k, v] of Object.entries(want)) gan(worstCaseUsd(k, { cfg }), v, `worstCaseUsd ${k}`);
  gan(worstCaseUsd('leo-thang', { cfg, inputTokens: 1000 }), 0.208, 'inputTokens ghi đè');
  assert.throws(() => worstCaseUsd('viec-la', { cfg }), /việc lạ/);
});

test('canSpend 1/8: tham-so-sai', () => {
  const f = ledger([E('2026-11-02T10:00:00+07:00', 0.1)]);
  const now = nowVN('2026-11-28T10:00:00+07:00');
  for (const v of [NaN, -1, 0, Infinity, '0.1', undefined, null]) {
    assert.equal(canSpend(v, { cfg, ledgerFile: f, now }).ly_do, 'tham-so-sai', `giá trị ${String(v)}`);
  }
});

test('canSpend 2/8: quy-la', () => {
  const f = ledger([E('2026-11-02T10:00:00+07:00', 0.1)]);
  assert.equal(canSpend(0.1, { quy: 'abc', cfg, ledgerFile: f }).ly_do, 'quy-la');
});

test('canSpend 3/8: so-chi-hong (fail-closed)', () => {
  const f = ledger([E('2026-11-02T10:00:00+07:00', 0.1), '{hong']);
  assert.equal(canSpend(0.1, { cfg, ledgerFile: f }).ly_do, 'so-chi-hong');
});

test('canSpend 4/8: vuot-tran-thang, biên bằng trần vẫn được', () => {
  const now = nowVN('2026-11-28T10:00:00+07:00');
  const f = ledger([E('2026-11-02T10:00:00+07:00', 14.9)]);
  assert.equal(canSpend(0.2, { cfg, ledgerFile: f, now }).ly_do, 'vuot-tran-thang');
  // Quỹ dự phòng để đo biên trần tháng (quỹ vận hành bị ngưỡng 12$ chặn trước).
  const g = ledger([E('2026-11-02T10:00:00+07:00', 4.7, 'du_phong')]);
  const r = canSpend(0.3, { quy: 'du_phong', cfg, ledgerFile: g, now });
  assert.equal(r.ly_do, 'ok', 'bằng trần tháng phải được');
  gan(r.da_chi_thang, 4.7, 'da_chi_thang');
  gan(r.con_lai_thang, 0.3, 'con_lai_thang');
});

test('canSpend 5/8: cham-nguong = 80% quỹ vận hành, bằng ngưỡng vẫn được', () => {
  const now = nowVN('2026-11-28T10:00:00+07:00');
  const f = ledger(Array.from({ length: 12 }, (_, i) => E(`2026-11-${String(i + 1).padStart(2, '0')}T10:00:00+07:00`, 0.97)));
  assert.equal(canSpend(0.5, { cfg, ledgerFile: f, now }).ly_do, 'cham-nguong');
  assert.equal(canSpend(0.3, { cfg, ledgerFile: f, now }).ly_do, 'ok');
  const g = ledger([E('2026-11-02T10:00:00+07:00', 11.5)]);
  assert.equal(canSpend(0.5, { cfg, ledgerFile: g, now }).ly_do, 'ok', '12,0 đúng bằng ngưỡng phải được');
});

test('canSpend 6/8: vuot-tran-ngay, chỉ quỹ vận hành', () => {
  const now = nowVN('2026-11-28T15:00:00+07:00');
  const f = ledger([E('2026-11-28T08:00:00+07:00', 1.2)]);
  assert.equal(canSpend(0.4, { cfg, ledgerFile: f, now }).ly_do, 'vuot-tran-ngay');
  assert.equal(canSpend(0.3, { cfg, ledgerFile: f, now }).ly_do, 'ok', 'bằng trần ngày vẫn được');
  assert.equal(canSpend(0.5, { quy: 'du_phong', cfg, ledgerFile: f, now }).ly_do, 'ok', 'dự phòng không có trần ngày');
  const g = ledger([E('2026-11-27T08:00:00+07:00', 1.4)]);
  assert.equal(canSpend(0.4, { cfg, ledgerFile: g, now }).ly_do, 'ok', 'tiền hôm qua không tính vào trần ngày');
});

test('canSpend 7/8: vuot-tran-leo-thang, reset ngày 1', () => {
  const now = nowVN('2026-11-28T10:00:00+07:00');
  const f = ledger(Array.from({ length: 10 }, (_, i) => E(`2026-11-${String(i + 1).padStart(2, '0')}T10:00:00+07:00`, 0.01, 'van_hanh', 'leo-thang')));
  assert.equal(canSpend(0.1, { viec: 'leo-thang', cfg, ledgerFile: f, now }).ly_do, 'vuot-tran-leo-thang');
  assert.equal(canSpend(0.1, { viec: 'duyet-dang', cfg, ledgerFile: f, now }).ly_do, 'ok');
  assert.equal(canSpend(0.1, { viec: 'leo-thang', cfg, ledgerFile: f, now: nowVN('2026-12-02T10:00:00+07:00') }).ly_do, 'ok');
});

test('canSpend 8/8: ok, sổ chưa có = 0$', () => {
  const now = nowVN('2026-11-28T10:00:00+07:00');
  const r = canSpend(0.1, { cfg, ledgerFile: path.join(TMP, 'chua-co.jsonl'), now });
  assert.equal(r.ok, true);
  assert.equal(r.ly_do, 'ok');
  gan(r.da_chi_thang, 0, 'da_chi_thang rỗng');
  gan(r.da_chi_ngay, 0, 'da_chi_ngay rỗng');
  gan(r.con_lai_thang, 15, 'con_lai_thang đầy');
});

test('canSpend: dự phòng chặn ở 5$, không ăn trần vận hành', () => {
  const now = nowVN('2026-11-28T10:00:00+07:00');
  const f = ledger([E('2026-11-10T10:00:00+07:00', 4.8, 'du_phong', 'qc-plan')]);
  assert.equal(canSpend(0.3, { quy: 'du_phong', cfg, ledgerFile: f, now }).ly_do, 'vuot-tran-thang');
  assert.equal(canSpend(0.2, { quy: 'du_phong', cfg, ledgerFile: f, now }).ly_do, 'ok');
  assert.equal(canSpend(0.5, { cfg, ledgerFile: f, now }).ly_do, 'ok');
});

test('appendSpend: hợp lệ thì nối 1 dòng, thiếu model lấy cfg.model', () => {
  const f = ledger([E('2026-11-02T10:00:00+07:00', 0.1)]);
  const ghi = appendSpend({ at: '2026-11-03T10:00:00+07:00', viec: 'duyet-dang', quy: 'van_hanh', usd: 0.2 }, { ledgerFile: f, cfg });
  assert.equal(ghi.model, cfg.model);
  const r = readLedger(f);
  assert.equal(r.entries.length, 2);
  gan(r.entries[1].usd, 0.2, 'usd dòng mới');
});

test('appendSpend: dòng sai thì ném lỗi, sổ giữ nguyên', () => {
  const f = ledger([E('2026-11-02T10:00:00+07:00', 0.1)]);
  const truoc = fs.readFileSync(f, 'utf8');
  const sai = [
    { at: '2026-11-03T10:00:00+07:00', viec: 'x', quy: 'van_hanh', usd: -1 },
    { at: '2026-11-03T10:00:00+07:00', viec: 'x', quy: 'khac', usd: 1 },
    { at: 'sai', viec: 'x', quy: 'van_hanh', usd: 1 },
    { at: '2026-11-03T10:00:00+07:00', viec: '', quy: 'van_hanh', usd: 1 },
    { at: '2026-11-03T10:00:00+07:00', viec: 'x', quy: 'van_hanh' },
    null,
  ];
  for (const e of sai) assert.throws(() => appendSpend(e, { ledgerFile: f, cfg }), Error, JSON.stringify(e));
  assert.equal(fs.readFileSync(f, 'utf8'), truoc);
  assert.equal(readLedger(f).entries.length, 1);
});

test('sổ chi thật: 2 dòng ghi bù 26/11, dự phòng còn 3,974$', () => {
  const that = path.join(ROOT, cfg.so_chi);
  const r = readLedger(that);
  assert.deepEqual(r.errors, []);
  const bu = r.entries.filter((e) => e.ghi_bu === true);
  assert.deepEqual(bu.map((e) => e.usd).sort(), [0.361, 0.665]);
  assert.ok(bu.every((e) => e.quy === 'du_phong' && String(e.at).startsWith('2026-11-26')));
  const s = spent(r.entries, { now: nowVN('2026-11-27T09:00:00+07:00'), quy: 'du_phong' });
  gan(s.thang, 1.026, 'dự phòng tháng 11');
  gan(cfg.du_phong - s.thang, 3.974, 'dự phòng còn lại');
});
