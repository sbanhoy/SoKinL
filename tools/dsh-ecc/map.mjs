/**
 * map.mjs — ánh xạ tool DSH (`exec`) sang hook ECC, THUẦN (không cần DSH).
 *
 * Hợp đồng: .agents/tasks/p43-dsh-ecc-bridge-2711.md
 * Nghiên cứu nền: docs/research/dsh-ecc-hooks-0.2.2.md
 *
 * Chỉ 2 hook ECC được nối ở bước này:
 *   bash                → pre:bash:dispatcher   (scripts/hooks/pre-bash-dispatcher.js)
 *   write | edit        → pre:config-protection (scripts/hooks/config-protection.js)
 * Tool khác (read, apply_patch, …) → allow ngay, KHÔNG spawn tiến trình con.
 *
 * Fail-open: script thiếu / exit lạ / timeout / lỗi spawn → allow kèm `loi`.
 * Không mạng, không ghi file, không đọc khoá. Ghi log là việc của ecc-bridge.mjs.
 */
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

export const HOOK_BASH = 'pre:bash:dispatcher'
export const HOOK_CONFIG = 'pre:config-protection'

/** Thư mục ECC; env `ECC_ROOT` thắng, mặc định `~/ECC`. */
export function eccRoot(env = process.env) {
  const raw = String(env.ECC_ROOT ?? '').trim()
  return raw ? raw : join(homedir(), 'ECC')
}

/** Env thêm cho tiến trình hook: profile minimal, tắt 3 hook nặng của dispatcher. */
export function hookEnv(root, base = process.env) {
  return {
    ...base,
    CLAUDE_PLUGIN_ROOT: root,
    ECC_HOOK_PROFILE: 'minimal',
    ECC_GATEGUARD: 'off',
    ECC_DISABLED_HOOKS:
      'pre:bash:auto-tmux-dev,pre:bash:gateguard-fact-force,pre:bash:commit-quality',
  }
}

const BASH_SCRIPT = join('scripts', 'hooks', 'pre-bash-dispatcher.js')
const CONFIG_SCRIPT = join('scripts', 'hooks', 'config-protection.js')

/**
 * Dựng payload CC cho một `exec` DSH.
 * Trả `null` khi tool không thuộc 2 hook trên.
 */
export function payloadFor(exec) {
  const name = String(exec?.name ?? '')
  const args = exec?.arguments ?? exec?.args ?? {}
  if (name === 'bash') {
    const command = args.command ?? args.cmd
    return {
      hook: HOOK_BASH,
      script: BASH_SCRIPT,
      payload: { tool_name: 'Bash', tool_input: { command: command ?? '' } },
    }
  }
  if (name === 'write' || name === 'edit') {
    const filePath = args.file_path ?? args.path
    const { file_path: _f, path: _p, ...rest } = args
    return {
      hook: HOOK_CONFIG,
      script: CONFIG_SCRIPT,
      payload: {
        tool_name: name === 'write' ? 'Write' : 'Edit',
        tool_input: { file_path: filePath ?? '', ...rest },
      },
    }
  }
  return null
}

const cut = (s, n) => String(s ?? '').replace(/\s+$/, '').slice(0, n)

/**
 * Tính quyết định cho một `exec` DSH.
 * @param {object} exec  {callId?, name, arguments}
 * @param {{env?: object, timeoutMs?: number}} [opts]
 * @returns {{kind:'allow'|'deny', hook:string|null, reason?:string, loi?:string}}
 */
export function decide(exec, opts = {}) {
  const mapped = payloadFor(exec)
  if (!mapped) return { kind: 'allow', hook: null }

  const env = opts.env ?? process.env
  const timeoutMs = opts.timeoutMs ?? 5000
  const root = eccRoot(env)
  const script = join(root, mapped.script)
  const allow = extra => ({ kind: 'allow', hook: mapped.hook, ...extra })

  if (!existsSync(script)) {
    return allow({ loi: `khong-thay-script: ${mapped.script}` })
  }

  const input = JSON.stringify(mapped.payload)
  let res
  try {
    res = spawnSync(process.execPath, [script], {
      input,
      env: hookEnv(root, env),
      timeout: timeoutMs,
      maxBuffer: 4 * 1024 * 1024,
      encoding: 'utf8',
    })
  } catch (err) {
    return allow({ loi: `loi-spawn: ${cut(err?.message, 200)}` })
  }

  if (res?.error) {
    const code = res.error.code || res.error.name || 'error'
    const why = code === 'ETIMEDOUT' ? 'timeout' : `loi-spawn: ${code}`
    return allow({ loi: `${why} (${timeoutMs}ms)` })
  }
  if (res?.signal) return allow({ loi: `timeout: signal ${res.signal}` })

  const status = res?.status
  if (status === 2) {
    const reason = cut(res.stderr, 300) || 'hook ECC chan (exit 2, khong co stderr)'
    return { kind: 'deny', hook: mapped.hook, reason }
  }
  if (status === 0) return allow({})
  return allow({ loi: `exit ${status}: ${cut(res.stderr, 200)}` })
}

// ── CLI: node tools/dsh-ecc/map.mjs --thu '<exec JSON>' ──────────────────────
const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href
if (isMain) {
  const argv = process.argv.slice(2)
  const i = argv.findIndex(a => a === '--thu' || a === '--test')
  if (i < 0 || !argv[i + 1]) {
    process.stderr.write("dung: node tools/dsh-ecc/map.mjs --thu '<exec JSON>'\n")
    process.exit(2)
  }
  let exec
  try {
    exec = JSON.parse(argv[i + 1])
  } catch (err) {
    process.stderr.write(`exec JSON hong: ${err.message}\n`)
    process.exit(2)
  }
  process.stdout.write(`${JSON.stringify(decide(exec))}\n`)
  process.exit(0)
}
