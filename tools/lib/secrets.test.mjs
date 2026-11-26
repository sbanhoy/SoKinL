// secrets.test.mjs — test loader khoá. CHỈ dùng khoá GIẢ trong thư mục tạm.
// Không mở, không đọc file khoá thật của máy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS = path.resolve(HERE, '..', '..');
const JS = path.join(WS, 'tools', 'lib', 'secrets.mjs');
const SH = path.join(WS, 'tools', 'lib', 'secrets.sh');

const MARK = 'ZZTESTFAKEVALUE';
const FAKE_KEY = `sk-ant-api03-${MARK}${'q'.repeat(60)}`;
const FAKE_TG = `7000000000:${MARK}tg`;

function tmpdir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'sokinl-secrets-test-'));
}

function write(dir, name, content) {
  const p = path.join(dir, name);
  fs.writeFileSync(p, content);
  return p;
}

function runCli(args) {
  return spawnSync(process.execPath, [JS, ...args], { cwd: WS, encoding: 'utf8' });
}

async function mod() {
  return import(JS);
}

// --- parseSecrets ---------------------------------------------------------

test('khoá trơn sk-ant- hiểu là ANTHROPIC_API_KEY', async () => {
  const { parseSecrets } = await mod();
  const r = parseSecrets(`${FAKE_KEY}\n`);
  assert.equal(r.values.ANTHROPIC_API_KEY, FAKE_KEY);
  assert.deepEqual(r.warnings, []);
});

test('bỏ BOM UTF-8 đầu file và CRLF', async () => {
  const { parseSecrets } = await mod();
  const r = parseSecrets(`\uFEFFTELEGRAM_BOT_TOKEN=${FAKE_TG}\r\nX=1\r\n`);
  assert.equal(r.values.TELEGRAM_BOT_TOKEN, FAKE_TG);
  assert.equal(r.values.X, '1');
  assert.deepEqual(r.warnings, []);
});

test('BOM + khoá trơn + CRLF', async () => {
  const { parseSecrets } = await mod();
  const r = parseSecrets(`\uFEFF${FAKE_KEY}\r\n`);
  assert.equal(r.values.ANTHROPIC_API_KEY, FAKE_KEY);
});

test('export, ngoặc kép/đơn, comment, dòng trống', async () => {
  const { parseSecrets } = await mod();
  const text = [
    '# ghi chú',
    '',
    `export ANTHROPIC_API_KEY="${FAKE_KEY}"`,
    `TELEGRAM_BOT_TOKEN='${FAKE_TG}'`,
    '  GEMINI_API_KEY = abc123  ',
    '   # comment thụt lề',
  ].join('\n');
  const r = parseSecrets(text);
  assert.equal(r.values.ANTHROPIC_API_KEY, FAKE_KEY);
  assert.equal(r.values.TELEGRAM_BOT_TOKEN, FAKE_TG);
  assert.equal(r.values.GEMINI_API_KEY, 'abc123');
  assert.deepEqual(r.warnings, []);
});

test('dòng hỏng: cảnh báo có số dòng, KHÔNG kèm nội dung dòng', async () => {
  const { parseSecrets } = await mod();
  const r = parseSecrets(`A=1\nRAC ${MARK} HONG\nbad-name=2\n`);
  assert.equal(r.values.A, '1');
  assert.equal(r.warnings.length, 2);
  assert.match(r.warnings[0], /^dòng 2: /);
  assert.match(r.warnings[1], /^dòng 3: /);
  const joined = r.warnings.join('\n');
  assert.ok(!joined.includes(MARK), 'cảnh báo không được chứa nội dung dòng');
  assert.ok(!joined.includes('bad-name'), 'cảnh báo không được chứa tên sai');
});

test('tên biến sai quy ước bị bỏ qua, giá trị không lọt vào cảnh báo', async () => {
  const { parseSecrets } = await mod();
  const r = parseSecrets(`lower_case=1\n9LEAD=2\n_OK=3\n`);
  assert.deepEqual(r.values, {});
  assert.equal(r.warnings.length, 3);
});

