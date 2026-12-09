> **ĐÓNG 04/12/2026** (P3.4, anh Long duyệt dọn plan): 0 mục xong, không đổi từ 11/2026, không gắn mốc trong map/kenh/lo-trinh.md. Có thể mở lại bằng cách chuyển ra khỏi `_dong/`.

# Todo sync đa thiết bị — Implementation Plan

> Đóng: 2026-11-03 — chốt sổ lịch sử, không còn theo dõi. Ô checkbox giữ nguyên làm dấu vết thi công, không tick lại.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Biến app todo local trong `react-todo/` thành app PWA dùng được trên Mac + iPhone, dữ liệu đồng bộ qua Cloudflare Worker + D1, chạy offline và không mất task.

**Architecture:** UI React hiện có giữ nguyên, tầng lưu trữ đổi từ `localStorage` sang Dexie/IndexedDB (cache) + outbox; `shared/merge.ts` là luật LWW duy nhất dùng chung cho client và worker; worker nhận op (idempotent theo `op_id`) và trả event theo cursor. Server giữ nguồn sự thật; mất IndexedDB chỉ mất cache.

**Tech Stack:** React 18 + TypeScript + Vite 6 (giữ nguyên), Dexie 4, `vite-plugin-pwa`, Cloudflare Workers + D1, Vitest, `@cloudflare/vitest-pool-workers`, Playwright (Python, script có sẵn).

**Spec:** `docs/superpowers/specs/2026-11-02-react-todo-design.md`

## Global Constraints

- Một người dùng. Không tài khoản, không email, không chia sẻ.
- Toàn bộ chuỗi hiển thị bằng **tiếng Việt có dấu**; ngày `dd/MM`; múi giờ `Asia/Saigon`.
- Giữ React 18, Vite 6, CSS thuần, `npm` + `package-lock.json`. **Không** thêm Tailwind, không nâng React, không đổi sang pnpm.
- Thư viện mới được phép: `dexie`, `vite-plugin-pwa` (web); `wrangler`, `vitest`, `@cloudflare/vitest-pool-workers`, `@cloudflare/workers-types` (worker). Không thư viện state, không UI kit, không TanStack Query.
- Free tier: Workers 100k request/ngày, D1 5GB / 5M row-read / 100k row-write mỗi ngày. Poll chỉ khi tab đang hiện, 15s/lần.
- `at` là số nguyên **tăng dần do server cấp** (monotonic counter), client dùng `Date.now()` cho tới khi có ack. Vì `at` không bao giờ trùng nên **không cần tiebreak theo `device_id`**; luật áp là `at >= fieldTs[field]` thì ghi. `deviceId` chỉ để debug.
- Mọi op phải idempotent theo `opId` (uuid). Retry không được tạo bản ghi thứ hai.
- Xoá luôn là tombstone `deleted = true`, không `DELETE` vật lý.
- Không có `git` trong `react-todo/` — Task 0 khởi tạo trước khi sửa gì.

## Review Focus

1. **Đồng hồ máy sai** (chậm vài ngày hoặc nhanh vài năm): một sửa đổi không được biến mất vì máy lệch giờ. Kỳ vọng: thứ tự do server cấp, không do client.
2. **Hai thiết bị sửa cùng một task khi offline**: tick "xong" trên điện và đổi tiêu đề trên Mac phải cùng tồn tại; không được đè cả hàng.
3. **Mạng đứt giữa lúc push**: request tới server nhưng response không về, client retry — phải không nhân đôi task.
4. **Ngày hạn qua múi giờ**: `dueDate` là chuỗi `YYYY-MM-DD`, không được parse bằng `new Date("2026-11-02")` (UTC → lệch 1 ngày ở +07); máy đặt UTC hay đi nước ngoài vẫn hiện đúng ngày đã chọn.
5. **Trình duyệt dọn IndexedDB / chế độ riêng tư**: mất cache hoặc không ghi được phải vẫn dùng được app và pull lại được, không màn hình trắng.

---

### Task 0: Git baseline + test runner

**Files:**
- Create: `react-todo/.git` (qua `git init`), `react-todo/vitest.config.ts`, `react-todo/src/lib/id.test.ts`
- Modify: `react-todo/package.json` (scripts + devDeps)

**Interfaces:**
- Consumes: `createId()` trong `src/lib/storage.ts` (đã có).
- Produces: `npm test` chạy Vitest; lịch sử git có commit baseline để rollback.

