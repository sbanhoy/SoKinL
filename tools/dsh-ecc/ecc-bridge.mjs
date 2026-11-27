/**
 * ecc-bridge.mjs — plugin Cordis cục bộ nối seam `tools/pre-execute` của DSH với 2 hook ECC.
 *
 * Cùng dạng export với canary P41 (`name`/`inject`/`apply`), nạp qua `ecc.patch.yml`
 * bằng `- insert:` (xem docs/research/dsh-ecc-hooks-0.2.2.md §Khối insert).
 *
 * Hợp đồng: `.agents/tasks/p43-dsh-ecc-bridge-2711.md`.
 * - deny  → `{kind:'deny', reason:'[ECC <hook>] <reason>'}` (không gọi next()).
 * - allow → `next()`.
 * - Mọi lỗi của cầu = fail-open: gọi `next()`, không ném lỗi ra DSH.
 * - `deny` hoặc có `loi` → nối 1 dòng JSON vào `<cwd>/.agents/state/dsh-ecc.jsonl`
 *   (`<cwd>` = thư mục làm việc của tiến trình DSH, tức gốc workspace khi chạy task).
 *
 * KHÔNG bật ở task này; `smoke.sh` mới là bước bật thử.
 * Không mạng, không điều khiển dịch vụ, không xoá file, không đọc khoá.
 */
import { appendFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

import { decide } from './map.mjs'

export const name = 'dsh-ecc-bridge'
export const inject = []

const MAX_TEXT = 200
const LOG_PATH = join('.agents', 'state', 'dsh-ecc.jsonl')

const cut = v => String(v ?? '').slice(0, MAX_TEXT)

/** Nối 1 dòng JSON vào sổ; lỗi ghi sổ không được làm chết run. */
function logDecision(row) {
  try {
    const dir = join(process.cwd(), '.agents', 'state')
    mkdirSync(dir, { recursive: true })
    appendFileSync(join(dir, 'dsh-ecc.jsonl'), `${JSON.stringify(row)}\n`)
  } catch {
    /* fail-open: sổ log hỏng không chặn tool */
  }
}

export function apply(ctx) {
  if (typeof ctx?.on !== 'function') return

  ctx.on('tools/pre-execute', async (exec, next) => {
    let quyetDinh
    try {
      quyetDinh = decide(exec)
    } catch (err) {
      // map.mjs ném lỗi bất ngờ: fail-open, vẫn để lại dấu vết
      quyetDinh = { kind: 'allow', hook: null, loi: `map-loi: ${cut(err?.message)}` }
    }

    try {
      if (quyetDinh.kind === 'deny') {
        logDecision({
          at: new Date().toISOString(),
          tool: cut(exec?.name),
          hook: quyetDinh.hook,
          kind: 'deny',
          reason: cut(quyetDinh.reason),
        })
        return { kind: 'deny', reason: `[ECC ${quyetDinh.hook}] ${cut(quyetDinh.reason)}` }
      }
      if (quyetDinh.loi) {
        logDecision({
          at: new Date().toISOString(),
          tool: cut(exec?.name),
          hook: quyetDinh.hook,
          kind: 'allow',
          loi: cut(quyetDinh.loi),
        })
      }
    } catch {
      /* fail-open */
    }

    return typeof next === 'function' ? next() : { kind: 'allow' }
  })
}

export { LOG_PATH }
