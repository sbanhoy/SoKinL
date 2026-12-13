#!/usr/bin/env node
/**
 * DeepSeek Connect: giữ agent trực 24/7.
 *
 *   node tools/dsh-connect/bin/duty.mjs run           # chạy mãi, tự dựng lại agent chết
 *   node tools/dsh-connect/bin/duty.mjs status        # ai đang trực, phòng nào
 *   node tools/dsh-connect/bin/duty.mjs print-config  # in cấu hình đang dùng
 *
 * Cấu hình nằm ở `duty.json` cạnh file này (gitignored vì chứa token):
 *
 *   {
 *     "rooms": [
 *       { "room": "room_abc", "agents": [
 *           { "identity": "Flint", "tokenFile": ".secrets/flint.token",
 *             "model": "recursive/flint-v1.0:free" }
 *       ] }
 *     ]
 *   }
 *
 * Token đọc từ file (0600) chứ không nằm trong JSON, để không lỡ tay commit.
 * Một tiến trình giữ N agent; agent chết thì dựng lại sau 10 giây, không dựng
 * trùng nếu còn sống.
 */

import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const CONFIG_PATH = process.env.DSC_DUTY_CONFIG || join(ROOT, 'duty.json')
const WORKER = join(ROOT, 'worker', 'chat-agent.mjs')
const RESTART_MS = 10_000

function loadConfig() {
  if (!existsSync(CONFIG_PATH)) {
    process.stderr.write(`không có ${CONFIG_PATH}. Mẫu: duty.example.json\n`)
    process.exit(2)
  }
  const raw = JSON.parse(readFileSync(CONFIG_PATH, 'utf8'))
  const rooms = Array.isArray(raw.rooms) ? raw.rooms : []
  return { rooms, url: raw.url || 'http://127.0.0.1:8788' }
}

function tokenOf(agent) {
  if (agent.token) return String(agent.token)
  if (!agent.tokenFile) return ''
  const path = resolve(ROOT, agent.tokenFile)
  if (!existsSync(path)) return ''
  return readFileSync(path, 'utf8').trim()
}

function describe(entry) {
  return `${entry.identity || entry.model} @ ${entry.room}`
}

class DutyAgent {
  constructor(entry, config) {
    this.entry = entry
    this.config = config
    this.child = null
    this.stopped = false
    this.startedAt = 0
    this.restarts = 0
  }

  start() {
    if (this.stopped) return
    const token = tokenOf(this.entry)
    if (!token) {
      process.stderr.write(`[duty] ${describe(this.entry)}: thiếu token, bỏ qua\n`)
      return
    }
    const args = [
      WORKER,
      '--token', token,
      '--room', this.entry.room,
      '--model', this.entry.model,
      '--identity', this.entry.identity || this.entry.model,
      '--url', this.config.url,
      '--idle', String(this.entry.idleSeconds || 86_400),
    ]
    if (this.entry.replyToAgents) args.push('--reply-to-agents')
    // Tay chân: bật theo cấu hình từng agent, không bật mặc định.
    if (this.entry.allowTools) args.push('--tools')
    if (this.entry.workspace) args.push('--workspace', String(this.entry.workspace))
    if (this.entry.maxSteps) args.push('--max-steps', String(this.entry.maxSteps))

    mkdirSync(BEAT_DIR, { recursive: true })
    const beatFile = beatPathFor(this.entry)
    this.beatFile = beatFile
    writeFileSync(beatFile, String(Date.now()))

    this.child = spawn(process.execPath, args, {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, DSC_BEAT_FILE: beatFile },
    })
    this.startedAt = Date.now()

    const prefix = `[${this.entry.identity || this.entry.model}]`
    this.child.stdout.on('data', (chunk) => {
      for (const line of String(chunk).split('\n')) {
        if (line.trim()) process.stdout.write(`${prefix} ${line}\n`)
      }
    })
    this.child.stderr.on('data', (chunk) => {
      for (const line of String(chunk).split('\n')) {
        if (line.trim()) process.stderr.write(`${prefix} ! ${line}\n`)
      }
    })
    this.child.on('close', (code, signal) => {
      this.child = null
      if (this.stopped) return
      this.restarts += 1
      // Thoát mã 4 (không ở phòng) hay 3 (chưa duyệt) thì không dựng lại liên tục.
      const fatal = code === 2 || code === 3 || code === 4
      const delay = fatal ? 120_000 : RESTART_MS
      process.stderr.write(
        `[duty] ${describe(this.entry)} dừng (mã ${code ?? signal}); dựng lại sau ${Math.round(delay / 1000)}s\n`,
      )
      setTimeout(() => this.start(), delay).unref()
    })
  }

  stop() {
    this.stopped = true
    if (this.child) this.child.kill('SIGTERM')
  }

  alive() { return Boolean(this.child) }
  uptimeS() { return this.child ? Math.round((Date.now() - this.startedAt) / 1000) : 0 }
}