- [ ] **Step 1: Init repo và commit baseline**

```bash
cd react-todo && git init -q && printf 'node_modules\ndist\n.npm-cache\nscreenshots\n' > .gitignore && git add -A && git commit -qm "chore: baseline todo app before sync work"
```

- [ ] **Step 2: Cài Vitest và thêm script**

```bash
cd react-todo && npm i -D vitest@^2 --no-audit --no-fund
```
`package.json` → `"test": "vitest run"`, `"test:watch": "vitest"`.

- [ ] **Step 3: Viết test fail đầu tiên** — `src/lib/id.test.ts`

```ts
import { describe, expect, it } from "vitest";
import { createId } from "./storage";
it("createId không trùng trong 10.000 lần", () => {
  const ids = new Set(Array.from({ length: 10_000 }, () => createId()));
  expect(ids.size).toBe(10_000);
});
```

- [ ] **Step 4: Chạy** — `npm test` → PASS (hàm đã có). Nếu FAIL vì `crypto` undefined trong môi trường node, thêm `environment: "jsdom"` vào `vitest.config.ts` và cài `jsdom`.
- [ ] **Step 5: Commit** — `git add -A && git commit -m "test: vitest baseline"`

---

### Task 1: Luật merge dùng chung (`shared/`)

**Files:**
- Create: `react-todo/shared/types.ts`, `react-todo/shared/merge.ts`, `react-todo/shared/merge.test.ts`

**Interfaces:**
- Produces:
  - `type Task = { id: string; title: string; note: string; dueDate: string | null; priority: 0 | 1; done: boolean; doneAt: number | null; deleted: boolean; createdAt: number; updatedAt: number; updatedBy: string; fieldTs: Record<string, number> }`
  - `type TaskPatch = Partial<Pick<Task, "title" | "note" | "dueDate" | "priority" | "done" | "doneAt" | "deleted">>`
  - `type Op = { opId: string; taskId: string; patch: TaskPatch; ts: number; deviceId: string }`
  - `emptyTask(id: string, title: string, at: number, deviceId: string): Task`
  - `applyOp(current: Task | null, op: Op, at: number): Task` — trả Task mới, không mutate; field nào có `at >= fieldTs[field]` mới ghi, và cập nhật `fieldTs[field] = at`. `current === null` thì tạo task mới từ `op.taskId`.
  - `shared/merge.ts` re-export types (`export * from "./types"`).

- [ ] **Step 1: Viết test fail** — `shared/merge.test.ts`, 5 case

```ts
it("hai thiết bị sửa hai field khác nhau thì cả hai cùng sống", () => {
  let t = emptyTask("a", "Mua cà phê", 1, "mac");
  t = mergePatch(t, { title: "Mua cà phê hạt" }, 10, "mac");
  t = mergePatch(t, { done: true, doneAt: 99 }, 11, "iphone");
  expect(t.title).toBe("Mua cà phê hạt");
  expect(t.done).toBe(true);
});
it("field sửa sau thắng field sửa trước", () => {
  let t = mergePatch(emptyTask("a", "x", 1, "mac"), { title: "A" }, 10, "mac");
  t = mergePatch(t, { title: "B" }, 9, "iphone");
  expect(t.title).toBe("A");
});
it("patch cũ hơn không ghi đè", () => {
  let t = mergePatch(emptyTask("a", "x", 1, "mac"), { title: "mới" }, 10, "mac");
  t = mergePatch(t, { title: "cũ" }, 5, "iphone");
  expect(t.title).toBe("mới");
});
it("tombstone thắng sửa tiêu đề đến trước", () => {
  let t = mergePatch(emptyTask("a", "x", 1, "mac"), { title: "sửa" }, 10, "mac");
  t = mergePatch(t, { deleted: true }, 11, "iphone");
  expect(t.deleted).toBe(true);
  expect(t.title).toBe("sửa");
});
it("khôi phục sau khi xoá", () => {
  let t = mergePatch(emptyTask("a", "x", 1, "mac"), { deleted: true }, 10, "mac");
  t = mergePatch(t, { deleted: false }, 12, "iphone");
  expect(t.deleted).toBe(false);
});
```

