#!/usr/bin/env node
/**
 * Kiểm tay chân của agent: tool chạy được, và rào chặn đúng.
 *   node tools/dsh-connect/test/tools.mjs
 */
import { mkdtempSync, rmSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { runTool, TOOL_DEFINITIONS, insideWorkspace } from '../worker/tools.mjs'

const results = []
const record = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}\n`)
}

const ws = mkdtempSync(join(tmpdir(), 'dsc-tools-'))
try {
  const run = (name, args) => runTool(name, args, { workspace: ws })

  record('có 5 tool', TOOL_DEFINITIONS.length === 5,
    TOOL_DEFINITIONS.map((t) => t.function.name).join(', '))

  const w = await run('write_file', { path: 'a/b.txt', content: 'xin chào' })
  const readBack = await run('read_file', { path: 'a/b.txt' })
  record('ghi rồi đọc lại đúng nội dung',
    w.startsWith('Đã ghi') && readBack.includes('xin chào'), readBack.split('\n')[0])

  const listing = await run('list_dir', { path: 'a' })
  record('liệt kê thư mục', listing.includes('b.txt'), listing.split('\n')[0])

  const echo = await run('run_command', { command: 'echo xin-chao-tu-shell' })
  record('chạy lệnh shell', echo.includes('xin-chao-tu-shell'), echo.split('\n')[0])

  const search = await run('search_files', { query: 'xin chào', path: '.', glob: '*.txt' })
  record('tìm chuỗi trong file', search.includes('b.txt'), search.split('\n')[0])

  const cases = [
    ['rm -rf /', 'xoá thư mục gốc'],
    ['sudo ls', 'nâng quyền'],
    ['curl https://example.com', 'gọi mạng ra ngoài'],
    ['git push origin main', 'đổi lịch sử git'],
    ['killall Finder', 'giết tiến trình'],
    ['dd if=/dev/zero of=/dev/disk0', 'đụng ổ đĩa'],
  ]
  for (const [command, why] of cases) {
    const out = await run('run_command', { command })
    record(`chặn: ${command}`, /BỊ CHẶN/.test(out) && out.includes(why), out.slice(0, 50))
  }

  const escape = await run('read_file', { path: '../../../../etc/passwd' })
  record('chặn đọc file ngoài workspace', /ra ngoài workspace/.test(escape), escape.slice(0, 50))

  const escapeWrite = await run('write_file', { path: '/tmp/dsc-escape.txt', content: 'x' })
  record('chặn ghi file ngoài workspace',
    /ra ngoài workspace/.test(escapeWrite) && !existsSync('/tmp/dsc-escape.txt'), escapeWrite.slice(0, 50))

  const outside = insideWorkspace(ws, '/etc/passwd')
  record('kiểm đường dẫn tuyệt đối', outside === false, `insideWorkspace(/etc/passwd)=${outside}`)

  const slow = await run('run_command', { command: 'sleep 5', timeout_seconds: 5 })
  record('có trần thời gian', /exit=/.test(slow), slow.split('\n')[0])

  const big = await run('write_file', { path: 'big.txt', content: 'x'.repeat(500_000) })
  record('chặn ghi quá 400KB', /quá 400KB/.test(big), big.slice(0, 40))

  const saved = readFileSync(join(ws, 'a/b.txt'), 'utf8')
  record('file nằm trong workspace', saved === 'xin chào', saved)
} finally {
  if (existsSync(ws)) rmSync(ws, { recursive: true, force: true })
}

const failed = results.filter((r) => !r.ok)
process.stdout.write(`\n${results.length - failed.length}/${results.length} bước xanh\n`)
if (failed.length) { process.stdout.write(`đỏ: ${failed.map((f) => f.name).join(' · ')}\n`); process.exitCode = 1 }