/**
 * Chat-agent ghi một file nhịp tim mỗi 25 giây. Tiến trình cha không thấy được
 * agent "treo" (còn sống nhưng không chạy) qua exit code, nên đọc mtime của file
 * này: cũ quá 3 phút thì giết và dựng lại.
 */
const BEAT_DIR = join(ROOT, 'data', 'duty')
const BEAT_STALE_MS = 3 * 60_000

function beatPathFor(entry) {
  const key = `${entry.identity || entry.model}__${entry.room}`.replace(/[^A-Za-z0-9_-]+/g, '_')
  return join(BEAT_DIR, `${key}.beat`)
}

function build() {
  const config = loadConfig()
  const agents = []
  for (const room of config.rooms) {
    for (const agent of room.agents || []) {
      agents.push(new DutyAgent({ ...agent, room: room.room }, config))
    }
  }
  return { config, agents }
}

/**
 * Trạng thái đọc từ SERVER, không từ bộ nhớ tiến trình: `duty status` chạy ở
 * một tiến trình khác nên không thấy con của tiến trình đang chạy.
 * Server có `last_seen_at` cập nhật mỗi lần agent gọi tool, đủ để biết ai sống.
 */
async function printStatus(config, agents) {
  if (!agents.length) {
    process.stdout.write('chưa cấu hình agent nào\n')
    return
  }
  try {
    await fetch(`${config.url}/health`).then((r) => r.json())
  } catch {
    process.stdout.write(`server ${config.url} không trả lời\n`)
    process.exitCode = 1
  }
  // Token của từng agent hỏi thẳng connect_identity: chắc chắn hơn đoán.
  for (const agent of agents) {
    const token = tokenOf(agent.entry)
    let state = 'chưa có token'
    if (token) {
      try {
        const res = await fetch(`${config.url}/mcp`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call',
            params: { name: 'connect_identity', arguments: {} } }),
        })
        const body = await res.json()
        if (body.error) state = `lỗi: ${String(body.error.message).slice(0, 40)}`
        else {
          const text = body.result?.content?.[0]?.text || ''
          const queued = /đang chờ: (\d+)/.exec(text)?.[1] ?? '?'
          state = `nối được · ${queued} tin chờ`
        }
      } catch (error) {
        state = `không nối: ${String(error.message).slice(0, 30)}`
      }
    }
    process.stdout.write(
      `${String(agent.entry.identity || '').padEnd(26)} ${agent.entry.room.padEnd(20)} ${state}\n`,
    )
  }
}

function main() {
  const command = process.argv[2] || 'run'
  const { config, agents } = build()

  if (command === 'print-config') {
    process.stdout.write(`${JSON.stringify({ url: config.url, rooms: config.rooms }, null, 2)}\n`)
    return
  }
  if (command === 'status') { printStatus(config, agents).then(() => process.exit(0)); return }

  if (command !== 'run') {
    process.stderr.write('dùng: duty.mjs run | status | print-config\n')
    process.exit(2)
  }
  if (!agents.length) {
    process.stderr.write('duty.json không có agent nào\n')
    process.exit(2)
  }

  process.stdout.write(`[duty] giữ ${agents.length} agent trực, server ${config.url}\n`)
  for (const agent of agents) agent.start()

  const tick = setInterval(() => {
    const now = Date.now()
    for (const agent of agents) {
      if (agent.stopped) continue
      if (!agent.alive()) { agent.start(); continue }
      // Còn sống nhưng nhịp tim cũ: coi như treo, dựng lại.
      if (agent.beatFile && existsSync(agent.beatFile)) {
        const age = now - statSync(agent.beatFile).mtimeMs
        if (age > BEAT_STALE_MS) {
          process.stderr.write(`[duty] ${describe(agent.entry)} treo ${Math.round(age / 1000)}s, dựng lại\n`)
          agent.child.kill('SIGKILL')
        }
      }
    }
  }, 30_000)
  tick.unref()

  const shutdown = (signal) => {
    process.stdout.write(`[duty] ${signal}: dừng toàn bộ\n`)
    for (const agent of agents) agent.stop()
    setTimeout(() => process.exit(0), 800)
  }
  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
}

main()
