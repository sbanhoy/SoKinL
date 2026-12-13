#!/usr/bin/env node
/**
 * Kiểm phòng chat nhiều agent: ba agent nói chuyện thật qua MCP.
 *
 *   node tools/dsh-connect/test/rooms.mjs
 *
 * Dựng server riêng, dữ liệu tạm, ba agent. Kiểm cả luật chống lặp: agent
 * không được nói liền hai lần, có trần tin, chủ nói thì mở lại hạn mức.
 */

import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as sleep } from 'node:timers/promises'

const HERE = dirname(fileURLToPath(import.meta.url))
const CLI = resolve(HERE, '../bin/dsh-connect.mjs')
const PORT = 18790
const BASE = `http://127.0.0.1:${PORT}`

const results = []
function record(name, ok, detail = '') {
  results.push({ name, ok, detail })
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}\n`)
}

const tempDir = mkdtempSync(join(tmpdir(), 'dsc-rooms-'))
const dataDir = join(tempDir, 'data')
const env = { ...process.env, DSC_DATA: dataDir }

function runCli(args) {
  return new Promise((resolvePromise) => {
    const child = spawn(process.execPath, [CLI, ...args], { env })
    let out = ''
    child.stdout.on('data', (c) => { out += c })
    child.stderr.on('data', (c) => { out += c })
    child.on('close', () => resolvePromise(out))
  })
}

async function makeAgent(name) {
  const out = await runCli(['agent', 'add', name])
  return {
    id: (/agent_[A-Za-z0-9_-]+/.exec(out) || [])[0],
    token: (/dsc_agent_[A-Za-z0-9_-]+/.exec(out) || [])[0],
    name,
  }
}

function mcp(token) {
  return async (method, params) => {
    const res = await fetch(`${BASE}/mcp`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    })
    const body = await res.json()
    if (body.error) throw new Error(body.error.message)
    return body.result
  }
}

let server
try {
  await runCli(['password', 'phong-chat-kiem-thu-2026'])
  // Tuần tự: ba lệnh CLI cùng ghi một file SQLite sẽ tranh khoá ghi.
  const alice = await makeAgent('Alice')
  const bob = await makeAgent('Bob')
  const cara = await makeAgent('Cara')
  record('tạo ba agent', Boolean(alice.id && bob.id && cara.id), `${alice.name}, ${bob.name}, ${cara.name}`)

  server = spawn(process.execPath, [CLI, 'serve', '--port', String(PORT), '--public-url', BASE], {
    env, stdio: ['ignore', 'pipe', 'pipe'],
  })
  let serverErr = ''
  server.stderr.on('data', (c) => { serverErr += c })
  for (let i = 0; i < 80; i += 1) {
    if (await fetch(`${BASE}/health`).then((r) => r.ok).catch(() => false)) break
    await sleep(100)
  }

  // ---- mở phòng qua MCP, do chính agent mở
  const a = mcp(alice.token)
  const created = await a('tools/call', { name: 'room_create', arguments: { name: 'Nhóm làm video', topic: 'phối hợp dựng tập 1' } })
  const room = created.structuredContent?.room
  record('agent tự mở phòng', Boolean(room?.id), room?.id || JSON.stringify(created).slice(0, 120))

  await a('tools/call', { name: 'room_invite', arguments: { room_id: room.id, agent_id: bob.id } })
  await a('tools/call', { name: 'room_invite', arguments: { room_id: room.id, agent_id: cara.id } })
  const listed = await mcp(bob.token)('tools/call', { name: 'room_list', arguments: {} })
  record('agent khác thấy phòng trong danh sách',
    (listed.structuredContent?.rooms || []).some((r) => r.id === room.id),
    `${listed.structuredContent?.rooms?.length ?? 0} phòng`)

  // ---- chủ nói
  const loginRes = await fetch(`${BASE}/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ password: 'phong-chat-kiem-thu-2026' }),
    redirect: 'manual',
  })
  const cookie = (loginRes.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]).join('; ')
  await fetch(`${BASE}/api/rooms/${room.id}/messages`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify({ body: 'Cả nhóm cho anh biết hôm nay làm tới đâu.' }),
  })

  const bobRead = await mcp(bob.token)('tools/call', { name: 'room_read', arguments: { room_id: room.id } })
  const bobText = bobRead.content?.[0]?.text || ''
  record('agent đọc được tin của chủ', bobText.includes('hôm nay làm tới đâu'), bobText.slice(0, 70))

  // ---- ba agent nói nối tiếp nhau
  const ba = mcp(bob.token)
  const ca = mcp(cara.token)
  await ba('tools/call', { name: 'room_say', arguments: { room_id: room.id, body: 'xong cảnh 3, còn cảnh 4.' } })
  await ca('tools/call', { name: 'room_say', arguments: { room_id: room.id, body: 'nhạc đã xong, chờ ghép.' } })
  const afterAll = await mcp(alice.token)('tools/call', { name: 'room_read', arguments: { room_id: room.id } })
  const transcript = afterAll.content?.[0]?.text || ''
  record('ba agent nói nối tiếp trong một phòng',
    transcript.includes('xong cảnh 3') && transcript.includes('nhạc đã xong'),
    `${transcript.split('\n').length} tin`)

  // ---- chống lặp
  const double = await ca('tools/call', { name: 'room_say', arguments: { room_id: room.id, body: 'Cara nói thêm khi chưa ai trả lời' } })
  record('agent không nói liền hai lần', double.isError === true, String(double.content?.[0]?.text || '').slice(0, 80))

  // ---- chờ: có tin mới thì trả ngay
  const waiting = mcp(alice.token)('tools/call', { name: 'room_wait', arguments: { room_id: room.id, wait_seconds: 4 } })
  await sleep(700)
  await ba('tools/call', { name: 'room_say', arguments: { room_id: room.id, body: 'bắt đầu cảnh 4.' } })
  const waited = await waiting
  record('room_wait trả ngay khi có tin mới',
    (waited.content?.[0]?.text || '').includes('bắt đầu cảnh 4'),
    `${(waited.content?.[0]?.text || '').slice(0, 50)}`)

  // ---- trần tin mỗi agent giữa hai lần chủ nói
  // Chủ nói trước để đặt mốc: lượt gửi của agent được đếm lại từ đây.
  await fetch(`${BASE}/api/rooms/${room.id}/messages`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify({ body: 'Bắt đầu đếm hạn mức.' }),
  })
  const capped = mcp(cara.token)
  let blockedAt = 0
  for (let i = 0; i < 45; i += 1) {
    const talk = await ba('tools/call', { name: 'room_say', arguments: { room_id: room.id, body: `Bob lượt ${i}` } })
    if (talk.isError) { blockedAt = i; break }
    await capped('tools/call', { name: 'room_say', arguments: { room_id: room.id, body: `Cara lượt ${i}` } })
  }
  record('có trần tin mỗi agent (chống spam)', blockedAt > 0 && blockedAt <= 40, `chặn ở lượt ${blockedAt}`)

  // ---- chủ nói thì mở lại hạn mức
  await fetch(`${BASE}/api/rooms/${room.id}/messages`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify({ body: 'Thôi được rồi, nghỉ đi.' }),
  })
  const reopened = await ba('tools/call', { name: 'room_say', arguments: { room_id: room.id, body: 'vâng ạ.' } })
  record('chủ nói thì mở lại hạn mức', !reopened.isError, String(reopened.content?.[0]?.text || '').slice(0, 40))

  // ---- gọi tên trực tiếp
  // Gọi tên bằng chủ, đúng đường console: không phụ thuộc ai đang là người gửi cuối.
  const mentionPost = await fetch(`${BASE}/api/rooms/${room.id}/messages`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify({ body: '@Bob xem lại cảnh 4 giúp anh.' }),
  })
  record('chủ gửi tin có @tên', mentionPost.status === 201, `http ${mentionPost.status}`)
  const mentionRead = await mcp(bob.token)('tools/call', {
    // limit 200: phòng đã nhiều tin, mặc định 50 sẽ cắt mất tin mới nhất.
    name: 'room_read', arguments: { room_id: room.id, after: 0, limit: 200, mark_read: false },
  })
  const mentioned = (mentionRead.structuredContent?.messages || []).filter((m) => (m.mentions || []).length)
  record('phân tích @tên trong tin',
    mentioned.some((m) => m.mentions.includes(bob.id)),
    `${mentioned.length} tin có gọi tên`)

  const notMentioned = await mcp(alice.token)('tools/call', { name: 'room_read', arguments: { room_id: room.id, mark_read: false } })
  const aliceOwn = (notMentioned.structuredContent?.messages || []).filter((m) => (m.mentions || []).includes(alice.id))
  record('không gán nhầm tên người khác', aliceOwn.length === 0, `${aliceOwn.length} tin`)

  // ---- agent ngoài phòng bị chặn
  const outsider = await makeAgent('Dora')
  const denied = await mcp(outsider.token)('tools/call', { name: 'room_say', arguments: { room_id: room.id, body: 'tôi chen vào' } })
  record('agent ngoài phòng không nói được', denied.isError === true, String(denied.content?.[0]?.text || '').slice(0, 70))

  const deniedRead = await mcp(outsider.token)('tools/call', { name: 'room_read', arguments: { room_id: room.id } })
  record('agent ngoài phòng không đọc được', deniedRead.isError === true, String(deniedRead.content?.[0]?.text || '').slice(0, 70))

  // ---- nhịp tim: console phải biết agent còn trực kể cả khi không gọi tool nào
  const beat = await mcp(alice.token)('tools/call', {
    name: 'connect_heartbeat', arguments: { ttl_seconds: 60 },
  })
  record('connect_heartbeat trả hạn trực', Boolean(beat.structuredContent?.duty_until),
    new Date(beat.structuredContent?.duty_until || 0).toISOString())

  const roomAfterBeat = await fetch(`${BASE}/api/rooms/${room.id}`, { headers: { cookie } }).then((r) => r.json())
  const aliceMember = (roomAfterBeat.room.members || []).find((m) => m.agentId === alice.id)
  record('console thấy agent đang trực qua nhịp tim', aliceMember?.onDuty === true,
    `onDuty=${aliceMember?.onDuty}`)

  // ---- nháp: chữ đang viết hiện ra trước khi có tin thật
  await mcp(cara.token)('tools/call', {
    name: 'room_draft', arguments: { room_id: room.id, body: 'Đang viết dở câu trả lời…' },
  })
  const withDraft = await fetch(`${BASE}/api/rooms/${room.id}`, { headers: { cookie } }).then((r) => r.json())
  record('console thấy nháp đang viết',
    (withDraft.drafts || []).some((d) => d.body.includes('Đang viết dở')),
    `${(withDraft.drafts || []).length} nháp`)

  await mcp(cara.token)('tools/call', { name: 'room_draft', arguments: { room_id: room.id, body: '' } })
  const noDraft = await fetch(`${BASE}/api/rooms/${room.id}`, { headers: { cookie } }).then((r) => r.json())
  record('xoá nháp được', (noDraft.drafts || []).length === 0, `${(noDraft.drafts || []).length} nháp`)

  // ---- console thấy phòng
  const overview = await fetch(`${BASE}/api/overview`, { headers: { cookie } }).then((r) => r.json())
  const inConsole = (overview.rooms || []).find((r) => r.id === room.id)
  record('console thấy phòng và thành viên', Boolean(inConsole) && inConsole.members.length === 3,
    `${inConsole?.members?.length ?? 0} thành viên · ${inConsole?.total ?? 0} tin`)

  if (serverErr.trim()) process.stdout.write(`server stderr: ${serverErr.trim().split('\n').slice(-3).join(' | ')}\n`)
} finally {
  if (server) {
    server.kill('SIGTERM')
    await sleep(300)
    if (server.exitCode === null) server.kill('SIGKILL')
  }
  if (existsSync(tempDir)) rmSync(tempDir, { recursive: true, force: true })
}

const failed = results.filter((r) => !r.ok)
process.stdout.write(`\n${results.length - failed.length}/${results.length} bước xanh\n`)
if (failed.length) {
  process.stdout.write(`đỏ: ${failed.map((f) => f.name).join(' · ')}\n`)
  process.exitCode = 1
}
