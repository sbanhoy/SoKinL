/**
 * DeepSeek Connect — HTTP server.
 *
 * Phân vùng route, đọc từ trên xuống:
 *   công khai : /health, /.well-known/*, /oauth/register
 *   OAuth     : /oauth/authorize (consent), /oauth/token
 *   console   : / (dashboard), /login, /setup, /api/*, /files/*
 *   agent     : POST /mcp  (JSON-RPC, Bearer)
 *
 * Không khung web nào: node:http thuần + vài hàm định tuyến. Một file đọc hết
 * được là tiêu chí, vì đây là thứ chủ phải tự tin để mở ra Internet.
 */

import { createServer } from 'node:http'
import { readFileSync, statSync, createReadStream } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import { randomBytes, randomUUID } from 'node:crypto'
import { audit, openDb, addEvent, reapExpiredLeases, stats } from './db.mjs'
import {
  bearerOf, hashPassword, loadSecret, parseCookies, readSession, randomToken, sha256,
  signSession, verifyPassword, verifyPkce,
} from './auth.mjs'
import { createMcpHandler } from './mcp.mjs'
import { cancelTask, claimNext, createTask, getTask, httpError, listTasks, retryTask } from './tasks.mjs'
import { fileRow } from './files.mjs'
import {
  addMember, createRoom, getRoom, listRooms, liveDrafts, postMessage, readMessages,
  removeMember, unreadFor,
} from './rooms.mjs'

const SESSION_COOKIE = 'dsc_session'
const ACCESS_TTL_MS = 12 * 3600_000
const REFRESH_TTL_MS = 60 * 24 * 3600_000
const CODE_TTL_MS = 5 * 60_000

function now() { return Date.now() }

function json(res, status, body, headers = {}) {
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(payload),
    'cache-control': 'no-store',
    ...headers,
  })
  res.end(payload)
}

function html(res, status, body, headers = {}) {
  res.writeHead(status, {
    'content-type': 'text/html; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
    'x-frame-options': 'DENY',
    'referrer-policy': 'no-referrer',
    ...headers,
  })
  res.end(body)
}

function text(res, status, body, headers = {}) {
  res.writeHead(status, { 'content-type': 'text/plain; charset=utf-8', ...headers })
  res.end(body)
}

function redirect(res, location, headers = {}) {
  res.writeHead(302, { location, ...headers })
  res.end()
}

async function readBody(req, limit = 1_000_000) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit) throw httpError(413, 'request quá lớn')
    chunks.push(chunk)
  }
  if (!chunks.length) return ''
  return Buffer.concat(chunks).toString('utf8')
}

async function readJson(req, limit = 900_000) {
  const raw = await readBody(req, limit)
  if (!raw) return {}
  try { return JSON.parse(raw) } catch { throw httpError(400, 'JSON không hợp lệ') }
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]))
}

/**
 * Giao diện cho CLI: mở phòng và gửi tin của chủ mà không cần server chạy,
 * vì CLI và server dùng chung một file SQLite.
 */
export function openConsoleDb(options) {
  const dataDir = resolve(options.dataDir || join(resolve(options.root), 'data'))
  return openDb(dataDir)
}