- [ ] **Step 2: Chạy** — `npm test shared/merge.test.ts` → FAIL "Cannot find module './merge'".
- [ ] **Step 3: Implement** — `mergePatch` lặp qua `Object.keys(patch)`, so `at >= (task.fieldTs[k] ?? 0)`, ghi `updatedAt = max(task.updatedAt, at)`, `updatedBy = deviceId`. `emptyTask` set `fieldTs = {}`.
- [ ] **Step 4: Chạy lại** → 5 PASS.
- [ ] **Step 5: Commit** — `git commit -am "feat(shared): field-level LWW merge"`

---

### Task 2: Worker skeleton, D1 schema, health

**Files:**
- Create: `react-todo/worker/package.json`, `react-todo/worker/wrangler.toml`, `react-todo/worker/tsconfig.json`, `react-todo/worker/vitest.config.ts`, `react-todo/worker/migrations/0001_init.sql`, `react-todo/worker/src/index.ts`, `react-todo/worker/src/db.ts`, `react-todo/worker/test/health.test.ts`

**Interfaces:**
- Produces: `export default { fetch(request: Request, env: Env): Promise<Response> }`; router `route(path, handler)`; `env.DB` là `D1Database`; `applyMigrations(db: D1Database)` dùng cho test.

**Schema** (`0001_init.sql`) — đúng như spec §7.1: `tasks(id, title, note, due_date, priority, done, done_at, deleted, created_at, updated_at, updated_by, field_ts TEXT)`, `events(id INTEGER PRIMARY KEY AUTOINCREMENT, task_id, patch TEXT, at INTEGER)`, `ops_seen(op_id TEXT PRIMARY KEY, at INTEGER)`, `login_fails(ip TEXT, at INTEGER)`, `meta(k TEXT PRIMARY KEY, v TEXT)`, và `CREATE TABLE counter(v INTEGER NOT NULL)` seed 1 dòng `(0)`.

- [ ] **Step 1: Test fail** — `test/health.test.ts`

```ts
import { env, applyD1Migrations } from "cloudflare:test";
beforeAll(async () => { await applyD1Migrations(env.DB, migrations); });
it("GET /api/health trả 200 {ok:true, db:true}", async () => {
  const res = await worker.fetch(new Request("https://x/api/health"), env);
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ ok: true, db: true });
});
```

- [ ] **Step 2: Chạy** — `cd worker && npm test` → FAIL (chưa có module).
- [ ] **Step 3: Implement** — `vitest.config.ts` dùng `defineWorkersConfig` với `wrangler.configPath: "./wrangler.toml"` và `miniflare.d1Databases: ["DB"]`; `wrangler.toml` có `[[d1_databases]] binding = "DB" database_name = "todo" database_id = "local"` và `[assets] directory = "../dist" not_found_handling = "single-page-application"`. `index.ts`: router so khớp `pathname`, 404 JSON `{error:"not_found"}`, handler lỗi → 500 `{error:"internal"}`.
- [ ] **Step 4: Chạy** → PASS.
- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat(worker): skeleton, schema, health"`

---

### Task 3: Auth một passphrase

**Files:**
- Create: `react-todo/worker/src/auth.ts`, `react-todo/worker/test/auth.test.ts`
- Modify: `react-todo/worker/src/index.ts` (gắn route `/api/setup`, `/api/login`, `/api/logout`), `wrangler.toml` (khai `SETUP_TOKEN`, `SESSION_KEY` dạng secret trong test bằng `miniflare.bindings`)

**Interfaces:**
- Produces: `hashPassphrase(pass: string, salt: string): Promise<string>` (PBKDF2-SHA256, 310_000 vòng, hex); `signSession(exp: number, key: string): Promise<string>` (HMAC-SHA256 base64url, payload `{exp}`); `verifySession(cookie: string, key: string): Promise<boolean>`; `requireAuth(request: Request, env: Env): Promise<boolean>`; `cookieHeader(token: string): string` → `sid=…; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=7776000`.

- [ ] **Step 1: Test fail** — `auth.test.ts`

```ts
it("setup lần đầu 200, lần hai 410", ...)
it("setup sai SETUP_TOKEN → 403, chưa ghi gì vào meta", ...)
it("login đúng → 200 + Set-Cookie có HttpOnly, Secure, SameSite=Lax, Max-Age=7776000", ...)
it("login sai 5 lần liên tiếp → lần 6 trả 429", ...)
it("cookie bị sửa exp → 401 ở /api/sync", ...)
```

