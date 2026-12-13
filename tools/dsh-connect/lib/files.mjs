/**
 * DeepSeek Connect — file kết quả.
 *
 * Không AI được ghi ra đường dẫn tuỳ ý: tên file bị làm sạch, mọi thứ nằm dưới
 * <dataDir>/files/<taskId>/. Có giới hạn kích thước vì MCP client sẽ gửi base64
 * qua JSON trong một request.
 */

import { createHash, randomUUID } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { httpError } from './tasks.mjs'

export const MAX_FILE_BYTES = 32 * 1024 * 1024
export const MAX_FILES_PER_TASK = 12

export function safeName(raw) {
  const base = basename(String(raw || 'file')).replace(/[^\p{L}\p{N}._\- ]+/gu, '_').trim()
  const cleaned = base.replace(/^\.+/, '').slice(0, 120)
  return cleaned || 'file'
}

export function saveTaskFile(db, taskId, input, dataDir) {
  const task = db.prepare('SELECT id,status FROM tasks WHERE id = ?').get(taskId)
  if (!task) throw httpError(404, 'không có task này')
  if (task.status !== 'claimed') throw httpError(409, `task đang ${task.status}, không nhận file`)

  const existing = db.prepare('SELECT COUNT(*) n FROM files WHERE task_id = ?').get(taskId).n
  if (existing >= MAX_FILES_PER_TASK) throw httpError(413, `tối đa ${MAX_FILES_PER_TASK} file mỗi task`)

  const encoded = String(input?.data_base64 || '')
  if (!encoded) throw httpError(400, 'file thiếu data_base64')
  const buffer = Buffer.from(encoded, 'base64')
  if (!buffer.length) throw httpError(400, 'file rỗng hoặc base64 hỏng')
  if (buffer.length > MAX_FILE_BYTES) throw httpError(413, `file vượt ${MAX_FILE_BYTES} byte`)

  const name = safeName(input.name)
  const dir = resolve(dataDir, 'files', taskId)
  mkdirSync(dir, { recursive: true })
  const id = `file_${randomUUID().replace(/-/g, '').slice(0, 20)}`
  const path = join(dir, `${id}__${name}`)
  writeFileSync(path, buffer, { mode: 0o600 })

  const sha = createHash('sha256').update(buffer).digest('hex')
  const mime = String(input.mime || 'application/octet-stream').slice(0, 120)
  db.prepare(`
    INSERT INTO files (id, task_id, name, mime, size, sha256, path, created_at) VALUES (?,?,?,?,?,?,?,?)
  `).run(id, taskId, name, mime, buffer.length, sha, path, Date.now())

  return { id, name, mime, size: buffer.length, sha256: sha }
}

export function fileRow(db, id) {
  return db.prepare('SELECT * FROM files WHERE id = ?').get(id)
}
