# Task 4 report — `/api/sync`: push idempotent + pull theo cursor

**Status:** done, đã sửa theo review (CHANGES_REQUESTED). **Commit:** `23e5838` on `main`
(không push, không branch). Commit gốc của task: `686e5ed`.
**Repo:** `react-todo/worker`. Không sửa `shared/`.

## What changed

| File | Change |
|---|---|
| `worker/src/sync.ts` | New. Merge từng field **trong SQL** (`handleSync`), retry idempotent, prune event + `ops_seen`. |
| `worker/test/sync.test.ts` | New. 19 test: 10 case brief + chồng request, retry race, op thiếu `ts`, prune. |
| `worker/migrations/0002_events_op_id.sql` | New. `ALTER TABLE events ADD COLUMN op_id TEXT;`. |
| `worker/src/index.ts` | `route("POST", "/api/sync", handleSync)`; `sessionCookie(req, token)`; logout truyền `req`. |
| `worker/src/auth.ts` | `Secure` trừ host `localhost`/`127.0.0.1`; `cookieHeader(token, req, maxAgeSec)`, `isSecureRequest`. |
| `worker/test/auth.test.ts` | Test cookie: https, localhost, 127.0.0.1, http host thật. |

## Interface (đúng brief)

```ts
export interface SyncRequest { cursor: number; ops: Op[] }
export interface SyncEvent { id: number; taskId: string; patch: TaskPatch; at: number; opId: string | null }
export interface SyncResponse { cursor: number; events: SyncEvent[]; reset?: true }

export function rowToTask(row: TaskRow): Task;
export function taskToRow(t: Task): TaskRow;
export async function nextAt(db: D1Database): Promise<number>;   // UPDATE counter SET v = v + 1 RETURNING v
export async function handleSync(req: Request, env: Env): Promise<Response>;
```

`Env` không đổi. `rowToTask`/`taskToRow` giữ đúng chữ ký; worker không còn dùng để merge.

## Hành vi

| Điều kiện | Kết quả |
|---|---|
| Không cookie / cookie hỏng / hết hạn | 401 `{error:"unauthorized"}`, không chạm DB |
| `ops.length > 200` | 413 `{error:"too_many_ops"}`, không ghi gì |
| Body thiếu `cursor`/`ops`, cursor âm, op sai kiểu field | 400 `{error:"bad_request"}`, validate toàn bộ ops trước khi ghi |
| `op.ts` thiếu / không phải số | **Chấp nhận**, không dùng cho bất cứ quyết định nào |
| Mỗi op | pre-check `ops_seen` → `at = nextAt` → một `db.batch([...])`: tạo row nếu chưa có, UPDATE từng field có điều kiện, insert event, insert `ops_seen` |
| Pull | `SELECT id, task_id, patch, at, op_id FROM events WHERE id > ? ORDER BY id LIMIT 500` (mọi query `.bind()`) |
| `cursor` trả về | `events.length ? max(id) : cursor` |
| `cursor > 0 && cursor < MIN(id)` và bảng không rỗng | `{reset:true, cursor:0, events:[]}` |
| Prune (chỉ khi request có op) | events: `DELETE FROM events WHERE id <= (SELECT MAX(id) FROM events) - 20000`; `ops_seen`: quá 90 ngày theo watermark |

## Review fixes (round 2)

### 1. CRITICAL — lost update khi hai request chồng nhau

Push cũ đọc row, merge ở JS rồi `INSERT OR REPLACE` cả row: hai request cùng đọc trạng thái cũ thì
request ghi sau xoá field của request trước, và xoá luôn stamp của field đó.

Bây giờ **không đọc task ở JS nữa**. Mỗi op là một batch, đúng thứ tự review yêu cầu:

