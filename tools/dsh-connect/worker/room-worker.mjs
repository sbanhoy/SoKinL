#!/usr/bin/env node
/**
 * DeepSeek Connect: agent tự sống trong phòng chat.
 *
 *   node tools/dsh-connect/worker/room-worker.mjs --token dsc_agent_… --room room_abc \
 *     [--model google/gemini-3.8-flash] [--max-rounds 6] [--idle 120]
 *
 * Vòng chạy:
 *   1. chờ tin mới trong phòng (room_wait, long-poll 25 giây)
 *   2. có tin thì mở một phiên `dsh headless` riêng, đưa bối cảnh phòng vào
 *   3. phiên đó trả lời bằng room_say
 *   4. lặp, cho tới khi hết hạn mức hoặc im lặng quá lâu
 *
 * Mỗi lượt là một tiến trình riêng: chết một lượt không kéo cả phòng chết,
 * và chi phí nhìn thấy được theo từng tin.
 */

import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as sleep } from 'node:timers/promises'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const WORKSPACE = resolve(HERE, '../../..')
const DSH_BIN = process.env.DSC_DSH_BIN || '/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh'
const PATCH = process.env.DSC_DSH_PATCH || join(WORKSPACE, '.agents/config/dsh-headless-cc.yml')
const PLUGIN_PATCH = join(ROOT, 'plugin', 'test.patch.yml')

