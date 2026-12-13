/**
 * DeepSeek Connect — nghiệp vụ task.
 *
 * Hàng đợi chạy trong MỘT tiến trình, nên mọi thao tác tranh chấp dùng
 * `BEGIN IMMEDIATE` của SQLite để nguyên tử. Không dựa vào khóa trong RAM:
 * nếu sau này chạy 2 tiến trình cùng file DB thì vẫn còn đúng.
 */

import { randomBytes, randomUUID } from 'node:crypto'
import { addEvent, reapExpiredLeases } from './db.mjs'

export const LEASE_SECONDS_DEFAULT = 600
export const LEASE_SECONDS_MAX = 3600

function tx(db, fn) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const out = fn()
    db.exec('COMMIT')
    return out
  } catch (error) {
    try { db.exec('ROLLBACK') } catch { /* đã rollback */ }
    throw error
  }
}

function clampLease(seconds) {
  const value = Number(seconds)
  if (!Number.isFinite(value) || value <= 0) return LEASE_SECONDS_DEFAULT
  return Math.min(Math.round(value), LEASE_SECONDS_MAX)
}

export function createTask(db, input) {
  const agentId = String(input.agentId || '')
  const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(agentId)
  if (!agent) throw new httpError(404, `không có agent ${agentId}`)
  if (agent.status !== 'approved') throw new httpError(409, `agent ${agent.name} chưa được duyệt`)

  const prompt = String(input.prompt || '').trim()
  if (!prompt) throw new httpError(400, 'task thiếu prompt')

  const id = `task_${randomBytes(9).toString('hex')}`
  const now = Date.now()
  db.prepare(`
    INSERT INTO tasks (id, agent_id, title, prompt, params, origin, status, priority, created_at, conversation_key)
    VALUES (?,?,?,?,?,?,'queued',?,?,?)
  `).run(
    id,
    agentId,
    String(input.title || prompt.slice(0, 80)),
    prompt,
    JSON.stringify(input.params ?? {}),
    String(input.origin || 'console'),
    Number.isFinite(Number(input.priority)) ? Number(input.priority) : 0,
    now,
    input.conversationKey ? String(input.conversationKey) : null,
  )
  addEvent(db, id, 'queued', `từ ${input.origin || 'console'}`)
  return getTask(db, id)
}

export function getTask(db, id) {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id)
  if (!row) return null
  return decorateTask(db, row)
}

function decorateTask(db, row) {
  return {
    id: row.id,
    agentId: row.agent_id,
    title: row.title,
    prompt: row.prompt,
    params: safeJson(row.params, {}),
    origin: row.origin,
    status: row.status,
    priority: row.priority,
    createdAt: row.created_at,
    claimedAt: row.claimed_at,
    leaseUntil: row.lease_until,
    attempts: row.attempts,
    workerId: row.worker_id,
    result: row.result_text,
    resultMeta: row.result_meta ? safeJson(row.result_meta, null) : null,
    error: row.error,
    finishedAt: row.finished_at,
    conversationKey: row.conversation_key,
    files: db.prepare('SELECT id,name,mime,size,sha256,created_at FROM files WHERE task_id = ? ORDER BY created_at').all(row.id)
      .map((f) => ({ id: f.id, name: f.name, mime: f.mime, size: f.size, sha256: f.sha256, createdAt: f.created_at })),
    events: db.prepare('SELECT id,at,kind,message FROM events WHERE task_id = ? ORDER BY id').all(row.id)
      .map((e) => ({ id: e.id, at: e.at, kind: e.kind, message: e.message })),
  }
}

function safeJson(text, fallback) {
  try { return JSON.parse(text) } catch { return fallback }
}

export function listTasks(db, { agentId, status, limit = 50, since } = {}) {
  const where = []
  const args = []
  if (agentId) { where.push('agent_id = ?'); args.push(agentId) }
  if (status) {
    const list = String(status).split(',').map((s) => s.trim()).filter(Boolean)
    if (list.length) { where.push(`status IN (${list.map(() => '?').join(',')})`); args.push(...list) }
  }
  if (since) { where.push('created_at > ?'); args.push(Number(since)) }
  const sql = `SELECT * FROM tasks ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at DESC LIMIT ?`
  return db.prepare(sql).all(...args, Math.min(Number(limit) || 50, 200)).map((row) => ({
    id: row.id,
    agentId: row.agent_id,
    title: row.title,
    status: row.status,
    origin: row.origin,
    createdAt: row.created_at,
    claimedAt: row.claimed_at,
    leaseUntil: row.lease_until,
    attempts: row.attempts,
    finishedAt: row.finished_at,
    error: row.error,
    preview: String(row.prompt).slice(0, 160),
  }))
}

/**
 * Nhận một task về mình. Trả null nếu hàng đợi trống (long-poll do tầng HTTP lo).
 * Gọi lặp lại thì task đang giữ lease của chính agent đó được trả lại tiếp,
 * để agent chết giữa chừng không mất việc nhưng cũng không nhận trùng việc mới.
 */
