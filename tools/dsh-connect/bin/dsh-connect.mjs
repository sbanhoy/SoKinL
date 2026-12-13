#!/usr/bin/env node
/**
 * DeepSeek Connect — CLI.
 *
 *   dsh-connect serve [--port 8788] [--data ./data] [--public-url https://…]
 *   dsh-connect agent add <tên>          → in token một lần
 *   dsh-connect agent list | revoke <id>
 *   dsh-connect task add --agent <id> --prompt "…" [--title "…"] [--priority 0]
 *   dsh-connect task list [--status queued] [--limit 20]
 *   dsh-connect task show <id>
 *   dsh-connect room add <tên> [--agent id]... [--topic "…"]
 *   dsh-connect room serve <id> --token dsc_agent_… [--model id] [--identity "tên"]
 *   dsh-connect room list | show <id> | say <id> "nội dung" | invite <id> <agent>
 *   dsh-connect doctor
 *
 * CLI ghi thẳng vào cùng file SQLite mà server dùng, nên chạy được cả khi
 * server tắt (ví dụ giao việc trước, agent nhận sau).
 */

import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { openDb, stats } from '../lib/db.mjs'
import { hashPassword, randomToken, sha256 } from '../lib/auth.mjs'
import { spawn } from 'node:child_process'
import { createTask, getTask, listTasks } from '../lib/tasks.mjs'
import { buildServer } from '../lib/server.mjs'
import {
  addMember, createRoom, getRoom, listRooms, postMessage, readMessages, unreadFor,
} from '../lib/rooms.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const CONFIG_PATH = join(ROOT, 'connect.config.json')

function loadConfig() {
  const fromFile = existsSync(CONFIG_PATH) ? JSON.parse(readFileSync(CONFIG_PATH, 'utf8')) : {}
  return {
    port: Number(process.env.DSC_PORT || fromFile.port || 8788),
    dataDir: resolve(ROOT, process.env.DSC_DATA || fromFile.dataDir || 'data'),
    publicUrl: String(process.env.DSC_PUBLIC_URL || fromFile.publicUrl || 'http://127.0.0.1:8788').replace(/\/+$/, ''),
    accountName: String(process.env.DSC_ACCOUNT || fromFile.accountName || 'Long'),
  }
}

function parseArgs(argv) {
  const args = { _: [] }
  for (let i = 0; i < argv.length; i += 1) {
    const item = argv[i]
    if (item.startsWith('--')) {
      const key = item.slice(2)
      const next = argv[i + 1]
      const value = next && !next.startsWith('--') ? (i += 1, next) : true
      // Cờ lặp được: --agent a --agent b → mảng. Một lần thì giữ nguyên giá trị.
      if (args[key] === undefined) args[key] = value
      else if (Array.isArray(args[key])) args[key].push(value)
      else args[key] = [args[key], value]
    } else args._.push(item)
  }
  return args
}

const config = loadConfig()

function ensureDb() {
  const db = openDb(config.dataDir)
  return db
}

function ownerPassword(password) {
  const db = ensureDb()
  const existing = db.prepare('SELECT id FROM owner WHERE id = 1').get()
  if (existing) db.prepare('UPDATE owner SET password_hash = ? WHERE id = 1').run(hashPassword(password))
  else db.prepare('INSERT INTO owner (id, password_hash, created_at) VALUES (1,?,?)').run(hashPassword(password), Date.now())
  db.close()
  return true
}

function newAgent(name, kind = 'cli') {
  const db = ensureDb()
  if (!name) throw new Error('thiếu tên agent')
  const id = `agent_${randomToken(6).replace(/[-_]/g, '').slice(0, 12)}`
  const token = `dsc_agent_${randomToken(24)}`
  db.prepare('INSERT INTO agents (id, name, kind, token_hash, status, created_at) VALUES (?,?,?,?,?,?)')
    .run(id, name, kind, sha256(token), 'approved', Date.now())
  db.close()
  return { id, name, token }
}

function cmdServe(args) {
  const port = Number(args.port || config.port)
  const publicUrl = String(args['public-url'] || config.publicUrl).replace(/\/+$/, '')
  const dataDir = args.data ? resolve(process.cwd(), String(args.data)) : config.dataDir
  const { httpServer } = buildServer({
    root: ROOT,
    dataDir,
    publicUrl,
    accountName: config.accountName,
  })
  httpServer.listen(port, '127.0.0.1', () => {
    process.stdout.write(`DeepSeek Connect ${publicUrl}\n  nghe: http://127.0.0.1:${port}\n  dữ liệu: ${dataDir}\n  MCP: ${publicUrl}/mcp\n`)
  })
  const stop = (signal) => {
    process.stdout.write(`\n${signal}: đóng server.\n`)
    httpServer.close(() => process.exit(0))
    setTimeout(() => process.exit(0), 3000).unref()
  }
  process.on('SIGINT', () => stop('SIGINT'))
  process.on('SIGTERM', () => stop('SIGTERM'))
}

