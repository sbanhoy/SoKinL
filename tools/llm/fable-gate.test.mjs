// fable-gate.test.mjs — test cổng Fable. KHÔNG gọi API thật, KHÔNG đọc khoá thật.
// Mọi case dùng client giả + sổ chi giả. Case thiếu SDK chạy trên bản chép ở thư mục tạm
// (không có node_modules) nên không bao giờ chạm cây thật.
//
//   node --test tools/llm/fable-gate.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { goiFable, MODEL, VIEC, GIA, mucXauNhat } from './fable-gate.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS = path.resolve(HERE, '..', '..');
const GATE = path.join(HERE, 'fable-gate.mjs');

const SCHEMA = {
  type: 'object',
  properties: {
    chon: { type: 'string', enum: ['dang', 'hoan', 'chuyen-anh'] },
    ly_do: { type: 'string' },
    tu_tin: { type: 'string' },
  },
  required: ['chon', 'ly_do', 'tu_tin'],
  additionalProperties: false,
};
const KET_QUA = { chon: 'hoan', ly_do: 'thieu bang chung', tu_tin: 'cao' };
const SYS = 'Ban la nguoi duyet. Chi tra JSON.';
const PROMPT = 'Video thu: duyet dang? Bằng chứng: QC xanh, không có claim y tế.';

const phanHoi = (stop_reason = 'end_turn', text = JSON.stringify(KET_QUA), usage) => ({
  id: 'msg_gia',
  type: 'message',
  role: 'assistant',
  model: MODEL,
  stop_reason,
  stop_sequence: null,
  stop_details: stop_reason === 'refusal' ? { type: 'refusal', category: 'cyber', explanation: 'gia' } : null,
  content: [
    { type: 'thinking', thinking: '', signature: 'sig' },
    { type: 'text', text },
  ],
  usage: usage || { input_tokens: 1000, output_tokens: 2000, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 },
});

function clientGia(reply) {
  const calls = [];
  return {
    calls,
    messages: {
      create: async (req) => {
        calls.push(JSON.parse(JSON.stringify(req)));
        if (reply instanceof Error) throw reply;
        return reply;
      },
      stream: () => {
        throw new Error('cổng không được stream');
      },
    },
  };
}

function budgetGia({ allow = true, record = true, append = false } = {}) {
  const can = [];
  const recs = [];
  const b = {
    can,
    recs,
    canSpend: async (usd, o) => {
      can.push({ usd, ...(o || {}) });
      return allow;
    },
  };
  if (record) b.recordSpend = async (e) => void recs.push(e);
  if (append) b.appendSpend = async (e, o) => void recs.push({ entry: e, opts: o });
  return b;
}

const bytes = (s) => Buffer.byteLength(s, 'utf8');
const near = (a, b, eps = 1e-9) => typeof a === 'number' && Math.abs(a - b) <= eps;

async function goi(o) {
  try {
    return await goiFable({ system: SYS, prompt: PROMPT, schema: SCHEMA, ...o });
  } catch (e) {
    return { __nem: String(e && e.message) };
  }
}

// ---------- hợp đồng hằng số ----------
test('MODEL ghi cứng, 4 mã việc đóng băng đúng tham số', () => {
  assert.equal(MODEL, 'claude-fable-5-2');
  assert.ok(Object.isFrozen(VIEC));
  assert.deepEqual(Object.keys(VIEC).sort(), ['duyet-dang', 'ke-hoach-tuan', 'kiem-toan-thang', 'leo-thang']);
  assert.deepEqual({ ...VIEC['duyet-dang'] }, { max_tokens: 10000, effort: 'medium' });
  assert.deepEqual({ ...VIEC['ke-hoach-tuan'] }, { max_tokens: 12000, effort: 'medium' });
  assert.deepEqual({ ...VIEC['leo-thang'] }, { max_tokens: 5000, effort: 'low' });
  assert.deepEqual({ ...VIEC['kiem-toan-thang'] }, { max_tokens: 16000, effort: 'medium' });
  assert.deepEqual({ ...GIA }, { input: 8, output: 40, cache_read: 0.2, cache_write: 10 });
});

