#!/usr/bin/env node
/**
 * DeepSeek Connect — worker DSH.
 *
 * Cắm hàng đợi vào DSH headless: mỗi task được giao cho một tiến trình
 * `dsh headless` riêng, có timeout, trả kết quả + file về server.
 *
 *   node tools/dsh-connect/worker/connect-worker.mjs --url http://127.0.0.1:8788 \
 *     --token dsc_agent_… [--once] [--workdir <dir>] [--timeout 900]
 *
 * Vì sao chạy tiến trình con chứ không phải plugin: một task sửa file, render,
 * chạy lệnh dài; nhốt nó trong tiến trình riêng thì timeout, huỷ và log đều
 * rõ ràng, và worker sống sót khi DSH chết giữa chừng.
 */

import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as sleep } from 'node:timers/promises'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const WORKSPACE = resolve(HERE, '../../..')
const DSH_BIN = process.env.DSC_DSH_BIN || '/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh'
// DSH ghi profile vào $DSH_HOME; mặc định là ~/.dsh, mà sandbox của phiên chat
// chặn ghi ở đó (EPERM). Worker tự dùng một DSH_HOME riêng để không đụng profile
// của anh Long và không cần quyền ngoài workspace.
const DSH_HOME = resolve(String(arg('dsh-home', process.env.DSC_DSH_HOME || join(ROOT, 'data/dsh-home'))))
const PATCH = process.env.DSC_DSH_PATCH || join(WORKSPACE, '.agents/config/dsh-headless-cc.yml')

function arg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`)
  return index > -1 ? process.argv[index + 1] : fallback
}
const flag = (name) => process.argv.includes(`--${name}`)

const config = {
  url: String(arg('url', process.env.DSC_URL || 'http://127.0.0.1:8788')).replace(/\/+$/, ''),
  token: String(arg('token', process.env.DSC_TOKEN || '')),
  once: flag('once'),
  workdir: resolve(String(arg('workdir', process.env.DSC_WORKDIR || WORKSPACE))),
  timeout: Number(arg('timeout', process.env.DSC_TIMEOUT || 1800)) * 1000,
  outbox: resolve(String(arg('outbox', process.env.DSC_OUTBOX || join(ROOT, 'data/outbox')))),
  workerId: String(arg('worker-id', process.env.DSC_WORKER_ID || `dsh-${Date.now().toString(36)}`)),
  maxTasks: Number(arg('max-tasks', process.env.DSC_MAX_TASKS || 0)),
  model: String(arg('model', process.env.DSC_MODEL || '')).trim(),
  idle: Number(arg('idle-seconds', process.env.DSC_IDLE || 25)),
}

if (!config.token) {
  process.stderr.write('thiếu --token (hoặc DSC_TOKEN). Lấy token: node tools/dsh-connect/bin/dsh-connect.mjs agent rotate <id>\n')
  process.exit(2)
}

function log(message) {
  process.stdout.write(`${new Date().toISOString().slice(11, 19)} ${message}\n`)
}

async function rpc(method, params) {
  const res = await fetch(`${config.url}/mcp`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${config.token}`,
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: Math.floor(Math.random() * 1e9), method, params }),
  })
  if (res.status === 401) throw new Error('token bị từ chối (401) — kiểm lại agent đã được duyệt chưa')
  if (res.status === 403) throw new Error((await res.json().catch(() => ({}))).error || 'agent chưa được duyệt')
  const text = await res.text()
  let body
  try { body = JSON.parse(text) } catch { throw new Error(`server trả không phải JSON: ${text.slice(0, 200)}`) }
  if (body.error) throw new Error(body.error.message || JSON.stringify(body.error))
  return body.result
}

async function callTool(name, args) {
  const result = await rpc('tools/call', { name, arguments: args })
  if (result?.isError) throw new Error((result.content?.[0]?.text || 'tool lỗi').replace(/^Lỗi:\s*/, ''))
  return result?.structuredContent ?? {}
}

