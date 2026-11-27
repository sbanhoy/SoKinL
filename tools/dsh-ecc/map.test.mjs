// map.test.mjs — test thuần cho tools/dsh-ecc/map.mjs (node:test, không cần DSH).
// Hợp đồng: .agents/tasks/p43-dsh-ecc-bridge-2711.md §Hợp đồng.
// Không mạng, không đụng ~/.dsh, không ghi ngoài thư mục tạm.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { decide, payloadFor, eccRoot, hookEnv } from './map.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const CLI = join(here, 'map.mjs')

const bash = command => ({ name: 'bash', arguments: { command } })
const write = (file_path, content = 'x') => ({ name: 'write', arguments: { file_path, content } })
const edit = file_path => ({
  name: 'edit',
  arguments: { file_path, old_string: '{}', new_string: '{ }' },
})

function thu(exec, env) {
  const out = execFileSync(process.execPath, [CLI, '--thu', JSON.stringify(exec)], {
    encoding: 'utf8',
    env: { ...process.env, ...env },
  })
  return JSON.parse(out)
}

// ── 1. Chặn bỏ qua git hook ───────────────────────────────────────────────────
test('chan git commit --no-verify', () => {
  const d = decide(bash('git commit --no-verify -m "x"'))
  assert.equal(d.kind, 'deny')
  assert.equal(d.hook, 'pre:bash:dispatcher')
  assert.match(d.reason, /no-verify/i)
})

test('chan git commit -n (viết tắt)', () => {
  const d = decide(bash('git commit -n -m "x"'))
  assert.equal(d.kind, 'deny')
})

// ── 2. Cho qua lệnh bình thường ──────────────────────────────────────────────
for (const cmd of ['git commit -m "x"', 'echo ok', 'npm run dev', 'git push origin feat/x']) {
  test(`cho qua: ${cmd}`, () => {
    const d = decide(bash(cmd))
    assert.equal(d.kind, 'allow', JSON.stringify(d))
    assert.equal(d.loi, undefined, JSON.stringify(d))
  })
}

// ── 3. Chặn sửa config lint có sẵn, cho sửa code ────────────────────────────
test('chan write .eslintrc.json co san / cho write src/a.js', () => {
  const proj = mkdtempSync(join(tmpdir(), 'p43-proj-'))
  mkdirSync(join(proj, 'src'), { recursive: true })
  writeFileSync(join(proj, '.eslintrc.json'), '{}\n')
  writeFileSync(join(proj, 'src', 'a.js'), 'x\n')

  const chan = decide(write(join(proj, '.eslintrc.json'), '{}'))
  assert.equal(chan.kind, 'deny')
  assert.equal(chan.hook, 'pre:config-protection')

  const choPhep = decide(write(join(proj, 'src', 'a.js'), 'y'))
  assert.equal(choPhep.kind, 'allow', JSON.stringify(choPhep))
  assert.equal(choPhep.loi, undefined)
})

test('chan edit .eslintrc.json', () => {
  const proj = mkdtempSync(join(tmpdir(), 'p43-proj-'))
  writeFileSync(join(proj, '.eslintrc.json'), '{}\n')
  const d = decide(edit(join(proj, '.eslintrc.json')))
  assert.equal(d.kind, 'deny')
  assert.equal(d.hook, 'pre:config-protection')
})

test('write vao config moi (chua co file) duoc phep', () => {
  const proj = mkdtempSync(join(tmpdir(), 'p43-proj-'))
  const d = decide(write(join(proj, '.eslintrc.json'), '{}'))
  assert.equal(d.kind, 'allow')
})

// ── 4. Tool khác không chạy tiến trình con ──────────────────────────────────
test('tool khac (read/apply_patch) → allow, hook null, khong spawn', () => {
  for (const name of ['read', 'read_image', 'apply_patch', 'grep', 'bash_persistent']) {
    const d = decide({ name, arguments: { file_path: '/etc/hosts' } })
    assert.deepEqual(d, { kind: 'allow', hook: null })
    assert.equal(payloadFor({ name }), null)
  }
})

// ── 5. Fail-open khi ECC hỏng ───────────────────────────────────────────────
test('fail-open khi ECC_ROOT sai: allow + loi', () => {
  const d = decide(bash('git commit --no-verify -m "x"'), { env: { ...process.env, ECC_ROOT: join(tmpdir(), 'p43-khong-co-ecc') } })
  assert.equal(d.kind, 'allow')
  assert.ok(d.loi && d.loi.length > 0, JSON.stringify(d))
})

test('fail-open khi hook chet giua chung (exit != 0,2)', () => {
  // ECC_ROOT tro vao thu muc co script gia chet voi exit 3
  const fake = mkdtempSync(join(tmpdir(), 'p43-ecc-'))
  mkdirSync(join(fake, 'scripts', 'hooks'), { recursive: true })
  writeFileSync(join(fake, 'scripts', 'hooks', 'pre-bash-dispatcher.js'), 'process.exit(3)\n')
  const d = decide(bash('git commit -m "x"'), { env: { ...process.env, ECC_ROOT: fake } })
  assert.equal(d.kind, 'allow')
  assert.match(String(d.loi), /exit 3/)
})

// ── 6. Nhận cả hai kiểu tên khoá đối số ────────────────────────────────────
test('nhan file_path lan path; command lan cmd', () => {
  assert.equal(decide(bash('git commit --no-verify -m x')).kind, 'deny')
  assert.equal(decide({ name: 'bash', arguments: { cmd: 'git commit --no-verify -m x' } }).kind, 'deny')
  const proj = mkdtempSync(join(tmpdir(), 'p43-proj-'))
  writeFileSync(join(proj, '.eslintrc.json'), '{}\n')
  assert.equal(decide({ name: 'write', arguments: { path: join(proj, '.eslintrc.json') } }).kind, 'deny')
})

// ── 7. Env profile minimal ──────────────────────────────────────────────────
test('env hook dat profile minimal + tat 3 hook nang', () => {
  const env = hookEnv('/tmp/x', { PATH: '/bin' })
  assert.equal(env.ECC_HOOK_PROFILE, 'minimal')
  assert.equal(env.ECC_GATEGUARD, 'off')
  assert.match(env.ECC_DISABLED_HOOKS, /pre:bash:gateguard-fact-force/)
})

test('ECC_ROOT mac dinh la ~/ECC', () => {
  assert.equal(eccRoot({}), join(process.env.HOME, 'ECC'))
  assert.equal(eccRoot({ ECC_ROOT: '/tmp/z' }), '/tmp/z')
})

// ── 8. CLI in dung mot dong JSON, exit 0 ────────────────────────────────────
test('CLI --thu in 1 dong JSON va exit 0', () => {
  const out = thu(bash('git commit --no-verify -m x'))
  assert.equal(out.kind, 'deny')
  const lines = execFileSync(process.execPath, [CLI, '--thu', JSON.stringify({ name: 'read' })], {
    encoding: 'utf8',
  }).trim().split('\n')
  assert.equal(lines.length, 1)
  assert.equal(JSON.parse(lines[0]).kind, 'allow')
})