- [ ] **Step 2: Chạy** → FAIL.
- [ ] **Step 3: Implement** — `meta` lưu `pass_hash`, `salt`, `setup_done`. So sánh constant-time bằng XOR trên mảng byte. Rate limit: đếm `login_fails` theo `ip` (`cf-connecting-ip`, fallback `"local"`) trong 15 phút, xoá khi đăng nhập thành công.
- [ ] **Step 4: Chạy** → PASS.
- [ ] **Step 5: Commit**

---

### Task 4: `/api/sync` — push idempotent + pull cursor

**Files:**
- Create: `react-todo/worker/src/sync.ts`, `react-todo/worker/test/sync.test.ts`
- Modify: `react-todo/worker/src/index.ts`

**Interfaces:**
- Consumes: `Op`, `TaskPatch`, `mergePatch` từ `../../shared/*`; `requireAuth`.
- Produces: `POST /api/sync` body `{ cursor: number; ops: Op[] }` → `{ cursor: number; events: { id: number; taskId: string; patch: TaskPatch; at: number }[]; reset?: true }`. `nextAt(db): Promise<number>` đọc/ghi bảng `counter` trong cùng `db.batch`.

- [ ] **Step 1: Test fail** — `sync.test.ts`, 6 case

```ts
it("push 1 op → task xuất hiện, events có 1 dòng", ...)
it("push cùng op_id hai lần → chỉ 1 event, task không nhân đôi", ...)
it("pull với cursor cũ → trả event mới hơn, đúng thứ tự id tăng", ...)
it("cursor < min(events.id) → trả reset:true", ...)
it("hai op cùng task khác field → cả hai field sống", ...)
it("thiếu cookie → 401", ...)
```

- [ ] **Step 2: Chạy** → FAIL.
- [ ] **Step 3: Implement** — mỗi op: bỏ nếu `op_id` đã có trong `ops_seen`; `at = await nextAt(db)`; đọc task hiện tại, `mergePatch`, ghi `tasks` + `events` + `ops_seen` trong một `db.batch()`; giới hạn 200 op/request (dư → 413). Pull: `SELECT * FROM events WHERE id > ? ORDER BY id LIMIT 500`, cập nhật cursor = `max(id)`. Prune: sau khi ghi, xoá `events` cũ hơn dòng thứ 20.000 (theo `id`).
- [ ] **Step 4: Chạy** → 6 PASS.
- [ ] **Step 5: Commit**

---

### Task 5: Dexie thay localStorage

**Files:**
- Create: `react-todo/src/lib/db.ts`, `react-todo/src/lib/db.test.ts`
- Modify: `react-todo/src/lib/storage.ts` (giữ `loadTheme`/`saveTheme`/`createId`; bỏ `loadTodos`/`saveTodos`), `react-todo/src/App.tsx` (đọc/ghi qua db)

**Interfaces:**
- Produces: `const db: Dexie` với bảng `tasks: Task` (index `id, deleted, dueDate`) và `outbox: { seq?: number; op: Op }`; `useTasks(): { tasks: Task[]; ready: boolean }`; `putTask(t: Task): Promise<void>`; `allTasks(): Promise<Task[]>`; `enqueue(op: Op): Promise<void>`; `takeOutbox(limit: number): Promise<Op[]>`; `dropOps(opIds: string[]): Promise<void>`; `migrateLegacyTodos(): Promise<number>` — đọc `react-todo.todos.v1` cũ, tạo Task với `dueDate: null`, xoá key sau khi ghi.

- [ ] **Step 1: Test fail** — `db.test.ts` với `fake-indexeddb`

```ts
it("migrateLegacyTodos chuyển 3 todo cũ thành 3 Task và không chạy lại lần hai", ...)
it("migrateLegacyTodos giữ nguyên id, title, done", ...)
```

(`npm i -D fake-indexeddb`)

- [ ] **Step 2: Chạy** → FAIL.
- [ ] **Step 3: Implement** — Dexie schema `version(1).stores({ tasks: "id, deleted, dueDate, updatedAt", outbox: "++seq" })`; migration idempotent nhờ cờ trong bảng `meta` local.
- [ ] **Step 4: Chạy** → PASS. Chạy thêm `python3 scripts/verify_ui.py` để chắc luồng cũ vẫn xanh (script cần `npm run build && npm run preview -- --port 4183` chạy trước).
- [ ] **Step 5: Commit**

