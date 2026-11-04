# Task 6 report — Sync engine phía web (outbox → server → events)

**Status:** done. **Commit:** `307ed55` trên `main` (không push, không tạo branch).
**Repo:** `react-todo/`.

## What changed

| File | Change |
|---|---|
| `src/lib/sync.ts` | New. `createSyncEngine(deps)` + `SyncStatus`/`SyncDeps`/`SyncEngine`; `shot()` một lần = push op trong outbox + pull event sau cursor; vòng lặp tối đa 5 lượt; `start()`/`stop()` gắn `online` + `visibilitychange` + interval 15s. |
| `src/lib/sync.test.ts` | New. 14 test: 7 case của brief + 7 case biên (xem mục Tests). Mỗi test một `TodoDb` riêng + `fetchFn` giả. |
| `src/lib/db.ts` | Thêm `restoreOutbox(rows, d?)`. Không đổi chữ ký nào đã có. |
| `src/lib/storage.ts` | Thêm `getDeviceId()` (localStorage `react-todo.device`, tạo bằng `createId()`, cache trong module). |
| `src/App.tsx` | Mọi thao tác đi qua `Op` → `applyOp` (state) → `enqueue` + `putTask` (IndexedDB) → `engine.shot()` debounce 300ms. Xoá thành tombstone `deleted:true`. Engine khởi động sau khi nạp xong. Chip status + banner khi `auth`. |
| `src/styles.css` | `.masthead__actions`, `.sync-chip` (+ dot theo status), `.banner--auth`; ẩn chip `idle` ở màn ≤ 520px. |

## Interface (đúng brief)

```ts
export type SyncStatus = "idle" | "syncing" | "offline" | "error" | "auth";

export interface SyncDeps {
  fetchFn?: typeof fetch;
  d: TodoDb;
  deviceId: string;
  onApplied?: (n: number) => void;
  intervalMs?: number;        // mặc định 15_000
}

export interface SyncEngine {
  start(): void;
  stop(): void;
  shot(): Promise<void>;
  status(): SyncStatus;
  pending(): Promise<number>;
}

export function createSyncEngine(deps: SyncDeps): SyncEngine;
```

## Hành vi `shot()`

1. `inFlight` khác null → trả luôn promise đang chạy, **không** gửi request thứ hai.
2. Đọc `cursor = Number(await getMeta("cursor")) || 0`, rồi `takeOutbox(200)`.
3. `POST /api/sync` body `{cursor, ops}`, `credentials:"include"`, JSON, URL tương đối.
4. Bảng quyết định theo response:

| Response | Status | Outbox |
|---|---|---|
| 401 | `auth` + `clearTimer()` | giữ (restore) |
| 400 / 413 / 422 | `error` | **bỏ lô** (server từ chối vĩnh viễn; giữ sẽ làm outbox kẹt và chặn luôn phần pull) |
| 403 / 404 / 408 / 429 / 5xx | `offline` | giữ (restore) |
| fetch reject (`TypeError`/`AbortError`) | `offline` | giữ (restore) |
| 200 + `reset:true` | `idle` sau lượt pull | op đã được server nhận, bỏ |
| 200 + JSON lỗi | `error` | giữ (gửi lại idempotent theo `opId`) |
| 200 thường | `idle` | bỏ sau khi ghi xong cursor |

5. `reset`: `d.tasks.clear()` → `setMeta("cursor","0")` → `onApplied(0)` → một lượt nữa để pull từ đầu
   (không gọi đệ quy `shot()`, vì sẽ đụng chính `inFlight` và không chạy).
6. Event áp theo thứ tự trả về; event của op vừa push (`pushed.has(event.opId)`) thì **xoá `fieldTs`
   của đúng các field trong `event.patch`** rồi mới `applyOp(local, {..., deviceId:"server"}, event.at)`.
   Ghi `tasks` từng event, **sau khi hết event mới** `setMeta("cursor", res.cursor)`.
7. `dropOps(opIds)` sau đó; còn op trong outbox → lượt tiếp (tối đa 5). `onApplied(events.length)` cuối lượt.
8. Không nhánh nào ném lỗi ra ngoài: mọi thứ nằm trong try/catch, `shot()` có `.catch` chốt.

`start()`: `online` + `visibilitychange` + `setInterval(15s)` (mỗi tick tự bỏ qua nếu tab ẩn hoặc đang `auth`),
và `shot()` ngay. `stop()`: gỡ listener + clear interval.

## App wiring

- `getDeviceId()` đọc/ghi `localStorage["react-todo.device"]`; mọi op mang `deviceId` này.
- Thêm / xong / sửa / xoá / clear-completed: tạo `Op` (`opId: createId()`, `ts: Date.now()`), `applyOp` ngay
  vào state, `enqueue` + `putTask` trong một chuỗi ghi tuần tự, rồi `shot()` sau 300ms (gộp thao tác liên tiếp).