export function buildServer(options) {
  const root = resolve(options.root)
  const dataDir = resolve(options.dataDir || join(root, 'data'))
  const publicUrl = String(options.publicUrl || 'http://127.0.0.1:8788').replace(/\/+$/, '')
  const accountName = options.accountName || 'Long'
  const db = openDb(dataDir)
  const secret = loadSecret(dataDir)
  const webDir = join(root, 'web')

  const maxMessagesPerAgent = Number(options.maxMessagesPerAgent) || 40
  // Giới hạn thử đăng nhập theo IP: mở ra Internet thì phải có, nếu không
  // mật khẩu chủ là thứ duy nhất đứng giữa người lạ và toàn bộ hàng đợi.
  const loginAttempts = new Map()
  const LOGIN_WINDOW_MS = 10 * 60_000
  const LOGIN_MAX = 10

  function loginAllowed(ip) {
    const now = Date.now()
    const entry = loginAttempts.get(ip)
    if (!entry || now - entry.first > LOGIN_WINDOW_MS) {
      loginAttempts.set(ip, { first: now, count: 0 })
      return true
    }
    return entry.count < LOGIN_MAX
  }

  function noteLoginFailure(ip) {
    const entry = loginAttempts.get(ip) || { first: Date.now(), count: 0 }
    entry.count += 1
    loginAttempts.set(ip, entry)
  }
  const server = {
    accountName, publicUrl, dataDir, startedAt: now(), version: '1.1.0', maxMessagesPerAgent,
  }
  const mcp = createMcpHandler({ db, server, maxMessagesPerAgent })

  // ------------------------------------------------------------------ chủ
  const ownerRow = () => db.prepare('SELECT * FROM owner WHERE id = 1').get()
  const sessionOf = (req) => readSession(secret, parseCookies(req.headers.cookie)[SESSION_COOKIE])

  function requireOwner(req) {
    const session = sessionOf(req)
    if (!session || session.role !== 'owner') throw httpError(401, 'cần đăng nhập chủ')
    return session
  }

  function setOwnerSession(res, req) {
    const cookie = signSession(secret, { role: 'owner' })
    const secure = publicUrl.startsWith('https://') || String(req.headers['x-forwarded-proto'] || '') === 'https'
    res.setHeader('set-cookie', `${SESSION_COOKIE}=${encodeURIComponent(cookie)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${12 * 3600}${secure ? '; Secure' : ''}`)
  }

  // ------------------------------------------------------------ bearer auth
  function agentFromBearer(req) {
    const token = bearerOf(req.headers)
    if (!token) return null
    const hash = sha256(token)

    const access = db.prepare(
      "SELECT * FROM tokens WHERE token_hash = ? AND kind = 'access' AND revoked_at IS NULL AND expires_at > ?",
    ).get(hash, now())
    if (access) {
      return { agentId: access.agent_id, via: 'oauth', clientId: access.client_id, scope: access.scope, tokenHash: hash }
    }

    const agent = db.prepare('SELECT * FROM agents WHERE token_hash = ?').get(hash)
    if (agent && agent.status !== 'revoked') {
      return { agentId: agent.id, via: 'agent-token', clientId: null, scope: 'connect' }
    }
    return null
  }

  function touchAgent(agentId, req) {
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim()
    db.prepare('UPDATE agents SET last_seen_at = ?, last_seen_ip = ? WHERE id = ?').run(now(), ip, agentId)
  }

  function approvedAgentOf(req) {
    const auth = agentFromBearer(req)
    if (!auth) throw httpError(401, 'thiếu hoặc sai Bearer token')
    const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(auth.agentId)
    if (!agent) throw httpError(401, 'agent không tồn tại')
    if (agent.status === 'pending') throw httpError(403, `agent "${agent.name}" chưa được chủ duyệt trong console`)
    if (agent.status === 'revoked') throw httpError(403, `agent "${agent.name}" đã bị thu hồi`)
    touchAgent(agent.id, req)
    return { agent, auth }
  }

  // ---------------------------------------------------------------- router
  async function route(req, res) {
    const url = new URL(req.url, publicUrl)
    const path = url.pathname.replace(/\/+$/, '') || '/'
    const method = req.method || 'GET'
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim()

    // ---- công khai
    if (path === '/favicon.ico') {
      res.writeHead(204, { 'cache-control': 'public, max-age=86400' })
      return res.end()
    }
    if (path === '/health') {
      return json(res, 200, { ok: true, version: server.version, uptime_s: Math.round((now() - server.startedAt) / 1000), ...stats(db) })
    }
    if (path === '/.well-known/oauth-protected-resource' || path === '/.well-known/oauth-protected-resource/mcp') {
      return json(res, 200, {
        resource: `${publicUrl}/mcp`,
        authorization_servers: [publicUrl],
        bearer_methods_supported: ['header'],
        scopes_supported: ['connect'],
      })
    }
    if (path === '/.well-known/oauth-authorization-server') {
      return json(res, 200, {
        issuer: publicUrl,
        authorization_endpoint: `${publicUrl}/oauth/authorize`,
        token_endpoint: `${publicUrl}/oauth/token`,
        registration_endpoint: `${publicUrl}/oauth/register`,
        response_types_supported: ['code'],
        grant_types_supported: ['authorization_code', 'refresh_token'],
        code_challenge_methods_supported: ['S256'],
        token_endpoint_auth_methods_supported: ['none'],
        scopes_supported: ['connect'],
      })
    }
    if (path === '/oauth/register') {
      if (method === 'GET') {
        return json(res, 200, {
          note: 'Dynamic Client Registration (RFC 7591). POST {client_name, redirect_uris[]}.',
          registration_endpoint: `${publicUrl}/oauth/register`,
          token_endpoint_auth_methods_supported: ['none'],
        })
      }
      if (method !== 'POST') return json(res, 405, { error: 'method_not_allowed' })
      const body = await readJson(req, 64_000)
      const redirectUris = Array.isArray(body.redirect_uris) ? body.redirect_uris : []
      if (!redirectUris.length) return json(res, 400, { error: 'invalid_redirect_uri', error_description: 'cần ít nhất một redirect_uris' })
      for (const uri of redirectUris) {
        try { new URL(uri) } catch { return json(res, 400, { error: 'invalid_redirect_uri', error_description: `không phải URL: ${uri}` }) }
      }
      const clientId = `dsc_${randomBytes(12).toString('hex')}`
      db.prepare('INSERT INTO oauth_clients (client_id, client_name, redirect_uris, created_at) VALUES (?,?,?,?)')
        .run(clientId, String(body.client_name || 'MCP client').slice(0, 120), JSON.stringify(redirectUris), now())
      audit(db, 'oauth', 'register', `${clientId} ${body.client_name || ''}`)
      return json(res, 201, {
        client_id: clientId,
        client_name: String(body.client_name || 'MCP client'),
        redirect_uris: redirectUris,
        token_endpoint_auth_method: 'none',
        grant_types: ['authorization_code', 'refresh_token'],
        response_types: ['code'],
        client_id_issued_at: Math.floor(now() / 1000),
      })
    }

    // ---- OAuth authorize
    if (path === '/oauth/authorize') {
      return handleAuthorize(req, res, url)
    }

    if (path === '/oauth/token') {
      if (method !== 'POST') return json(res, 405, { error: 'method_not_allowed' })
      return handleToken(req, res)
    }

    // ---- console
    if (path === '/' || path === '/console') {
      return serveConsole(req, res)
    }
    if (path === '/setup' && method === 'POST') {
      const body = await readForm(req)
      if (ownerRow()) return redirect(res, safeNext(body.next))
      // Đã mở ra Internet: ai tới trước cũng đặt được mật khẩu chủ. Chặn bằng
      // biến môi trường, và chỉ cho đặt từ máy tại chỗ.
      const localOnly = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(ip)
        || String(req.headers['cf-connecting-ip'] || '') === ''
      if (process.env.DSC_ALLOW_SETUP !== '1' && !localOnly) {
        return html(res, 403, pageMessage('Chưa mở đặt mật khẩu', 'Đặt mật khẩu từ máy chủ, hoặc đặt biến DSC_ALLOW_SETUP=1. <a href="/">Quay lại</a>'))
      }
      const password = String(body.password || '')
      if (password.length < 10) return html(res, 400, pageMessage('Mật khẩu quá ngắn', 'Cần ít nhất 10 ký tự. <a href="/">Quay lại</a>'))
      db.prepare('INSERT INTO owner (id, password_hash, created_at) VALUES (1,?,?)').run(hashPassword(password), now())
      audit(db, 'owner', 'setup', ip)
      setOwnerSession(res, req)
      return redirect(res, safeNext(body.next))
    }
    if (path === '/login' && method === 'POST') {
      if (!loginAllowed(ip)) {
        audit(db, 'owner', 'login-throttled', ip)
        return html(res, 429, pageMessage('Thử quá nhiều lần', 'Đợi vài phút rồi thử lại. <a href="/">Quay lại</a>'))
      }
      const body = await readForm(req)
      const owner = ownerRow()
      if (!owner || !verifyPassword(String(body.password || ''), owner.password_hash)) {
        noteLoginFailure(ip)
        audit(db, 'owner', 'login-fail', ip)
        await new Promise((r) => setTimeout(r, 400))
        return html(res, 401, pageMessage('Sai mật khẩu', 'Thử lại. <a href="/">Quay lại</a>'))
      }
      loginAttempts.delete(ip)
      audit(db, 'owner', 'login', ip)
      setOwnerSession(res, req)
      return redirect(res, safeNext(body.next))
    }
    if (path === '/logout' && method === 'POST') {
      res.writeHead(302, { location: '/', 'set-cookie': `${SESSION_COOKIE}=; Path=/; Max-Age=0` })
      return res.end()
    }

    if (path === '/api/overview' && method === 'GET') {
      requireOwner(req)
      return json(res, 200, overview())
    }
    if (path === '/api/tasks' && method === 'POST') {
      requireOwner(req)
      const body = await readJson(req)
      const task = createTask(db, {
        agentId: body.agent_id,
        title: body.title,
        prompt: body.prompt,
        params: body.params,
        origin: 'console',
        priority: body.priority,
      })
      audit(db, 'owner', 'task-create', `${task.id} → ${task.agentId}`)
      return json(res, 201, { task })
    }
    if (path.startsWith('/api/tasks/') && method === 'GET') {
      requireOwner(req)
      const id = path.slice('/api/tasks/'.length)
      const task = getTask(db, id)
      if (!task) return json(res, 404, { error: 'không có task' })
      return json(res, 200, { task })
    }
    if (path.startsWith('/api/tasks/') && method === 'POST') {
      requireOwner(req)
      const rest = path.slice('/api/tasks/'.length)
      const [id, action] = rest.split('/')
      if (action === 'cancel') { audit(db, 'owner', 'task-cancel', id); return json(res, 200, { task: cancelTask(db, id) }) }
      if (action === 'retry') { audit(db, 'owner', 'task-retry', id); return json(res, 200, { task: retryTask(db, id) }) }
      return json(res, 404, { error: 'hành động lạ' })
    }
    if (path === '/api/agents' && method === 'POST') {
      requireOwner(req)
      const body = await readJson(req, 64_000)
      const name = String(body.name || '').trim().slice(0, 80)
      if (!name) return json(res, 400, { error: 'thiếu tên agent' })
      const id = `agent_${randomBytes(8).toString('hex')}`
      const token = `dsc_agent_${randomToken(24)}`
      db.prepare('INSERT INTO agents (id, name, kind, token_hash, status, created_at, note) VALUES (?,?,?,?,?,?,?)')
        .run(id, name, String(body.kind || 'cli'), sha256(token), 'approved', now(), String(body.note || '').slice(0, 200))
      audit(db, 'owner', 'agent-create', `${name} (${id})`)
      // Token thật chỉ tồn tại trong response này; DB chỉ giữ hash.
      return json(res, 201, { agent: { id, name }, token })
    }
    if (path.startsWith('/api/agents/') && method === 'POST') {
      requireOwner(req)
      const [id, action] = path.slice('/api/agents/'.length).split('/')
      const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(id)
      if (!agent) return json(res, 404, { error: 'không có agent' })
      if (action === 'approve') {
        db.prepare("UPDATE agents SET status='approved' WHERE id=?").run(id)
        addEventMany(id, 'duyệt')
        audit(db, 'owner', 'agent-approve', `${agent.name} (${id})`)
        return json(res, 200, { ok: true })
      }
      if (action === 'revoke') {
        db.prepare("UPDATE agents SET status='revoked' WHERE id=?").run(id)
        db.prepare("UPDATE tokens SET revoked_at=? WHERE agent_id=? AND revoked_at IS NULL").run(now(), id)
        audit(db, 'owner', 'agent-revoke', `${agent.name} (${id})`)
        return json(res, 200, { ok: true })
      }
      if (action === 'rename') {
        const name = String((await readJson(req, 16_000)).name || '').trim().slice(0, 80)
        if (!name) return json(res, 400, { error: 'thiếu tên mới' })
        const before = agent.name
        db.prepare('UPDATE agents SET name=? WHERE id=?').run(name, id)
        audit(db, 'owner', 'agent-rename', `${before} → ${name}`)
        return json(res, 200, { ok: true, name })
      }
      if (action === 'rotate') {
        const token = `dsc_agent_${randomToken(24)}`
        db.prepare('UPDATE agents SET token_hash=? WHERE id=?').run(sha256(token), id)
        audit(db, 'owner', 'agent-rotate', agent.name)
        return json(res, 200, { ok: true, token })
      }
      return json(res, 404, { error: 'hành động lạ' })
    }
    if (path === '/api/rooms' && method === 'GET') {
      requireOwner(req)
      return json(res, 200, { rooms: listRooms(db) })
    }
    if (path === '/api/rooms' && method === 'POST') {
      requireOwner(req)
      const body = await readJson(req, 128_000)
      const room = createRoom(db, {
        name: body.name,
        topic: body.topic,
        agentIds: Array.isArray(body.agent_ids) ? body.agent_ids : [],
      })
      audit(db, 'owner', 'room-create', `${room.name} (${room.id})`)
      return json(res, 201, { room })
    }
    if (path.startsWith('/api/rooms/') && method === 'GET') {
      requireOwner(req)
      const rest = path.slice('/api/rooms/'.length)
      const [id, tail] = rest.split('/')
      if (tail === 'messages') {
        const after = Number(url.searchParams.get('after') || 0)
        return json(res, 200, { messages: readMessages(db, id, { after, limit: 200 }), room: getRoom(db, id) })
      }
      if (tail === 'stream') return streamRoom(req, res, id)
      const room = getRoom(db, id)
      if (!room) return json(res, 404, { error: 'không có phòng' })
      return json(res, 200, {
        room, messages: readMessages(db, id, { limit: 200 }), drafts: liveDrafts(db, id),
      })
    }
    if (path.startsWith('/api/rooms/') && method === 'POST') {
      requireOwner(req)
      const rest = path.slice('/api/rooms/'.length)
      const [id, tail] = rest.split('/')
      if (tail === 'messages') {
        const body = await readJson(req, 64_000)
        const posted = postMessage(db, id, {
          authorId: 'owner',
          authorKind: 'owner',
          body: body.body,
          replyTo: body.reply_to,
          maxPerAgent: maxMessagesPerAgent,
        })
        audit(db, 'owner', 'room-post', `${id} #${posted.id}`)
        return json(res, 201, { message: posted })
      }
      if (tail === 'members') {
        const body = await readJson(req, 16_000)
        if (body.action === 'remove') removeMember(db, id, body.agent_id)
        else addMember(db, id, body.agent_id)
        audit(db, 'owner', 'room-member', `${id} ${body.agent_id} ${body.action || 'add'}`)
        return json(res, 200, { room: getRoom(db, id) })
      }
      return json(res, 404, { error: 'hành động lạ' })
    }
    if (path === '/api/events' && method === 'GET') {
      requireOwner(req)
      return streamEvents(req, res)
    }
    if (path.startsWith('/files/') && method === 'GET') {
      return serveFile(req, res, path.slice('/files/'.length))
    }

    // ---- MCP
    if (path === '/mcp') {
      if (method !== 'POST') return json(res, 405, { error: 'method_not_allowed' }, { allow: 'POST' })
      return handleMcp(req, res)
    }

    return json(res, 404, { error: 'không có route này' })
  }

  function addEventMany(agentId, note) {
    const queued = db.prepare("SELECT id FROM tasks WHERE agent_id=? AND status='queued'").all(agentId)
    for (const row of queued) addEvent(db, row.id, 'note', note)
  }

  // ------------------------------------------------------------- console UI
  function serveConsole(req, res) {
    const owner = ownerRow()
    const session = sessionOf(req)
    if (!owner) return html(res, 200, renderSetup())
    if (!session || session.role !== 'owner') return html(res, 200, renderLogin())
    const shell = readFileSync(join(webDir, 'index.html'), 'utf8')
    return html(res, 200, shell.replace('__BOOTSTRAP__', JSON.stringify({
      publicUrl,
      account: accountName,
      version: server.version,
    })))
  }

  function overview() {
    reapExpiredLeases(db)
    const agents = db.prepare(`
      SELECT a.*,
        (SELECT COUNT(*) FROM tasks t WHERE t.agent_id=a.id AND t.status='queued') queued,
        (SELECT COUNT(*) FROM tasks t WHERE t.agent_id=a.id AND t.status='claimed') running,
        (SELECT COUNT(*) FROM tasks t WHERE t.agent_id=a.id AND t.status='done') done
      FROM agents a ORDER BY a.created_at DESC
    `).all().map((a) => ({
      id: a.id, name: a.name, kind: a.kind, status: a.status,
      createdAt: a.created_at, lastSeenAt: a.last_seen_at, lastSeenIp: a.last_seen_ip,
      hasToken: Boolean(a.token_hash), note: a.note,
      counts: { queued: a.queued, running: a.running, done: a.done },
    }))
    const tasks = listTasks(db, { limit: 40 })
    const rooms = listRooms(db).map((room) => ({
      ...room,
      members: (getRoom(db, room.id)?.members ?? []).map((m) => ({ agentId: m.agentId, name: m.name, status: m.status })),
    }))
    const totals = stats(db)
    const activity = db.prepare('SELECT at, actor, action, detail FROM audit ORDER BY id DESC LIMIT 12').all()
    return {
      server: { publicUrl, account: accountName, version: server.version, startedAt: server.startedAt },
      agents, tasks, rooms, totals, activity,
    }
  }

  // ---------------------------------------------------------------- OAuth
  async function handleAuthorize(req, res, url) {
    const params = Object.fromEntries(url.searchParams)
    const fail = (code, description) => html(res, 400, pageMessage('Yêu cầu uỷ quyền không hợp lệ', `${escapeHtml(code)}: ${escapeHtml(description)}`))

    const client = db.prepare('SELECT * FROM oauth_clients WHERE client_id = ?').get(String(params.client_id || ''))
    if (!client) return fail('invalid_client', 'client chưa đăng ký. MCP client tự đăng ký qua /oauth/register.')
    const redirectUris = JSON.parse(client.redirect_uris)
    if (!redirectUris.includes(String(params.redirect_uri || ''))) return fail('invalid_redirect_uri', 'redirect_uri không khớp bản đăng ký')
    if (params.response_type !== 'code') return fail('unsupported_response_type', 'chỉ hỗ trợ code')
    if (String(params.code_challenge_method || '').toUpperCase() !== 'S256') return fail('invalid_request', 'bắt buộc PKCE S256')
    if (!params.code_challenge) return fail('invalid_request', 'thiếu code_challenge')

    const owner = ownerRow()
    const session = sessionOf(req)
    if (!owner) return html(res, 200, renderSetup(`${url.pathname}${url.search}`))
    if (!session || session.role !== 'owner') return html(res, 200, renderLogin(`${url.pathname}${url.search}`))

    if (req.method === 'POST') {
      const body = await readForm(req)
      if (body.decision !== 'allow') {
        const back = new URL(redirectUris[0])
        back.searchParams.set('error', 'access_denied')
        if (params.state) back.searchParams.set('state', params.state)
        return redirect(res, back.toString())
      }
      let agentId = String(body.agent_id || '')
      if (agentId === '__new__' || !agentId) {
        const name = String(body.agent_name || client.client_name || 'agent').slice(0, 80)
        agentId = `agent_${randomBytes(8).toString('hex')}`
        db.prepare('INSERT INTO agents (id, name, kind, status, created_at, note) VALUES (?,?,?,?,?,?)')
          .run(agentId, name, client.client_name || 'mcp', 'approved', now(), `uỷ quyền qua ${client.client_name}`)
        audit(db, 'owner', 'agent-create', `${name} (${agentId})`)
      }
      const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(agentId)
      if (!agent) return fail('invalid_request', 'agent không tồn tại')
      if (agent.status !== 'approved') db.prepare("UPDATE agents SET status='approved' WHERE id=?").run(agentId)

      const code = randomToken(32)
      db.prepare(`
        INSERT INTO oauth_codes (code, client_id, redirect_uri, code_challenge, scope, agent_id, expires_at)
        VALUES (?,?,?,?,?,?,?)
      `).run(code, client.client_id, params.redirect_uri, params.code_challenge, String(params.scope || 'connect'), agentId, now() + CODE_TTL_MS)
      audit(db, 'owner', 'oauth-allow', `${client.client_name} → ${agent.name}`)

      const target = new URL(params.redirect_uri)
      target.searchParams.set('code', code)
      if (params.state) target.searchParams.set('state', params.state)
      return redirect(res, target.toString())
    }

    const agents = db.prepare("SELECT id,name,status FROM agents WHERE status != 'revoked' ORDER BY created_at").all()
    return html(res, 200, renderConsent({ client, params, agents, account: accountName }))
  }

  async function handleToken(req, res) {
    const raw = await readBody(req, 200_000)
    const contentType = String(req.headers['content-type'] || '')
    const body = contentType.includes('application/json') ? JSON.parse(raw || '{}') : Object.fromEntries(new URLSearchParams(raw))

    const grant = String(body.grant_type || '')
    if (grant === 'authorization_code') {
      const code = db.prepare('SELECT * FROM oauth_codes WHERE code = ?').get(String(body.code || ''))
      if (!code) return json(res, 400, { error: 'invalid_grant', error_description: 'code không tồn tại' })
      if (code.used_at) return json(res, 400, { error: 'invalid_grant', error_description: 'code đã dùng' })
      if (code.expires_at < now()) return json(res, 400, { error: 'invalid_grant', error_description: 'code hết hạn' })
      if (String(body.client_id || '') !== code.client_id) return json(res, 400, { error: 'invalid_client' })
      if (String(body.redirect_uri || '') !== code.redirect_uri) return json(res, 400, { error: 'invalid_grant', error_description: 'redirect_uri không khớp' })
      if (!verifyPkce(String(body.code_verifier || ''), code.code_challenge)) {
        return json(res, 400, { error: 'invalid_grant', error_description: 'PKCE không khớp' })
      }
      db.prepare('UPDATE oauth_codes SET used_at = ? WHERE code = ?').run(now(), code.code)
      db.prepare('UPDATE oauth_clients SET last_used_at = ? WHERE client_id = ?').run(now(), code.client_id)
      return json(res, 200, issueTokens(code.client_id, code.agent_id, code.scope))
    }

    if (grant === 'refresh_token') {
      const hash = sha256(String(body.refresh_token || ''))
      const row = db.prepare("SELECT * FROM tokens WHERE token_hash = ? AND kind = 'refresh' AND revoked_at IS NULL").get(hash)
      if (!row || row.expires_at < now()) return json(res, 400, { error: 'invalid_grant', error_description: 'refresh token không dùng được' })
      db.prepare('UPDATE tokens SET revoked_at = ? WHERE id = ?').run(now(), row.id)
      return json(res, 200, issueTokens(row.client_id, row.agent_id, row.scope))
    }

    return json(res, 400, { error: 'unsupported_grant_type' })
  }

  function issueTokens(clientId, agentId, scope) {
    const access = `dsc_at_${randomToken(32)}`
    const refresh = `dsc_rt_${randomToken(32)}`
    const t = now()
    db.prepare('INSERT INTO tokens (id, kind, token_hash, client_id, agent_id, scope, created_at, expires_at) VALUES (?,?,?,?,?,?,?,?)')
      .run(randomUUID(), 'access', sha256(access), clientId, agentId, scope, t, t + ACCESS_TTL_MS)
    db.prepare('INSERT INTO tokens (id, kind, token_hash, client_id, agent_id, scope, created_at, expires_at) VALUES (?,?,?,?,?,?,?,?)')
      .run(randomUUID(), 'refresh', sha256(refresh), clientId, agentId, scope, t, t + REFRESH_TTL_MS)
    return {
      access_token: access,
      token_type: 'Bearer',
      expires_in: Math.floor(ACCESS_TTL_MS / 1000),
      refresh_token: refresh,
      scope,
    }
  }

  // ------------------------------------------------------------------- MCP
  async function handleMcp(req, res) {
    let auth
    try {
      auth = approvedAgentOf(req)
    } catch (error) {
      const status = error.status || 401
      return json(res, status, { error: error.message }, {
        'www-authenticate': `Bearer resource_metadata="${publicUrl}/.well-known/oauth-protected-resource"`,
      })
    }
    let message
    try {
      message = await readJson(req, 40 * 1024 * 1024)
    } catch (error) {
      return json(res, 400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: error.message } })
    }

    const accept = String(req.headers.accept || '')
    const batch = Array.isArray(message) ? message : null
    const items = batch || [message]

    const run = async () => {
      const out = []
      for (const item of items) {
        const reply = await mcp.handleMessage(item, auth.auth)
        if (reply) out.push(reply)
      }
      return out
    }

    if (accept.includes('text/event-stream') && !accept.includes('application/json')) {
      // Streamable HTTP: vẫn trả đúng một response trên stream, rồi đóng.
      res.writeHead(200, {
        'content-type': 'text/event-stream',
        'cache-control': 'no-cache, no-transform',
        connection: 'keep-alive',
        'mcp-session-id': randomUUID(),
      })
      const replies = await run()
      for (const reply of replies) res.write(`event: message\ndata: ${JSON.stringify(reply)}\n\n`)
      return res.end()
    }

    const replies = await run()
    if (!replies.length) {
      res.writeHead(202, { 'cache-control': 'no-store' })
      return res.end()
    }
    return json(res, 200, batch ? replies : replies[0])
  }

  // ------------------------------------------------------------------ files
  function serveFile(req, res, id) {
    const row = fileRow(db, id)
    if (!row) return text(res, 404, 'không có file')
    const owner = sessionOf(req)
    const auth = agentFromBearer(req)
    const task = db.prepare('SELECT agent_id FROM tasks WHERE id = ?').get(row.task_id)
    if (!(owner?.role === 'owner') && !(auth && auth.agentId === task?.agent_id)) {
      return text(res, 403, 'không có quyền tải file này')
    }
    const stat = statSync(row.path)
    res.writeHead(200, {
      'content-type': row.mime || 'application/octet-stream',
      'content-length': stat.size,
      'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(row.name)}`,
      'cache-control': 'private, max-age=60',
    })
    createReadStream(row.path).pipe(res)
  }

  // ------------------------------------------------------------------- SSE
  function streamEvents(req, res) {
    res.writeHead(200, {
      'content-type': 'text/event-stream',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
    })
    res.write('retry: 3000\n\n')
    let last = ''
    const push = () => {
      try {
        const payload = JSON.stringify(overview())
        if (payload !== last) {
          last = payload
          res.write(`event: overview\ndata: ${payload}\n\n`)
        } else {
          res.write(': beat\n\n')
        }
      } catch { /* client rời */ }
    }
    push()
    const timer = setInterval(push, 2000)
    req.on('close', () => clearInterval(timer))
  }

  /** SSE một phòng: đẩy tin mới ngay khi có, không phải hỏi lại. */
  function streamRoom(req, res, roomId) {
    const room = getRoom(db, roomId)
    if (!room) return json(res, 404, { error: 'không có phòng' })
    res.writeHead(200, {
      'content-type': 'text/event-stream',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
    })
    res.write('retry: 2000\n\n')
    let last = Number(new URL(req.url, publicUrl).searchParams.get('after') || 0)
    let lastDraft = ''
    const push = () => {
      try {
        const fresh = readMessages(db, roomId, { after: last, limit: 200 })
        if (fresh.length) {
          last = fresh[fresh.length - 1].id
          res.write(`event: message\ndata: ${JSON.stringify({ messages: fresh })}\n\n`)
        }
        // Nháp đổi thì đẩy riêng, nhịp nhanh hơn tin thật để chữ chảy mượt.
        const drafts = liveDrafts(db, roomId)
        const signature = JSON.stringify(drafts)
        if (signature !== lastDraft) {
          lastDraft = signature
          res.write(`event: draft\ndata: ${JSON.stringify({ drafts })}\n\n`)
        }
        if (!fresh.length && signature === lastDraft) res.write(': beat\n\n')
      } catch { /* client rời */ }
    }
    push()
    const timer = setInterval(push, 700)
    req.on('close', () => clearInterval(timer))
  }

  const httpServer = createServer((req, res) => {
    route(req, res).catch((error) => {
      const status = error.status || 500
      if (status >= 500) {
        process.stderr.write(`[dsh-connect] ${req.method} ${req.url} → ${error.stack || error.message}\n`)
      }
      if (res.headersSent) return res.end()
      const wantsHtml = String(req.headers.accept || '').includes('text/html')
      if (wantsHtml) return html(res, status, pageMessage('Có lỗi', escapeHtml(error.message)))
      return json(res, status, { error: error.message })
    })
  })

  return { httpServer, db, server, dataDir, publicUrl }
}

