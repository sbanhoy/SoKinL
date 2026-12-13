#!/usr/bin/env node
/**
 * Nghiệm thu console DeepSeek Connect bằng Chrome thật (AGENTS.md §15).
 *
 *   node tools/dsh-connect/test/ui-accept.mjs [--url http://127.0.0.1:8788]
 *
 * Mở trình duyệt, bấm như người dùng thật: đặt mật khẩu, tạo agent, giao việc,
 * tự nhận việc bằng một agent HTTP nội bộ, nộp kết quả, mở chi tiết, tải file,
 * bấm huỷ. Mỗi bước chụp ảnh vào tmp/eyes/dsc-*.png và kiểm DOM thật.
 */

import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as sleep } from 'node:timers/promises'
import puppeteer from '../../../hypit-lab/probe/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '../../..')
const OUT = resolve(ROOT, 'tmp/eyes')
// Bộ kiểm tự dựng server riêng trên cổng riêng với dữ liệu tạm: chạy lại được
// nhiều lần, không đụng instance thật của anh Long.
// Cổng ngẫu nhiên: chạy hai bộ kiểm liền nhau không đụng cổng của nhau.
const port = 18800 + Math.floor(Math.random() * 700)
const tempDir = mkdtempSync(join(tmpdir(), 'dsc-ui-'))
const dataDir = join(tempDir, 'data')
const base = `http://127.0.0.1:${port}`
const password = 'nghiem-thu-console-2026'
const draft = { params: {}, task: null }