test('mucXauNhat = (byte vào × giá vào + max_tokens × giá ra)/1e6', () => {
  const xau = mucXauNhat({ viec: 'duyet-dang', system: SYS, prompt: PROMPT, schema: SCHEMA });
  const mong = (bytes(SYS) + bytes(PROMPT) + bytes(JSON.stringify(SCHEMA))) * 8 + 10000 * 40;
  assert.ok(near(xau, mong / 1e6), `got=${xau} mong=${mong / 1e6}`);
  const xauLeo = mucXauNhat({ viec: 'leo-thang', system: '', prompt: '', schema: SCHEMA });
  assert.ok(near(xauLeo, (bytes(JSON.stringify(SCHEMA)) * 8 + 5000 * 40) / 1e6));
  assert.equal(mucXauNhat({ viec: 'ma-la', schema: SCHEMA }), (bytes(JSON.stringify(SCHEMA)) * 8) / 1e6);
});

// ---------- nhánh 1: mã việc ----------
test('mã việc lạ → chặn, không đụng client, không đụng sổ', async () => {
  for (const v of ['viet-bai', '', undefined, null, 7, 'DUYET-DANG', 'duyet-dang ', 'leo-thang;rm', '__proto__', 'toString', 'hasOwnProperty']) {
    const c = clientGia(phanHoi());
    const b = budgetGia();
    const r = await goi({ viec: v, client: c, budget: b });
    assert.equal(r.trang_thai, 'chan', `viec=${String(v)} → ${JSON.stringify(r)}`);
    assert.equal(r.ly_do, 'viec-khong-hop-le');
    assert.equal(c.calls.length, 0, `viec=${String(v)} không được gọi client`);
    assert.equal(b.can.length, 0, `viec=${String(v)} không được hỏi sổ`);
  }
});

// ---------- nhánh 2: quỹ ----------
test('quỹ dự phòng cần cờ, quỹ lạ bị chặn', async () => {
  const c1 = clientGia(phanHoi());
  const b1 = budgetGia();
  const r1 = await goi({ viec: 'duyet-dang', quy: 'du_phong', client: c1, budget: b1 });
  assert.equal(r1.ly_do, 'du-phong-can-co');
  assert.equal(c1.calls.length, 0);
  assert.equal(b1.can.length, 0);

  const c2 = clientGia(phanHoi());
  const b2 = budgetGia();
  const r2 = await goi({ viec: 'duyet-dang', quy: 'du_phong', duPhong: true, client: c2, budget: b2 });
  assert.equal(r2.trang_thai, 'ok');
  assert.equal(c2.calls.length, 1);
  assert.equal(b2.can[0].quy, 'du_phong');
  assert.equal(b2.recs[0].quy, 'du_phong');

  for (const quy of ['quy-la', '', null]) {
    const c = clientGia(phanHoi());
    const r = await goi({ viec: 'duyet-dang', quy, client: c, budget: budgetGia() });
    assert.equal(r.ly_do, 'quy-khong-hop-le');
    assert.equal(c.calls.length, 0);
  }
});