---

### Task 6: Sync engine (outbox → server → events)

**Files:**
- Create: `react-todo/src/lib/sync.ts`, `react-todo/src/lib/sync.test.ts`
- Modify: `react-todo/src/App.tsx`

**Interfaces:**
- Produces: `createSyncEngine(deps: { fetchFn; db; deviceId; onApplied: (n: number) => void }): { start(): void; stop(): void; shot(): Promise<void>; status(): "idle" | "syncing" | "offline" | "error"; pending(): number }`. `shot()` = push outbox rồi pull events rồi mới lưu cursor. Gọi `shot()`: sau mỗi lần enqueue (debounce 300ms), `online`, `visibilitychange`, và 15s khi tab hiện.

- [ ] **Step 1: Test fail** — `sync.test.ts` với fetch giả, 5 case

```ts
it("op trong outbox được gửi đi kèm cursor đã lưu", ...)
it("events trả về được áp vào db trước khi cursor được lưu", ...)   // kill -9 giữa chừng: cursor cũ → pull lại, không mất
it("fetch timeout → op vẫn nằm trong outbox, status 'offline'", ...)
it("server trả reset:true → xoá tasks local rồi pull lại toàn bộ", ...)
it("hai lần shot() đồng thời không gửi trùng op", ...)   // in-flight guard
```

- [ ] **Step 2: Chạy** → FAIL.
- [ ] **Step 3: Implement** — một biến `inFlight` chặn gọi song song; `status` suy từ `navigator.onLine` và lần lỗi cuối; mọi lỗi mạng bắt và giữ outbox nguyên.
- [ ] **Step 4: Chạy** → 5 PASS.
- [ ] **Step 5: Commit**

---

### Task 7: Màn đăng nhập (auth gate)

**Files:**
- Create: `react-todo/src/auth/AuthGate.tsx`, `react-todo/src/auth/auth.ts`
- Modify: `react-todo/src/App.tsx` (bọc trong `AuthGate`), `src/styles.css`

**Interfaces:**
- Produces: `login(pass: string): Promise<boolean>`; `setupPass(pass: string, token: string): Promise<boolean>`; `logout(): Promise<void>`; `<AuthGate>` render form setup khi `GET /api/health` trả `setup: false`, form đăng nhập khi `setup: true`, và render children khi đã có cookie hợp lệ (`GET /api/sync` với cursor 0 trả 200).

- [ ] **Step 1: Test fail** — `auth.test.ts`: `login()` trả false khi 401; lưu `deviceId` vào `localStorage` lần đầu và giữ nguyên sau reload.
- [ ] **Step 2: Chạy** → FAIL.
- [ ] **Step 3: Implement** — form một ô + Enter; lỗi hiện dòng chữ đỏ dưới ô ("Sai mật khẩu."), không dùng `alert`; nút "Đăng xuất" ở chân trang.
- [ ] **Step 4: Chạy** → PASS.
- [ ] **Step 5: Commit**

---

### Task 8: Hạn chót, note, filter mới, thùng rác, undo-inverse

**Files:**
- Create: `react-todo/src/lib/dates.ts`, `react-todo/src/lib/dates.test.ts`, `react-todo/src/components/DueChip.tsx`, `react-todo/src/components/TaskDetails.tsx`, `react-todo/src/views/TrashView.tsx`
- Modify: `src/App.tsx`, `src/components/TodoItem.tsx`, `src/components/TodoInput.tsx`, `src/components/FilterTabs.tsx`, `src/types.ts`, `src/styles.css`

**Interfaces:**
- Produces: `todayISO(): string` (theo `Asia/Saigon`, không dùng `toISOString()`); `formatDue(iso: string): string` → `dd/MM`; `parseDue(input: string): string | null`; `isOverdue(iso: string, today: string): boolean`; `buildUndoInverse(removed: Task[]): Op[]` (mỗi task một op `{deleted: false}`); filter type `"today" | "upcoming" | "all" | "done"`.

- [ ] **Step 1: Test fail** — `dates.test.ts` + `undo.test.ts`

