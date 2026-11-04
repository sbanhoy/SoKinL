# Task 5 report — Dexie thay localStorage

**Status:** done. **Commit:** `05e8dc5` trên `main` (không push, không tạo branch).
**Repo:** `react-todo/`.

## What changed

| File | Change |
|---|---|
| `src/lib/db.ts` | New. `TodoDb` (Dexie 4.4.7, schema v1), `db`, `allTasks`, `putTask`, `bulkPutTasks`, `deleteTasks`, `getMeta`/`setMeta`, `enqueue`/`takeOutbox`/`dropOps`, `toTask`, `migrateLegacyTodos`. |
| `src/lib/db.test.ts` | New. 6 test của brief, mỗi test một DB riêng `test-<random>`, `fake-indexeddb`. |
| `src/test-setup.ts` | New. `import "fake-indexeddb/auto"`. |
| `vitest.config.ts` | Thêm `setupFiles: ["./src/test-setup.ts"]`; giữ `exclude: worker/**` + react plugin. |
| `src/lib/storage.ts` | Bỏ `loadTodos`/`saveTodos`/`isTodo`/`TODOS_KEY`; còn `loadTheme`/`saveTheme`/`createId`. |
| `src/types.ts` | Xoá interface `Todo`; re-export `Task` từ `../shared/types`; giữ `Filter`, `Theme`. |
| `src/App.tsx` | State `Task[]` nạp từ `db`; migration lúc mount; ghi debounce 100ms; prune + lưu thứ tự; `touch()` đóng dấu `fieldTs`; `addTodo` dùng `toTask`. JSX không đổi. |
| `src/components/TodoItem.tsx` | Chỉ đổi type `Todo` → `Task` (không sửa JSX/logic). |
| `package.json` / lock | `dexie@^4.4.7`, dev `fake-indexeddb@^6.2.7`. |
| `README.md` | Sửa 3 chỗ còn nói tasks nằm trong localStorage (ngoài danh sách file của brief, để docs không sai sau commit). |

## Interface (đúng brief)

```ts
export interface OutboxRow { seq?: number; op: Op }
export class TodoDb extends Dexie {
  tasks!: Table<Task, string>;
  outbox!: Table<OutboxRow, number>;
  meta!: Table<{ k: string; v: string }, string>;
  constructor(name = "todo")
}
export const db: TodoDb;

export function allTasks(d?: TodoDb): Promise<Task[]>;
export function putTask(t: Task, d?: TodoDb): Promise<void>;
export function bulkPutTasks(ts: Task[], d?: TodoDb): Promise<void>;
export function getMeta(k: string, d?: TodoDb): Promise<string | null>;
export function setMeta(k: string, v: string, d?: TodoDb): Promise<void>;
export function enqueue(op: Op, d?: TodoDb): Promise<void>;
export function takeOutbox(limit: number, d?: TodoDb): Promise<OutboxRow[]>;
export function dropOps(opIds: string[], d?: TodoDb): Promise<void>;
export function migrateLegacyTodos(d?: TodoDb): Promise<number>;
```

Schema: `version(1).stores({ tasks: "id, deleted, dueDate, updatedAt", outbox: "++seq", meta: "k" })`.

Thêm 2 export ngoài danh sách (lý do ở mục Deviation): `toTask(todo, at?)` (brief yêu cầu helper này)
và `deleteTasks(ids, d?)` (prune dòng đã xoá trên UI).

## Hành vi

- **Migration:** đọc `localStorage["react-todo.todos.v1"]`, validate từng dòng như `loadTodos` cũ
  (`id`/`title` string, `done` boolean, `createdAt` number hữu hạn), dedupe theo id (giữ bản cuối).
  Mỗi todo → `Task` với `note=""`, `dueDate=null`, `priority=0`, `doneAt=null`, `deleted=false`,
  `updatedAt=createdAt`, `updatedBy="legacy"`, `fieldTs={title:createdAt, done:createdAt}`, title cắt 280.
  Ghi tasks xong mới `setMeta("legacy_migrated","1")`; **không** xoá key localStorage.
  Đã migrated / localStorage rỗng / JSON hỏng → set cờ (trừ trường hợp đã migrated) và trả 0, không ném.