```sql
INSERT OR IGNORE INTO tasks (id, created_at, updated_at, updated_by, field_ts)
VALUES (?, ?, ?, ?, '{}');

-- một câu cho mỗi key có trong op.patch
UPDATE tasks SET <col> = ?,
  field_ts = json_set(field_ts, '$.<key>', ?),
  updated_at = CASE WHEN updated_at < ? THEN ? ELSE updated_at END,
  updated_by = ?
WHERE id = ? AND COALESCE(json_extract(field_ts, '$.<key>'), 0) <= ?;
```

- `<col>` lấy từ bảng hằng `PATCH_COLUMNS` (`dueDate → due_date`, `doneAt → done_at`, boolean → 0/1),
  `<key>` lấy từ `PATCH_FIELDS`; cả hai là hằng trong code, không nội suy input.
- Điều kiện `<= at` nằm trong SQL nên D1 tuần tự hoá batch: request sau thấy stamp request trước vừa
  ghi và **bỏ qua field đó**, không đè. Field khác vẫn được ghi, nên hai request sửa hai field khác
  nhau đều sống.
- `updated_by`/`updated_at` chỉ đổi trong câu UPDATE của chính field được ghi.

**Test**: `chồng request > hai request sync cùng task, khác field` gọi thẳng `handleSync` hai lần
trong `Promise.all` (hai request thật sự chen nhau), rồi assert title + done + doneAt còn đủ, và
`field_ts.title`/`field_ts.done` khớp đúng `at` của từng op trong `events`. Chạy test này trên code
cũ: **fail** — `expected '' to be 'của A'` (title bị request kia ghi đè bằng rỗng). Trên code mới: pass.

### 2. IMPORTANT — retry trùng op trả 500

`applyOne` bọc `db.batch` trong `try/catch`; nếu batch ném (UNIQUE `ops_seen` do request khác vừa
ghi cùng `op_id`) thì `SELECT 1 FROM ops_seen WHERE op_id = ?`; thấy op → coi như đã áp và trả 200,
không event, không lỗi. Batch của D1 là transaction nên phần đã ghi bị rollback, không có nửa vời.

**Test**: (a) chèn sẵn `ops_seen` rồi push cùng op → 200, `events=0`, `tasks=0`; (b) hai `handleSync`
cùng `op_id` chạy `Promise.all` → cả hai 200, đúng 1 event, 1 task, 1 dòng `ops_seen`. Đã kiểm bằng
instrument tạm thời rằng nhánh `catch` thật sự chạy trong test (b) (1 lần), không chỉ đi qua pre-check.

### 3. IMPORTANT — `Secure` bị bỏ trên mọi http host

`isSecureRequest` giờ trả `false` **chỉ** khi hostname là `localhost` hoặc `127.0.0.1` (mọi port);
mọi host khác luôn có `Secure`, bất kể scheme (proxy TLS terminate hay gặp `http` trong `req.url`).
`HttpOnly` và `SameSite=Lax` luôn có.

**Test**: https → đúng chuỗi có `Secure`; `http://localhost:8787` và `http://127.0.0.1:8787` → không
có `Secure`, vẫn `HttpOnly`/`SameSite=Lax`; `http://todo.example.com` → **có** `Secure`.

### 4. MINOR — không từ chối op thiếu `ts`

`isOp` bỏ kiểm tra `ts` (vẫn bắt buộc `opId`, `taskId`, `deviceId`, patch đúng kiểu). `at` vẫn chỉ
lấy từ `counter`. **Test**: op không có `ts` và op có `ts: "hôm qua"` đều sync 200, task tạo đúng.

### 5. MINOR — prune đúng phạm vi

- Events: chỉ chạy khi request có op (request pull thuần không xoá event của người khác), dùng
  `DELETE FROM events WHERE id <= (SELECT MAX(id) FROM events) - 20000` (bind `20000`). Bảng nhỏ:
  `MAX(id) - 20000` âm → không xoá dòng nào.