// ---------- nhánh 3: schema ----------
test('công tắc fable.json: enabled:false → chặn trước sổ/client; thiếu file/thiếu khoá coi như bật', async () => {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'fable-switch-'));
  const file = (ten, noiDung) => {
    const p = path.join(T, ten);
    fs.writeFileSync(p, noiDung);
    return p;
  };
  try {
    const tat = file('tat.json', '{"enabled":false}');
    const bat = file('bat.json', '{"enabled":true}');
    const thieuKhoa = file('thieu-khoa.json', '{"model":"claude-fable-5-2"}');
    const hong = file('hong.json', 'khong phai json');

    for (const [ten, p] of [
      ['enabled:false', tat],
      ['enabled:false + quy du phong', tat],
    ]) {
      const c = clientGia(phanHoi());
      const b = budgetGia();
      const r = await goi({ viec: 'duyet-dang', fableJson: p, client: c, budget: b });
      assert.equal(r.trang_thai, 'chan', ten);
      assert.equal(r.ly_do, 'fable-tat', ten);
      assert.equal(c.calls.length, 0, `${ten} không được gọi client`);
      assert.equal(b.can.length, 0, `${ten} không được hỏi sổ`);
    }

    // mã việc sai vẫn thắng công tắc (kiểm mã trước)
    const c0 = clientGia(phanHoi());
    const r0 = await goi({ viec: 'viet-bai', fableJson: tat, client: c0, budget: budgetGia() });
    assert.equal(r0.ly_do, 'viec-khong-hop-le');
    assert.equal(c0.calls.length, 0);

    for (const [ten, p] of [
      ['enabled:true', bat],
      ['thiếu khoá enabled', thieuKhoa],
      ['file hỏng', hong],
      ['file không tồn tại', path.join(T, 'khong-co.json')],
    ]) {
      const c = clientGia(phanHoi());
      const b = budgetGia();
      const r = await goi({ viec: 'duyet-dang', fableJson: p, client: c, budget: b });
      assert.equal(r.trang_thai, 'ok', `${ten} → ${JSON.stringify(r)}`);
      assert.equal(c.calls.length, 1, ten);
      assert.equal(b.recs.length, 1, ten);
    }

    // mặc định đọc fable.json thật của workspace: đang bật
    const cThat = clientGia(phanHoi());
    const rThat = await goi({ viec: 'duyet-dang', client: cThat, budget: budgetGia() });
    assert.equal(rThat.trang_thai, 'ok');
  } finally {
    fs.rmSync(T, { recursive: true, force: true });
  }
});

test('thiếu/sai schema → chặn trước khi hỏi sổ', async () => {
  for (const schema of [undefined, null, 'json', 3, []]) {
    const c = clientGia(phanHoi());
    const b = budgetGia();
    const r = await goi({ viec: 'duyet-dang', schema, client: c, budget: b });
    assert.equal(r.trang_thai, 'chan', JSON.stringify(schema));
    assert.equal(r.ly_do, 'thieu-schema');
    assert.equal(c.calls.length, 0);
    assert.equal(b.can.length, 0);
  }
});

// ---------- nhánh 4: sổ chi ----------
test('sổ thiếu canSpend / thiếu hàm ghi sổ → chặn, không gọi', async () => {
  const c1 = clientGia(phanHoi());
  const r1 = await goi({ viec: 'duyet-dang', client: c1, budget: { } });
  assert.equal(r1.ly_do, 'khong-co-so-chi');
  assert.equal(c1.calls.length, 0);

  const c2 = clientGia(phanHoi());
  const r2 = await goi({ viec: 'duyet-dang', client: c2, budget: budgetGia({ record: false }) });
  assert.equal(r2.ly_do, 'khong-ghi-duoc-so');
  assert.equal(c2.calls.length, 0);
});

test('appendSpend được dùng khi vắng recordSpend, có ledgerFile', async () => {
  const c = clientGia(phanHoi());
  const b = budgetGia({ record: false, append: true });
  const r = await goi({ viec: 'leo-thang', client: c, budget: b });
  assert.equal(r.trang_thai, 'ok');
  assert.equal(b.recs.length, 1);
  assert.equal(b.recs[0].entry.viec, 'leo-thang');
  assert.ok(String(b.recs[0].opts?.ledgerFile || '').endsWith('/.agents/state/fable-spend.jsonl'));
});

