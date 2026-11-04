# Task 6: Sync engine phía web (outbox → server → events)

**Repo:** `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`

Engine này là thứ duy nhất được nói chuyện với server. Ba luật: áp event xong mới lưu cursor,
op chỉ rời outbox khi server đã nhận, và gọi song song không được gửi trùng.

**Files:**
- Create: `src/lib/sync.ts`, `src/lib/sync.test.ts`
- Modify: `src/App.tsx` (khởi động engine, mọi thay đổi đi qua `enqueue` + `engine.shot()`)

**Interfaces (exact):**

```ts
export type SyncStatus = "idle" | "syncing" | "offline" | "error" | "auth";

export interface SyncDeps {
  fetchFn?: typeof fetch;
  d: TodoDb;                 // từ src/lib/db
  deviceId: string;
  onApplied?: (n: number) => void;
  intervalMs?: number;       // mặc định 15_000
}

export interface SyncEngine {
  start(): void;
  stop(): void;
  shot(): Promise<void>;
  status(): SyncStatus;
  pending(): Promise<number>;   // số op còn trong outbox
}

export function createSyncEngine(deps: SyncDeps): SyncEngine;
```

Hành vi `shot()`:
1. Nếu đang có một `shot()` chạy (`inFlight`) → return ngay, không gửi thêm.
2. Đọc `cursor = Number(await getMeta("cursor")) || 0`; `rows = await takeOutbox(200)`.
3. `POST /api/sync` với `{ cursor, ops: rows.map(r => r.op) }`, `credentials: "include"`.
4. 401 → `status = "auth"`, dừng interval, giữ nguyên outbox.
5. Mạng lỗi / abort / 5xx → `status = "offline"` (mạng) hoặc `"error"`, **không** xoá outbox.
6. 200 + `reset: true` → `d.tasks.clear()`, `setMeta("cursor","0")`, rồi gọi lại `shot()` một lần để pull.
7. 200 thường → áp từng event theo thứ tự. Với mỗi event: đọc task local; nếu `event.opId` nằm trong
   tập opId vừa push (event là bản ghi của chính máy này) thì **xoá `fieldTs` của đúng các field có trong
   `event.patch`** trước khi áp, rồi mới `applyOp(local, {opId: event.opId ?? `ev-${id}`, taskId, patch, ts: at, deviceId: "server"}, at)`.
   Lý do: lúc optimistic, máy này đã đóng dấu `Date.now()` (miền mili giây) trong khi server cấp số nhỏ;
   không hạ dấu về số của server thì mọi event sau đó sẽ bị coi là "cũ" và không bao giờ ghi đè được.
   Ghi lại vào `tasks`. **Sau khi** ghi hết event mới `setMeta("cursor", String(res.cursor))`.
8. Sau đó `dropOps(rows.map(r => r.op.opId))`. Nếu còn ≥1 op trong outbox → `shot()` lại (tối đa 5 vòng).
9. `onApplied(events.length)`.

`start()`: gắn `online`, `visibilitychange`, interval `intervalMs` (chỉ chạy khi `document.visibilityState === "visible"`),
và gọi `shot()` ngay một lần. `stop()`: gỡ hết listener + clear interval.

**Tests (`src/lib/sync.test.ts`, dùng `new TodoDb(uniqueName)` và `fetchFn` giả):**
1. `shot()` gửi đúng `cursor` đã lưu và đúng ops trong outbox.
2. **events được áp và ghi vào db trước khi cursor được lưu** (spy thứ tự: gọi `db.tasks.put` xảy ra trước `setMeta("cursor")`).
3. fetch reject (mạng lỗi) → op vẫn còn trong outbox, `status() === "offline"`.
4. response `{reset:true, cursor:0, events:[]}` → `tasks` bị xoá sạch, cursor về "0", có thêm 1 request pull.
5. gọi `shot()` hai lần liên tiếp khi request đầu chưa xong → chỉ 1 request được gửi (đếm qua fetch giả).
6. response 401 → `status() === "auth"` và outbox giữ nguyên.
7. **rebase sau ack**: task có `fieldTs.title = Date.now()` do sửa local; server trả event `{opId: <của máy này>, patch:{title:"X"}, at: 5}`
   → sau `shot()`, `fieldTs.title === 5` (không còn là mili giây), và một event đến sau với `at: 6`, patch `{title:"Y"}`
   phải áp được → title thành `"Y"`. Đây là test chống mất đồng bộ về sau.

**App wiring:**
- `deviceId`: đọc `localStorage["react-todo.device"]`, chưa có thì `createId()` và lưu.
- Mọi thao tác thêm/xong/sửa/xoá: tạo `Op` (`{opId: createId(), taskId, patch, ts: Date.now(), deviceId}`),
  `applyOp` ngay vào state để UI phản hồi tức thì, `enqueue(op)`, ghi task xuống db, rồi `engine.shot()`
  (debounce 300ms, gộp nhiều thao tác liên tiếp).
- Hiện `status` ở một chip nhỏ (chỉ khi `auth` thì hiện banner mời đăng nhập lại).

**Lưu ý:**
- Không dùng thư viện sync nào. Không thêm dependency.
- `shot()` không được ném lỗi ra ngoài (nuốt lỗi và set status), vì nó chạy từ listener.
- Test phải chạy được không cần server thật.

**Steps:** test trước (fail), implement, `npm test` xanh, `npm run build` xanh, commit
`feat(web): outbox sync engine`.

**Báo cáo:** ghi vào `docs/superpowers/plans/briefs/task-6-report.md`. Trả lời cuối: status, commit hash,
1 dòng test summary, lo ngại.