// --- loadSecrets / getSecret ---------------------------------------------

test('thiếu file chính → Error nêu đường dẫn, không nêu nội dung', async () => {
  const { loadSecrets } = await mod();
  const dir = tmpdir();
  const missing = path.join(dir, 'khong-co.env');
  assert.throws(() => loadSecrets({ file: missing }), (e) => {
    assert.ok(e.message.includes('thiếu file khoá'));
    assert.ok(e.message.includes(missing));
    return true;
  });
});

test('object trả về đã đóng băng', async () => {
  const { loadSecrets } = await mod();
  const dir = tmpdir();
  const p = write(dir, 'a.env', `A=1\n`);
  const v = loadSecrets({ file: p });
  assert.ok(Object.isFrozen(v));
  assert.throws(() => { 'use strict'; v.A = '2'; });
  assert.equal(v.A, '1');
});

test('getSecret trả giá trị, tên không có → undefined', async () => {
  const { getSecret } = await mod();
  const dir = tmpdir();
  const p = write(dir, 'b.env', `TELEGRAM_BOT_TOKEN=${FAKE_TG}\n`);
  assert.equal(getSecret('TELEGRAM_BOT_TOKEN', { file: p }), FAKE_TG);
  assert.equal(getSecret('KHONG_CO', { file: p }), undefined);
});

test('fallback file cũ trước 24/12, bỏ từ 24/12/2026', async () => {
  const { loadSecrets } = await mod();
  const dir = tmpdir();
  const main = write(dir, 'main.env', `A=1\n`);
  const old = write(dir, 'old.env', `B=2\nA=cu\n`);
  const before = loadSecrets({
    file: main, legacyFiles: [old], now: new Date('2026-12-01T00:00:00+07:00'),
  });
  assert.equal(before.A, '1', 'file chính phải thắng');
  assert.equal(before.B, '2', 'trước hạn thì lấy từ file cũ');
  const after = loadSecrets({
    file: main, legacyFiles: [old], now: new Date('2026-12-24T00:00:00+07:00'),
  });
  assert.equal(after.B, undefined, 'từ 24/12 bỏ qua file cũ');
  assert.equal(after.A, '1');
});

test('file cũ không tồn tại thì bỏ qua, không ném lỗi', async () => {
  const { loadSecrets } = await mod();
  const dir = tmpdir();
  const main = write(dir, 'main.env', `A=1\n`);
  const v = loadSecrets({
    file: main,
    legacyFiles: [path.join(dir, 'khong-co.env')],
    now: new Date('2026-12-01T00:00:00+07:00'),
  });
  assert.equal(v.A, '1');
});

test('SOKINL_SECRETS_FILE đổi DEFAULT_FILE', async () => {
  const dir = tmpdir();
  const p = write(dir, 'env.env', 'A=1\n');
  const out = execFileSync(process.execPath, [
    '--input-type=module',
    '-e',
    `const m = await import(${JSON.stringify(JS)}); console.log(m.DEFAULT_FILE);`,
  ], { cwd: WS, encoding: 'utf8', env: { ...process.env, SOKINL_SECRETS_FILE: p } });
  assert.equal(out.trim(), p);
});

test('loadSecrets không đọc, không ghi process.env', async () => {
  const { loadSecrets } = await mod();
  const dir = tmpdir();
  const p = write(dir, 'c.env', 'SOKINL_TEST_ONLY=xyz\n');
  const saved = process.env.SOKINL_TEST_ONLY;
  delete process.env.SOKINL_TEST_ONLY;
  try {
    const v = loadSecrets({ file: p });
    assert.equal(v.SOKINL_TEST_ONLY, 'xyz');
    assert.equal(process.env.SOKINL_TEST_ONLY, undefined);
  } finally {
    if (saved !== undefined) process.env.SOKINL_TEST_ONLY = saved;
  }
});