- Xoá = `patch {deleted:true}` + giữ dòng tombstone trong IndexedDB (UI lọc `deleted`). Clear completed = một
  op mỗi task.
- Undo: mỗi task trong snapshot mà hiện đang thiếu → op `{deleted:false}` + `applyOp` từ tombstone; task thêm
  mới sau khi toast mở (không có trong snapshot) → tombstone, giữ đúng hành vi cũ là biến mất.
- `onApplied` → đọc lại `tasks` từ IndexedDB; chỉ `setState` khi nội dung thật sự khác (so id/title/done/
  deleted/updatedAt) nên tick 15s không gây re-render vô ích.
- Chip status đọc `engine.status()` mỗi 1s (interface không có sự kiện status); `auth` → banner
  "Sync paused: sign in again…" (Task 7 thay bằng AuthGate).

## Tests

`cd react-todo && npm test` → **4 files, 28 tests passed** (14 baseline + 14 mới), ~0.3s.

| # | Test | Kết quả |
|---|---|---|
| 1 | gửi đúng `cursor` đã lưu ("42") + đúng op trong outbox, đúng URL/method/`credentials:"include"`, sau đó cursor="50" và outbox rỗng | pass |
| 2 | event được ghi (`db.tasks.put`) **trước** `setMeta("cursor")` — spy thứ tự trên `tasks.put` + `meta.put` | pass |
| 3 | fetch reject → op còn trong outbox (1), `status()==="offline"`, `shot()` resolve (không ném) | pass |
| 4 | `{reset:true}` → tasks 0 dòng, cursor "0", **2 request** (push + pull lại), `onApplied(0)` được gọi | pass |
| 5 | `shot()` lần hai khi request đầu chưa xong → vẫn 1 request | pass |
| 6 | 401 → `status()==="auth"`, outbox còn 1 op | pass |
| 7 | rebase sau ack: `fieldTs.title` từ `Date.now()` → `5`; event sau `at:6` áp được → title "Y", `fieldTs.title===6` | pass |
| 8 | op enqueue trong lúc request đang chạy → lượt sau gửi tiếp (`[["op-1"],["op-2"]]`), outbox rỗng | pass |
| 9 | thất bại rồi trả op về outbox **đúng thứ tự cũ** (op-1 trước op-2 dù op-2 vào sau) | pass |
| 10 | 404 (chưa deploy) → `offline`, op còn nguyên | pass |
| 11 | 200 nhưng không phải JSON (SPA fallback) → `error`, op còn nguyên | pass |
| 12 | 400 → `error`, lô bị bỏ (0 op) để không kẹt outbox | pass |
| 13 | 5xx → `offline`, op còn, cursor vẫn null | pass |
| 14 | event `opId:null` của máy khác ghi được task chưa có (title + `fieldTs.title=4` + `createdAt=4`) | pass |

Đã kiểm ngược (mutation test) 3 lần: bỏ rebase → test 7 đỏ; bỏ `restoreOutbox` → test 3/6/13 đỏ;
`restoreOutbox` không giữ `seq` → test 9 đỏ. Test không xanh "ăn may".

`npm run build` → xanh (`tsc --noEmit` + vite, 41 modules, `index-Cgwo1Qk_.js` 266.94 kB, css 13.33 kB).
`cd worker && npm test` → **40/40** (worker không bị ảnh hưởng).

## verify_ui

