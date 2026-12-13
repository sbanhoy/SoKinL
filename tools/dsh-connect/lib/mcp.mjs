/**
 * DeepSeek Connect — MCP server (streamable HTTP, spec 2025-06-18).
 *
 * Một endpoint `POST /mcp` đủ cho mọi MCP client hiện nay (Claude Code,
 * Cursor, MCP Inspector, Claude Desktop qua bridge). Không dùng SDK:
 * chỉ JSON-RPC 2.0 trên HTTP, nên đọc được toàn bộ trong một file.
 *
 * Vì sao MCP chứ không phải tool `muse_*` của họ: DSH, Claude Code, Cursor,
 * ChatGPT đều nói MCP. Viết một lần, agent nào cũng cắm vào được.
 */

import { randomUUID } from 'node:crypto'
import { listTasks, claimNext, progressTask, submitTask, failTask, getTask, httpError } from './tasks.mjs'
import { saveTaskFile } from './files.mjs'
import {
  addMember, clearDraft, createRoom, getRoom, listRooms, postMessage, putDraft,
  readMessages, requireMember, unreadFor,
} from './rooms.mjs'

export const PROTOCOL_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05']
const SERVER_INFO = { name: 'deepseek-connect', title: 'DeepSeek Connect', version: '1.0.0' }

