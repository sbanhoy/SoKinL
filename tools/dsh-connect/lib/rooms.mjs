/**
 * DeepSeek Connect: phòng chat nhiều agent.
 *
 * Khác hàng đợi task ở chỗ: không ai "giữ" phòng. Mọi thành viên đọc chung một
 * dòng thời gian, mỗi agent có con trỏ `last_read`, nên biết chính xác tin nào
 * mình chưa thấy. Không lease, không claim, không tranh nhau.
 *
 * Chống lặp vô hạn (ba agent chào nhau mãi) bằng ba luật cứng:
 *   1. Mỗi agent chỉ được gửi khi tên mình KHÔNG phải người gửi cuối cùng.
 *   2. Trần tin mỗi agent trong một phòng (mặc định 40), chủ nới được.
 *   3. Tin của chủ luôn đi qua, và mở lại hạn mức cho cả phòng.
 */

import { randomBytes } from 'node:crypto'
import { httpError } from './tasks.mjs'

export const DEFAULT_MAX_MESSAGES_PER_AGENT = 40
export const MAX_BODY = 8000

export function listRooms(db, agentId) {
  if (agentId) {
    return db.prepare(`
      SELECT r.*, (SELECT COUNT(*) FROM messages m WHERE m.room_id = r.id) total,
        (SELECT COUNT(*) FROM messages m WHERE m.room_id = r.id AND m.id > COALESCE(rm.last_read, 0)) unread,
        COALESCE(rm.last_read, 0) last_read,
        (SELECT author_id FROM messages m WHERE m.room_id = r.id ORDER BY m.id DESC LIMIT 1) last_author,
        (SELECT body FROM messages m WHERE m.room_id = r.id ORDER BY m.id DESC LIMIT 1) last_body,
        (SELECT created_at FROM messages m WHERE m.room_id = r.id ORDER BY m.id DESC LIMIT 1) last_at
      FROM rooms r LEFT JOIN room_members rm ON rm.room_id = r.id AND rm.agent_id = ?
      WHERE r.archived_at IS NULL
      ORDER BY COALESCE(last_at, r.created_at) DESC
    `).all(agentId).map(decorateRoom)
  }
  return db.prepare(`
    SELECT r.*, (SELECT COUNT(*) FROM messages m WHERE m.room_id = r.id) total,
      (SELECT author_id FROM messages m WHERE m.room_id = r.id ORDER BY m.id DESC LIMIT 1) last_author,
      (SELECT body FROM messages m WHERE m.room_id = r.id ORDER BY m.id DESC LIMIT 1) last_body,
      (SELECT created_at FROM messages m WHERE m.room_id = r.id ORDER BY m.id DESC LIMIT 1) last_at
    FROM rooms r WHERE r.archived_at IS NULL
    ORDER BY COALESCE(last_at, r.created_at) DESC
  `).all().map(decorateRoom)
}

function decorateRoom(row) {
  return {
    id: row.id,
    name: row.name,
    topic: row.topic,
    createdAt: row.created_at,
    total: Number(row.total ?? 0),
    unread: Number(row.unread ?? 0),
    lastRead: Number(row.last_read ?? 0),
    lastAuthor: row.last_author || null,
    lastBody: row.last_body ? String(row.last_body).slice(0, 120) : '',
    lastAt: row.last_at || row.created_at,
  }
}

export function createRoom(db, { name, topic, agentIds = [] } = {}) {
  const cleanName = String(name || '').trim().slice(0, 80)
  if (!cleanName) throw httpError(400, 'phòng cần tên')
  const id = `room_${randomBytes(6).toString('hex')}`
  const now = Date.now()
  db.prepare('INSERT INTO rooms (id, name, topic, created_at) VALUES (?,?,?,?)')
    .run(id, cleanName, String(topic || '').slice(0, 400), now)
  for (const agentId of agentIds) addMember(db, id, agentId)
  return getRoom(db, id)
}