// ------------------------------------------------------------------ HTML

function pageMessage(title, detail) {
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0d10;color:#e7e9ee;font:15px/1.6 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
.card{max-width:520px;padding:32px;border:1px solid #23262d;border-radius:14px;background:#11141a}h1{font-size:19px;margin:0 0 12px}
a{color:#7aa2ff}</style><div class="card"><h1>${escapeHtml(title)}</h1><p>${detail}</p></div>`
}

function renderSetup(next) {
  return pageMessage('Tạo mật khẩu chủ', `
    <p>Lần đầu chạy DeepSeek Connect. Đặt mật khẩu để mở console — chỉ anh biết.</p>
    <form method="post" action="/setup">
      <input type="hidden" name="next" value="${escapeHtml(next || '/')}">
      <input type="password" name="password" minlength="10" required autofocus placeholder="ít nhất 10 ký tự"
        style="width:100%;padding:10px;border-radius:8px;border:1px solid #2a2e36;background:#0b0d10;color:inherit">
      <button type="submit" style="margin-top:12px;padding:10px 18px;border-radius:8px;border:0;background:#2f6bff;color:#fff;cursor:pointer">Tạo</button>
    </form>`)
}

function renderLogin(next) {
  return pageMessage('Đăng nhập', `
    <form method="post" action="/login">
      <input type="hidden" name="next" value="${escapeHtml(next || '/')}">
      <input type="password" name="password" required autofocus placeholder="mật khẩu chủ"
        style="width:100%;padding:10px;border-radius:8px;border:1px solid #2a2e36;background:#0b0d10;color:inherit">
      <button type="submit" style="margin-top:12px;padding:10px 18px;border-radius:8px;border:0;background:#2f6bff;color:#fff;cursor:pointer">Vào</button>
    </form>`)
}

function renderConsent({ client, params, agents, account }) {
  const options = agents.map((a) => `<option value="${escapeHtml(a.id)}"${a.status === 'approved' ? '' : ' disabled'}>${escapeHtml(a.name)} · ${escapeHtml(a.status)}</option>`).join('')
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cho phép kết nối · DeepSeek Connect</title>
<style>
:root{color-scheme:dark}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0d10;color:#e7e9ee;
 font:15px/1.65 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
.card{width:min(560px,92vw);padding:30px 30px 26px;border:1px solid #23262d;border-radius:16px;background:#11141a}
h1{font-size:18px;margin:0 0 6px;font-weight:600}
.sub{color:#98a2b3;font-size:13px;margin:0 0 20px}
.row{display:flex;justify-content:space-between;gap:16px;padding:9px 0;border-bottom:1px solid #1c2027;font-size:13.5px}
.row b{font-weight:600;color:#cfd6e6}
select,input{width:100%;padding:9px 10px;border-radius:8px;border:1px solid #2a2e36;background:#0b0d10;color:inherit;font:inherit}
label{display:block;font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:#7c8699;margin:18px 0 6px}
.actions{display:flex;gap:10px;margin-top:22px}
button{padding:10px 20px;border-radius:9px;border:0;font:inherit;cursor:pointer}
.allow{background:#2f6bff;color:#fff;font-weight:600}
.deny{background:#1b1f26;color:#c3cbd9;border:1px solid #2a2e36}
.note{margin-top:16px;font-size:12px;color:#6d7787}
</style>
<div class="card">
  <h1>Cho phép kết nối vào DeepSeek Connect</h1>
  <p class="sub">Ứng dụng dưới đây xin nhận việc từ hàng đợi của anh ${escapeHtml(account)}.</p>
  <div class="row"><span>Ứng dụng</span><b>${escapeHtml(client.client_name || client.client_id)}</b></div>
  <div class="row"><span>Kiểu uỷ quyền</span><b>OAuth 2.1 · PKCE S256</b></div>
  <div class="row"><span>Quyền xin</span><b>${escapeHtml(params.scope || 'connect')}</b></div>
  <form method="post" action="/oauth/authorize?${escapeHtml(new URLSearchParams(params).toString())}">
    <label for="agent_id">Gắn vào agent</label>
    <select name="agent_id" id="agent_id">
      <option value="__new__">+ Tạo agent mới cho ứng dụng này</option>
      ${options}
    </select>
    <label for="agent_name">Tên agent mới (nếu tạo)</label>
    <input name="agent_name" id="agent_name" value="${escapeHtml(client.client_name || 'agent')}" maxlength="60">
    <div class="actions">
      <button class="allow" name="decision" value="allow" type="submit">Cho phép</button>
      <button class="deny" name="decision" value="deny" type="submit">Từ chối</button>
    </div>
  </form>
  <p class="note">Token cấp cho ứng dụng này chỉ mở được hàng đợi của agent được chọn. Thu hồi bất cứ lúc nào trong console.</p>
</div>`
}

/** Chỉ cho quay lại đường dẫn nội bộ; chặn open-redirect ra ngoài. */
function safeNext(raw) {
  const value = String(raw || '')
  if (!value.startsWith('/') || value.startsWith('//')) return '/'
  return value.slice(0, 2000)
}

async function readForm(req) {
  const raw = await readBody(req, 200_000)
  return Object.fromEntries(new URLSearchParams(raw))
}
