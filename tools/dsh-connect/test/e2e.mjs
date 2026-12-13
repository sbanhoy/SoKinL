#!/usr/bin/env node
/**
 * Kiểm đầu-cuối DeepSeek Connect — chạy được không cần trình duyệt.
 *
 *   node tools/dsh-connect/test/e2e.mjs
 *
 * Mỗi bước in một dòng PASS/FAIL kèm số đo, và tiến trình trả mã khác 0 nếu có
 * bước đỏ. Đây là bộ kiểm để dùng trong `qc=` của task, không phải demo.
 */

import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as sleep } from 'node:timers/promises'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const CLI = join(ROOT, 'bin', 'dsh-connect.mjs')

const results = []
function record(name, ok, detail = '') {
  results.push({ name, ok, detail })
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}\n`)
}

function run(args, env) {
  return new Promise((resolvePromise) => {
    const child = spawn(process.execPath, [CLI, ...args], { env: { ...process.env, ...env } })
    let out = ''
    let err = ''
    child.stdout.on('data', (chunk) => { out += chunk })
    child.stderr.on('data', (chunk) => { err += chunk })
    child.on('close', (code) => resolvePromise({ code, out, err }))
  })
}

async function main() {
  const dir = mkdtempSync(join(tmpdir(), 'dsc-e2e-'))
  const dataDir = join(dir, 'data')
  const env = { DSC_DATA: dataDir }
  const port = 18788
  const base = `http://127.0.0.1:${port}`
  let server

  try {
    const pwd = await run(['password', 'mat-khau-kiem-thu-2026'], env)
    record('đặt mật khẩu chủ', pwd.code === 0, pwd.err.trim())

    const agentOut = await run(['agent', 'add', 'e2e-agent'], env)
    const token = (/dsc_agent_[A-Za-z0-9_-]+/.exec(agentOut.out) || [])[0]
    const agentId = (/agent_[A-Za-z0-9_-]+/.exec(agentOut.out) || [])[0]
    record('tạo agent + token', Boolean(token && agentId), agentId || agentOut.err.trim())

    server = spawn(process.execPath, [CLI, 'serve', '--port', String(port), '--public-url', base], {
      env: { ...process.env, ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let serverErr = ''
    server.stderr.on('data', (chunk) => { serverErr += chunk })
    for (let i = 0; i < 60; i += 1) {
      if (await fetch(`${base}/health`).then((r) => r.ok).catch(() => false)) break
      await sleep(100)
    }
    const health = await fetch(`${base}/health`).then((r) => r.json()).catch(() => null)
    record('server sống · /health', Boolean(health?.ok), health ? `agent ${health.agentsApproved}/${health.agents}` : serverErr.slice(0, 200))

    // discovery
    const meta = await fetch(`${base}/.well-known/oauth-authorization-server`).then((r) => r.json())
    record('OAuth discovery có PKCE S256',
      meta.code_challenge_methods_supported?.includes('S256') === true,
      meta.token_endpoint || '')

    const unauth = await fetch(`${base}/mcp`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
    })
    record('MCP chặn khi thiếu token', unauth.status === 401,
      `http ${unauth.status} · www-authenticate ${unauth.headers.get('www-authenticate') ? 'có' : 'thiếu'}`)

    const headers = {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${token}`,
    }
    const call = (body) => fetch(`${base}/mcp`, { method: 'POST', headers, body: JSON.stringify(body) }).then((r) => r.json())

    const init = await call({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'e2e', version: '1' } } })
    record('MCP initialize', init.result?.protocolVersion === '2025-06-18', init.result?.serverInfo?.name || JSON.stringify(init).slice(0, 160))

    const list = await call({ jsonrpc: '2.0', id: 2, method: 'tools/list' })
    const names = (list.result?.tools || []).map((t) => t.name)
    const taskTools = names.filter((n) => n.startsWith('connect_'))
    const roomTools = names.filter((n) => n.startsWith('room_'))
    record('MCP tools/list đủ 8 tool việc + 7 tool phòng',
      taskTools.length === 8 && roomTools.length === 7,
      `${names.length} tool · ${taskTools.length} connect_* · ${roomTools.length} room_*`)

    const identity = await call({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'connect_identity', arguments: {} } })
    const identText = identity.result?.content?.[0]?.text || ''
    record('connect_identity trả đúng agent', identText.includes('e2e-agent'), identText.split('\n')[0])

    const empty = await call({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'connect_claim', arguments: { worker_id: 'e2e', wait_seconds: 0 } } })
    record('claim khi hàng đợi trống → không lỗi',
      empty.result?.structuredContent?.task === null,
      (empty.result?.content?.[0]?.text || '').slice(0, 60))

    // giao việc qua CLI (server đang chạy, cùng DB)
    const created = await run(['task', 'add', '--agent', agentId, '--prompt', 'Viết đúng một câu chào.', '--title', 'thử e2e'], env)
    const taskId = (/task_[0-9a-f]+/.exec(created.out) || [])[0]
    record('giao việc qua CLI', Boolean(taskId), taskId || created.err.trim())

    const claimed = await call({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'connect_claim', arguments: { worker_id: 'e2e', wait_seconds: 5 } } })
    const payload = claimed.result?.structuredContent?.task
    record('claim lấy đúng việc + lease', payload?.id === taskId && Boolean(payload?.claim_token) && payload?.lease_seconds > 0,
      payload ? `lease ${payload.lease_seconds}s` : JSON.stringify(claimed).slice(0, 200))

    const again = await call({ jsonrpc: '2.0', id: 6, method: 'tools/call', params: { name: 'connect_claim', arguments: { worker_id: 'e2e-2', wait_seconds: 0 } } })
    record('việc đã nhận không bị nhận lại',
      again.result?.structuredContent?.task === null,
      (again.result?.content?.[0]?.text || '').slice(0, 40))

    await call({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'connect_progress', arguments: { task_id: taskId, claim_token: payload.claim_token, message: 'đang chạy e2e' } } })

    const badSubmit = await call({ jsonrpc: '2.0', id: 8, method: 'tools/call', params: { name: 'connect_submit', arguments: { task_id: taskId, claim_token: 'sai-token', text: 'x' } } })
    record('submit sai claim_token bị chặn', badSubmit.result?.isError === true, (badSubmit.result?.content?.[0]?.text || '').slice(0, 60))

    const fileBody = Buffer.from('nội dung kiểm thử\n').toString('base64')
    const submitted = await call({
      jsonrpc: '2.0',
      id: 9,
      method: 'tools/call',
      params: {
        name: 'connect_submit',
        arguments: {
          task_id: taskId,
          claim_token: payload.claim_token,
          text: 'Chào anh, em đã chạy xong e2e.',
          meta: { duration_s: 1.2 },
          files: [{ name: 'ket-qua.txt', mime: 'text/plain', data_base64: fileBody }],
        },
      },
    })
    const fileId = submitted.result?.structuredContent?.files?.[0]?.id
    record('submit kèm file', submitted.result?.structuredContent?.status === 'done' && Boolean(fileId),
      fileId || JSON.stringify(submitted).slice(0, 200))

    const status = await call({ jsonrpc: '2.0', id: 10, method: 'tools/call', params: { name: 'connect_status', arguments: { task_id: taskId } } })
    const st = status.result?.structuredContent || {}
    record('connect_status thấy kết quả + file',
      st.status === 'done' && Array.isArray(st.files) && st.files.length === 1,
      `${st.status} · ${st.files?.length ?? 0} file`)

    const download = await fetch(`${base}/files/${fileId}`, { headers: { authorization: `Bearer ${token}` } })
    const text = await download.text()
    record('tải file bằng token agent', download.status === 200 && text.includes('kiểm thử'),
      `http ${download.status} · ${text.trim().length} ký tự`)

    const anonDownload = await fetch(`${base}/files/${fileId}`)
    record('file không lộ khi không có token', anonDownload.status === 403, `http ${anonDownload.status}`)

    const lateSubmit = await call({ jsonrpc: '2.0', id: 11, method: 'tools/call', params: { name: 'connect_submit', arguments: { task_id: taskId, claim_token: payload.claim_token, text: 'lần hai' } } })
    record('submit lần hai bị chặn (task đã đóng)', lateSubmit.result?.isError === true, (lateSubmit.result?.content?.[0]?.text || '').slice(0, 60))

    // ---- OAuth full flow với PKCE, qua HTTP
    const reg = await fetch(`${base}/oauth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ client_name: 'e2e-client', redirect_uris: [`${base}/callback`] }),
    }).then((r) => r.json())
    record('DCR đăng ký client', Boolean(reg.client_id), reg.client_id || JSON.stringify(reg).slice(0, 120))

    const verifier = 'e2e-verifier-0123456789-abcdefghijklmnopqrstuvwxyz-ABCDEFG'
    const { createHash } = await import('node:crypto')
    const challenge = createHash('sha256').update(verifier).digest('base64url')
    const authorizeUrl = new URL(`${base}/oauth/authorize`)
    authorizeUrl.searchParams.set('response_type', 'code')
    authorizeUrl.searchParams.set('client_id', reg.client_id)
    authorizeUrl.searchParams.set('redirect_uri', `${base}/callback`)
    authorizeUrl.searchParams.set('code_challenge', challenge)
    authorizeUrl.searchParams.set('code_challenge_method', 'S256')
    authorizeUrl.searchParams.set('state', 'xyz')
    authorizeUrl.searchParams.set('scope', 'connect')

    const anonConsent = await fetch(authorizeUrl, { redirect: 'manual' })
    const anonHtml = await anonConsent.text()
    record('chưa đăng nhập thì hiện form đăng nhập, không lộ client',
      anonConsent.status === 200 && anonHtml.includes('Đăng nhập') && !anonHtml.includes('e2e-client'),
      `http ${anonConsent.status}`)

    const loginRes = await fetch(`${base}/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ password: 'mat-khau-kiem-thu-2026', next: authorizeUrl.pathname + authorizeUrl.search }),
      redirect: 'manual',
    })
    const cookie = (loginRes.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]).join('; ')
    record('đăng nhập chủ lấy cookie + quay lại consent',
      loginRes.status === 302 && cookie.includes('dsc_session') && (loginRes.headers.get('location') || '').startsWith('/oauth/authorize'),
      `http ${loginRes.status} → ${loginRes.headers.get('location') || '?'}`)

    const consentPage = await fetch(authorizeUrl, { redirect: 'manual', headers: { cookie } })
    const consentHtml = await consentPage.text()
    record('trang consent hiện cho client', consentPage.status === 200 && consentHtml.includes('e2e-client'),
      `http ${consentPage.status}`)

    const allowRes = await fetch(authorizeUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
      body: new URLSearchParams({ decision: 'allow', agent_id: '__new__', agent_name: 'oauth-agent' }),
      redirect: 'manual',
    })
    const location = allowRes.headers.get('location') || ''
    const code = new URL(location, base).searchParams.get('code')
    record('uỷ quyền trả code về redirect_uri',
      allowRes.status === 302 && Boolean(code) && location.includes('state=xyz'),
      location ? location.replace(/code=[^&]+/, 'code=…') : `http ${allowRes.status}`)

    const tokenRes = await fetch(`${base}/oauth/token`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        client_id: reg.client_id,
        redirect_uri: `${base}/callback`,
        code_verifier: verifier,
      }),
    }).then((r) => r.json())
    record('đổi code → access + refresh token',
      Boolean(tokenRes.access_token && tokenRes.refresh_token),
      tokenRes.access_token ? `access ${tokenRes.expires_in}s` : JSON.stringify(tokenRes).slice(0, 160))

    const wrongPkce = await fetch(`${base}/oauth/token`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        client_id: reg.client_id,
        redirect_uri: `${base}/callback`,
        code_verifier: verifier,
      }),
    }).then((r) => r.json())
    record('code dùng lại bị từ chối', wrongPkce.error === 'invalid_grant', wrongPkce.error || JSON.stringify(wrongPkce).slice(0, 80))

    const oauthMcp = await fetch(`${base}/mcp`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json', authorization: `Bearer ${tokenRes.access_token}` },
      body: JSON.stringify({ jsonrpc: '2.0', id: 20, method: 'tools/call', params: { name: 'connect_identity', arguments: {} } }),
    }).then((r) => r.json())
    record('MCP chạy bằng access token OAuth',
      (oauthMcp.result?.content?.[0]?.text || '').includes('oauth-agent'),
      (oauthMcp.result?.content?.[0]?.text || '').split('\n')[0])

    // ---- console API
    const overview = await fetch(`${base}/api/overview`, { headers: { cookie } }).then((r) => r.json())
    record('console API trả tổng quan',
      Array.isArray(overview.agents) && overview.totals?.done >= 1,
      `${overview.agents?.length ?? 0} agent · ${overview.totals?.done ?? 0} xong`)

    const noAuthOverview = await fetch(`${base}/api/overview`)
    record('console API chặn người lạ', noAuthOverview.status === 401, `http ${noAuthOverview.status}`)

    const cancelled = await fetch(`${base}/api/tasks`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({ agent_id: agentId, prompt: 'việc để huỷ' }),
    }).then((r) => r.json())
    const cancelRes = await fetch(`${base}/api/tasks/${cancelled.task.id}/cancel`, { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: '{}' }).then((r) => r.json())
    record('huỷ việc từ console', cancelRes.task?.status === 'cancelled', cancelRes.task?.status || JSON.stringify(cancelRes).slice(0, 100))
  } finally {
    if (server) {
      server.kill('SIGTERM')
      await sleep(300)
      if (!server.killed) server.kill('SIGKILL')
    }
    if (existsSync(dir)) rmSync(dir, { recursive: true, force: true })
  }

  const failed = results.filter((r) => !r.ok)
  process.stdout.write(`\n${results.length - failed.length}/${results.length} bước xanh\n`)
  if (failed.length) {
    process.stdout.write(`đỏ: ${failed.map((f) => f.name).join(' · ')}\n`)
    process.exitCode = 1
  }
}

main().catch((error) => {
  process.stderr.write(`e2e lỗi: ${error.stack || error.message}\n`)
  process.exitCode = 1
})