- **Idempotent:** cờ đọc từ bảng `meta` của chính DB truyền vào, nên test DB riêng không dính nhau.
- **takeOutbox:** một transaction `rw`: lấy `limit` dòng `orderBy("seq")` rồi `bulkDelete` đúng các seq đó
  → trả về là "đã lấy" (destructive), khớp test 4.
- **dropOps:** transaction `rw`, lọc theo `row.op.opId` (outbox không có index cho opId), xoá theo `seq`.
- **App mount:** `migrateLegacyTodos()` → `Promise.all([allTasks(), getMeta("order")])`; gộp với todo
  người dùng có thể đã thêm trước khi IndexedDB trả về (không nuốt mất), sắp theo meta `order`
  (fallback `createdAt`, rồi `id`). `ready=true` mới bật ghi.
- **App ghi:** debounce 100ms, chuỗi ghi tuần tự (`writeChain`) gồm `bulkPutTasks(todos)` →
  `deleteTasks(id đã biến mất)` → `setMeta("order", JSON.stringify(ids))`.
- **App sửa:** `toggleTodo`/`editTodo` dùng `touch()` để bump `fieldTs.title`/`fieldTs.done` + `updatedAt`,
  `updatedBy = "local"` (Task 6 thay bằng deviceId thật). `addTodo` dùng `toTask` với `at = Date.now()`.

## Tests

`cd react-todo && npm test` → **3 files, 14 tests passed** (baseline 8 + 6 mới), ~0.24s.

| # | Test | Kết quả |
|---|---|---|
| 1 | migrate 3 todo → 3 Task, giữ id/title/done, đủ field mặc định, `fieldTs` = createdAt | pass |
| 2 | gọi lần hai → 0, số Task không đổi | pass |
| 3 | localStorage rỗng → 0; thêm JSON hỏng → vẫn 0, không ném | pass |
| 4 | enqueue 3 → `takeOutbox(2)` trả 2 theo seq `[1,2]`, `takeOutbox(10)` trả 1, lần nữa rỗng | pass |
| 5 | `dropOps(["op-a"])` chỉ xoá op-a, còn op-b/op-c | pass |
| 6 | `putTask` 2 lần cùng id → `allTasks` 1 dòng, là bản mới nhất | pass |

`npm run build` → xanh (`tsc --noEmit` + vite, 38 modules, bundle `index-CR8HjHS7.js` 259.19 kB).

## verify_ui

Chạy đúng quy trình: `npm run build` (đã build trước đó, bundle không đổi) →
`npx vite preview --port 4183 --strictPort &` → `python3 scripts/verify_ui.py` → tắt server
(`lsof` xác nhận port 4183 free). Kết quả y hệt baseline Task 0–4:

```json
{
  "added": 4,
  "done": 2,
  "counter": "2 of 4 done",
  "theme": "dark",
  "after_reload": 4,
  "done_after_reload": 2,
  "active_filter": 2,
  "done_filter": 2,
  "edited": "Reply to Mai — confirm 9am call",
  "after_delete": 3,
  "toast": "Deleted “Book the studio for Thursd…”",
  "after_undo": 4,
  "after_clear": 2,
  "after_cmd_z": 4,
  "order_after_drag": [
    "Cut the 9:16 teaser down to 22s",
    "Buy coffee beans before 6pm",
    "Reply to Mai — confirm 9am call",
    "Book the studio for Thursday"
  ],
  "keyboard_editor_open": 1,
  "mobile_hint": "Tap a task to rename it",
  "mobile_editor_open": 1,
  "page_errors": []
}
```