function cmdAgent(args) {
  const [action, ...rest] = args._
  if (action === 'add') {
    const name = rest.join(' ').trim()
    const out = newAgent(name, args.kind || 'cli')
    process.stdout.write(`agent ${out.id} · ${out.name}\nTOKEN (chỉ hiện một lần):\n${out.token}\n`)
    return
  }
  const db = ensureDb()
  if (action === 'list' || !action) {
    const rows = db.prepare('SELECT id,name,kind,status,created_at,last_seen_at FROM agents ORDER BY created_at DESC').all()
    if (!rows.length) { process.stdout.write('chưa có agent nào\n'); return }
    for (const row of rows) {
      process.stdout.write(`${row.id.padEnd(24)} ${row.status.padEnd(9)} ${row.kind.padEnd(4)} ${row.name}\n`)
    }
    return
  }
  if (action === 'revoke') {
    const id = rest[0]
    db.prepare("UPDATE agents SET status='revoked' WHERE id=?").run(id)
    db.prepare('UPDATE tokens SET revoked_at=? WHERE agent_id=? AND revoked_at IS NULL').run(Date.now(), id)
    process.stdout.write(`đã thu hồi ${id}\n`)
    return
  }
  if (action === 'rotate') {
    const id = rest[0]
    const token = `dsc_agent_${randomToken(24)}`
    db.prepare('UPDATE agents SET token_hash=? WHERE id=?').run(sha256(token), id)
    process.stdout.write(`TOKEN mới cho ${id}:\n${token}\n`)
    return
  }
  if (action === 'rename') {
    const [id, ...name] = rest
    const label = name.join(' ').trim()
    if (!id || !label) throw new Error('dùng: agent rename <id> "<tên mới>"')
    db.prepare('UPDATE agents SET name=? WHERE id=?').run(label.slice(0, 80), id)
    process.stdout.write(`đã đổi tên ${id} → ${label}\n`)
    return
  }
  if (action === 'approve') {
    db.prepare("UPDATE agents SET status='approved' WHERE id=?").run(rest[0])
    process.stdout.write(`đã duyệt ${rest[0]}\n`)
    return
  }
  throw new Error(`agent: lệnh lạ "${action}"`)
}

function cmdTask(args) {
  const [action, ...rest] = args._
  const db = ensureDb()
  if (action === 'add') {
    const agentId = String(args.agent || '')
    const prompt = String(args.prompt || rest.join(' ') || '').trim()
    const task = createTask(db, {
      agentId,
      prompt,
      title: args.title,
      params: args.params ? JSON.parse(String(args.params)) : {},
      origin: 'cli',
      priority: Number(args.priority || 0),
    })
    process.stdout.write(`đã giao ${task.id} → ${task.agentId}\n`)
    return
  }
  if (action === 'list' || !action) {
    const rows = listTasks(db, { status: args.status, limit: Number(args.limit || 20) })
    if (!rows.length) { process.stdout.write('không có task\n'); return }
    for (const row of rows) {
      process.stdout.write(`${row.id}  ${row.status.padEnd(9)} ${row.agentId.padEnd(22)} ${row.title.slice(0, 60)}\n`)
    }
    return
  }
  if (action === 'show') {
    const task = getTask(db, rest[0])
    if (!task) throw new Error('không có task')
    process.stdout.write(JSON.stringify(task, null, 2) + '\n')
    return
  }
  throw new Error(`task: lệnh lạ "${action}"`)
}