```ts
it("todayISO ở 23:30 giờ VN vẫn là ngày hôm đó, không phải hôm sau", ...)  // dùng fake timers + TZ=Asia/Saigon
it("formatDue('2026-11-02') === '02/11'", ...)
it("dueDate không bị lệch 1 ngày khi máy đặt TZ=UTC", ...)
it("isOverdue('2026-11-01','2026-11-02') === true", ...)
it("xoá 2 task rồi ⌘Z → 2 op deleted:false, không phải khôi phục cả mảng", ...)
```

- [ ] **Step 2: Chạy** → FAIL.
- [ ] **Step 3: Implement** — `parseDue` nhận `"hôm nay"`, `"mai"`, `"thứ 2"`…`"chủ nhật"`, `dd/MM`; trả `null` nếu không hiểu (không đoán). `undo` trong `App.tsx` đổi từ snapshot sang chạy `buildUndoInverse` rồi enqueue qua sync engine.
- [ ] **Step 4: Chạy** → PASS.
- [ ] **Step 5: Commit**

---

### Task 9: PWA + polish di động

**Files:**
- Create: `react-todo/public/manifest.webmanifest`, `react-todo/public/icons/icon-192.png`, `icon-512.png`, `maskable-512.png`, `react-todo/src/lib/pwa.ts`
- Modify: `vite.config.ts` (`VitePWA`), `index.html` (theme-color, apple-touch-icon), `src/styles.css` (safe-area, 44px, `font-size:16px` cho input), `src/App.tsx` (chip offline)

**Interfaces:**
- Produces: `registerSW()` gọi một lần trong `main.tsx`; `<OfflineChip />` hiện `"offline · N thay đổi chờ"` khi `!navigator.onLine` hoặc `engine.pending() > 0`.

- [ ] **Step 1: Kiểm bằng script** — thêm `scripts/check_pwa.py`: build, preview, mở Chrome, assert `manifest` fetch 200, `display: standalone`, có `serviceWorker` đăng ký, và chụp `screenshots/pwa-installed.png` ở viewport 390×844 có `env(safe-area-inset)` không cắt nút.
- [ ] **Step 2: Chạy** → FAIL (chưa có manifest).
- [ ] **Step 3: Implement** — `VitePWA({ registerType: "autoUpdate", manifest: { name: "Việc", short_name: "Việc", lang: "vi", start_url: "/", display: "standalone", background_color: "#0f0f10", theme_color: "#0f0f10", icons: [...] } })`.
- [ ] **Step 4: Chạy** → PASS; `python3 scripts/verify_ui.py` vẫn xanh.
- [ ] **Step 5: Commit**

---

### Task 10: Deploy + README + xuất dữ liệu

**Files:**
- Create: `react-todo/README-sync.md`, `react-todo/scripts/export-json.ts` (hoặc nút trong UI đọc `/api/tasks`)
- Modify: `worker/wrangler.toml` (route `viec.kimminso.com`), root `package.json` (`"deploy": "npm run build && wrangler deploy --config worker/wrangler.toml"`)

**Interfaces:**
- Produces: `GET /api/export` → `{ tasks: Task[] }` (cookie bắt buộc); nút "Xuất JSON" tải `viec-YYYY-MM-DD.json`.

- [ ] **Step 1: Test fail** — `worker/test/export.test.ts`: 401 khi thiếu cookie; 200 + đúng số task khi có.
- [ ] **Step 2: Chạy** → FAIL.
- [ ] **Step 3: Implement** — route export + nút trong UI; README ghi: `wrangler d1 create`, `wrangler d1 execute --file migrations/0001_init.sql`, `wrangler secret put SETUP_TOKEN`, `wrangler secret put SESSION_KEY`, `wrangler login`, `npm run deploy`, quy trình reset passphrase.
- [ ] **Step 4: Verify thật** — deploy, `curl -s https://viec.kimminso.com/api/health` → `{"ok":true,"db":true}`; thêm 1 task trên Mac, mở trên iPhone (cùng mạng và khác mạng) thấy task < 15s.
- [ ] **Step 5: Commit**

---

## Self-review notes

- Spec §9.9 (cursor cũ → reset) → Task 4 + Task 6. §9.7 (khôi phục) → Task 8. §9.8 (mất IndexedDB) → Task 5/6.
- Spec §11 để builder quyết: tên/icon (Task 9), hostname (Task 10), sort_key (không làm).
- Lệch có ý thức so với spec §7.2: bỏ tiebreak `device_id` vì `at` do server cấp nên không trùng; đã ghi ở Global Constraints.