`after_reload 4` / `done_after_reload 2` giờ đi qua IndexedDB, nên đây là bằng chứng persistence mới hoạt động.
Screenshots (`desktop-light/dark/hover/empty`, `mobile`) được ghi lại như cũ, không đổi CSS/markup.

Kiểm thêm ngoài script (Playwright, cùng preview, không lưu file):

| Kiểm | Kết quả |
|---|---|
| App mới thêm 2 task → reload | UI 2, DB `tasks=2`, `meta.legacy_migrated="1"`, `localStorage["react-todo.todos.v1"] = null` |
| Context có sẵn 3 todo cũ trong localStorage → load | UI đúng 3 (1 done), DB `tasks=3`, key localStorage **vẫn còn**; reload vẫn 3, DB không nhân đôi |
| Xoá 1 task → reload | còn 2, không hồi sinh (nhờ prune) |
| Kéo task 1 xuống → reload | thứ tự giữ nguyên (nhờ `meta.order`) |
| `pageerror` + `console.error` trong cả 2 phiên | `[]` |

## Deviations / quyết định

1. **App giữ `Task[]` chứ không `Todo[]`.** Brief yêu cầu `src/types.ts` xoá `Todo` *và* map Task sang
   view model cũ; hai vế chỉ cùng đúng nếu view model chính là `Task` (Task có đủ `id/title/done/createdAt`).
   Vì vậy `TodoItem` chỉ đổi import type, không sửa JSX/logic; `toTask` được dùng ở `addTodo` thay vì
   ở bước ghi (mọi dòng trong state đã là Task đầy đủ trước khi ghi).
2. **Thêm `deleteTasks` + prune.** Brief chỉ nói `bulkPutTasks`, nhưng bulkPut không xoá dòng đã bỏ:
   xoá task rồi reload sẽ thấy nó quay lại, tức là phá hành vi cũ. Prune hard-delete để giữ đúng hành vi
   hiện tại; Task 6 sẽ thay bằng tombstone `deleted:true` khi có sync.
3. **Lưu thứ tự trong `meta.order`.** Trước đây thứ tự nằm trong mảng localStorage nên kéo-thả sống qua reload;
   `Task` không có `sortKey` (plan ghi rõ không làm). `meta.order` giữ đúng hành vi đó, không thêm field vào Task.
   Task 6/8 có thể bỏ hoặc thay khi có `sortKey`.
4. **`takeOutbox` trả `OutboxRow[]` và xoá luôn phần đã lấy** — theo brief + test 4 (plan cũ ghi `Op[]`).
5. **`updatedBy = "local"`** là placeholder cho tới khi Task 6 truyền `deviceId`.
6. **Không xoá key localStorage** đúng như brief (giữ bản sao; xoá ở Task 6).
7. README được sửa vì sau commit này câu "tasks in localStorage" là sai; không đụng code.

## Concerns

- **Hard delete chưa phải tombstone.** Nếu Task 6 bật sync trước khi Task 8 đổi UI, task đã xoá trên máy này
  sẽ không được đẩy lên server và có thể được pull về từ máy khác. Đây là giới hạn đã biết của Task 5,
  không phải regression so với trước (trước đây cũng không có sync).
- **`fieldTs` của dữ liệu migrate = `createdAt`** đúng brief; nếu đồng hồ máy cũ lệch về tương lai thì op mới
  có thể thua field cũ. Cùng loại rủi ro đã ghi ở Task 1 (server cấp `at` tuần tự nên trên thực tế op sau thắng).
- **`meta.order` chỉ là thứ tự UI**, không phải dữ liệu đồng bộ; hai thiết bị có thể hiển thị thứ tự khác nhau
  cho tới khi có `sortKey`.
- **Ghi debounce 100ms:** reload trong vòng 100ms sau thao tác cuối có thể mất thao tác đó (đúng thiết kế brief;
  verify_ui luôn chờ ≥ 200ms nên xanh).