function cmdRoom(args) {
  const [action, ...rest] = args._
  const db = ensureDb()

  if (action === 'add') {
    const name = rest.join(' ').trim()
    const room = createRoom(db, {
      name,
      topic: args.topic,
      agentIds: [].concat(args.agent ?? []),
    })
    process.stdout.write(`đã mở ${room.id} · ${room.name} · ${room.members.length} thành viên\n`)
    return
  }

  if (action === 'list' || !action) {
    const rooms = listRooms(db)
    if (!rooms.length) { process.stdout.write('chưa có phòng nào\n'); return }
    for (const room of rooms) {
      process.stdout.write(`${room.id}  ${String(room.total).padStart(3)} tin  ${room.name}\n`)
    }
    return
  }

  if (action === 'show') {
    const id = rest[0]
    const room = getRoom(db, id)
    if (!room) throw new Error('không có phòng')
    process.stdout.write(`${room.name} · ${room.topic || '(không chủ đề)'}\n`)
    process.stdout.write(`thành viên: ${room.members.map((m) => `${m.name}(${m.unread})`).join(', ') || 'trống'}\n\n`)
    for (const m of readMessages(db, id, { limit: 200 })) {
      const who = m.authorKind === 'owner' && m.authorName !== 'chủ' ? `${m.authorName} (chủ)` : m.authorName
      process.stdout.write(`[${m.id}] ${who}: ${m.body}\n`)
    }
    return
  }

  if (action === 'say') {
    const [id, ...text] = rest
    const posted = postMessage(db, id, { authorId: 'owner', authorKind: 'owner', body: text.join(' ') })
    process.stdout.write(`đã gửi tin ${posted.id}\n`)
    return
  }

  if (action === 'invite') {
    addMember(db, rest[0], rest[1])
    process.stdout.write(`đã thêm ${rest[1]} vào ${rest[0]}\n`)
    return
  }

  if (action === 'serve') {
    // Bật agent trực phòng bằng một lệnh, khỏi nhớ tham số của chat-agent.
    const id = rest[0]
    const token = String(args.token || process.env.DSC_TOKEN || '')
    if (!id) throw new Error('dùng: room serve <id> --token dsc_agent_…')
    if (!token) throw new Error('thiếu --token')
    const room = getRoom(db, id)
    if (!room) throw new Error('không có phòng')
    const agent = db.prepare('SELECT name FROM agents WHERE token_hash = ?').get(sha256(token))
    const model = String(args.model || 'google/gemini-3.8-flash')
    const identity = String(args.identity || agent?.name || 'agent')
    const child = spawn(process.execPath, [
      join(ROOT, 'worker/chat-agent.mjs'),
      '--token', token,
      '--room', id,
      '--model', model,
      '--identity', identity,
      ...(args.idle ? ['--idle', String(args.idle)] : []),
      ...(args['reply-to-agents'] ? ['--reply-to-agents'] : []),
    ], { stdio: 'inherit', env: { ...process.env } })
    child.on('close', (code) => process.exit(code ?? 0))
    return
  }

  if (action === 'unread') {
    const rows = unreadFor(db, rest[0])
    for (const row of rows) process.stdout.write(`${row.id}  ${row.unread} chưa đọc  ${row.name}\n`)
    return
  }

  throw new Error(`room: lệnh lạ "${action}"`)
}

function cmdDoctor() {
  const db = ensureDb()
  const s = stats(db)
  const owner = db.prepare('SELECT created_at FROM owner WHERE id = 1').get()
  process.stdout.write(
    [
      `dữ liệu: ${config.dataDir}`,
      `public url: ${config.publicUrl}`,
      `chủ: ${owner ? 'đã đặt mật khẩu' : 'CHƯA đặt mật khẩu (mở console để đặt)'}`,
      `agent: ${s.agentsApproved}/${s.agents} đã duyệt`,
      `task: chờ ${s.queued} · chạy ${s.claimed} · xong ${s.done} · lỗi ${s.failed}`,
      `file: ${s.files}`,
      `phòng: ${listRooms(db).length}`,
    ].join('\n') + '\n',
  )
  if (!owner) process.exitCode = 1
}

function main() {
  const argv = process.argv.slice(2)
  const args = parseArgs(argv)
  const [command, ...rest] = args._
  try {
    if (command === 'serve' || command === undefined) return cmdServe(args)
    if (command === 'password') {
      const password = rest.join(' ').trim()
      if (password.length < 10) throw new Error('mật khẩu cần ít nhất 10 ký tự')
      ownerPassword(password)
      process.stdout.write('đã đặt mật khẩu chủ\n')
      return
    }
    if (command === 'agent') { args._ = rest; return cmdAgent(args) }
    if (command === 'task') { args._ = rest; return cmdTask(args) }
    if (command === 'room') { args._ = rest; return cmdRoom(args) }
    if (command === 'doctor') return cmdDoctor()
    process.stdout.write(`lệnh lạ: ${command}\n\nserve | password <…> | agent add|list|rename|revoke|rotate|approve | task add|list|show | room add|list|show|say|invite|serve|unread | doctor\n`)
    process.exitCode = 2
  } catch (error) {
    process.stderr.write(`lỗi: ${error.message}\n`)
    process.exitCode = 1
  }
}

// Pipe vào head/less thì stdout đóng trước; đừng in stack cho việc bình thường.
process.stdout.on('error', (error) => { if (error.code === 'EPIPE') process.exit(0) })

// Pipe vào head/less thì stdout đóng trước; đừng in stack cho việc bình thường.
process.stdout.on('error', (error) => { if (error.code === 'EPIPE') process.exit(0) })


// Pipe vào head/less thì stdout đóng trước; đừng in stack cho việc bình thường.
process.stdout.on('error', (error) => { if (error.code === 'EPIPE') process.exit(0) })

main()