/** Gom file mới sinh ra trong thư mục task để nộp về server. */
function collectFiles(dir) {
  if (!existsSync(dir)) return []
  const out = []
  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name)
      if (entry.isDirectory()) { if (out.length < 12) walk(path); continue }
      if (!entry.isFile() || out.length >= 12) continue
      const stat = statSync(path)
      if (stat.size === 0 || stat.size > 24 * 1024 * 1024) continue
      const buffer = readFileSync(path)
      out.push({
        name: entry.name,
        mime: guessMime(entry.name),
        data_base64: buffer.toString('base64'),
        bytes: stat.size,
        sha: createHash('sha256').update(buffer).digest('hex').slice(0, 12),
      })
    }
  }
  walk(dir)
  return out
}

function guessMime(name) {
  const ext = name.toLowerCase().split('.').pop()
  return ({
    mp4: 'video/mp4', mov: 'video/quicktime', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
    webp: 'image/webp', pdf: 'application/pdf', json: 'application/json', md: 'text/markdown',
    txt: 'text/plain', csv: 'text/csv', srt: 'text/plain', html: 'text/html', zip: 'application/zip',
  })[ext] || 'application/octet-stream'
}

/**
 * Patch tạm để đổi model cho MỘT lần chạy worker. Không sửa file patch chung
 * của anh Long: model được ghi ra file riêng trong thư mục outbox rồi nạp sau.
 */
function modelPatchPath() {
  if (!config.model) return ''
  const dir = join(config.outbox, '_patches')
  mkdirSync(dir, { recursive: true })
  const safe = config.model.replace(/[^A-Za-z0-9._-]/g, '_')
  const path = join(dir, `${safe}.yml`)
  writeFileSync(path, [
    '# sinh tự động bởi connect-worker --model',
    '- id: agent-default-model',
    '  config:',
    '    provider: commandcode',
    `    model: ${config.model}`,
    '',
  ].join('\n'), 'utf8')
  return path
}