`npm run build` → `npx vite preview --port 4183 --strictPort` → `python3 scripts/verify_ui.py` → tắt server
(port 4183 đã free). Kết quả **giống hệt baseline** Task 0–5:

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
  "mobile_editor_open": 1
}
```

`page_errors` giờ chỉ còn `Failed to load resource: 404` cho `/api/sync` do trình duyệt tự log (không có
worker chạy); **không** có lỗi JS nào, không có `console.error` từ app. Baseline trước đây là `[]` vì app
chưa gọi API nào — xem Concerns.

## Deviations / quyết định

1. **`restoreOutbox` là bắt buộc, không phải tiện tay.** `takeOutbox` (Task 5, giữ nguyên hành vi + test) lấy
   op ra khỏi outbox ngay khi đọc, nên mọi nhánh thất bại phải đặt lại op. Giữ nguyên `seq` để op cũ vẫn đi
   trước op mới: server cấp `at` theo thứ tự nhận, đảo thứ tự có thể làm bản sửa cũ thắng bản sửa mới
   (đúng loại lỗi "mất task" mà brief cảnh báo). Test 9 khoá hành vi này.
2. **400/413/422 bỏ lô, 404/403/5xx giữ lô.** Chỉ 3 mã đầu là "op không hợp lệ" — giữ lại thì mọi lần sync
   sau đều hỏng và chặn luôn phần pull của các thiết bị khác, tức app kẹt offline vĩnh viễn. 404 là "chưa
   deploy / sai đường dẫn", không phải lỗi dữ liệu, nên phải giữ. (Lúc đầu tôi gộp 404 vào nhóm bỏ lô; chạy
   verify_ui thấy server preview trả 404 và outbox bị nuốt, nên đã sửa.)
3. **`dropOps` sau khi ack là no-op** (op đã ra khỏi outbox từ `takeOutbox`); vẫn gọi cho đúng hợp đồng brief.
4. **`reset` chạy như một lượt nữa trong cùng `shot()`**, không đệ quy gọi `shot()`: đệ quy sẽ gặp `inFlight`
   và không làm gì. Giới hạn một lần pull lại để server reset liên tục không thành vòng vô hạn.
5. **`onApplied(0)` khi reset.** Nếu server rỗng sau reset (0 event) mà không báo UI, danh sách cũ còn nằm
   trong state dù IndexedDB đã xoá. App vì thế refresh ở **mọi** lần gọi và tự bỏ qua khi nội dung không đổi.
6. **App không còn hard-delete dòng task** (`deleteTasks` không dùng nữa): tombstone `deleted:true` là cách
   duy nhất để thiết bị khác biết task đã bị xoá. `deleteTasks` vẫn giữ trong `db.ts` cho Task 8/9.
7. **`getDeviceId()` đặt ở `src/lib/storage.ts`** (brief Task 6 chỉ nói "đọc localStorage… bằng `createId()`").
   Task 7 cần `getDeviceId()` trong `src/auth/auth.ts` — chỉ cần re-export từ storage để không có hai bản.
8. **Ghi IndexedDB không debounce**, chỉ debounce phần đẩy lên server (300ms). Nhờ vậy reload/đóng tab ngay
   sau thao tác vẫn còn task + op trong outbox; trước đây (Task 5) mất trong 100ms.
9. **`deviceId` có trong `SyncDeps` nhưng engine không đọc**: op đã mang id riêng và event do server áp luôn
   ghi `updatedBy:"server"` theo brief. Giữ field cho đúng interface.
10. `src/lib/sync.test.ts` có 14 test thay vì 7: thêm các case biên ở bảng trên (thứ tự restore, 404, 200 rác,
    400, 5xx, event lạ, vòng lặp nhiều lượt) — đều là đường có thể mất dữ liệu hoặc kẹt outbox.

## Concerns

- **Cửa sổ mất op khi tab chết giữa request (~vài trăm ms).** `takeOutbox` xoá op khỏi IndexedDB trước khi
  gửi; nếu tab bị kill đúng lúc request đang bay thì op đó không còn để gửi lại. Task đã sửa vẫn nằm trong
  `tasks` local nhưng sẽ không bao giờ lên server. Xử lý triệt để cần journal (ghi lô đang gửi vào `meta`
  trước khi POST, phục hồi lúc khởi động) — ngoài phạm vi brief này; nên làm ở Task 8/9 nếu muốn.
- **`page_errors` của `verify_ui` không còn rỗng** vì app gọi `/api/sync` khi chưa có worker (404 do trình
  duyệt log). Task 7 ghi "chạy verify_ui phải vẫn xanh" — nếu tiêu chí là `page_errors == []` thì Task 7 cũng
  sẽ vướng vì `/api/me`. Đề nghị Task 7 nới tiêu chí thành "không có lỗi JS/unhandled rejection", hoặc
  verify_ui bỏ qua 404 của `/api/*`.
- **`createdAt` lệch giữa hai nguồn:** task tạo trên máy này có `createdAt` mili giây, còn bản server (và bản
  máy khác pull về) có `created_at` = số thứ tự nhỏ. Chỉ ảnh hưởng thứ tự hiển thị trên thiết bị khác
  (task mới của máy kia có thể nằm đầu danh sách); `fieldTs`/merge không bị ảnh hưởng. Task 8 (sortKey/thứ tự)
  nên chốt chuyện này.
- **`priority`/`dueDate`/`note` chưa có UI** nên chưa từng được đẩy; patch của op hiện chỉ chứa field người
  dùng thật sự sửa. Task 8 thêm UI thì chỉ cần mở rộng `patch`, engine không phải sửa.
- **Hai tab cùng mở:** mỗi tab một engine; `takeOutbox` là transaction nên không gửi trùng, nhưng tab này
  không thấy thay đổi của tab kia cho tới tick 15s kế tiếp (hoặc lần shot do thao tác). Không có broadcast
  qua `BroadcastChannel` — ngoài phạm vi Task 6, nên cân nhắc ở Task 8/9.
- **Status `idle` hiển thị "Synced"** ngay từ lần render đầu, trước khi lượt shot đầu xong. Chấp nhận được
  (Task 8 rework UI), nhưng nếu cần đúng thì phải thêm trạng thái "chưa đồng bộ" vào `SyncStatus`.
