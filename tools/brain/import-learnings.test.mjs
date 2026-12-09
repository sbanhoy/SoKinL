// Test cho import-learnings.mjs (P3.3). Hermetic: ECC giả trong thư mục tạm, không mạng.
// Chạy: node --test tools/brain/import-learnings.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const IL = path.join(HERE, 'import-learnings.mjs');

// ECC giả: đọc argv, ghi mỗi lần save vào sổ JSONL, search luôn rỗng.
function dungEccGia() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ecc-gia-'));
  fs.mkdirSync(path.join(root, 'scripts'), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'scripts', 'ecc.js'),
    `const fs = require('node:fs');
const a = process.argv.slice(2);
if (a[0] === 'memory' && a[1] === 'search') process.exit(0);
if (a[0] === 'memory' && a[1] === 'save') {
  let body = '';
  process.stdin.on('data', (d) => { body += d; });
  process.stdin.on('end', () => {
    fs.appendFileSync(process.env.ECC_GIA_SO, JSON.stringify({ args: a, body, harness: process.env.ECC_MEMORY_HARNESS }) + '\\n');
    process.exit(0);
  });
} else { process.exit(0); }
`,
  );
  return root;
}

function dungWorkspace() {
  const R = fs.mkdtempSync(path.join(os.tmpdir(), 'il-ws-'));
  fs.mkdirSync(path.join(R, 'a'), { recursive: true });
  fs.mkdirSync(path.join(R, 'b', 'content-kit'), { recursive: true });
  fs.mkdirSync(path.join(R, 'node_modules', 'x'), { recursive: true });
  fs.mkdirSync(path.join(R, '.agents', 'evolve'), { recursive: true });
  fs.writeFileSync(path.join(R, 'a', 'learnings.md'), '# A\n- Bài một\n- Bài hai\nkhông phải mục\n');
  fs.writeFileSync(path.join(R, 'b', 'content-kit', 'learnings.md'), '- BÀI   MỘT\n- Dòng có sk-abcdefghijklmnopqrstu\n');
  fs.writeFileSync(path.join(R, 'node_modules', 'x', 'learnings.md'), '- Bị bỏ vì node_modules\n');
  fs.writeFileSync(path.join(R, '.agents', 'evolve', 'LEDGER.md'), '# L\n## cycle 1\nThân một.\n## cycle 2\nThân hai.\n');
  const M = fs.mkdtempSync(path.join(os.tmpdir(), 'il-mem-'));
  fs.writeFileSync(path.join(M, 'a.md'), '---\nname: a\n---\n\nThân auto một.\n');
  fs.writeFileSync(path.join(M, 'MEMORY.md'), '- mục lục\n');
  return { R, M };
}

function chay(env, args) {
  const r = spawnSync(process.execPath, [IL, ...args], { encoding: 'utf8', env: { ...process.env, ...env } });
  return r;
}

test('dry: đếm đúng, không lưu, không ghi sổ', () => {
  const ecc = dungEccGia();
  const { R, M } = dungWorkspace();
  const so = path.join(ecc, 'so.jsonl');
  const r = chay({ ECC_ROOT: ecc, ECC_GIA_SO: so }, ['--root', R, '--memory-dir', M, '--dry', '--json']);
  assert.equal(r.status, 0, r.stderr);
  const j = JSON.parse(r.stdout.trim());
  // 2 mục ở a + 2 ở b + 2 khối LEDGER + 1 file auto-memory = 7
  assert.equal(j.muc, 7);
  assert.equal(j.trung, 1); // "BÀI   MỘT" trùng "Bài một" sau chuẩn hoá
  assert.equal(j.khoa, 1); // dòng có sk-…
  assert.equal(j.da_luu, 0);
  assert.equal(j.nguon, 4); // a/learnings, b/content-kit/learnings, LEDGER, memory/a.md
  assert.equal(fs.existsSync(so), false, 'dry không được save');
});

test('chạy thật: lưu 5, mỗi lần save đủ cờ hợp đồng', () => {
  const ecc = dungEccGia();
  const { R, M } = dungWorkspace();
  const so = path.join(ecc, 'so.jsonl');
  const r = chay({ ECC_ROOT: ecc, ECC_GIA_SO: so }, ['--root', R, '--memory-dir', M, '--json']);
  assert.equal(r.status, 0, r.stderr);
  const j = JSON.parse(r.stdout.trim());
  assert.equal(j.da_luu, 5);
  const dong = fs.readFileSync(so, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(dong.length, 5);
  for (const d of dong) {
    assert.equal(d.harness, 'sokinl');
    assert.ok(d.args.includes('--kind') && d.args[d.args.indexOf('--kind') + 1] === 'lesson');
    assert.ok(d.args.includes('--scope') && d.args[d.args.indexOf('--scope') + 1] === 'project');
    assert.ok(d.args.some((t) => /^h-[0-9a-f]{8}$/.test(t)), 'thiếu tag h-<8hex>');
    assert.ok(d.args.includes('--stdin'));
    assert.ok(d.body.length > 0, 'thân rỗng');
  }
});

test('chạy lại: kho đã có tag thì không lưu trùng', () => {
  const ecc = dungEccGia();
  const { R, M } = dungWorkspace();
  const so = path.join(ecc, 'so.jsonl');
  chay({ ECC_ROOT: ecc, ECC_GIA_SO: so }, ['--root', R, '--memory-dir', M, '--json']);
  // ECC giả thứ hai: search --json luôn thấy tag (output text của ECC không in tag).
  fs.writeFileSync(
    path.join(ecc, 'scripts', 'ecc.js'),
    `const a = process.argv.slice(2);
if (a[0] === 'memory' && a[1] === 'search') {
  console.log(JSON.stringify({ results: [{ memory: { tags: [a[2]] }, excerpt: 'co roi' }] }));
  process.exit(0);
}
if (a[0] === 'memory' && a[1] === 'save') { require('node:fs').appendFileSync(process.env.ECC_GIA_SO, 'x\\n'); process.exit(0); }
process.exit(0);
`,
  );
  const r = chay({ ECC_ROOT: ecc, ECC_GIA_SO: so }, ['--root', R, '--memory-dir', M, '--json']);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout.trim()).da_luu, 0);
});

test('thiếu ECC CLI → exit 2, stderr rõ', () => {
  const r = spawnSync('bash', [path.join(HERE, 'ecc.sh'), 'memory', '--help'], {
    encoding: 'utf8',
    env: { ...process.env, ECC_ROOT: path.join(os.tmpdir(), 'khong-co-ecc-xyz') },
  });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /không thấy ECC CLI/);
});