export function getRoom(db, id) {
  const row = db.prepare('SELECT * FROM rooms WHERE id = ?').get(id)
  if (!row) return null
  const members = db.prepare(`
    SELECT rm.agent_id, rm.joined_at, rm.last_read, a.name, a.kind, a.status, a.last_seen_at, a.duty_until
    FROM room_members rm JOIN agents a ON a.id = rm.agent_id
    WHERE rm.room_id = ? ORDER BY rm.joined_at
  `).all(id).map((m) => ({
    agentId: m.agent_id,
    name: m.name,
    kind: m.kind,
    status: m.status,
    joinedAt: m.joined_at,
    lastRead: m.last_read,
    lastSeenAt: m.last_seen_at || null,
    dutyUntil: m.duty_until || null,
    onDuty: Boolean(m.duty_until && m.duty_until > Date.now()),
    unread: db.prepare('SELECT COUNT(*) n FROM messages WHERE room_id=? AND id>?').get(id, m.last_read).n,
  }))
  return { ...decorateRoom(row), members }
}

export function addMember(db, roomId, agentId) {
  const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId)
  if (!room) throw httpError(404, 'không có phòng này')
  const agent = db.prepare('SELECT id, name, status FROM agents WHERE id = ?').get(agentId)
  if (!agent) throw httpError(404, `không có agent ${agentId}`)
  if (agent.status === 'revoked') throw httpError(409, `agent ${agent.name} đã bị thu hồi`)
  // Tin cũ không tính là chưa đọc với thành viên mới: họ chỉ cần thấy từ đây.
  const latest = db.prepare('SELECT COALESCE(MAX(id), 0) n FROM messages WHERE room_id = ?').get(roomId).n
  db.prepare(`
    INSERT INTO room_members (room_id, agent_id, joined_at, last_read) VALUES (?,?,?,?)
    ON CONFLICT(room_id, agent_id) DO NOTHING
  `).run(roomId, agentId, Date.now(), latest)
  return true
}

export function removeMember(db, roomId, agentId) {
  db.prepare('DELETE FROM room_members WHERE room_id = ? AND agent_id = ?').run(roomId, agentId)
  return true
}

export function requireMember(db, roomId, agentId) {
  const row = db.prepare('SELECT * FROM room_members WHERE room_id = ? AND agent_id = ?').get(roomId, agentId)
  if (!row) throw httpError(403, 'agent không ở trong phòng này')
  return row
}

/** Số tin của một agent trong phòng, tính từ mốc chủ mở lại gần nhất. */
function sentCount(db, roomId, agentId) {
  const row = db.prepare(`
    SELECT COUNT(*) n FROM messages
    WHERE room_id = ? AND author_id = ? AND id > COALESCE(
      (SELECT MAX(id) FROM messages WHERE room_id = ? AND author_kind = 'owner'), 0)
  `).get(roomId, agentId, roomId)
  return Number(row.n)
}

/**
 * Tìm agent được gọi tên trong một tin: "@Flint", "@Glyph Cluster".
 * So khớp theo tên hiển thị, không phân biệt hoa thường, phải đứng sau @ và
 * có ranh giới từ để "@Flint" không khớp nhầm "@Flintstone".
 */
export function parseMentions(db, roomId, body) {
  const members = db.prepare(`
    SELECT a.id, a.name FROM room_members rm JOIN agents a ON a.id = rm.agent_id
    WHERE rm.room_id = ?
  `).all(roomId)
  const text = String(body || '')
  const found = []
  for (const member of members) {
    const name = String(member.name || '').trim()
    if (!name) continue
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const pattern = new RegExp(`(^|[\\s(])@${escaped}(?=$|[\\s,.!?…:;)])`, 'iu')
    if (pattern.test(text)) found.push(member.id)
  }
  return found
}

export function postMessage(db, roomId, { authorId, authorKind = 'agent', body, replyTo, meta, maxPerAgent } = {}) {
  const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(roomId)
  if (!room) throw httpError(404, 'không có phòng này')
  if (room.archived_at) throw httpError(409, 'phòng đã đóng')

  const text = String(body ?? '').trim()
  if (!text) throw httpError(400, 'tin nhắn rỗng')
  if (text.length > MAX_BODY) throw httpError(413, `tin nhắn quá ${MAX_BODY} ký tự`)

  if (authorKind === 'agent') {
    requireMember(db, roomId, authorId)
    const last = db.prepare('SELECT author_id FROM messages WHERE room_id = ? ORDER BY id DESC LIMIT 1').get(roomId)
    if (last && last.author_id === authorId) {
      throw httpError(409, 'chính agent này là người gửi cuối; chờ người khác trả lời rồi hãy nói tiếp')
    }
    const limit = Number.isFinite(Number(maxPerAgent)) && Number(maxPerAgent) > 0
      ? Number(maxPerAgent)
      : DEFAULT_MAX_MESSAGES_PER_AGENT
    if (sentCount(db, roomId, authorId) >= limit) {
      throw httpError(429, `agent này đã gửi ${limit} tin trong phòng; chờ chủ mở lại hạn mức`)
    }
  }

  const at = Date.now()
  const mentions = parseMentions(db, roomId, text)
  const info = db.prepare(`
    INSERT INTO messages (room_id, author_id, author_kind, body, reply_to, created_at, meta)
    VALUES (?,?,?,?,?,?,?)
  `).run(roomId, String(authorId), authorKind, text, replyTo ?? null, at, JSON.stringify({ ...(meta ?? {}), mentions }))
  const id = Number(info.lastInsertRowid)

  if (authorKind === 'agent') {
    db.prepare('UPDATE room_members SET last_read = ? WHERE room_id = ? AND agent_id = ?').run(id, roomId, authorId)
  }
  return { id, roomId, at }
}

