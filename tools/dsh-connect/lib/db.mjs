/**
 * DeepSeek Connect — storage.
 *
 * Một file SQLite (node:sqlite, có sẵn trong Node 22+). Không thêm dependency nào
 * để server cài chạy được trên máy trắng, không mạng.
 *
 * Bảng:
 *   owner          một chủ (anh Long), đặt mật khẩu lần đầu
 *   oauth_clients  client đăng ký động (DCR) — Claude Code, Cursor, inspector…
 *   oauth_codes    mã uỷ quyền PKCE, dùng một lần
 *   tokens         access/refresh token của MCP client, gắn với agent
 *   agents         máy/agent nhận việc; token riêng cho agent kiểu CLI
 *   tasks          hàng đợi việc + lease
 *   events         nhật ký tiến trình từng task
 *   files          kết quả đính kèm
 *   audit          vết thao tác của chủ
 */

import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS owner (
  id            INTEGER PRIMARY KEY CHECK (id = 1),
  password_hash TEXT NOT NULL,
  created_at    INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS oauth_clients (
  client_id      TEXT PRIMARY KEY,
  client_name    TEXT NOT NULL DEFAULT '',
  redirect_uris  TEXT NOT NULL,
  created_at     INTEGER NOT NULL,
  last_used_at   INTEGER
);

CREATE TABLE IF NOT EXISTS oauth_codes (
  code           TEXT PRIMARY KEY,
  client_id      TEXT NOT NULL,
  redirect_uri   TEXT NOT NULL,
  code_challenge TEXT NOT NULL,
  scope          TEXT NOT NULL DEFAULT '',
  agent_id       TEXT NOT NULL,
  expires_at     INTEGER NOT NULL,
  used_at        INTEGER
);

CREATE TABLE IF NOT EXISTS tokens (
  id          TEXT PRIMARY KEY,
  kind        TEXT NOT NULL,            -- access | refresh
  token_hash  TEXT NOT NULL UNIQUE,
  client_id   TEXT,
  agent_id    TEXT NOT NULL,
  scope       TEXT NOT NULL DEFAULT '',
  created_at  INTEGER NOT NULL,
  expires_at  INTEGER NOT NULL,
  revoked_at  INTEGER
);

CREATE TABLE IF NOT EXISTS agents (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  kind         TEXT NOT NULL DEFAULT 'mcp',   -- mcp | cli
  token_hash   TEXT UNIQUE,
  status       TEXT NOT NULL DEFAULT 'pending', -- pending | approved | revoked
  created_at   INTEGER NOT NULL,
  last_seen_at INTEGER,
  last_seen_ip TEXT,
  duty_until   INTEGER,
  note         TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS tasks (
  id             TEXT PRIMARY KEY,
  agent_id       TEXT NOT NULL REFERENCES agents(id),
  title          TEXT NOT NULL DEFAULT '',
  prompt         TEXT NOT NULL,
  params         TEXT NOT NULL DEFAULT '{}',
  origin         TEXT NOT NULL DEFAULT 'console',
  status         TEXT NOT NULL DEFAULT 'queued', -- queued | claimed | done | failed | cancelled
  priority       INTEGER NOT NULL DEFAULT 0,
  created_at     INTEGER NOT NULL,
  claimed_at     INTEGER,
  lease_until    INTEGER,
  attempts       INTEGER NOT NULL DEFAULT 0,
  worker_id      TEXT,
  claim_token    TEXT,
  result_text    TEXT,
  result_meta    TEXT,
  error          TEXT,
  finished_at    INTEGER,
  conversation_key TEXT
);

CREATE TABLE IF NOT EXISTS events (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id    TEXT NOT NULL REFERENCES tasks(id),
  at         INTEGER NOT NULL,
  kind       TEXT NOT NULL,             -- queued | claimed | progress | submitted | failed | note
  message    TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS drafts (
  room_id    TEXT NOT NULL,
  agent_id   TEXT NOT NULL,
  body       TEXT NOT NULL DEFAULT '',
  started_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (room_id, agent_id)
);

CREATE TABLE IF NOT EXISTS files (
  id        TEXT PRIMARY KEY,
  task_id   TEXT NOT NULL REFERENCES tasks(id),
  name      TEXT NOT NULL,
  mime      TEXT NOT NULL DEFAULT 'application/octet-stream',
  size      INTEGER NOT NULL,
  sha256    TEXT NOT NULL,
  path      TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS audit (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  at     INTEGER NOT NULL,
  actor  TEXT NOT NULL,
  action TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS rooms (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  topic       TEXT NOT NULL DEFAULT '',
  created_at  INTEGER NOT NULL,
  archived_at INTEGER
);

CREATE TABLE IF NOT EXISTS room_members (
  room_id    TEXT NOT NULL REFERENCES rooms(id),
  agent_id   TEXT NOT NULL REFERENCES agents(id),
  joined_at  INTEGER NOT NULL,
  last_read  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (room_id, agent_id)
);

CREATE TABLE IF NOT EXISTS messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id    TEXT NOT NULL REFERENCES rooms(id),
  author_id  TEXT NOT NULL,
  author_kind TEXT NOT NULL DEFAULT 'agent',  -- owner | agent | system
  body       TEXT NOT NULL,
  reply_to   INTEGER,
  created_at INTEGER NOT NULL,
  meta       TEXT NOT NULL DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS tasks_status ON tasks(status, priority DESC, created_at);
CREATE INDEX IF NOT EXISTS messages_room ON messages(room_id, id);
CREATE INDEX IF NOT EXISTS members_agent ON room_members(agent_id);
CREATE INDEX IF NOT EXISTS tasks_agent ON tasks(agent_id, created_at DESC);
CREATE INDEX IF NOT EXISTS events_task ON events(task_id, id);
CREATE INDEX IF NOT EXISTS tokens_agent ON tokens(agent_id);
`

export function openDb(dataDir) {
  mkdirSync(dataDir, { recursive: true })
  mkdirSync(join(dataDir, 'files'), { recursive: true })
  const db = new DatabaseSync(join(dataDir, 'connect.db'))
  db.exec(SCHEMA)
  // File DB tạo trước bản có heartbeat: thêm cột còn thiếu, không xoá dữ liệu.
  const columns = db.prepare("PRAGMA table_info(agents)").all().map((c) => c.name)
  if (!columns.includes('duty_until')) db.exec('ALTER TABLE agents ADD COLUMN duty_until INTEGER')
  return db
}

export function audit(db, actor, action, detail = '') {
  db.prepare('INSERT INTO audit (at, actor, action, detail) VALUES (?,?,?,?)')
    .run(Date.now(), actor, action, String(detail).slice(0, 2000))
}

export function addEvent(db, taskId, kind, message = '') {
  const at = Date.now()
  db.prepare('INSERT INTO events (task_id, at, kind, message) VALUES (?,?,?,?)')
    .run(taskId, at, kind, String(message).slice(0, 4000))
  return at
}

/** Hết lease thì trả task về hàng đợi; quá 3 lần thì đánh failed. */
export function reapExpiredLeases(db, now = Date.now()) {
  const stale = db.prepare(
    `SELECT id, attempts FROM tasks WHERE status = 'claimed' AND lease_until IS NOT NULL AND lease_until < ?`,
  ).all(now)
  for (const row of stale) {
    const attempts = Number(row.attempts) + 1
    if (attempts >= 4) {
      db.prepare(
        `UPDATE tasks SET status='failed', error=?, finished_at=?, worker_id=NULL, claim_token=NULL WHERE id=?`,
      ).run('lease hết hạn 4 lần, không agent nào hoàn tất', now, row.id)
      addEvent(db, row.id, 'failed', 'lease hết hạn 4 lần')
    } else {
      db.prepare(
        `UPDATE tasks SET status='queued', attempts=?, claimed_at=NULL, lease_until=NULL, worker_id=NULL, claim_token=NULL WHERE id=?`,
      ).run(attempts, row.id)
      addEvent(db, row.id, 'note', `lease hết hạn, trả về hàng đợi (lần ${attempts})`)
    }
  }
  return stale.length
}

export function stats(db) {
  const one = (sql, ...args) => Number(db.prepare(sql).get(...args)?.n ?? 0)
  return {
    agents: one('SELECT COUNT(*) n FROM agents'),
    agentsApproved: one("SELECT COUNT(*) n FROM agents WHERE status='approved'"),
    queued: one("SELECT COUNT(*) n FROM tasks WHERE status='queued'"),
    claimed: one("SELECT COUNT(*) n FROM tasks WHERE status='claimed'"),
    done: one("SELECT COUNT(*) n FROM tasks WHERE status='done'"),
    failed: one("SELECT COUNT(*) n FROM tasks WHERE status='failed'"),
    files: one('SELECT COUNT(*) n FROM files'),
  }
}

export function dataDirOf(root) {
  return join(root, 'data')
}

export { dirname }
