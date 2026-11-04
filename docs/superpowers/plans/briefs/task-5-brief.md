# Task 5: Dexie thay localStorage

**Repo:** `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`

Mục tiêu task này: dữ liệu rời khỏi `localStorage`, vào IndexedDB, và không mất danh sách đang có.
Chưa có sync ở task này; outbox chỉ là bảng rỗng chờ Task 6.

**Files:**
- Create: `src/lib/db.ts`, `src/lib/db.test.ts`
- Modify: `src/lib/storage.ts` (bỏ `loadTodos`/`saveTodos`, giữ `loadTheme`/`saveTheme`/`createId`),
  `src/App.tsx` (đọc/ghi qua `db`), `src/types.ts` (dùng `Task` từ `../shared/types`, xoá `Todo`),
  `vitest.config.ts` (thêm `setupFiles: ["./src/test-setup.ts"]`), `src/test-setup.ts` (`import "fake-indexeddb/auto"`)
- Install: `dexie@^4`, dev `fake-indexeddb`

**Interfaces (exact):**

```ts
import Dexie, { type Table } from "dexie";
import type { Op, Task } from "../../shared/types";

export interface OutboxRow { seq?: number; op: Op }
export class TodoDb extends Dexie {
  tasks!: Table<Task, string>;
  outbox!: Table<OutboxRow, number>;
  meta!: Table<{ k: string; v: string }, string>;
  constructor(name?: string) { ... } // mặc định "todo", test truyền tên riêng
}
export const db: TodoDb;                      // instance thật, dùng trong app

export function allTasks(d: TodoDb = db): Promise<Task[]>;
export function putTask(t: Task, d: TodoDb = db): Promise<void>;
export function bulkPutTasks(ts: Task[], d: TodoDb = db): Promise<void>;
export function getMeta(k: string, d: TodoDb = db): Promise<string | null>;
export function setMeta(k: string, v: string, d: TodoDb = db): Promise<void>;
export function enqueue(op: Op, d: TodoDb = db): Promise<void>;
export function takeOutbox(limit: number, d: TodoDb = db): Promise<OutboxRow[]>;
export function dropOps(opIds: string[], d: TodoDb = db): Promise<void>;
export function migrateLegacyTodos(d: TodoDb = db): Promise<number>; // trả số todo đã chuyển
```

Schema: `version(1).stores({ tasks: "id, deleted, dueDate, updatedAt", outbox: "++seq", meta: "k" })`.

`migrateLegacyTodos`:
- Nếu `meta["legacy_migrated"]` đã `"1"` → trả 0, không làm gì.
- Đọc `localStorage["react-todo.todos.v1"]`; parse hỏng hoặc rỗng → vẫn set cờ và trả 0.
- Mỗi todo cũ thành Task: giữ `id`, `title` (cắt 280), `done`, `createdAt`; `note=""`, `dueDate=null`,
  `priority=0`, `doneAt=null`, `deleted=false`, `updatedAt=createdAt`, `updatedBy="legacy"`,
  `fieldTs={title:createdAt, done:createdAt}` để merge sau này không đè dữ liệu cũ bằng op mới hơn giả tạo.
- Ghi xong mới `setMeta("legacy_migrated","1")`, và **không** xoá key localStorage (giữ làm bản sao;
  xoá khi Task 6 đã chạy ổn định).
- Idempotent: gọi lần hai trả 0.

**Tests (`src/lib/db.test.ts`, dùng `new TodoDb("test-"+Math.random())` cho mỗi test):**
1. `migrateLegacyTodos` chuyển 3 todo cũ thành 3 Task, giữ nguyên id/title/done, trả 3.
2. Gọi lần hai trả 0 và số Task không đổi (idempotent).
3. `localStorage` rỗng → trả 0, không ném lỗi.
4. `enqueue` 3 op → `takeOutbox(2)` trả 2 theo thứ tự `seq`, `takeOutbox(10)` trả 1 còn lại.
5. `dropOps([opIdA])` chỉ xoá đúng op đó.
6. `putTask` hai lần cùng id → `allTasks` vẫn 1 dòng, là bản mới nhất.

**App wiring (tối thiểu, không đổi UI):**
- Bỏ `loadTodos`/`saveTodos` khỏi `App.tsx`.
- Khi mount: `await migrateLegacyTodos()`, rồi lấy `allTasks()`; `Task` map sang view model hiện có
  (dùng `title`, `done`, `createdAt`, `id`) để `TodoItem` không phải sửa.
- Mỗi lần danh sách đổi: ghi xuống `bulkPutTasks` (debounce 100ms). Không dùng `localStorage` nữa
  trừ `localStorage` của legacy migration.
- Trước khi ghi, nếu task chưa có trong DB thì tạo qua helper `toTask(todo)` trong `src/lib/db.ts`
  (`fieldTs` đặt theo `Date.now()`).

**Verify:** `npm test` xanh (6 test mới), `npm run build` xanh, và chạy thật:
`npm run build && npx vite preview --port 4183 &` rồi `python3 scripts/verify_ui.py` — phải xanh như trước
(không regression UI). Tắt preview sau khi xong.

**Steps:** test trước (fail), implement, `npm test` xanh, `python3 scripts/verify_ui.py` xanh, commit
`feat(web): move persistence to IndexedDB`.

**Báo cáo:** ghi vào `docs/superpowers/plans/briefs/task-5-report.md` (kèm output verify_ui). Trả lời cuối:
status, commit hash, 1 dòng test summary, lo ngại.
