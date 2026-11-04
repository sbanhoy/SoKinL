# Task 4: `/api/sync` — push idempotent + pull theo cursor

**Repo:** `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`

Đây là chỗ dễ mất dữ liệu nhất. Ba luật không được vi phạm: op trùng không áp hai lần, `at` lấy từ
server (không tin đồng hồ client), client luôn nhận được event mới hơn cursor của nó.

**Files:**
- Create: `worker/src/sync.ts`, `worker/test/sync.test.ts`, `worker/migrations/0002_events_op_id.sql`
- Modify: `worker/src/index.ts` (gắn `POST /api/sync`, bảo vệ bằng `requireAuth`), `worker/src/db.ts` (helpers)

**Migration bắt buộc:** `worker/migrations/0002_events_op_id.sql`

```sql
ALTER TABLE events ADD COLUMN op_id TEXT;
```

Vì sao: client cần biết event nào là của chính nó để hạ `fieldTs` về đúng số server cấp (xem Task 6).
Không có cột này thì sau lần sửa local đầu tiên, event của thiết bị khác sẽ không bao giờ ghi đè được
nữa (miền thời gian client và server khác nhau).

**Interfaces (exact):**

```ts
export interface SyncRequest { cursor: number; ops: Op[] }
export interface SyncEvent { id: number; taskId: string; patch: TaskPatch; at: number; opId: string | null }
export interface SyncResponse { cursor: number; events: SyncEvent[]; reset?: true }

export function rowToTask(row: TaskRow): Task;
export function taskToRow(t: Task): TaskRow;
export async function nextAt(db: D1Database): Promise<number>;  // UPDATE counter SET v = v + 1 RETURNING v
export async function handleSync(req: Request, env: Env): Promise<Response>;
```

Hành vi:
- Không cookie hợp lệ → 401 `{error:"unauthorized"}`.
- `ops.length > 200` → 413 `{error:"too_many_ops"}`.
- Với mỗi op, theo đúng thứ tự trong mảng:
  1. Nếu `op_id` đã có trong `ops_seen` → bỏ qua hoàn toàn (không tạo event, không đổi task).
  2. `at = await nextAt(db)`.
  3. Đọc task hiện tại theo `task_id` (có thể null).
  4. `next = applyOp(current, op, at)` từ `../../shared/merge`.
  5. Trong **một** `db.batch([...])`: `INSERT OR REPLACE INTO tasks (...)`, `INSERT INTO events (task_id, patch, at, op_id)`,
     `INSERT INTO ops_seen (op_id, at)`.
- Sau khi áp hết op: `SELECT id, task_id, patch, at, op_id FROM events WHERE id > ? ORDER BY id LIMIT 500`.
  Mỗi dòng trả về thành `{ id, taskId, patch: JSON.parse(patch), at, opId: op_id ?? null }`.
  `cursor` trả về = `events.length ? max(id) : cursor` (không đổi khi không có event mới).
- Nếu `cursor > 0` và `cursor < (SELECT MIN(id) FROM events WHERE id IS NOT NULL)` → trả `{ reset: true, cursor: 0, events: [] }`
  (client phải pull lại từ đầu). Nếu bảng `events` rỗng thì không reset.
- Dọn log: sau khi ghi, xoá `events` cũ hơn dòng thứ 20.000:
  `DELETE FROM events WHERE id <= (SELECT id FROM events ORDER BY id DESC LIMIT 1 OFFSET 20000)` (bọc `IF EXISTS`/bỏ qua khi bảng nhỏ).

**Tests (`worker/test/sync.test.ts`) — đúng các case này:**
1. push 1 op tạo task → `events` có đúng 1 dòng, `cursor` = id dòng đó, response 200.
2. push **cùng `op_id` hai lần** → `events` vẫn 1 dòng, `tasks` vẫn 1 dòng (idempotent).
3. push 2 op khác field trên cùng task (`title` rồi `done`) → task có cả hai.
4. pull với `cursor = 0` → trả đủ event theo `id` tăng dần.
5. pull với `cursor = max(id)` → `events` rỗng, `cursor` giữ nguyên.
6. client cũ: xoá hết `events` rồi push 1 event mới, gọi với `cursor = 1` trong khi `MIN(id) > 1` → `reset: true`.
7. 201 op trong một request → 413 `too_many_ops`.
8. không cookie → 401.
9. `at` do server cấp: push op có `ts` rất lớn (năm 2100) → `at` trong event vẫn là số counter nhỏ,
   và op sau (ts bình thường) vẫn thắng field nếu nó được áp sau.
10. event trả về có `opId` đúng bằng `op_id` của op vừa push (và `null` cho event không rõ nguồn).

**Lưu ý:**
- `field_ts` lưu JSON `Record<string, number>`; đọc/ghi phải `JSON.parse`/`JSON.stringify`, và
  `rowToTask` phải chịu được `field_ts` rỗng/hỏng (fallback `{}`).
- `done`/`deleted`/`priority` trong D1 là INTEGER: convert sang boolean/union đúng kiểu `Task`.
- Không dùng `op.ts` cho bất cứ quyết định nào trên server. `op.ts` chỉ được lưu kèm nếu cần debug.
- Mọi query dùng `.bind()`, không nội suy chuỗi.

**Steps:** viết test trước (fail), implement, `npm test` tới khi tất cả pass, commit
`feat(worker): idempotent sync with server-issued sequence`.

**Báo cáo:** ghi vào `docs/superpowers/plans/briefs/task-4-report.md`. Trả lời cuối: status, commit hash,
1 dòng test summary, lo ngại.