function runDsh(task) {
  const runDir = join(config.outbox, task.id)
  mkdirSync(runDir, { recursive: true })
  const prompt = [
    'Bạn đang chạy headless, không có người trả lời giữa chừng.',
    `Đây là việc từ DeepSeek Connect (task ${task.id}).`,
    '',
    'NỘI DUNG VIỆC:',
    task.prompt,
    task.params && Object.keys(task.params).length ? `\nTHAM SỐ:\n${JSON.stringify(task.params, null, 2)}` : '',
    '',
    `Thư mục làm việc: ${config.workdir}`,
    `Thư mục để đặt file kết quả (sẽ được gửi kèm): ${runDir}`,
    '',
    'Trả lời cuối bằng nội dung hoàn chỉnh cho chủ đọc: đã làm gì, kết quả, số đo, việc còn lại.',
    'Không bịa kết quả. Làm không được thì nói rõ lý do.',
  ].filter(Boolean).join('\n')

  const args = [DSH_BIN, 'headless']
  if (existsSync(PATCH)) args.push('--patch', PATCH)
  const patch = modelPatchPath()
  if (patch) args.push('--patch', patch)
  args.push('-')

  return new Promise((resolvePromise) => {
    const child = spawn(args[0], args.slice(1), {
      cwd: config.workdir,
      env: { ...process.env, DSH_HOME, DSC_COLLECT_DIR: runDir },
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    let out = ''
    let err = ''
    let killed = false
    const timer = setTimeout(() => {
      killed = true
      child.kill('SIGTERM')
      setTimeout(() => child.kill('SIGKILL'), 5000)
    }, config.timeout)

    child.stdout.on('data', (chunk) => { out += chunk; if (out.length > 2_000_000) out = out.slice(-1_000_000) })
    child.stderr.on('data', (chunk) => { err += chunk; if (err.length > 200_000) err = err.slice(-100_000) })
    child.on('close', (code) => {
      clearTimeout(timer)
      resolvePromise({ code, out, err, killed, runDir })
    })
    child.stdin.end(prompt)
  })
}

async function handleTask(task) {
  log(`nhận ${task.id} · "${String(task.title).slice(0, 60)}" · lease ${task.lease_seconds}s`)
  await callTool('connect_progress', {
    task_id: task.id,
    claim_token: task.claim_token,
    message: `DSH worker ${config.workerId} bắt đầu chạy`,
  }).catch(() => {})

  const started = Date.now()
  const result = await runDsh(task)
  const duration = Math.round((Date.now() - started) / 1000)
  const files = collectFiles(result.runDir)

  log(`xong ${task.id} · mã ${result.code} · ${duration}s · ${files.length} file`)
  if (result.code !== 0 && result.err.trim()) {
    log(`stderr DSH: ${result.err.trim().split('\n').slice(-6).join(' | ').slice(0, 900)}`)
  }

  if (result.killed) {
    await callTool('connect_fail', {
      task_id: task.id,
      claim_token: task.claim_token,
      error: `quá thời gian ${config.timeout / 1000}s, tiến trình bị dừng. Log cuối:\n${result.err.slice(-1500)}`,
    }).catch((error) => log(`không báo được lỗi: ${error.message}`))
    return
  }

  const text = result.out.trim()
  if (!text) {
    await callTool('connect_fail', {
      task_id: task.id,
      claim_token: task.claim_token,
      error: `DSH không trả nội dung (mã ${result.code}). stderr:\n${result.err.slice(-1500)}`,
    }).catch((error) => log(`không báo được lỗi: ${error.message}`))
    return
  }

  await callTool('connect_submit', {
    task_id: task.id,
    claim_token: task.claim_token,
    text,
    files: files.map(({ name, mime, data_base64 }) => ({ name, mime, data_base64 })),
    meta: {
      worker: config.workerId,
      model: config.model || undefined,
      dsh_exit: result.code,
      duration_s: duration,
      files: files.map(({ name, bytes, sha }) => ({ name, bytes, sha })),
      stderr_tail: result.err.trim().slice(-800) || undefined,
    },
  })
  log(`đã nộp ${task.id}`)
}

async function main() {
  const identity = await callTool('connect_identity', {})
  log(`nối ${config.url} · agent ${identity.agent_name} (${identity.agent_id}) · ${identity.status} · ${identity.queued} việc chờ`)
  log(`model: ${config.model || 'mặc định của profile (deepseek-v4.1-flash)'}`)
  if (identity.status !== 'approved') {
    process.stderr.write('agent chưa được duyệt — mở console bấm Duyệt rồi chạy lại\n')
    process.exit(3)
  }

  let handled = 0
  for (;;) {
    let claim
    try {
      claim = await callTool('connect_claim', {
        worker_id: config.workerId,
        lease_seconds: Math.max(120, Math.min(3600, config.timeout / 1000 + 120)),
        wait_seconds: config.idle,
      })
    } catch (error) {
      log(`lỗi nhận việc: ${error.message} — thử lại sau 5s`)
      await sleep(5000)
      continue
    }

    if (!claim.task) {
      if (config.once) { log('hàng đợi trống, một lần xong.'); return }
      log('hàng đợi trống, chờ tiếp')
      continue
    }

    try {
      await handleTask(claim.task)
    } catch (error) {
      log(`xử lý ${claim.task.id} hỏng: ${error.message}`)
      await callTool('connect_fail', {
        task_id: claim.task.id,
        claim_token: claim.task.claim_token,
        error: `worker lỗi: ${error.message}`,
      }).catch(() => {})
    }

    handled += 1
    if (config.maxTasks > 0 && handled >= config.maxTasks) {
      log(`đã chạy ${handled} việc, dừng theo --max-tasks`)
      return
    }
  }
}

main().catch((error) => {
  process.stderr.write(`worker chết: ${error.stack || error.message}\n`)
  process.exit(1)
})
