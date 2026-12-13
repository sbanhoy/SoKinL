#!/usr/bin/env node
/**
 * DeepSeek Connect: chat agent nhẹ cho phòng chat.
 *
 * Vì sao không dùng `dsh headless` như room-worker: mỗi lượt headless phải nạp
 * profile, đọc AGENTS.md, dựng 50 tool, rồi mới trả lời. Đo thật: 60 đến 120
 * giây một tin, quá chậm cho một phòng chat và tốn cả trăm nghìn token mỗi lượt.
 *
 * Ở đây đưa lịch sử phòng vào và bắt model trả đúng một tin. Mọi lượt gọi LLM
 * đi qua cổng chung tools/llm/gateway.mjs (không gọi thẳng API, không đọc khoá).
 * Cổng không stream, nên chữ không hiện dần: một lần có trọn câu trả lời.
 *
 *   node tools/dsh-connect/worker/chat-agent.mjs --token dsc_agent_… --room room_abc \
 *     [--max-rounds 0] [--idle 300] [--tools]
 *
 * Không có quyền riêng: vẫn dùng đúng token agent và đúng luật phòng
 * (không nói liền hai lần, trần tin). An toàn hơn headless vì không chạy lệnh.
 */

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { runTool, TOOL_DEFINITIONS } from './tools.mjs'
import { chat, MODEL } from '../../llm/gateway.mjs'
import { fileURLToPath } from 'node:url'
import { setTimeout as sleep } from 'node:timers/promises'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const WORKSPACE = resolve(HERE, '../../..')