test('recordSpend thắng appendSpend khi có cả hai', async () => {
  const c = clientGia(phanHoi());
  const b = budgetGia({ append: true });
  b.appendSpend = async () => {
    throw new Error('không được gọi appendSpend');
  };
  const r = await goi({ viec: 'leo-thang', client: c, budget: b });
  assert.equal(r.trang_thai, 'ok');
  assert.equal(b.recs.length, 1);
  assert.equal(b.recs[0].viec, 'leo-thang');
});

// ---------- nhánh 5: trần ----------
test('vượt trần (false / {ok:false} / ném lỗi) → chặn, client không được gọi', async () => {
  for (const allow of [false, { ok: false, ly_do: 'vuot-tran-ngay' }]) {
    const c = clientGia(phanHoi());
    const b = budgetGia({ allow });
    const r = await goi({ viec: 'duyet-dang', client: c, budget: b });
    assert.equal(r.trang_thai, 'chan');
    assert.equal(r.ly_do, 'vuot-tran');
    assert.equal(typeof r.xau_nhat_usd, 'number');
    assert.ok(r.xau_nhat_usd > 0.4);
    assert.equal(c.calls.length, 0);
    assert.equal(b.can.length, 1);
    assert.equal(b.recs.length, 0);
  }

  const c = clientGia(phanHoi());
  const b = budgetGia();
  b.canSpend = async () => {
    throw new Error('sổ hỏng');
  };
  const r = await goi({ viec: 'duyet-dang', client: c, budget: b });
  assert.equal(r.ly_do, 'vuot-tran');
  assert.equal(c.calls.length, 0);
});

test('canSpend nhận đúng mức xấu nhất + viec + quy', async () => {
  const c = clientGia(phanHoi());
  const b = budgetGia();
  await goi({ viec: 'duyet-dang', client: c, budget: b });
  const mong = ((bytes(SYS) + bytes(PROMPT) + bytes(JSON.stringify(SCHEMA))) * 8 + 10000 * 40) / 1e6;
  assert.ok(near(b.can[0].usd, mong, 1e-6), `got=${b.can[0].usd} mong=${mong}`);
  assert.equal(b.can[0].viec, 'duyet-dang');
  assert.equal(b.can[0].quy, 'van_hanh');
});

// ---------- nhánh 6 + 7: gọi ----------
test('gọi bình thường: request đúng hợp đồng, kết quả + sổ chi đúng', async () => {
  for (const [viec, v] of Object.entries(VIEC)) {
    const c = clientGia(phanHoi());
    const b = budgetGia();
    const r = await goi({ viec, client: c, budget: b });
    assert.equal(c.calls.length, 1, viec);
    const q = c.calls[0];
    assert.equal(q.model, MODEL);
    assert.equal(q.max_tokens, v.max_tokens);
    assert.equal(q.system, SYS);
    assert.equal(q.output_config.effort, v.effort);
    assert.equal(q.output_config.format.type, 'json_schema');
    assert.deepEqual(q.output_config.format.schema, SCHEMA);
    assert.equal(q.messages.length, 1);
    assert.equal(q.messages[0].role, 'user');
    assert.equal(q.messages[0].content, PROMPT);
    for (const k of ['thinking', 'temperature', 'top_p', 'top_k', 'fallbacks', 'betas', 'stream', 'output_format']) {
      assert.ok(!(k in q), `${viec} không được gửi ${k}`);
    }
    assert.equal(r.trang_thai, 'ok');
    assert.deepEqual(r.ket_qua, KET_QUA);
    assert.ok(near(r.usd, 0.088, 1e-9), `usd=${r.usd}`);
    assert.equal(b.recs.length, 1);
    const e = b.recs[0];
    assert.ok(near(e.usd, 0.088, 1e-9));
    assert.equal(e.viec, viec);
    assert.equal(e.quy, 'van_hanh');
    assert.equal(e.model, MODEL);
    assert.equal(e.input_tokens, 1000);
    assert.equal(e.output_tokens, 2000);
    assert.equal(e.stop_reason, 'end_turn');
    assert.ok(!Number.isNaN(Date.parse(e.at)), `at phải ISO hợp lệ: ${e.at}`);
  }
});

