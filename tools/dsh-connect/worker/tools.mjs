/**
 * "Tay chân" cho agent trực: bộ tool hẹp, có rào, chạy trong workspace.
 *
 * Vì sao hẹp: agent trong phòng chat do model sinh ra lệnh. Một agent có shell
 * không rào là một lỗ hổng, nhất là khi console đã mở ra Internet. Nên:
 *
 *   - Mọi đường dẫn bị nhốt trong WORKSPACE, không đi ra ngoài bằng ../ hoặc tuyệt đối.
 *   - Lệnh bị chặn theo mẫu nguy hiểm (xoá, nâng quyền, mạng, ssh, tiền).
 *   - Có trần thời gian và trần đầu ra, để một lệnh treo không kéo cả phòng.
 *   - Mặc định TẮT; bật bằng `allowTools: true` trong duty.json cho từng agent.
 *
 * Đây không phải sandbox của hệ điều hành. Nó là rào hợp lý để agent làm việc
 * trong nhà, không phải để chứa mã độc.
 */

import { spawn } from 'node:child_process'
import { existsSync, readFileSync, statSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { dirname, isAbsolute, join, normalize, resolve, sep } from 'node:path'

export const MAX_OUTPUT = 12_000
const DEFAULT_TIMEOUT_MS = 60_000
const MAX_WRITE_BYTES = 400_000

/** Mẫu lệnh bị chặn: xoá diện rộng, nâng quyền, mạng ra ngoài, tiền, lịch sử git. */
const DENY_PATTERNS = [
  { re: /\brm\s+(-[a-zA-Z]*[rf][a-zA-Z]*\s+)+(\/|~|\$HOME)/i, why: 'xoá thư mục gốc' },
  { re: /\bsudo\b|\bdoas\b|\bsu\s+-/i, why: 'nâng quyền' },
  { re: /\bcurl\b|\bwget\b|\bnc\b|\bssh\b|\bscp\b|\brsync\b/i, why: 'gọi mạng ra ngoài' },
  { re: /\bgit\s+push\b|\bgit\s+reset\s+--hard\b|\bgit\s+clean\s+-[a-z]*f/i, why: 'đổi lịch sử git' },
  { re: /\bkill(all)?\b|\bpkill\b|\blaunchctl\s+bootout\b/i, why: 'giết tiến trình' },
  { re: /\bdiskutil\b|\bdd\s+if=|\bmkfs\b|\bfdisk\b/i, why: 'đụng ổ đĩa' },
  { re: /\bchmod\s+777\b|\bchown\b/i, why: 'đổi quyền rộng' },
  { re: />\s*\/dev\/sd|>\s*\/etc\//i, why: 'ghi vào thiết bị hoặc cấu hình hệ thống' },
]

export function insideWorkspace(workspace, candidate) {
  const root = resolve(workspace)
  const target = isAbsolute(candidate) ? resolve(candidate) : resolve(root, candidate)
  const rel = resolve(target)
  return rel === root || rel.startsWith(root + sep)
}

function clip(text, limit = MAX_OUTPUT) {
  const s = String(text ?? '')
  if (s.length <= limit) return s
  return `${s.slice(0, limit)}\n… (cắt ${s.length - limit} ký tự)`
}

function denyReason(command) {
  for (const { re, why } of DENY_PATTERNS) if (re.test(command)) return why
  return ''
}

export const TOOL_DEFINITIONS = [
  {
    type: 'function',
    function: {
      name: 'list_dir',
      description: 'Liệt kê file trong một thư mục của workspace. Dùng khi cần biết có gì trước khi đọc.',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Đường dẫn tương đối trong workspace, mặc định "."' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'read_file',
      description: 'Đọc một file text trong workspace. Trả tối đa 12000 ký tự đầu.',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Đường dẫn tương đối trong workspace' },
          offset: { type: 'integer', description: 'Bắt đầu từ dòng nào, tính từ 1' },
          limit: { type: 'integer', description: 'Đọc tối đa bao nhiêu dòng' },
        },
        required: ['path'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'write_file',
      description: 'Ghi hoặc tạo file trong workspace. Ghi đè toàn bộ nội dung cũ.',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Đường dẫn tương đối trong workspace' },
          content: { type: 'string', description: 'Toàn bộ nội dung mới' },
        },
        required: ['path', 'content'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'run_command',
      description: 'Chạy một lệnh shell trong workspace, tối đa 60 giây. Bị chặn các lệnh xoá, nâng quyền, gọi mạng, đổi git.',
      parameters: {
        type: 'object',
        properties: {
          command: { type: 'string', description: 'Lệnh cần chạy' },
          timeout_seconds: { type: 'integer', description: 'Mặc định 60, tối đa 180' },
        },
        required: ['command'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'search_files',
      description: 'Tìm chuỗi trong file của workspace (như grep). Trả tối đa 60 dòng khớp.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Chuỗi hoặc biểu thức cần tìm' },
          path: { type: 'string', description: 'Thư mục bắt đầu, mặc định "."' },
          glob: { type: 'string', description: 'Lọc tên file, ví dụ "*.md"' },
        },
        required: ['query'],
      },
    },
  },
]

function runShell(command, { cwd, timeoutMs }) {
  return new Promise((resolvePromise) => {
    const child = spawn('/bin/bash', ['-lc', command], { cwd, env: { ...process.env, HOME: process.env.HOME } })
    let out = ''
    let err = ''
    let killed = false
    const timer = setTimeout(() => { killed = true; child.kill('SIGKILL') }, timeoutMs)
    child.stdout.on('data', (c) => { if (out.length < MAX_OUTPUT * 2) out += c })
    child.stderr.on('data', (c) => { if (err.length < MAX_OUTPUT) err += c })
    child.on('close', (code) => {
      clearTimeout(timer)
      resolvePromise({ code, out: clip(out), err: clip(err), killed })
    })
  })
}

/**
 * Chạy một tool. Trả về chuỗi cho model đọc, không bao giờ ném lỗi ra ngoài:
 * lỗi cũng là thông tin để model sửa hướng.
 */
export async function runTool(name, args, { workspace }) {
  try {
    if (name === 'list_dir') {
      const target = resolve(workspace, String(args.path || '.'))
      if (!insideWorkspace(workspace, target)) return 'LỖI: đường dẫn ra ngoài workspace'
      if (!existsSync(target)) return `LỖI: không có ${args.path || '.'}`
      const entries = readdirSync(target, { withFileTypes: true }).slice(0, 200)
      return entries.map((e) => `${e.isDirectory() ? 'd' : '-'} ${e.name}`).join('\n') || '(trống)'
    }

    if (name === 'read_file') {
      const target = resolve(workspace, String(args.path || ''))
      if (!insideWorkspace(workspace, target)) return 'LỖI: đường dẫn ra ngoài workspace'
      if (!existsSync(target)) return `LỖI: không có ${args.path}`
      if (statSync(target).size > 2_000_000) return 'LỖI: file quá lớn, đọc từng phần'
      const lines = readFileSync(target, 'utf8').split('\n')
      const offset = Math.max(1, Number(args.offset) || 1)
      const limit = Math.min(Number(args.limit) || 400, 2000)
      return clip(lines.slice(offset - 1, offset - 1 + limit).map((l, i) => `${offset + i}\t${l}`).join('\n'))
    }

    if (name === 'write_file') {
      const target = resolve(workspace, String(args.path || ''))
      if (!insideWorkspace(workspace, target)) return 'LỖI: đường dẫn ra ngoài workspace'
      const content = String(args.content ?? '')
      if (Buffer.byteLength(content, 'utf8') > MAX_WRITE_BYTES) return 'LỖI: nội dung quá 400KB'
      mkdirSync(dirname(target), { recursive: true })
      writeFileSync(target, content, 'utf8')
      return `Đã ghi ${Buffer.byteLength(content, 'utf8')} byte vào ${args.path}`
    }

    if (name === 'run_command') {
      const command = String(args.command || '').trim()
      if (!command) return 'LỖI: lệnh rỗng'
      const why = denyReason(command)
      if (why) return `BỊ CHẶN: ${why}. Không chạy lệnh này; chọn cách khác hoặc báo chủ.`
      const timeoutMs = Math.min(Math.max(Number(args.timeout_seconds) || 60, 5), 180) * 1000
      const result = await runShell(command, { cwd: workspace, timeoutMs })
      const parts = [`exit=${result.code}${result.killed ? ' (quá giờ)' : ''}`]
      if (result.out) parts.push(`stdout:\n${result.out}`)
      if (result.err) parts.push(`stderr:\n${result.err}`)
      if (!result.out && !result.err) parts.push('(không có đầu ra)')
      return clip(parts.join('\n'))
    }

    if (name === 'search_files') {
      const query = String(args.query || '')
      if (!query) return 'LỖI: thiếu chuỗi tìm'
      const dir = resolve(workspace, String(args.path || '.'))
      if (!insideWorkspace(workspace, dir)) return 'LỖI: đường dẫn ra ngoài workspace'
      // grep của BSD (macOS) không có --glob: lọc tên file bằng --include.
      const include = args.glob ? `--include='${String(args.glob).replace(/'/g, '')}'` : ''
      const command = `grep -rIn --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=data ${include} -- '${query.replace(/'/g, `'\\''`)}' '${dir}' | head -60`
      const result = await runShell(command, { cwd: workspace, timeoutMs: 30_000 })
      return clip(result.out || '(không khớp)')
    }

    return `LỖI: không có tool ${name}`
  } catch (error) {
    return `LỖI khi chạy ${name}: ${String(error.message).slice(0, 200)}`
  }
}

export { normalize }
