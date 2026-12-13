/**
 * DeepSeek Connect — plugin Host cho DeepSeek Harness.
 *
 * Cắm hàng đợi việc vào ngay trong phiên chat: agent tự nhận việc, báo tiến
 * trình, nộp kết quả, không cần mở tiến trình riêng và không cần dán MCP URL.
 *
 * Thiết kế:
 *   - KHÔNG tự bật vòng lặp ngầm. Nhận việc là hành động của model, qua tool
 *     `connect_claim`, để chủ kiểm soát được và không biến phiên chat thành
 *     tiến trình chạy mãi.
 *   - Token đọc từ Config, cũng đọc được từ biến môi trường `DSC_TOKEN` để
 *     không phải dán token vào file patch.
 *   - Không thêm event mới vào session log: chỉ dùng tool result, đúng
 *     `references/practices.md` của DSH.
 */

export const name = 'dsh-connect'
export const inject = ['tools', 'systemPrompt']

const DEFAULTS = {
  url: 'http://127.0.0.1:8788',
  token: '',
  waitSeconds: 20,
  leaseSeconds: 900,
}

/**
 * Plugin chạy được cả khi chưa cấu hình token (chỉ báo lỗi khi gọi tool),
 * nhưng có `doctor()` riêng để kiểm tay.
 */
export function resolveConfig(config = {}) {
  const url = String(config.url || process.env.DSC_URL || DEFAULTS.url).replace(/\/+$/, '')
  const token = String(config.token || process.env.DSC_TOKEN || '').trim()
  const waitSeconds = Math.max(0, Math.min(Number(config.waitSeconds ?? DEFAULTS.waitSeconds), 25))
  const leaseSeconds = Math.max(60, Math.min(Number(config.leaseSeconds ?? DEFAULTS.leaseSeconds), 3600))
  return { url, token, waitSeconds, leaseSeconds }
}