test('tính tiền có cache read/write', async () => {
  const c = clientGia(
    phanHoi('end_turn', JSON.stringify(KET_QUA), {
      input_tokens: 1000000,
      output_tokens: 0,
      cache_read_input_tokens: 1000000,
      cache_creation_input_tokens: 1000000,
    }),
  );
  const b = budgetGia();
  const r = await goi({ viec: 'leo-thang', client: c, budget: b });
  assert.ok(near(r.usd, 8 + 0.2 + 10, 1e-6), `usd=${r.usd}`);
});

// ---------- nhánh 8 + 9: stop_reason ----------
test('refusal → chuyển anh (kèm category), vẫn ghi sổ, gọi đúng 1 lần', async () => {
  const c = clientGia(phanHoi('refusal', ''));
  const b = budgetGia();
  const r = await goi({ viec: 'duyet-dang', client: c, budget: b });
  assert.equal(r.trang_thai, 'chuyen-anh');
  assert.equal(r.ly_do, 'refusal');
  assert.equal(r.category, 'cyber');
  assert.equal(c.calls.length, 1);
  assert.equal(b.recs.length, 1);
  assert.equal(b.recs[0].stop_reason, 'refusal');
});

test('max_tokens → chuyển anh, vẫn ghi sổ', async () => {
  const c = clientGia(phanHoi('max_tokens', '{"chon":"ho'));
  const b = budgetGia();
  const r = await goi({ viec: 'kiem-toan-thang', client: c, budget: b });
  assert.equal(r.trang_thai, 'chuyen-anh');
  assert.equal(r.ly_do, 'max-tokens');
  assert.equal(c.calls.length, 1);
  assert.equal(b.recs.length, 1);
});

test('stop_reason lạ → chuyển anh stop-<x>', async () => {
  const c = clientGia(phanHoi('pause_turn'));
  const r = await goi({ viec: 'leo-thang', client: c, budget: budgetGia() });
  assert.equal(r.trang_thai, 'chuyen-anh');
  assert.equal(r.ly_do, 'stop-pause_turn');
});

test('JSON hỏng / thiếu khối text → chuyển anh json-hong', async () => {
  const c1 = clientGia(phanHoi('end_turn', 'khong phai json'));
  const r1 = await goi({ viec: 'leo-thang', client: c1, budget: budgetGia() });
  assert.equal(r1.trang_thai, 'chuyen-anh');
  assert.equal(r1.ly_do, 'json-hong');

  const resp = phanHoi('end_turn', '');
  resp.content = [{ type: 'thinking', thinking: '', signature: 'sig' }];
  const c2 = clientGia(resp);
  const r2 = await goi({ viec: 'leo-thang', client: c2, budget: budgetGia() });
  assert.equal(r2.ly_do, 'json-hong');
});

test('lỗi API → loi api-loi, gọi đúng 1 lần, không ném, không ghi sổ', async () => {
  const err = Object.assign(new Error('Overloaded'), { status: 529 });
  const c = clientGia(err);
  const b = budgetGia();
  const r = await goi({ viec: 'ke-hoach-tuan', client: c, budget: b });
  assert.equal(r.trang_thai, 'loi');
  assert.equal(r.ly_do, 'api-loi');
  assert.equal(r.ma, 529);
  assert.equal(c.calls.length, 1);
  assert.equal(b.recs.length, 0);
  assert.ok(!('__nem' in r));
});

test('ghi sổ sau gọi hỏng → vẫn trả kết quả, có canh_bao', async () => {
  const c = clientGia(phanHoi());
  const b = budgetGia();
  b.recordSpend = async () => {
    throw new Error('đĩa đầy');
  };
  const r = await goi({ viec: 'leo-thang', client: c, budget: b });
  assert.equal(r.trang_thai, 'ok');
  assert.deepEqual(r.ket_qua, KET_QUA);
  assert.equal(r.canh_bao, 'khong-ghi-duoc-so-sau-goi');
});