- `ops_seen`: dọn theo 90 ngày bằng **watermark** trong `meta` (`ops_seen_watermark = {at, ts}`),
  vì `at` là số thứ tự logic (bắt đầu 0, +1 mỗi op), không phải epoch ms. Nếu so trực tiếp
  `at < Date.now() - 90d` thì lần push đầu tiên sẽ xoá sạch `ops_seen` và phá idempotent. Cách làm:
  lần push đầu ghi watermark `{at: counter hiện tại, ts: now}`; khi `now - ts >= 90 ngày` thì
  `DELETE FROM ops_seen WHERE at < watermark.at` rồi dời watermark lên counter hiện tại.
  Test: đặt watermark `{at:2, ts: 91 ngày trước}`, push op mới → op `at=1` bị dọn, op `at=2` và op
  mới `at=3` còn; push tiếp trong hạn không xoá thêm.

## Tests

`cd react-todo/worker && npm test` → **3 files, 40 tests passed** (3 health + 18 auth + 19 sync),
~1.0s. `npx tsc --noEmit` sạch.

19 test sync gồm đủ 10 case brief (push 1 op; trùng `op_id`; hai op khác field; pull cursor 0; pull
cursor max; reset khi `MIN(id) > cursor`; 201 op → 413; không cookie → 401; `at` server thắng `ts`
năm 2100; `opId` đúng và `null`) cộng: trùng op trong một request, bảng events rỗng không reset,
prune giữ 20.000, pull thuần không prune, `ops_seen` quá 90 ngày, op thiếu `ts`, patch sai kiểu → 400,
chèn sẵn `ops_seen` → 200, và 2 test chồng request ở trên.

Mutation đã chạy (revert sau mỗi lần): bỏ guard `ops_seen` → fail; `at = op.ts` → 5 fail; bỏ nhánh
`reset` → fail; prune `OFFSET 0` → 7 fail; thay per-field UPDATE bằng đọc-rồi-ghi cả row (code cũ) →
test chồng request fail.

## Concerns

1. **Cùng một field, hai request chồng nhau**: field đó lấy giá trị của op có `at` lớn hơn (thứ tự
   server cấp), request còn lại bị bỏ qua. Đây là LWW đúng thiết kế, không còn mất field khác.
2. **Event chứa cả patch của op, kể cả field bị bỏ do concurrency.** Client merge bằng `at` nên vẫn
   hội tụ: event thắng có `at` cao hơn, và nếu client đã qua id của event thắng thì đã áp nó rồi.
   Chưa có test end-to-end cho client (Task 5/6).
3. **Op có patch rỗng** tạo row nhưng không bump `updated_at` (khác `applyOp` cũ bump lên `at`).
   Client hiện không sinh op rỗng; nếu sau này có, cần thêm một câu UPDATE riêng.
4. **Prune vẫn có thể cắt event mà client đang tụt lại hơn 20.000 dòng**: lần pull kế tiếp thấy
   `MIN(id) > cursor` → `reset: true` và pull lại từ đầu (40 request cho 20k event). Không mất dữ liệu.
5. **`ops_seen` chỉ giữ 90 ngày**: một op retry sau 90 ngày sẽ được áp lại (đúng tradeoff của review).
   Nếu counter bị reset về 0 (không xảy ra trong vận hành), watermark cũ có `at` cao hơn counter nên
   lần dọn kế tiếp sẽ xoá sạch `ops_seen`; chỉ ảnh hưởng idempotent của retry rất cũ.
6. **Test chồng request dùng `Promise.all` trên `handleSync`**: có interleave thật trên miniflare
   (đã chứng minh bằng việc code cũ fail), nhưng không phải mô phỏng tất định mọi thứ tự lập lịch.
7. **Repo có commit của task khác chen giữa** (`05e8dc5 feat(web): move persistence to IndexedDB`);
   commit review fix nằm trên nó, không đụng file web và không đụng `shared/`.

## Files

- `react-todo/worker/src/sync.ts`
- `react-todo/worker/test/sync.test.ts`
- `react-todo/worker/migrations/0002_events_op_id.sql`
- `react-todo/worker/src/index.ts`
- `react-todo/worker/src/auth.ts`
- `react-todo/worker/test/auth.test.ts`