// --- CLI ------------------------------------------------------------------

test('CLI --check-names: in tên + độ dài, KHÔNG in giá trị', () => {
  const dir = tmpdir();
  const p = write(dir, 'cli.env', `ANTHROPIC_API_KEY=${FAKE_KEY}\nTELEGRAM_BOT_TOKEN=${FAKE_TG}\n`);
  const r = runCli(['--check-names', '--file', p]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^ANTHROPIC_API_KEY: có \(\d+ ký tự\)$/m);
  assert.match(r.stdout, new RegExp(`^ANTHROPIC_API_KEY: có \\(${FAKE_KEY.length} ký tự\\)$`, 'm'));
  assert.match(r.stdout, new RegExp(`^TELEGRAM_BOT_TOKEN: có \\(${FAKE_TG.length} ký tự\\)$`, 'm'));
  const all = `${r.stdout}${r.stderr}`;
  assert.ok(!all.includes(MARK), 'output không được chứa giá trị khoá');
  assert.ok(!all.includes('sk-ant-'), 'output không được chứa tiền tố khoá');
});

test('CLI --require thiếu tên → exit 1 và in "thiếu: TÊN"', () => {
  const dir = tmpdir();
  const p = write(dir, 'req.env', `ANTHROPIC_API_KEY=${FAKE_KEY}\n`);
  const r = runCli(['--check-names', '--file', p, '--require', 'ANTHROPIC_API_KEY,TELEGRAM_BOT_TOKEN']);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /^thiếu: TELEGRAM_BOT_TOKEN$/m);
  assert.ok(!`${r.stdout}${r.stderr}`.includes(MARK));
});

test('CLI mặc định --require ANTHROPIC_API_KEY', () => {
  const dir = tmpdir();
  const p = write(dir, 'nod.env', `TELEGRAM_BOT_TOKEN=${FAKE_TG}\n`);
  const r = runCli(['--check-names', '--file', p]);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /^thiếu: ANTHROPIC_API_KEY$/m);
});

test('CLI thiếu file → exit 2, một dòng lỗi, không stack trace', () => {
  const dir = tmpdir();
  const r = runCli(['--check-names', '--file', path.join(dir, 'khong-co.env')]);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /thiếu file khoá/);
  assert.ok(!/\n\s+at /.test(`${r.stdout}${r.stderr}`), 'không được in stack trace');
});

test('CLI cảnh báo dòng hỏng ra stderr, không kèm nội dung', () => {
  const dir = tmpdir();
  const p = write(dir, 'warn.env', `ANTHROPIC_API_KEY=${FAKE_KEY}\nRAC ${MARK}\n`);
  const r = runCli(['--check-names', '--file', p]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /dòng 2/);
  assert.ok(!`${r.stdout}${r.stderr}`.includes(MARK));
});

// --- secrets.sh -----------------------------------------------------------

function runSh(dir, name, content, script) {
  const p = write(dir, name, content);
  return spawnSync('bash', ['-c', script], {
    cwd: WS,
    encoding: 'utf8',
    env: { ...process.env, TEST_SECRETS_FILE: p },
  });
}

test('bash: nạp KEY=value và export biến', () => {
  const dir = tmpdir();
  const r = runSh(dir, 'b.env',
    `# c\nexport ANTHROPIC_API_KEY="${FAKE_KEY}"\nTELEGRAM_BOT_TOKEN=${FAKE_TG}\n`,
    `source "${SH}"; sokinl_load_secrets "$TEST_SECRETS_FILE"; ` +
    `[ "$ANTHROPIC_API_KEY" = '${FAKE_KEY}' ] && [ "$TELEGRAM_BOT_TOKEN" = '${FAKE_TG}' ] && echo OK`);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), 'OK');
});

test('bash: khoá trơn + BOM + CRLF', () => {
  const dir = tmpdir();
  const r = runSh(dir, 'a.env', `\uFEFF${FAKE_KEY}\r\n`,
    `source "${SH}"; sokinl_load_secrets "$TEST_SECRETS_FILE"; [ "$ANTHROPIC_API_KEY" = '${FAKE_KEY}' ] && echo OK`);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), 'OK');
});