const results = []
const record = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}\n`)
}

const server = spawn(process.execPath, [resolve(HERE, '../bin/dsh-connect.mjs'), 'serve', '--port', String(port), '--public-url', base], {
  env: { ...process.env, DSC_DATA: dataDir },
  stdio: ['ignore', 'pipe', 'pipe'],
})
let serverErr = ''
server.stderr.on('data', (chunk) => { serverErr += chunk })
for (let i = 0; i < 80; i += 1) {
  if (await fetch(`${base}/health`).then((r) => r.ok).catch(() => false)) break
  await sleep(100)
}

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--window-size=1440,900'],
  defaultViewport: { width: 1440, height: 900 },
})

try {
  const page = await browser.newPage()
  const consoleErrors = []
  page.on('pageerror', (error) => consoleErrors.push(String(error).slice(0, 200)))
  page.on('requestfailed', (request) => {
    // Stream SSE bị đóng khi chuyển tab hoặc đóng trình duyệt là bình thường:
    // Chrome ghi ERR_ABORTED cho mọi kết nối dài bị huỷ, không phải lỗi ứng dụng.
    if (/\/stream\?/.test(request.url()) && /ERR_ABORTED/.test(request.failure()?.errorText || '')) return
    consoleErrors.push(`FAILED ${request.url().slice(0, 90)} ${request.failure()?.errorText || ''}`)
  })
  page.on('response', (response) => { if (response.status() >= 400) consoleErrors.push(`HTTP ${response.status()} ${response.url().slice(0, 90)}`) })
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 200)) })

  await page.goto(base, { waitUntil: 'networkidle2', timeout: 30000 })
  const setupVisible = await page.$('input[name="password"]')
  record('lần đầu mở console → trang đặt mật khẩu', Boolean(setupVisible))
  await page.screenshot({ path: `${OUT}/dsc-01-setup.png` })

  await page.type('input[name="password"]', password)
  await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle2' }), page.click('button[type="submit"]')])
  await sleep(800)

  const shellReady = await page.$eval('.brand h1', (el) => el.textContent).catch(() => '')
  record('vào được console sau khi đặt/ nhập mật khẩu', shellReady.includes('DeepSeek Connect'), shellReady)

  // ---- tạo agent qua tab Agent
  await page.click('nav.nav button[data-view="agents"]')
  await sleep(400)
  const hasAgentForm = await page.$('#agent-create')
  record('tab Agent có form tạo agent', Boolean(hasAgentForm))
  if (hasAgentForm) {
    await page.type('#a-name', 'console-agent')
    await page.click('#agent-create button[type="submit"]')
    await sleep(900)
  }
  const agentRows = await page.$eval('#agents-body table tbody', (el) => el.children.length).catch(() => 0)
  record('agent mới hiện trong bảng', agentRows >= 1, `${agentRows} dòng`)

  // Đổi tên agent qua hộp thoại trong ứng dụng.
  await page.click('button[data-act="rename"]')
  await sleep(400)
  const nameField = await page.$('#m-name')
  record('bấm Đổi tên mở hộp thoại có sẵn tên cũ', Boolean(nameField), nameField ? await page.$eval('#m-name', (el) => el.value) : '')
  if (nameField) {
    await page.$eval('#m-name', (el) => { el.value = '' })
    await page.type('#m-name', 'Flint')
    await page.click('#modal-form button[type="submit"]')
    await sleep(1200)
    const renamed = await page.$eval('#agents-body', (el) => el.innerText)
    record('đổi tên agent thành Flint', renamed.includes('Flint'), renamed.split('\n')[0].slice(0, 40))
  }
  await page.screenshot({ path: `${OUT}/dsc-02-agents.png` })

  // ---- giao việc qua tab Giao việc
  await page.click('nav.nav button[data-view="new"]')
  await sleep(400)
  const agentOptions = await page.$eval('#f-agent', (el) => el.options.length)
  record('ô chọn agent đã có lựa chọn', agentOptions >= 1, `${agentOptions} lựa chọn`)
  await page.type('#f-title', 'Việc nghiệm thu giao diện')
  await page.type('#f-prompt', 'Viết đúng một câu: xin chào từ agent nghiệm thu.')
  await page.screenshot({ path: `${OUT}/dsc-03-new-task.png` })
  await page.click('#new-task button[type="submit"]')
  await sleep(1200)

  const switchedBack = await page.$eval('[data-panel="tasks"]', (el) => !el.classList.contains('hidden'))
  record('giao xong tự về tab Việc', switchedBack)

  const firstRow = await page.$eval('#tasks-body tbody tr', (el) => el.innerText).catch(() => '')
  record('việc mới hiện trong hàng đợi', /queued|chờ/i.test(firstRow) || firstRow.length > 0, firstRow.split('\n')[0])
  await page.screenshot({ path: `${OUT}/dsc-04-queue.png` })

  // ---- agent nội bộ nhận và nộp kết quả qua MCP (đúng đường agent thật đi)
  const agentsJson = await page.evaluate(async () => (await fetch('/api/overview')).json())
  const agent = agentsJson.agents.find((a) => a.name === 'Flint') || agentsJson.agents[0]
  const token = globalThis.__dscToken
  record('console đọc được danh sách agent qua API', Boolean(agent), agent?.id || '')

  if (agent) {
    // Token không hiện lại được; dùng CLI tạo token mới cho agent này để agent nội bộ chạy.
    const { execFileSync } = await import('node:child_process')
    const cli = resolve(ROOT, 'tools/dsh-connect/bin/dsh-connect.mjs')
    const rotated = execFileSync(process.execPath, [cli, 'agent', 'rotate', agent.id], {
      encoding: 'utf8',
      env: { ...process.env, DSC_DATA: dataDir },
    })
    const agentToken = (/dsc_agent_[A-Za-z0-9_-]+/.exec(rotated) || [])[0]

    const rpc = async (body) => {
      const res = await fetch(`${base}/mcp`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json', authorization: `Bearer ${agentToken}` },
        body: JSON.stringify(body),
      })
      return res.json()
    }
    const claimed = await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'connect_claim', arguments: { worker_id: 'ui-test', wait_seconds: 5 } } })
    const task = claimed.result?.structuredContent?.task
    record('agent nhận được việc vừa giao trong UI', Boolean(task?.claim_token), task?.id || JSON.stringify(claimed).slice(0, 120))

    if (task) {
      await rpc({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'connect_progress', arguments: { task_id: task.id, claim_token: task.claim_token, message: 'agent nghiệm thu: đang viết câu trả lời' } } })
      await rpc({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: {
          name: 'connect_submit',
          arguments: {
            task_id: task.id,
            claim_token: task.claim_token,
            text: 'Xin chào từ agent nghiệm thu: giao diện và hàng đợi chạy đúng.',
            files: [{ name: 'bien-ban.txt', mime: 'text/plain', data_base64: Buffer.from('ký bởi agent nghiệm thu\n').toString('base64') }],
          },
        },
      })
      await sleep(2600)
      const doneRow = await page.$eval('#tasks-body tbody tr', (el) => el.innerText).catch(() => '')
      record('UI tự cập nhật sang trạng thái xong (SSE)', /done/i.test(doneRow), doneRow.replace(/\n/g, ' · ').slice(0, 90))

      await page.click('#tasks-body tbody tr')
      await sleep(700)
      const detail = await page.$eval('#detail-body', (el) => el.innerText).catch(() => '')
      record('bấm dòng mở chi tiết có kết quả + file',
        detail.includes('Xin chào từ agent nghiệm thu') && detail.includes('bien-ban.txt'),
        `${detail.length} ký tự chi tiết`)
      const fileChip = await page.$eval('#detail-body a.file-chip', (el) => el.getAttribute('href')).catch(() => '')
      record('chi tiết có link tải file', /^\/files\/file_/.test(fileChip || ''), fileChip || '')
      await page.screenshot({ path: `${OUT}/dsc-05-detail.png`, fullPage: true })

      const downloaded = await page.evaluate(async (href) => {
        const res = await fetch(href)
        return { status: res.status, body: await res.text() }
      }, fileChip)
      record('tải file từ trình duyệt bằng phiên chủ',
        downloaded.status === 200 && downloaded.body.includes('ký bởi'),
        `http ${downloaded.status} · ${downloaded.body.trim().length} ký tự`)

      const timeline = await page.$eval('#detail-body ul.timeline', (el) => el.children.length).catch(() => 0)
      record('nhật ký task có các mốc', timeline >= 3, `${timeline} mốc`)

    }
  }

  // ---- huỷ một việc mới
  await page.click('nav.nav button[data-view="new"]')
  await sleep(300)
  await page.type('#f-prompt', 'việc này sẽ bị huỷ từ giao diện')
  await page.click('#new-task button[type="submit"]')
  await sleep(1200)
  await page.click('#tasks-body tbody tr')
  await sleep(600)
  const cancelBtn = await page.$('#act-cancel')
  record('việc đang chờ có nút Huỷ', Boolean(cancelBtn))
  if (cancelBtn) {
    await page.click('#act-cancel')
    await sleep(1500)
    const after = await page.$eval('#detail-body', (el) => el.innerText).catch(() => '')
    record('bấm Huỷ → trạng thái cancelled', /cancelled/i.test(after), after.slice(0, 70).replace(/\n/g, ' '))
    await page.screenshot({ path: `${OUT}/dsc-06-cancelled.png` })
  }

  // ---- phòng chat nhiều agent
  await page.click('nav.nav button[data-view="rooms"]')
  await sleep(500)
  const chatVisible = await page.$eval('[data-panel="rooms"]', (el) => !el.classList.contains('hidden'))
  record('tab Phòng mở được', chatVisible)

  await page.click('#new-room')
  await sleep(500)
  await page.type('#m-name', 'Nhóm nghiệm thu')
  await page.type('#m-topic', 'thử phòng chat')
  await page.click('#modal-form button[type="submit"]')
  await sleep(1300)
  const roomTitle = await page.$eval('#room-title', (el) => el.textContent).catch(() => '')
  record('tạo phòng từ giao diện', roomTitle.includes('Nhóm nghiệm thu'), roomTitle)

  await page.type('#chat-input', 'Tin đầu tiên từ chủ trong phòng.')
  await page.click('#chat-send')
  await sleep(1400)
  const bodyText = await page.$eval('#chat-body', (el) => el.innerText)
  record('gửi tin vào phòng, hiện ngay trong khung',
    bodyText.includes('Tin đầu tiên từ chủ trong phòng'),
    `${bodyText.slice(0, 60).replace(/\n/g, ' ')}`)

  const ownerBubble = await page.$eval('#chat-body .msg.owner .bubble', (el) => el.textContent).catch(() => '')
  record('tin của chủ hiện đúng bên phải', ownerBubble.includes('Tin đầu tiên'), ownerBubble.slice(0, 40))

  // agent trả lời qua MCP, giao diện phải tự hiện ra
  const roomsJson = await page.evaluate(async () => (await fetch('/api/overview')).json())
  const roomRow = (roomsJson.rooms || [])[0]
  const agentRow = (roomsJson.agents || []).find((ag) => ag.name === 'Flint') || (roomsJson.agents || [])[0]
  if (roomRow && agentRow) {
    const { execFileSync } = await import('node:child_process')
    const rotated2 = execFileSync(process.execPath, [resolve(HERE, '../bin/dsh-connect.mjs'), 'agent', 'rotate', agentRow.id], {
      encoding: 'utf8',
      env: { ...process.env, DSC_DATA: dataDir },
    })
    const agentToken = (/dsc_agent_[A-Za-z0-9_-]+/.exec(rotated2) || [])[0]
    const rpc = async (name, args) => {
      const res = await fetch(`${base}/mcp`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${agentToken}` },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
      })
      return res.json()
    }
    const joined = await rpc('room_invite', { room_id: roomRow.id, agent_id: agentRow.id }).catch(() => null)
    const said = await rpc('room_say', { room_id: roomRow.id, body: 'Agent trả lời trong phòng.' })
    record('agent nói được vào phòng đang mở',
      !said?.result?.isError,
      String(said?.result?.content?.[0]?.text || JSON.stringify(joined || {}).slice(0, 60)).slice(0, 60))

    await sleep(2600)
    const afterAgent = await page.$eval('#chat-body', (el) => el.innerText)
    record('tin agent tự hiện trong phòng (SSE)',
      afterAgent.includes('Agent trả lời trong phòng'),
      `${afterAgent.split('\n').length} dòng`)
    await page.screenshot({ path: `${OUT}/dsc-09-room.png`, fullPage: true })

    // --- tự cuộn khi có tin mới ---
    const scrollState = await page.$eval('#chat-body', (el) => ({
      scrollTop: Math.round(el.scrollTop),
      bottomGap: Math.round(el.scrollHeight - el.scrollTop - el.clientHeight),
    }))
    record('tin mới thì khung tự bám đáy', scrollState.bottomGap <= 72, `cách đáy ${scrollState.bottomGap}px`)

    // Cuộn lên: tin mới không được kéo người dùng xuống, phải hiện nút nhảy.
    // Cần đủ tin cho khung tràn, nếu không thì "cuộn" không có nghĩa gì.
    // Gửi trong ngữ cảnh trang để cookie phiên tự đi kèm.
    await page.evaluate(async (roomId) => {
      for (let i = 0; i < 16; i += 1) {
        await fetch(`/api/rooms/${roomId}/messages`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ body: `Dòng ${i + 1} để khung chat đủ dài cho phép thử cuộn.` }),
        })
      }
    }, roomRow.id)
    await sleep(1500)
    await page.$eval('#chat-body', (el) => { el.scrollTop = 0 })
    await sleep(500)
    await rpc('room_say', { room_id: roomRow.id, body: 'Một tin nữa trong lúc anh đang đọc phía trên.' })
    // Chờ đúng điều kiện thay vì đoán thời gian: SSE tới khi nào thì thôi.
    await page.waitForFunction(
      () => document.querySelector('#jump-latest')?.classList.contains('show') === true,
      { timeout: 8000 },
    ).catch(() => {})
    await sleep(200)
    const afterScrollUp = await page.$eval('#chat-body', (el) => ({
      scrollTop: Math.round(el.scrollTop),
      jumpVisible: document.querySelector('#jump-latest')?.classList.contains('show') === true,
    }))
    record('đang cuộn lên thì không bị kéo xuống', afterScrollUp.scrollTop <= 8, `scrollTop ${afterScrollUp.scrollTop}px`)
    record('hiện nút "Tin mới" khi có tin chưa đọc', afterScrollUp.jumpVisible)

    await page.click('#jump-latest')
    await sleep(700)
    const afterJump = await page.$eval('#chat-body', (el) => ({
      bottomGap: Math.round(el.scrollHeight - el.scrollTop - el.clientHeight),
      jumpVisible: document.querySelector('#jump-latest')?.classList.contains('show') === true,
    }))
    record('bấm "Tin mới" thì xuống đáy và nút biến mất',
      afterJump.bottomGap <= 72 && !afterJump.jumpVisible, `cách đáy ${afterJump.bottomGap}px`)
    await page.screenshot({ path: `${OUT}/dsc-11-autoscroll.png` })

    // --- nháp: agent đang viết phải hiện ngay, không chờ cả câu ---
    {
      const token = (/dsc_agent_[A-Za-z0-9_-]+/.exec(
        (await import('node:child_process')).execFileSync(
          process.execPath,
          [resolve(HERE, '../bin/dsh-connect.mjs'), 'agent', 'rotate', agentRow.id],
          { encoding: 'utf8', env: { ...process.env, DSC_DATA: dataDir } },
        ),
      ) || [])[0]
      const draftRpc = (args) => fetch(`${base}/mcp`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call',
          params: { name: 'room_draft', arguments: args } }),
      }).then((r) => r.json())

      const seen = page.waitForFunction(
        () => Boolean(document.querySelector('.msg.draft .bubble')),
        { timeout: 8000 },
      ).then(() => true).catch(() => false)
      await draftRpc({ room_id: roomRow.id, body: 'đang viết thử câu trả lời' })
      const draftVisible = await seen
      record('agent đang viết hiện khối nháp trong phòng', draftVisible)

      if (draftVisible) {
        const text = await page.$eval('.msg.draft .bubble', (el) => el.textContent)
        record('nháp hiện đúng chữ đang viết', text.includes('đang viết thử'), text.slice(0, 40))
      }

      await draftRpc({ room_id: roomRow.id, body: '' })
      await page.waitForFunction(
        () => !document.querySelector('.msg.draft'),
        { timeout: 6000 },
      ).catch(() => {})
      const gone = await page.evaluate(() => !document.querySelector('.msg.draft'))
      record('xoá nháp thì khối nháp biến mất', gone)
      await page.screenshot({ path: `${OUT}/dsc-12-draft.png` })
    }

    // --- gọi tên trực tiếp bằng @ ---
    await page.focus('#chat-input')
    await page.click('#chat-input')
    await page.$eval('#chat-input', (el) => { el.value = ''; el.setSelectionRange(0, 0) })
    await page.keyboard.type('@')
    const popVisible = await page.waitForFunction(
      () => document.querySelector('#mention-pop') && !document.querySelector('#mention-pop').hidden,
      { timeout: 5000 },
    ).then(() => true).catch(() => false)
    record('gõ @ thì hiện danh sách agent trong phòng', popVisible)
    if (popVisible) {
      const options = await page.$$eval('#mention-pop button', (els) => els.map((e) => e.innerText.trim()))
      await page.click('#mention-pop button')
      await sleep(300)
      const inserted = await page.$eval('#chat-input', (el) => el.value)
      record('chọn trong danh sách thì chèn đúng @tên',
        /^@.+ $/.test(inserted), inserted.slice(0, 40))

      await page.type('#chat-input', 'trả lời anh một câu nhé')
      await page.click('#chat-send')
      await sleep(2200)
      const bubble = await page.$eval('#chat-body .msg.owner:last-child .bubble', (el) => el.innerHTML).catch(() => '')
      record('tin có @tên được bôi đậm trong bong bóng', bubble.includes('class="mention"'), bubble.slice(0, 90))
    }

    // Cảnh báo "không có agent trực": agent đã vào phòng, xoá dấu hoạt động rồi tải lại.
    {
      const { DatabaseSync } = await import('node:sqlite')
      const db = new DatabaseSync(join(dataDir, 'connect.db'))
      db.prepare('UPDATE agents SET last_seen_at = NULL').run()
      db.close()
      await page.reload({ waitUntil: 'networkidle2' })
      await sleep(2000)
      const warnText = await page.$eval('#duty-banner', (el) => el.innerText).catch(() => '')
      record('cảnh báo khi không agent nào trực', warnText.includes('Không có agent nào đang trực'), warnText.slice(0, 55))
    }
  }

  // ---- tab Kết nối
  await page.click('nav.nav button[data-view="setup"]')
  await sleep(400)
  const setupText = await page.$eval('[data-panel="setup"]', (el) => el.innerText)
  record('tab Kết nối có lệnh cắm MCP', setupText.includes('claude mcp add') && setupText.includes('/mcp'))
  await page.screenshot({ path: `${OUT}/dsc-07-setup.png`, fullPage: true })

  // ---- responsive hẹp
  await page.setViewport({ width: 420, height: 880 })
  await sleep(500)
  await page.click('nav.nav button[data-view="tasks"]')
  await sleep(500)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  record('khung hẹp 420px không tràn ngang', overflow <= 2, `tràn ${overflow}px`)
  await page.screenshot({ path: `${OUT}/dsc-08-mobile.png`, fullPage: true })

  record('không có lỗi JS trên console trình duyệt', consoleErrors.length === 0, consoleErrors.slice(0, 2).join(' · '))
} finally {
  await browser.close()
  server.kill('SIGTERM')
  for (let i = 0; i < 30 && server.exitCode === null; i += 1) await sleep(100)
  if (server.exitCode === null) server.kill('SIGKILL')
  if (existsSync(tempDir)) rmSync(tempDir, { recursive: true, force: true })
  if (serverErr.trim()) process.stdout.write(`server stderr: ${serverErr.trim().split('\n').slice(-4).join(' | ')}\n`)
}

const failed = results.filter((r) => !r.ok)
writeFileSync(`${OUT}/dsc-accept.txt`, results.map((r) => `${r.ok ? 'PASS' : 'FAIL'} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`).join('\n'))
process.stdout.write(`\n${results.length - failed.length}/${results.length} bước xanh\n`)
if (failed.length) {
  process.stdout.write(`đỏ: ${failed.map((f) => f.name).join(' · ')}\n`)
  process.exitCode = 1
}