export function claimNext(db, agentId, { workerId, leaseSeconds } = {}) {
  reapExpiredLeases(db)
  const lease = clampLease(leaseSeconds)
  const worker = String(workerId || '').slice(0, 120) || `worker_${randomBytes(4).toString('hex')}`

  return tx(db, () => {
    const row = db.prepare(`
      SELECT * FROM tasks
      WHERE agent_id = ? AND status = 'queued'
      ORDER BY priority DESC, created_at ASC
      LIMIT 1
    `).get(agentId)
    if (!row) return null

    const now = Date.now()
    const claimToken = randomBytes(24).toString('base64url')
    db.prepare(`
      UPDATE tasks SET status='claimed', claimed_at=?, lease_until=?, attempts=attempts+1,
        worker_id=?, claim_token=?
      WHERE id=? AND status='queued'
    `).run(now, now + lease * 1000, worker, claimToken, row.id)

    addEvent(db, row.id, 'claimed', `${worker} · lease ${lease}s`)
    const fresh = db.prepare('SELECT * FROM tasks WHERE id = ?').get(row.id)
    return { ...decorateTask(db, fresh), claimToken, leaseSeconds: lease, workerId: worker }
  })
}

export function progressTask(db, id, { claimToken, message } = {}) {
  const row = requireLiveLease(db, id, claimToken)
  addEvent(db, row.id, 'progress', String(message || '').slice(0, 2000) || '(không lời)')
  const now = Date.now()
  db.prepare('UPDATE tasks SET lease_until = ? WHERE id = ?')
    .run(Math.max(Number(row.lease_until) || now, now) + 60_000, row.id)
  return true
}

export function submitTask(db, id, { claimToken, text, meta } = {}) {
  const row = requireLiveLease(db, id, claimToken)
  const now = Date.now()
  db.prepare(`
    UPDATE tasks SET status='done', result_text=?, result_meta=?, finished_at=?,
      lease_until=NULL, claim_token=NULL
    WHERE id=?
  `).run(String(text ?? '').slice(0, 400_000), meta ? JSON.stringify(meta) : null, now, row.id)
  addEvent(db, row.id, 'submitted', `kết quả ${String(text ?? '').length} ký tự`)
  return getTask(db, row.id)
}

export function failTask(db, id, { claimToken, error } = {}) {
  const row = requireLiveLease(db, id, claimToken)
  db.prepare(`
    UPDATE tasks SET status='failed', error=?, finished_at=?, lease_until=NULL, claim_token=NULL WHERE id=?
  `).run(String(error || 'agent báo lỗi').slice(0, 4000), Date.now(), row.id)
  addEvent(db, row.id, 'failed', String(error || '').slice(0, 1000))
  return getTask(db, row.id)
}

export function cancelTask(db, id, actor = 'owner') {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id)
  if (!row) throw new httpError(404, 'không có task này')
  if (row.status === 'done' || row.status === 'failed' || row.status === 'cancelled') return getTask(db, id)
  db.prepare(`
    UPDATE tasks SET status='cancelled', finished_at=?, lease_until=NULL, claim_token=NULL WHERE id=?
  `).run(Date.now(), id)
  addEvent(db, id, 'note', `huỷ bởi ${actor}`)
  return getTask(db, id)
}

export function retryTask(db, id) {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id)
  if (!row) throw new httpError(404, 'không có task này')
  if (row.status === 'queued' || row.status === 'claimed') throw new httpError(409, 'task đang chờ hoặc đang chạy')
  db.prepare(`
    UPDATE tasks SET status='queued', attempts=0, result_text=NULL, result_meta=NULL, error=NULL,
      finished_at=NULL, claimed_at=NULL, lease_until=NULL, claim_token=NULL, worker_id=NULL
    WHERE id=?
  `).run(id)
  addEvent(db, id, 'queued', 'chạy lại theo lệnh chủ')
  return getTask(db, id)
}

function requireLiveLease(db, id, claimToken) {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id)
  if (!row) throw new httpError(404, 'không có task này')
  if (row.status !== 'claimed') throw new httpError(409, `task đang ở trạng thái ${row.status}`)
  if (!claimToken || String(claimToken) !== String(row.claim_token)) {
    throw new httpError(403, 'claim_token không khớp')
  }
  if (row.lease_until && row.lease_until < Date.now()) throw new httpError(409, 'lease đã hết hạn')
  return row
}

export function renewLease(db, id, { claimToken, leaseSeconds } = {}) {
  const row = requireLiveLease(db, id, claimToken)
  const lease = clampLease(leaseSeconds)
  db.prepare('UPDATE tasks SET lease_until = ? WHERE id = ?').run(Date.now() + lease * 1000, row.id)
  return { leaseUntil: Date.now() + lease * 1000, leaseSeconds: lease }
}

export function httpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}