test('bash: đang set -x thì giá trị vẫn không lộ, xtrace được khôi phục', () => {
  const dir = tmpdir();
  const r = runSh(dir, 'x.env', `ANTHROPIC_API_KEY=${FAKE_KEY}\n`,
    `source "${SH}"; set -x; sokinl_load_secrets "$TEST_SECRETS_FILE"; ` +
    `case "$-" in *x*) echo XTRACE_BAT ;; *) echo XTRACE_TAT ;; esac; set +x; echo XONG`);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /XTRACE_BAT/, 'phải khôi phục xtrace như trước khi gọi');
  const all = `${r.stdout}${r.stderr}`;
  assert.ok(!all.includes(MARK), 'set -x không được làm lộ giá trị khoá');
  assert.ok(!all.includes('sk-ant-'), 'set -x không được lộ tiền tố khoá');
});

test('bash: thiếu file → stderr 1 dòng, return 1', () => {
  const dir = tmpdir();
  const r = runSh(dir, 'none.env', '',
    `source "${SH}"; sokinl_load_secrets "${path.join(dir, 'khong-co.env')}"; echo "rc=$?"`);
  assert.equal(r.stdout.trim(), 'rc=1');
  assert.match(r.stderr, /thiếu file khoá/);
  assert.equal(r.stderr.trim().split('\n').length, 1);
});

test('bash: dòng hỏng → cảnh báo số dòng, không nội dung', () => {
  const dir = tmpdir();
  const r = runSh(dir, 'bad.env', `A=1\nRAC ${MARK}\n`,
    `source "${SH}"; sokinl_load_secrets "$TEST_SECRETS_FILE"; echo rc=$?`);
  assert.match(r.stdout, /rc=0/);
  assert.match(r.stderr, /dòng 2/);
  assert.ok(!`${r.stdout}${r.stderr}`.includes(MARK));
});

test('bash: mặc định đọc SOKINL_SECRETS_FILE, thiếu thì báo lỗi', () => {
  const dir = tmpdir();
  const p = write(dir, 'd.env', `TELEGRAM_BOT_TOKEN=${FAKE_TG}\n`);
  const r = spawnSync('bash', ['-c',
    `source "${SH}"; sokinl_load_secrets; [ "$TELEGRAM_BOT_TOKEN" = '${FAKE_TG}' ] && echo OK`], {
    cwd: WS,
    encoding: 'utf8',
    env: { ...process.env, SOKINL_SECRETS_FILE: p },
  });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), 'OK');
});

// --- file mẫu -------------------------------------------------------------

test('file mẫu: có ANTHROPIC_API_KEY=, mọi biến đều rỗng giá trị', () => {
  const p = path.join(WS, '.agents', 'secrets.env.example');
  const text = fs.readFileSync(p, 'utf8');
  assert.match(text, /^ANTHROPIC_API_KEY=$/m);
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    assert.match(t, /^[A-Z][A-Z0-9_]*=$/, `dòng phải rỗng giá trị: ${t}`);
  }
  assert.ok(!/sk-ant-[A-Za-z0-9_-]{20,}/.test(text), 'mẫu không được chứa khoá thật');
});

// --- backup ---------------------------------------------------------------

test('backup-to-drive.sh có đủ --exclude file khoá', () => {
  const p = path.join(WS, 'tools', 'backup-to-drive.sh');
  const text = fs.readFileSync(p, 'utf8');
  const excludes = [...text.matchAll(/--exclude='([^']*)'/g)].map((m) => m[1]);
  for (const pat of ['*.env', '.env*', 'secrets*', '*.bak-*', '*.pem', '*.key', '*credentials*', '*token*.json']) {
    assert.ok(excludes.includes(pat), `thiếu --exclude=${pat}`);
  }
});