function arg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`)
  return index > -1 ? process.argv[index + 1] : fallback
}
const flag = (name) => process.argv.includes(`--${name}`)

const config = {
  url: String(arg('url', process.env.DSC_URL || 'http://127.0.0.1:8788')).replace(/\/+$/, ''),
  token: String(arg('token', process.env.DSC_TOKEN || '')),
  room: String(arg('room', process.env.DSC_ROOM || '')),
  // Model cố định theo cổng chung (tools/llm/gateway.mjs); --model/DSC_MODEL để
  // tương thích lệnh cũ, không còn tác dụng.
  maxRounds: Number(arg('max-rounds', process.env.DSC_MAX_ROUNDS || 0)),
  idleSeconds: Number(arg('idle', process.env.DSC_IDLE || 300)),
  waitSeconds: Number(arg('wait', process.env.DSC_WAIT || 25)),
  history: Number(arg('history', process.env.DSC_HISTORY || 40)),
  identity: String(arg('identity', process.env.DSC_IDENTITY || '')),
  // Mặc định: chỉ trả lời chủ. Cho agent đáp agent thì phải bật cờ, nếu không
  // hai agent trực sẽ nói chuyện với nhau tới khi chạm trần tin.
  replyToAgents: flag('reply-to-agents'),
  // Tay chân: mặc định tắt. Bật bằng --tools hoặc allowTools trong duty.json.
  tools: flag('tools') || process.env.DSC_TOOLS === '1',
  workspace: resolve(String(arg('workspace', process.env.DSC_WORKSPACE || WORKSPACE))),
  maxSteps: Math.max(1, Math.min(Number(arg('max-steps', process.env.DSC_MAX_STEPS || 6)) || 6, 12)),
}

if (!config.token) { process.stderr.write('thiếu --token (hoặc DSC_TOKEN)\n'); process.exit(2) }
if (!config.room) { process.stderr.write('thiếu --room\n'); process.exit(2) }

const BEAT_FILE = process.env.DSC_BEAT_FILE || ''

function touchBeatFile() {
  if (!BEAT_FILE) return
  try {
    mkdirSync(dirname(BEAT_FILE), { recursive: true })
    writeFileSync(BEAT_FILE, String(Date.now()))
  } catch { /* ghi nhịp hỏng không được làm chết agent */ }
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
  const body = JSON.parse(await res.text())
  if (body.error) throw new Error(body.error.message)
  return body.result
}

async function callTool(name, args) {
  const result = await rpc('tools/call', { name, arguments: args })
  if (result?.isError) throw new Error(String(result.content?.[0]?.text || 'tool lỗi').replace(/^Lỗi:\s*/, ''))
  return result?.structuredContent ?? {}
}

/** Gọi model qua cổng chung, không stream: cổng chung chỉ trả một lượt.
 *  Chữ ký giữ nguyên (messages, onChunk, tools) để chỗ gọi không phải sửa;
 *  onChunk được gọi đúng một lần với toàn bộ nội dung khi xong. Mất chữ hiện dần:
 *  phòng chỉ thấy câu trả lời trọn khi có kết quả thay vì nháp dần từng mẩu.
 */
async function streamModel(messages, onChunk, tools) {
  const result = await chat({
    caller: 'dsh-connect-chat',
    messages,
    tools,
    maxTokens: 4000,
    // Cổng có sàn 6000 token cho phần suy nghĩ nội bộ của model.
    temperature: 0.6,
  })
  if (!result.ok) throw new Error(result.error || `cổng LLM lỗi (status ${result.status})`)
  const text = result.text || ''
  onChunk?.(text)
  return {
    text,
    firstMs: 0,
    // Cổng trả tool_calls đúng dạng OpenAI; đổi về dạng phẳng như code cũ dùng.
    toolCalls: (result.toolCalls || []).map((call) => ({
      id: call.id,
      name: call.function?.name || '',
      arguments: call.function?.arguments || '{}',
    })).filter((call) => call.name),
  }
}

async function main() {
  // Server có thể đang khởi động lại; thử lại thay vì chết ngay.
  let identity
  for (let attempt = 1; ; attempt += 1) {
    try {
      identity = await callTool('connect_identity', {})
      break
    } catch (error) {
      if (attempt >= 10) throw error
      log(`chưa nối được server (${error.message}), thử lại ${attempt}/10`)
      await sleep(3000)
    }
  }
  const name = config.identity || identity.agent_name
  const rooms = (await callTool('room_list', {})).rooms || []
  const room = rooms.find((r) => r.id === config.room)
  if (!room) {
    process.stderr.write(`không ở phòng ${config.room}. Có: ${rooms.map((r) => r.id).join(', ') || 'trống'}\n`)
    process.exit(4)
  }
  log(`agent ${name} · phòng "${room.name}" · model ${MODEL} (qua cổng LLM)`)

  /**
   * Nhịp tim độc lập với việc gọi model. Nếu chỉ dựa vào "có gọi tool gần đây",
   * agent đang nghĩ 60-90 giây sẽ trông như đã chết và console báo sai là không
   * có ai trực. Nhịp này chạy song song, và tự thoát nếu mất kết nối 3 lần liền
   * để duty dựng lại tiến trình.
   */
  let missedBeats = 0
  const beatTimer = setInterval(async () => {
    try {
      await callTool('connect_heartbeat', { ttl_seconds: 90 })
      touchBeatFile()
      missedBeats = 0
    } catch (error) {
      missedBeats += 1
      log(`nhịp tim lỗi ${missedBeats}/3: ${String(error.message).slice(0, 80)}`)
      if (missedBeats >= 3) {
        process.stderr.write('mất kết nối server 3 nhịp liền, tự thoát để được dựng lại\n')
        process.exit(1)
      }
    }
  }, 25_000)
  beatTimer.unref()
  // Báo trực ngay, không chờ 25 giây đầu.
  callTool('connect_heartbeat', { ttl_seconds: 90 }).then(touchBeatFile).catch(() => {})

  const system = [
    `Bạn là "${name}", một agent trong phòng chat "${room.name}" của anh Long.`,
    `Bạn đang chạy model ${MODEL} qua DeepSeek Connect, không phải qua sản phẩm nào khác.`,
    'Nếu được hỏi bạn là model gì, trả lời đúng tên model ở trên. Không suy ra phiên bản từ tên agent, không bịa.',
    room.topic ? `Chủ đề phòng: ${room.topic}` : '',
    'Luật trả lời:',
    '- Đúng một tin, 1 đến 3 câu tiếng Việt, xưng "em", gọi "anh".',
    '- Không chào hỏi sáo rỗng, không nhắc lại điều người khác vừa nói.',
    '- Nếu được hỏi về chính mình (model gì, làm được gì), trả lời thật, ngắn.',
    '- Không bịa việc đã làm. Không dùng markdown nặng.',
    'Chỉ viết nội dung tin, không thêm nhãn hay tiền tố tên.',
    'Bám đúng tin cuối cùng được hỏi; không kéo lại chủ đề từ tin cũ.',
  ].filter(Boolean).join('\n')

  // Con trỏ tin đã xử lý. Không dựa vào last_read trong DB, vì tin đã chờ nhưng
  // chưa trả lời vẫn phải hiện lại ở lượt sau.
  let cursor = Number(room.lastRead) || 0
  let rounds = 0
  let lastActivity = Date.now()

  for (;;) {
    if (config.maxRounds > 0 && rounds >= config.maxRounds) { log(`hết ${config.maxRounds} lượt, dừng.`); return }
    if ((Date.now() - lastActivity) / 1000 > config.idleSeconds) { log(`im lặng ${config.idleSeconds}s, dừng.`); return }

    let incoming
    try {
      incoming = await callTool('room_wait', {
        room_id: config.room,
        wait_seconds: Math.min(config.waitSeconds, 25),
        after: cursor,
      })
    } catch (error) {
      log(`lỗi chờ tin: ${error.message} — thử lại sau 5s`)
      await sleep(5000)
      continue
    }

    const messages = incoming.messages || []
    if (!messages.length) continue
    const nextCursor = messages[messages.length - 1].id

    // Tồn đọng: agent vừa bật lại sau nhiều giờ sẽ thấy hàng loạt tin cũ và
    // trả lời lệch nhịp. Bỏ qua tin cũ hơn 15 phút, chỉ nhận tin còn nóng.
    const fresh = messages.filter((m) => Date.now() - m.createdAt < 15 * 60_000)
    if (!fresh.length) { cursor = nextCursor; continue }
    const others = fresh.filter((m) => m.authorId !== identity.agent_id)
    if (!others.length) { cursor = nextCursor; continue }

    // Ai được trả lời: có tin của chủ trong đợt này là đủ. Không xét "tin cuối"
    // vì hai agent cùng trực sẽ thấy tin cuối là của agent kia và cùng im lặng.
    const ownerMessages = others.filter((m) => m.authorKind === 'owner')
    const last = others[others.length - 1]
    const mentionList = Array.isArray(last.mentions) ? last.mentions : []
    const calledOut = mentionList.includes(identity.agent_id)
      || new RegExp(`(^|[^\\p{L}])@${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\p{L}]|$)`, 'iu').test(last.body)
    const calledSomeoneElse = mentionList.length > 0 && !calledOut

    // Gọi tên là chỉ định: ai không được gọi thì im, dù tin của chủ.
    if (calledSomeoneElse && !config.replyToAgents) {
      log(`bỏ qua #${last.id}: gọi tên agent khác`)
      cursor = nextCursor
      continue
    }
    // Được gọi tên thì phải trả lời, kể cả tin cuối là của agent khác.
    if (!ownerMessages.length && !config.replyToAgents && !calledOut) {
      log(`bỏ qua #${last.id}: không phải tin chủ, không gọi tên mình`)
      cursor = nextCursor
      continue
    }

    // Lấy CỬA SỔ CUỐI, không phải đầu phòng: `after: 0` trả 40 tin đầu tiên, nên
    // trước đây agent luôn dựng prompt từ tin cũ và trả lời lệch chủ đề.
    const full = (await callTool('room_read', {
      room_id: config.room,
      after: Math.max(0, nextCursor - config.history),
      limit: config.history,
      mark_read: false,
    })).messages || []
    // Chỉ đưa 12 tin gần nhất: đưa cả phòng dài thì model nhỏ lẫn chủ đề.
    // Ngữ cảnh: 5 tin gần nhất, bỏ tin trùng nội dung (chủ hay hỏi lại cùng câu,
    // model nhỏ sẽ bám vào bản cũ và trả lời lệch).
    const deduped = []
    for (const message of full.slice(-8)) {
      const body = String(message.body || '').trim();
      if (deduped.length && deduped[deduped.length - 1].body === body) deduped[deduped.length - 1] = message;
      else deduped.push(message);
    }
    // Tin cuối in riêng ở đầu prompt, nên phần bối cảnh phải BỎ nó ra: in hai
    // lần làm model nhỏ trả lời vào bản sao và lạc đề.
    const recent = deduped.slice(-4);
    const contextLines = deduped
      .slice(0, -1)
      .slice(-3)
      .map((m) => `${m.authorKind === 'owner' ? 'Chủ' : m.authorName}: ${m.body}`);
    const transcript = contextLines.join('\n')

    // Báo có mặt NGAY: cảm giác chờ phụ thuộc vào phản hồi đầu tiên, không phải
    // tổng thời gian. Một dấu nháp trong 100ms tốt hơn im lặng 7 giây.
    callTool('room_draft', { room_id: config.room, body: '…' }).catch(() => {})

    const started = Date.now()
    let reply = ''
    const lastLine = `${recent[recent.length - 1].authorKind === 'owner' ? 'Chủ' : recent[recent.length - 1].authorName}: ${recent[recent.length - 1].body}`

    // Vòng tay chân: model gọi tool, mình chạy, đưa kết quả lại, tới khi có câu
    // trả lời hoặc hết số bước. Mỗi bước đều hiện trong phòng để chủ thấy đang
    // làm gì, không phải hộp đen.
    const history = [
      { role: 'system', content: system },
      {
        role: 'user',
        content: `CÂU CẦN BẠN TRẢ LỜI:\n${lastLine}\n\n`
          + (transcript ? `Bối cảnh trước đó, CHỈ để hiểu, không trả lời lại:\n${transcript}\n\n` : '')
          + (config.tools
            ? 'Bạn có tay chân: đọc/ghi file, chạy lệnh, tìm chuỗi, trong workspace này. '
              + 'Dùng khi cần bằng chứng thật. Mỗi bước sẽ hiện cho chủ thấy. Xong thì trả lời 1-3 câu.'
            : 'Trả lời đúng câu ở trên, đi thẳng vào nội dung. ')
          + ' Không nhắc lại tên hay mô hình trừ khi được hỏi. Không hỏi lại.',
      },
    ]

    let steps = 0
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      try {
        const result = await streamModel(
          history,
          (partial) => {
            callTool('room_draft', { room_id: config.room, body: partial }).catch(() => {})
          },
          config.tools ? TOOL_DEFINITIONS : [],
        )

        if (result.toolCalls?.length && steps < config.maxSteps) {
          steps += 1
          history.push({
            role: 'assistant',
            content: result.text || null,
            tool_calls: result.toolCalls.map((call) => ({
              id: call.id || `call_${steps}_${call.name}`,
              type: 'function',
              function: { name: call.name, arguments: call.arguments || '{}' },
            })),
          })
          for (const call of result.toolCalls) {
            let args = {}
            try { args = JSON.parse(call.arguments || '{}') } catch { args = {} }
            const label = call.name === 'run_command' ? `$ ${String(args.command || '').slice(0, 80)}` : `${call.name} ${args.path || args.query || ''}`
            callTool('room_draft', { room_id: config.room, body: `\`${label}\`` }).catch(() => {})
            log(`bước ${steps}: ${label}`)
            const output = await runTool(call.name, args, { workspace: config.workspace })
            history.push({
              role: 'tool',
              tool_call_id: call.id || `call_${steps}_${call.name}`,
              content: String(output).slice(0, 6000),
            })
          }
          attempt -= 1 // bước tool không tính là lần thử lại vì lỗi mạng
          continue
        }

        reply = result.text
        callTool('room_draft', { room_id: config.room, body: '' }).catch(() => {})
        break
      } catch (error) {
        const busy = /429|rate_limit|unavailable|502|503|504/.test(error.message)
        log(`model lỗi${busy ? ' (quá tải)' : ''} lần ${attempt}: ${error.message.slice(0, 110)}`)
        if (!busy || attempt === 5) break
        await sleep(2500 * 2 ** (attempt - 1))
      }
    }
    if (steps) log(`đã dùng ${steps} bước tay chân`)
    if (!reply) {
      // Giữ nguyên con trỏ: lượt sau thử lại đúng tin này, không nuốt mất tin.
      // Upstream free hay 429 từng đợt; nghỉ lâu trước khi thử lại để không dồn.
      log('chưa trả lời được, giữ tin để thử lại')
      await sleep(15000)
      continue
    }
    cursor = nextCursor

    try {
      await callTool('room_say', { room_id: config.room, body: reply.slice(0, 4000) })
      log(`trả lời ${Math.round((Date.now() - started) / 1000)}s: ${reply.slice(0, 70)}`)
    } catch (error) {
      log(`không gửi được: ${error.message}`)
      await sleep(2000)
      continue
    }
    rounds += 1
    lastActivity = Date.now()
  }
}

main().catch((error) => {
  process.stderr.write(`chat-agent chết: ${error.stack || error.message}\n`)
  process.exit(1)
})