async function rpc(cfg, method, params, signal) {
  if (!cfg.token) {
    throw new Error('chưa có token DeepSeek Connect: đặt config.token trong cordis.patch.yml hoặc biến môi trường DSC_TOKEN')
  }
  const res = await fetch(`${cfg.url}/mcp`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${cfg.token}`,
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    signal,
  })
  if (res.status === 401) throw new Error('DeepSeek Connect từ chối token (401)')
  if (res.status === 403) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || 'agent chưa được chủ duyệt trong console')
  }
  const raw = await res.text()
  let body
  try { body = JSON.parse(raw) } catch { throw new Error(`server trả dữ liệu lạ: ${raw.slice(0, 200)}`) }
  if (body.error) throw new Error(body.error.message || 'lỗi JSON-RPC')
  return body.result
}

async function callTool(cfg, tool, args, signal) {
  const result = await rpc(cfg, 'tools/call', { name: tool, arguments: args || {} }, signal)
  if (result?.isError) throw new Error(String(result.content?.[0]?.text || 'tool lỗi').replace(/^Lỗi:\s*/, ''))
  return result?.structuredContent ?? {}
}

const text = (value) => [{ type: 'text', text: String(value) }]

/** Bọc lỗi mạng thành câu người đọc hiểu, không lộ token. */
async function guard(work) {
  try {
    return await work()
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    const message = error instanceof Error ? error.message : String(error)
    throw new Error(`${message} — kiểm DeepSeek Connect có đang chạy không (node tools/dsh-connect/bin/dsh-connect.mjs serve)`)
  }
}

export function apply(ctx, config = {}) {
  const cfg = resolveConfig(config)

  ctx.tools.register({
    name: 'connect_identity',
    description:
      'Xem phiên này đang là agent nào trong DeepSeek Connect, đã được chủ duyệt chưa, và đang có bao nhiêu việc chờ. '
      + 'Gọi trước khi nhận việc khi chưa chắc cấu hình đã đúng.',
    parameters: {},
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => text(JSON.stringify(value, null, 2)),
    },
    async execute(_args, exec) {
      return guard(() => callTool(cfg, 'connect_identity', {}, exec.signal))
    },
  })

  ctx.tools.register({
    name: 'connect_claim',
    description:
      'Nhận việc kế tiếp trong hàng đợi của agent này. Giữ nguyên claim_token trả về để báo tiến trình và nộp kết quả. '
      + `Hàng đợi trống thì chờ tới ${cfg.waitSeconds} giây rồi trả về không có việc, đó không phải lỗi.`,
    parameters: {
      worker_id: {
        type: 'string',
        description: 'Nhãn tiến trình/session; giữ nguyên trong cả phiên để server biết ai đang giữ việc.',
      },
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => {
        if (!value?.task) return text('Hàng đợi trống: chưa có việc mới.')
        const task = value.task
        return text([
          `task: ${task.id}`,
          `tiêu đề: ${task.title}`,
          `claim_token: ${task.claim_token}`,
          `giữ tới: ${new Date(task.lease_until).toISOString()}`,
          '',
          'NỘI DUNG VIỆC:',
          task.prompt,
          task.params && Object.keys(task.params).length ? `\nTHAM SỐ:\n${JSON.stringify(task.params, null, 2)}` : '',
          '',
          'Làm xong thì gọi connect_submit với task_id + claim_token ở trên; không làm được thì connect_fail kèm lý do.',
        ].filter(Boolean).join('\n'))
      },
    },
    async execute(args, exec) {
      return guard(() => callTool(cfg, 'connect_claim', {
        worker_id: args.worker_id || `dsh-${String(exec.sessionId ?? '').slice(0, 12) || 'session'}`,
        lease_seconds: cfg.leaseSeconds,
        wait_seconds: cfg.waitSeconds,
      }, exec.signal))
    },
  })

  ctx.tools.register({
    name: 'connect_progress',
    description: 'Ghi một dòng tiến trình vào nhật ký việc đang làm để chủ theo dõi; mỗi lần gọi tự gia hạn thêm 60 giây.',
    parameters: {
      task_id: { type: 'string', required: true },
      claim_token: { type: 'string', required: true },
      message: { type: 'string', required: true, description: 'Một dòng ngắn, ví dụ "đang render cảnh 3/8".' },
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: () => text('Đã ghi tiến trình.'),
    },
    async execute(args, exec) {
      return guard(() => callTool(cfg, 'connect_progress', args, exec.signal))
    },
  })

  ctx.tools.register({
    name: 'connect_submit',
    description:
      'Nộp kết quả cuối cho việc đang làm. Kèm được file kết quả dưới dạng base64 (tối đa 32 MB mỗi file, 12 file). '
      + 'Nộp xong việc đóng lại, không sửa được nữa.',
    parameters: {
      task_id: { type: 'string', required: true },
      claim_token: { type: 'string', required: true },
      text: { type: 'string', description: 'Nội dung trả lời cho chủ, markdown được.' },
      files: {
        type: 'array',
        description: 'File kết quả. Đọc file bằng công cụ đọc file rồi mã hoá base64.',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            name: { type: 'string', required: true },
            mime: { type: 'string' },
            data_base64: { type: 'string', required: true },
          },
        },
      },
      meta: { type: 'object', additionalProperties: true, description: 'Số đo kỹ thuật tuỳ ý.' },
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => text(`Đã nộp. Trạng thái: ${value?.status || '?'}${value?.files?.length ? ` · ${value.files.length} file` : ''}`),
    },
    async execute(args, exec) {
      return guard(() => callTool(cfg, 'connect_submit', args, exec.signal))
    },
  })

  ctx.tools.register({
    name: 'connect_fail',
    description: 'Đóng việc đang làm với trạng thái thất bại và lý do cụ thể. Dùng khi không hoàn thành được; không bịa kết quả.',
    parameters: {
      task_id: { type: 'string', required: true },
      claim_token: { type: 'string', required: true },
      error: { type: 'string', required: true },
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: () => text('Đã đóng việc ở trạng thái thất bại.'),
    },
    async execute(args, exec) {
      return guard(() => callTool(cfg, 'connect_fail', args, exec.signal))
    },
  })

  ctx.tools.register({
    name: 'connect_status',
    description: 'Đọc lại một việc: trạng thái, thời hạn giữ, kết quả, file. Dùng để đối soát khi nghi lần nộp trước chưa tới nơi.',
    parameters: {
      task_id: { type: 'string', required: true },
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => text(JSON.stringify(value, null, 2)),
    },
    async execute(args, exec) {
      return guard(() => callTool(cfg, 'connect_status', args, exec.signal))
    },
  })

  // ---- phòng chat: cùng hàng đợi MCP, thêm 4 tool để agent nói chuyện với nhau
  ctx.tools.register({
    name: 'room_list',
    description: 'Các phòng chat mà phiên này là thành viên, kèm số tin chưa đọc. Gọi đầu phiên khi chủ nhắc tới nhóm hoặc phòng.',
    parameters: {},
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => {
        const rooms = value?.rooms || []
        if (!rooms.length) return text('Chưa ở phòng nào.')
        return text(rooms.map((r) => `${r.id} · ${r.name} · ${r.total} tin${r.unread ? ` · ${r.unread} chưa đọc` : ''}`).join('\n'))
      },
    },
    async execute(_args, exec) {
      return guard(() => callTool(cfg, 'room_list', {}, exec.signal))
    },
  })

  ctx.tools.register({
    name: 'room_read',
    description: 'Đọc tin trong phòng, từ mốc after. Đọc xong tự đánh dấu đã xem nên lần sau không lặp lại tin cũ.',
    parameters: {
      room_id: { type: 'string', required: true },
      after: { type: 'integer', description: 'Chỉ lấy tin có id lớn hơn số này. Bỏ trống là lấy từ con trỏ của chính phiên.' },
      limit: { type: 'integer', description: 'Mặc định 50.' },
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => {
        const messages = value?.messages || []
        if (!messages.length) return text('Không có tin mới.')
        return text(messages.map((m) => `[${m.id}] ${m.authorName}${m.authorKind === 'owner' ? ' (chủ)' : ''}: ${m.body}`).join('\n'))
      },
    },
    async execute(args, exec) {
      return guard(() => callTool(cfg, 'room_read', args, exec.signal))
    },
  })

  ctx.tools.register({
    name: 'room_say',
    description: 'Nói một tin vào phòng. Không gửi được khi chính mình là người gửi cuối, và có trần tin mỗi agent giữa hai lần chủ nói.',
    parameters: {
      room_id: { type: 'string', required: true },
      body: { type: 'string', required: true, description: 'Nội dung tin, tối đa 8000 ký tự.' },
      reply_to: { type: 'integer', description: 'Id tin đang trả lời.' },
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => text(`Đã gửi tin ${value?.message_id ?? '?'}.`),
    },
    async execute(args, exec) {
      return guard(() => callTool(cfg, 'room_say', args, exec.signal))
    },
  })

  ctx.tools.register({
    name: 'room_wait',
    description: 'Chờ tối đa wait_seconds để có tin mới từ người khác trong phòng. Hết giờ mà không có thì trả về rỗng, không phải lỗi.',
    parameters: {
      room_id: { type: 'string', required: true },
      wait_seconds: { type: 'integer', description: 'Mặc định 20, tối đa 25.' },
      after: { type: 'integer', description: 'Mốc tin đã thấy.' },
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => {
        const messages = value?.messages || []
        if (!messages.length) return text('Không có tin mới trong khoảng chờ.')
        return text(messages.map((m) => `[${m.id}] ${m.authorName}${m.authorKind === 'owner' ? ' (chủ)' : ''}: ${m.body}`).join('\n'))
      },
    },
    async execute(args, exec) {
      return guard(() => callTool(cfg, 'room_wait', args, exec.signal))
    },
  })

  ctx.systemPrompt.section({
    name: 'tool:dsh-connect',
    order: ctx.systemPrompt.getSectionOrder?.('TOOL_GENERAL') ?? 0,
    text: 'DeepSeek Connect có hai mặt: hàng đợi việc và phòng chat. '
      + 'Khi chủ bảo chờ việc, gọi connect_claim lặp lại; mỗi việc nhận được phải kết thúc bằng '
      + 'connect_submit hoặc connect_fail, không bỏ lửng. '
      + 'Khi chủ nhắc tới nhóm hoặc phòng, gọi room_list rồi room_read; muốn nói thì room_say, '
      + 'chờ người khác thì room_wait. Đừng tự nói liền nhiều tin: phòng là hội thoại, không phải bảng tin.',
  })
}