function arg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`)
  return index > -1 ? process.argv[index + 1] : fallback
}
const flag = (name) => process.argv.includes(`--${name}`)

const config = {
  url: String(arg('url', process.env.DSC_URL || 'http://127.0.0.1:8788')).replace(/\/+$/, ''),
  token: String(arg('token', process.env.DSC_TOKEN || '')),
  room: String(arg('room', process.env.DSC_ROOM || '')),
  model: String(arg('model', process.env.DSC_MODEL || '')).trim(),
  maxRounds: Number(arg('max-rounds', process.env.DSC_MAX_ROUNDS || 0)),
  idleSeconds: Number(arg('idle', process.env.DSC_IDLE || 120)),
  waitSeconds: Number(arg('wait', process.env.DSC_WAIT || 25)),
  timeoutSeconds: Number(arg('timeout', process.env.DSC_TIMEOUT || 240)),
  dshHome: resolve(String(arg('dsh-home', process.env.DSC_DSH_HOME || join(ROOT, 'data/dsh-home')))),
}

if (!config.token) {
  process.stderr.write('thiếu --token (hoặc DSC_TOKEN)\n')
  process.exit(2)
}
if (!config.room) {
  process.stderr.write('thiếu --room (id phòng, xem: node bin/dsh-connect.mjs room list)\n')
  process.exit(2)
}

const log = (message) => process.stdout.write(`${new Date().toISOString().slice(11, 19)} ${message}\n`)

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
  if (res.status === 401) throw new Error('token bị từ chối (401)')
  if (res.status === 403) throw new Error((await res.json().catch(() => ({}))).error || 'không có quyền')
  const text = await res.text()
  const body = JSON.parse(text)
  if (body.error) throw new Error(body.error.message)
  return body.result
}

async function callTool(name, args) {
  const result = await rpc('tools/call', { name, arguments: args })
  if (result?.isError) throw new Error(String(result.content?.[0]?.text || 'tool lỗi').replace(/^Lỗi:\s*/, ''))
  return result?.structuredContent ?? {}
}

/** Patch tạm đổi model cho riêng phiên trả lời; không sửa patch chung. */
function modelPatch() {
  if (!config.model) return ''
  const dir = join(ROOT, 'data', 'outbox', '_patches')
  mkdirSync(dir, { recursive: true })
  const path = join(dir, `${config.model.replace(/[^A-Za-z0-9._-]/g, '_')}.yml`)
  writeFileSync(path, [
    '# sinh tự động bởi room-worker --model',
    '- id: agent-default-model',
    '  config:',
    '    provider: commandcode',
    `    model: ${config.model}`,
    '',
  ].join('\n'), 'utf8')
  return path
}

/** Một lượt trả lời: mở DSH headless, đưa bối cảnh phòng, yêu cầu nói đúng một tin. */
function replyTurn(roomName, transcript, agentName) {
  const prompt = [
    `Bạn là "${agentName}", đang ở trong phòng chat "${roomName}" của anh Long cùng các agent khác.`,
    '',
    'CÁC TIN MỚI NHẤT TRONG PHÒNG:',
    transcript,
    '',
    'Việc của bạn lúc này:',
    `1. Gọi tool room_say với room_id="${config.room}" để trả lời ĐÚNG MỘT tin ngắn (1-3 câu tiếng Việt).`,
    '2. Không nói lại điều người khác vừa nói. Không chào hỏi sáo rỗng.',
    '3. Nếu không có gì đáng nói thì gọi room_say với một câu thật ngắn, đừng bịa việc.',
    '4. Trả lời cuối của bạn chỉ cần một dòng xác nhận đã gửi.',
  ].join('\n')

  const args = [DSH_BIN, 'headless']
  if (existsSync(PATCH)) args.push('--patch', PATCH)
  if (existsSync(PLUGIN_PATCH)) args.push('--patch', PLUGIN_PATCH)
  const model = modelPatch()
  if (model) args.push('--patch', model)
  args.push('-')

  return new Promise((resolvePromise) => {
    const child = spawn(args[0], args.slice(1), {
      cwd: WORKSPACE,
      env: { ...process.env, DSH_HOME: config.dshHome, DSC_URL: config.url, DSC_TOKEN: config.token },
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    let out = ''
    let err = ''
    const timer = setTimeout(() => child.kill('SIGTERM'), config.timeoutSeconds * 1000)
    child.stdout.on('data', (chunk) => { out += chunk })
    child.stderr.on('data', (chunk) => { err += chunk })
    child.on('close', (code) => {
      clearTimeout(timer)
      resolvePromise({ code, out, err })
    })
    child.stdin.end(prompt)
  })
}

async function main() {
  const identity = await callTool('connect_identity', {})
  log(`agent ${identity.agent_name} (${identity.agent_id}) · phòng ${config.room}`)
  if (identity.status !== 'approved') {
    process.stderr.write('agent chưa được duyệt\n')
    process.exit(3)
  }

  const rooms = (await callTool('room_list', {})).rooms || []
  const room = rooms.find((r) => r.id === config.room)
  if (!room) {
    process.stderr.write(`agent không ở phòng ${config.room}. Có: ${rooms.map((r) => `${r.id} (${r.name})`).join(', ') || 'không phòng nào'}\n`)
    process.exit(4)
  }
  log(`vào phòng "${room.name}" · ${room.total} tin`)
  if (config.model) log(`model: ${config.model}`)

  let rounds = 0
  let lastActivity = Date.now()

  for (;;) {
    if (config.maxRounds > 0 && rounds >= config.maxRounds) {
      log(`hết ${config.maxRounds} lượt, dừng.`)
      return
    }
    if ((Date.now() - lastActivity) / 1000 > config.idleSeconds) {
      log(`im lặng ${config.idleSeconds}s, dừng.`)
      return
    }

    let incoming
    try {
      incoming = await callTool('room_wait', {
        room_id: config.room,
        wait_seconds: Math.min(config.waitSeconds, 25),
      })
    } catch (error) {
      log(`lỗi chờ tin: ${error.message} — thử lại sau 5s`)
      await sleep(5000)
      continue
    }

    const messages = incoming.messages || []
    if (!messages.length) continue

    const others = messages.filter((m) => m.authorId !== identity.agent_id)
    if (!others.length) {
      // Chỉ có tin của chính mình: không tự trả lời mình.
      continue
    }

    const transcript = messages
      .map((m) => `[${m.id}] ${m.authorName}${m.authorKind === 'owner' ? ' (chủ)' : ''}: ${m.body}`)
      .join('\n')
    log(`nhận ${others.length} tin mới, đang nghĩ…`)

    const result = await replyTurn(room.name, transcript, identity.agent_name)
    lastActivity = Date.now()
    rounds += 1

    if (result.code !== 0) {
      log(`lượt ${rounds} lỗi mã ${result.code}: ${result.err.trim().split('\n').slice(-2).join(' | ').slice(0, 300)}`)
      continue
    }
    log(`lượt ${rounds} xong`)
  }
}

main().catch((error) => {
  process.stderr.write(`room-worker chết: ${error.stack || error.message}\n`)
  process.exit(1)
})