// ---------- nhánh 6 (thiếu SDK): chạy trên bản chép ở thư mục tạm ----------
test('thiếu SDK (cây tạm không node_modules) → loi thieu-sdk, không đọc khoá', async () => {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'fable-gate-test-'));
  try {
    for (const rel of ['tools/llm/fable-gate.mjs', 'tools/lib/secrets.mjs', 'tools/brain/package.json']) {
      const src = path.join(WS, rel);
      const dst = path.join(T, rel);
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(src, dst);
    }
    const truoc = process.env.SOKINL_SECRETS_FILE;
    process.env.SOKINL_SECRETS_FILE = path.join(T, 'khong-co-khoa.env');
    try {
      const mod = await import(pathToFileURL(path.join(T, 'tools/llm/fable-gate.mjs')).href);
      const b = budgetGia();
      const r = await mod.goiFable({ viec: 'leo-thang', system: 's', prompt: 'p', schema: SCHEMA, budget: b });
      assert.equal(r.trang_thai, 'loi');
      assert.equal(r.ly_do, 'thieu-sdk');
      assert.equal(b.can.length, 1);
      assert.equal(b.recs.length, 0);
    } finally {
      if (truoc === undefined) delete process.env.SOKINL_SECRETS_FILE;
      else process.env.SOKINL_SECRETS_FILE = truoc;
    }
  } finally {
    fs.rmSync(T, { recursive: true, force: true });
  }
});

// ---------- CLI ----------
test('CLI: mã lạ exit 4, JSON một dòng, không stack trace', () => {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'fable-gate-cli-'));
  try {
    const p = path.join(T, 'p.txt');
    const s = path.join(T, 's.json');
    fs.writeFileSync(p, PROMPT);
    fs.writeFileSync(s, JSON.stringify(SCHEMA));
    const env = { ...process.env, SOKINL_SECRETS_FILE: path.join(T, 'khong-co.env'), ANTHROPIC_BASE_URL: 'http://127.0.0.1:9' };
    delete env.ANTHROPIC_API_KEY;
    const a = spawnSync(process.execPath, [GATE, '--viec', 'viet-bai', '--prompt-file', p, '--schema-file', s], { env, encoding: 'utf8', timeout: 30000 });
    assert.equal(a.status, 4, a.stderr.slice(0, 300));
    const j = JSON.parse(a.stdout.trim().split('\n').pop());
    assert.equal(j.trang_thai, 'chan');
    assert.equal(j.ly_do, 'viec-khong-hop-le');
    assert.ok(!/^\s+at /m.test(a.stdout + a.stderr), 'không được in stack trace');

    const d = spawnSync(process.execPath, [GATE, '--viec', 'duyet-dang', '--quy', 'du_phong', '--prompt-file', p, '--schema-file', s], { env, encoding: 'utf8', timeout: 30000 });
    assert.equal(d.status, 4);
    assert.equal(JSON.parse(d.stdout.trim().split('\n').pop()).ly_do, 'du-phong-can-co');

    const m = spawnSync(process.execPath, [GATE, '--viec', 'duyet-dang', '--prompt-file', path.join(T, 'khong-co.txt'), '--schema-file', s], { env, encoding: 'utf8', timeout: 30000 });
    assert.equal(m.status, 4);
    assert.equal(JSON.parse(m.stdout.trim().split('\n').pop()).trang_thai, 'chan');
  } finally {
    fs.rmSync(T, { recursive: true, force: true });
  }
});

// ---------- không bao giờ ném ----------
test('tham số rỗng hoàn toàn → chan, không ném', async () => {
  const r = await goiFable();
  assert.equal(r.trang_thai, 'chan');
  assert.equal(r.ly_do, 'viec-khong-hop-le');
});