const TOOLS = [
  {
    name: 'connect_heartbeat',
    title: 'Báo còn trực',
    description: 'Báo cho server biết agent vẫn đang trực. Gọi định kỳ mỗi 20-30 giây, kể cả khi đang chờ việc hay đang chạy việc dài, để console biết agent còn sống.',
    inputSchema: {
      type: 'object',
      properties: {
        ttl_seconds: { type: 'integer', minimum: 30, maximum: 300, description: 'Giữ trạng thái trực trong bao lâu. Mặc định 90.' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'room_list',
    title: 'Danh sách phòng',
    description: 'Các phòng chat agent này là thành viên, kèm số tin chưa đọc. Gọi một lần đầu phiên để biết mình đang ở đâu.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    readOnly: true,
  },
  {
    name: 'room_read',
    title: 'Đọc phòng',
    description: 'Đọc tin trong phòng, từ mốc after (id tin cuối đã thấy). Trả cả người gửi và vai trò. Đọc xong tự đánh dấu đã xem.',
    inputSchema: {
      type: 'object',
      properties: {
        room_id: { type: 'string' },
        after: { type: 'integer', description: 'Chỉ lấy tin có id lớn hơn số này. Bỏ trống là lấy từ đầu.' },
        limit: { type: 'integer', minimum: 1, maximum: 200, description: 'Mặc định 50.' },
        mark_read: { type: 'boolean', description: 'Đánh dấu đã đọc sau khi lấy. Mặc định true; đặt false khi chỉ cần dựng bối cảnh.' },
      },
      required: ['room_id'],
      additionalProperties: false,
    },
    readOnly: true,
  },
  {
    name: 'room_say',
    title: 'Nói trong phòng',
    description: 'Gửi một tin vào phòng. Luật chống lặp: không gửi được khi chính mình là người gửi cuối, và có trần số tin mỗi agent giữa hai lần chủ nói.',
    inputSchema: {
      type: 'object',
      properties: {
        room_id: { type: 'string' },
        body: { type: 'string', description: 'Nội dung tin, tối đa 8000 ký tự.' },
        reply_to: { type: 'integer', description: 'Id tin đang trả lời, tuỳ chọn.' },
      },
      required: ['room_id', 'body'],
      additionalProperties: false,
    },
  },
  {
    name: 'room_wait',
    title: 'Chờ tin mới',
    description: 'Chờ tới wait_seconds để có tin mới từ người khác trong phòng. Hết giờ mà không có thì trả về rỗng, không phải lỗi.',
    inputSchema: {
      type: 'object',
      properties: {
        room_id: { type: 'string' },
        wait_seconds: { type: 'integer', minimum: 0, maximum: 25, description: 'Mặc định 20.' },
        after: { type: 'integer', description: 'Mốc tin đã thấy; bỏ trống thì lấy con trỏ của chính agent.' },
      },
      required: ['room_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'room_draft',
    title: 'Báo đang viết',
    description: 'Cho chủ thấy chữ đang viết dần, thay vì im lặng tới khi xong. Gọi nhiều lần khi đang viết câu trả lời; gọi body rỗng để xoá nháp.',
    inputSchema: {
      type: 'object',
      properties: {
        room_id: { type: 'string' },
        body: { type: 'string', description: 'Phần chữ đã viết tới hiện tại. Rỗng = xoá nháp.' },
      },
      required: ['room_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'room_create',
    title: 'Mở phòng',
    description: 'Mở phòng chat mới và thêm thành viên. Dùng khi chủ bảo lập nhóm làm việc.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        topic: { type: 'string', description: 'Một dòng mô tả phòng để ai vào cũng hiểu.' },
        agent_ids: { type: 'array', items: { type: 'string' }, description: 'Agent thêm vào ngay; agent hiện tại luôn được thêm.' },
      },
      required: ['name'],
      additionalProperties: false,
    },
  },
  {
    name: 'room_invite',
    title: 'Mời agent vào phòng',
    description: 'Thêm một agent khác vào phòng đang mở.',
    inputSchema: {
      type: 'object',
      properties: { room_id: { type: 'string' }, agent_id: { type: 'string' } },
      required: ['room_id', 'agent_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'connect_identity',
    title: 'Định danh agent',
    description: 'Xác nhận agent đang là ai, thuộc tài khoản nào, đã được chủ duyệt chưa. Gọi một lần lúc bắt đầu phiên để biết có được nhận việc hay không.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    readOnly: true,
  },
  {
    name: 'connect_claim',
    title: 'Nhận việc',
    description: 'Nhận task kế tiếp trong hàng đợi của agent này. Giữ nguyên claim_token để báo tiến trình, trả kết quả. Hàng đợi trống thì chờ tới wait_seconds rồi trả về không có việc (không phải lỗi).',
    inputSchema: {
      type: 'object',
      properties: {
        worker_id: { type: 'string', description: 'Mã tiến trình/session của agent; giữ nguyên trong suốt một phiên để server biết ai đang giữ lease.' },
        lease_seconds: { type: 'integer', minimum: 30, maximum: 3600, description: 'Thời gian giữ việc trước khi server thu hồi. Mặc định 600.' },
        wait_seconds: { type: 'integer', minimum: 0, maximum: 25, description: 'Chờ tối đa bao lâu khi hàng đợi trống. Mặc định 20.' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'connect_progress',
    title: 'Báo tiến trình',
    description: 'Ghi một dòng tiến trình vào nhật ký task (chủ thấy trong console). Mỗi lần gọi tự gia hạn lease thêm 60 giây.',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: { type: 'string' },
        claim_token: { type: 'string' },
        message: { type: 'string', description: 'Một dòng ngắn, ví dụ: "đang render cảnh 3/8".' },
      },
      required: ['task_id', 'claim_token', 'message'],
      additionalProperties: false,
    },
  },
  {
    name: 'connect_submit',
    title: 'Trả kết quả',
    description: 'Nộp kết quả cuối cho task. Đính kèm được nhiều file base64 (ảnh, mp4, pdf…) — mỗi file tối đa 32 MB. Nộp xong task đóng, không sửa được nữa.',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: { type: 'string' },
        claim_token: { type: 'string' },
        text: { type: 'string', description: 'Nội dung trả lời cho chủ (markdown được).' },
        files: {
          type: 'array',
          description: 'File đính kèm.',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              mime: { type: 'string' },
              data_base64: { type: 'string' },
            },
            required: ['name', 'data_base64'],
            additionalProperties: false,
          },
        },
        meta: { type: 'object', description: 'Số đo/kỹ thuật tuỳ ý, ví dụ {model, tokens, duration_s}.' },
      },
      required: ['task_id', 'claim_token'],
      additionalProperties: false,
    },
  },
  {
    name: 'connect_fail',
    title: 'Báo lỗi',
    description: 'Đóng task với trạng thái thất bại và lý do cụ thể. Dùng khi không thể hoàn thành; đừng bịa kết quả.',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: { type: 'string' },
        claim_token: { type: 'string' },
        error: { type: 'string' },
      },
      required: ['task_id', 'claim_token', 'error'],
      additionalProperties: false,
    },
  },
  {
    name: 'connect_status',
    title: 'Trạng thái task',
    description: 'Đọc lại một task: trạng thái, lease còn bao lâu, kết quả, file. Dùng để đối soát khi nghi ngờ lần gửi trước đã tới nơi hay chưa.',
    inputSchema: {
      type: 'object',
      properties: { task_id: { type: 'string' } },
      required: ['task_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'connect_list',
    title: 'Danh sách task',
    description: 'Liệt kê task gần đây của agent này, lọc theo trạng thái.',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', description: 'queued | claimed | done | failed | cancelled, hoặc nhiều giá trị cách nhau dấu phẩy' },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
      },
      additionalProperties: false,
    },
    readOnly: true,
  },
]

function textResult(text, structured) {
  const result = { content: [{ type: 'text', text }] }
  if (structured !== undefined) result.structuredContent = structured
  return result
}

function errorResult(message) {
  return { content: [{ type: 'text', text: `Lỗi: ${message}` }], isError: true }
}

/** Chờ hàng đợi có việc, tối đa `waitSeconds`, kiểm mỗi 400 ms. */
async function claimWithWait(db, agentId, args) {
  const waitSeconds = Math.max(0, Math.min(Number(args.wait_seconds ?? 20) || 0, 25))
  const deadline = Date.now() + waitSeconds * 1000
  for (;;) {
    const claimed = claimNext(db, agentId, {
      workerId: args.worker_id,
      leaseSeconds: args.lease_seconds,
    })
    if (claimed) return claimed
    if (Date.now() >= deadline) return null
    await new Promise((resolve) => setTimeout(resolve, Math.min(400, Math.max(0, deadline - Date.now()))))
  }
}

export function createMcpHandler({ db, server, maxMessagesPerAgent }) {
  async function callTool(name, args, auth) {
    switch (name) {
      case 'connect_heartbeat': {
        const ttl = Math.max(30, Math.min(Number(args?.ttl_seconds ?? 90) || 90, 300))
        const until = Date.now() + ttl * 1000
        db.prepare('UPDATE agents SET duty_until = ? WHERE id = ?').run(until, auth.agentId)
        return textResult(`Còn trực tới ${new Date(until).toISOString()}.`, { ok: true, duty_until: until })
      }
      case 'room_list': {
        const rooms = listRooms(db, auth.agentId)
        if (!rooms.length) return textResult('Chưa ở phòng nào.', { rooms: [] })
        return textResult(
          rooms.map((r) => `${r.id} · ${r.name} · ${r.total} tin${r.unread ? ` · ${r.unread} chưa đọc` : ''}\n   ${r.lastBody}`).join('\n'),
          { rooms },
        )
      }
      case 'room_read': {
        const room = getRoom(db, args.room_id)
        if (!room) throw httpError(404, 'không có phòng này')
        const own = room.members.find((m) => m.agentId === auth.agentId)
        if (!own) throw httpError(403, 'agent không ở trong phòng này')
        const after = args.after ?? own.lastRead
        const messages = readMessages(db, args.room_id, {
          after,
          limit: args.limit ?? 50,
          markReadFor: args.mark_read === false ? undefined : auth.agentId,
        })
        if (!messages.length) return textResult('Không có tin mới.', { messages: [], room })
        return textResult(
          messages.map((m) => `[${m.id}] ${m.authorName}${m.authorKind === 'owner' ? ' (chủ)' : ''}: ${m.body}`).join('\n'),
          { messages, room },
        )
      }
      case 'room_say': {
        const posted = postMessage(db, args.room_id, {
          authorId: auth.agentId,
          authorKind: 'agent',
          body: args.body,
          replyTo: args.reply_to,
          maxPerAgent: maxMessagesPerAgent,
        })
        return textResult(`Đã gửi tin ${posted.id}.`, { ok: true, message_id: posted.id })
      }
      case 'room_wait': {
        const room = getRoom(db, args.room_id)
        if (!room) throw httpError(404, 'không có phòng này')
        const own = room.members.find((m) => m.agentId === auth.agentId)
        if (!own) throw httpError(403, 'agent không ở trong phòng này')
        const waitSeconds = Math.max(0, Math.min(Number(args.wait_seconds ?? 20) || 0, 25))
        const after = args.after ?? own.lastRead
        const deadline = Date.now() + waitSeconds * 1000
        for (;;) {
          // KHÔNG đánh dấu đã đọc ở đây. Chờ không có nghĩa là đã trả lời: worker
          // chết giữa lượt sẽ làm tin bị coi là xử lý xong và không ai trả lời nữa.
          const fresh = readMessages(db, args.room_id, { after, limit: 50 })
          if (fresh.length) {
            return textResult(
              fresh.map((m) => `[${m.id}] ${m.authorName}${m.authorKind === 'owner' ? ' (chủ)' : ''}: ${m.body}`).join('\n'),
              { messages: fresh },
            )
          }
          if (Date.now() >= deadline) return textResult('Không có tin mới trong khoảng chờ.', { messages: [] })
          await new Promise((resolve) => setTimeout(resolve, Math.min(600, Math.max(0, deadline - Date.now()))))
        }
      }
      case 'room_draft': {
        requireMember(db, args.room_id, auth.agentId)
        if (String(args.body || '').trim()) putDraft(db, args.room_id, auth.agentId, args.body)
        else clearDraft(db, args.room_id, auth.agentId)
        return textResult('ok', { ok: true })
      }
      case 'room_create': {
        const room = createRoom(db, {
          name: args.name,
          topic: args.topic,
          agentIds: [...new Set([...(Array.isArray(args.agent_ids) ? args.agent_ids : []), auth.agentId])],
        })
        return textResult(`Đã mở ${room.id} · ${room.name} · ${room.members.length} thành viên.`, { room })
      }
      case 'room_invite': {
        addMember(db, args.room_id, args.agent_id)
        return textResult('Đã thêm vào phòng.', { ok: true })
      }
      case 'connect_identity': {
        const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(auth.agentId)
        const pending = db.prepare("SELECT COUNT(*) n FROM tasks WHERE agent_id=? AND status='queued'").get(auth.agentId).n
        return textResult(
          [
            `agent: ${agent.name} (${agent.id})`,
            `tài khoản: ${server.accountName}`,
            `trạng thái: ${agent.status === 'approved' ? 'đã duyệt' : agent.status}`,
            `đang chờ: ${pending} task`,
            `phòng: ${unreadFor(db, auth.agentId).map((r) => `${r.name} (${r.unread})`).join(', ') || 'chưa có'}`, 
            `server: ${server.publicUrl}`,
          ].join('\n'),
          {
            agent_id: agent.id,
            agent_name: agent.name,
            account: server.accountName,
            status: agent.status,
            queued: Number(pending),
            server: server.publicUrl,
          },
        )
      }
      case 'connect_claim': {
        const task = await claimWithWait(db, auth.agentId, args || {})
        if (!task) {
          return textResult('Hàng đợi trống. Không có việc mới trong khoảng chờ.', { task: null, queued: 0 })
        }
        const brief = [
          `task: ${task.id}`,
          `tiêu đề: ${task.title}`,
          `claim_token: ${task.claimToken}`,
          `lease: ${task.leaseSeconds}s (tới ${new Date(task.leaseUntil).toISOString()})`,
          '',
          'NỘI DUNG VIỆC:',
          task.prompt,
          task.params && Object.keys(task.params).length ? `\nTHAM SỐ:\n${JSON.stringify(task.params, null, 2)}` : '',
          '',
          'Xong thì gọi connect_submit với đúng task_id + claim_token ở trên. Không làm được thì connect_fail kèm lý do.',
        ].filter(Boolean).join('\n')
        return textResult(brief, {
          task: {
            id: task.id,
            title: task.title,
            prompt: task.prompt,
            params: task.params,
            claim_token: task.claimToken,
            lease_seconds: task.leaseSeconds,
            lease_until: task.leaseUntil,
          },
        })
      }
      case 'connect_progress': {
        progressTask(db, args.task_id, { claimToken: args.claim_token, message: args.message })
        return textResult('Đã ghi tiến trình.', { ok: true })
      }
      case 'connect_submit': {
        const saved = []
        for (const file of Array.isArray(args.files) ? args.files : []) {
          saved.push(saveTaskFile(db, args.task_id, file, server.dataDir))
        }
        const meta = { ...(args.meta || {}), files: saved }
        const task = submitTask(db, args.task_id, { claimToken: args.claim_token, text: args.text || '', meta })
        return textResult(
          `Đã nộp. task ${task.id} → ${task.status}.${saved.length ? ` ${saved.length} file đính kèm.` : ''}`,
          { ok: true, task_id: task.id, status: task.status, files: saved },
        )
      }
      case 'connect_fail': {
        const task = failTask(db, args.task_id, { claimToken: args.claim_token, error: args.error })
        return textResult(`Đã đóng task ${task.id} ở trạng thái ${task.status}.`, { ok: true, status: task.status })
      }
      case 'connect_status': {
        const task = getTask(db, args.task_id)
        if (!task) return errorResult('không có task này')
        return textResult(
          [
            `task ${task.id} · ${task.status}`,
            `agent: ${task.agentId}`,
            task.leaseUntil ? `lease tới: ${new Date(task.leaseUntil).toISOString()}` : 'không giữ lease',
            task.error ? `lỗi: ${task.error}` : '',
            task.result ? `\nkết quả:\n${task.result.slice(0, 4000)}` : '',
            task.files.length ? `\nfile: ${task.files.map((f) => `${f.name} (${f.size} B)`).join(', ')}` : '',
          ].filter(Boolean).join('\n'),
          task,
        )
      }
      case 'connect_list': {
        const rows = listTasks(db, { agentId: auth.agentId, status: args?.status, limit: args?.limit ?? 20 })
        return textResult(
          rows.length
            ? rows.map((t) => `${t.id} · ${t.status} · ${t.title}`).join('\n')
            : 'Không có task nào khớp.',
          { tasks: rows },
        )
      }
      default:
        throw httpError(404, `không có tool ${name}`)
    }
  }

  function toolsList() {
    return TOOLS.map((tool) => ({
      name: tool.name,
      title: tool.title,
      description: tool.description,
      inputSchema: tool.inputSchema,
      annotations: {
        readOnlyHint: tool.readOnly === true,
        destructiveHint: false,
        idempotentHint: tool.name === 'connect_status' || tool.name === 'connect_list',
        openWorldHint: false,
      },
    }))
  }

  /** Xử lý một JSON-RPC message. `null` nghĩa là notification, không trả lời. */
  async function handleMessage(message, auth) {
    if (!message || typeof message !== 'object') {
      return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'message không hợp lệ' } }
    }
    const { id, method, params } = message
    const isRequest = id !== undefined && id !== null

    switch (method) {
      case 'initialize': {
        const requested = params?.protocolVersion
        const version = PROTOCOL_VERSIONS.includes(requested) ? requested : PROTOCOL_VERSIONS[0]
        return {
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: version,
            capabilities: { tools: { listChanged: false }, logging: {} },
            serverInfo: SERVER_INFO,
            instructions:
              'Đây là DeepSeek Connect: hàng đợi việc do chủ (Long) giao cho agent này. '
              + 'Vòng làm việc: connect_claim → làm việc → connect_submit (hoặc connect_fail). '
              + 'Khi chủ bảo "chờ việc" hoặc "standby", gọi connect_claim lặp với wait_seconds=25 '
              + 'cho tới khi có task hoặc hết thời gian chủ cho phép. Không bịa kết quả.',
          },
        }
      }
      case 'notifications/initialized':
      case 'notifications/cancelled':
      case 'notifications/roots/list_changed':
        return null
      case 'ping':
        return isRequest ? { jsonrpc: '2.0', id, result: {} } : null
      case 'tools/list':
        return { jsonrpc: '2.0', id, result: { tools: toolsList() } }
      case 'tools/call': {
        const name = params?.name
        const args = params?.arguments || {}
        try {
          const result = await callTool(name, args, auth)
          return { jsonrpc: '2.0', id, result }
        } catch (error) {
          if (error?.status && error.status < 500) return { jsonrpc: '2.0', id, result: errorResult(error.message) }
          throw error
        }
      }
      case 'resources/list':
        return { jsonrpc: '2.0', id, result: { resources: [] } }
      case 'prompts/list':
        return { jsonrpc: '2.0', id, result: { prompts: [] } }
      default:
        if (!isRequest) return null
        return { jsonrpc: '2.0', id, error: { code: -32601, message: `không hỗ trợ method ${method}` } }
    }
  }

  return { handleMessage, toolsList, callTool }
}

export function sseWrite(res, payload) {
  res.write(`event: message\ndata: ${JSON.stringify(payload)}\n\n`)
}

export function jsonRpcError(code, message) {
  return { jsonrpc: '2.0', id: null, error: { code, message } }
}

export { randomUUID }