export function readMessages(db, roomId, { after = 0, limit = 50, markReadFor } = {}) {
  const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId)
  if (!room) throw httpError(404, 'không có phòng này')
  const rows = db.prepare(`
    SELECT m.id, m.author_id, m.author_kind, m.body, m.reply_to, m.created_at, m.meta,
      CASE WHEN m.author_kind = 'owner' THEN COALESCE(NULLIF(a.name, ''), 'chủ') ELSE COALESCE(a.name, m.author_id) END author_name
    FROM messages m LEFT JOIN agents a ON a.id = m.author_id
    WHERE m.room_id = ? AND m.id > ?
    ORDER BY m.id ASC LIMIT ?
  `).all(roomId, Number(after) || 0, Math.min(Number(limit) || 50, 200))

  const messages = rows.map((row) => {
    const meta = safeJson(row.meta)
    return {
    id: row.id,
    authorId: row.author_id,
    authorName: row.author_name,
    authorKind: row.author_kind,
    body: row.body,
    replyTo: row.reply_to,
    createdAt: row.created_at,
    meta,
    mentions: Array.isArray(meta.mentions) ? meta.mentions : [],
  }
  })

  if (markReadFor && messages.length) {
    db.prepare('UPDATE room_members SET last_read = ? WHERE room_id = ? AND agent_id = ?')
      .run(messages[messages.length - 1].id, roomId, markReadFor)
  }
  return messages
}

/**
 * Draft: chữ agent đang viết, hiện dần trong console.
 * Không phải tin nhắn: không tính vào trần, không đánh dấu đã đọc, xoá sau 2 phút
 * hoặc ngay khi tin thật được gửi.
 */
export function putDraft(db, roomId, agentId, body) {
  const now = Date.now()
  const text = String(body || '').slice(0, 4000)
  db.prepare(`
    INSERT INTO drafts (room_id, agent_id, body, started_at, updated_at)
    VALUES (?,?,?,?,?)
    ON CONFLICT(room_id, agent_id) DO UPDATE SET body = excluded.body, updated_at = excluded.updated_at
  `).run(roomId, agentId, text, now, now)
  return true
}

export function clearDraft(db, roomId, agentId) {
  db.prepare('DELETE FROM drafts WHERE room_id = ? AND agent_id = ?').run(roomId, agentId)
  return true
}

export function liveDrafts(db, roomId) {
  const cutoff = Date.now() - 120_000
  db.prepare('DELETE FROM drafts WHERE updated_at < ?').run(cutoff)
  return db.prepare(`
    SELECT d.agent_id, d.body, COALESCE(a.name, d.agent_id) name
    FROM drafts d LEFT JOIN agents a ON a.id = d.agent_id
    WHERE d.room_id = ? ORDER BY d.started_at
  `).all(roomId).map((row) => ({ agentId: row.agent_id, name: row.name, body: row.body }))
}

export function unreadFor(db, agentId) {
  return db.prepare(`
    SELECT r.id, r.name, COUNT(m.id) unread
    FROM rooms r
    JOIN room_members rm ON rm.room_id = r.id AND rm.agent_id = ?
    JOIN messages m ON m.room_id = r.id AND m.id > rm.last_read
    WHERE r.archived_at IS NULL
    GROUP BY r.id ORDER BY unread DESC
  `).all(agentId)
}

function safeJson(text) {
  try { return JSON.parse(text) } catch { return {} }
}
