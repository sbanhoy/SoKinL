# Task 8: Hạn chót, note, priority, filter mới, thùng rác, undo bằng op

**Repo:** `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`

Đây là task duy nhất đổi giao diện. UI hiện có đã tốt: giữ nguyên bố cục, token màu, checkbox vẽ tay,
toast. Chỉ thêm thứ cần cho dùng hằng ngày, và đổi undo sang op để sync hiểu được.

**Files:**
- Create: `src/lib/dates.ts`, `src/lib/dates.test.ts`, `src/lib/undo.ts`, `src/lib/undo.test.ts`,
  `src/components/DueChip.tsx`, `src/components/TaskDetails.tsx`, `src/components/TrashView.tsx`
- Modify: `src/App.tsx`, `src/components/TodoItem.tsx`, `src/components/TodoInput.tsx`,
  `src/components/FilterTabs.tsx`, `src/types.ts`, `src/styles.css`

**Interfaces (exact):**

```ts
// src/lib/dates.ts
export function todayISO(now?: Date): string;              // 'YYYY-MM-DD' theo Asia/Saigon
export function formatDue(iso: string): string;            // '02/11'
export function parseDue(input: string, now?: Date): string | null;
export function isOverdue(iso: string, today: string): boolean;
export function addDays(iso: string, n: number): string;

// src/lib/undo.ts
export interface UndoEntry { opIds: string[]; label: string; inverse: Op[] }
export function invertTaskOps(tasks: Task[], deviceId: string, now?: () => number): Op[];
export function invertPatchOps(before: Task[], after: Task[], deviceId: string, now?: () => number): Op[];

// src/types.ts
export type Filter = "today" | "upcoming" | "all" | "done";
```

Luật ngày (quan trọng, đây là chỗ dễ sai nhất):
- `todayISO` lấy ngày theo giờ Việt Nam, **không** dùng `toISOString()` (UTC sẽ lùi 1 ngày sau 17:00 giờ VN).
  Cách đúng: format bằng `Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Saigon" })` rồi lấy `YYYY-MM-DD`.
- `parseDue` hiểu: `"hôm nay"`, `"mai"`, `"mốt"`, `"thứ 2"`..`"thứ 7"`, `"chủ nhật"`, `"dd/MM"`, `"dd/MM/yyyy"`.
  Không hiểu → trả `null` (không đoán, không auto-correct). So khớp không phân biệt hoa thường, bỏ khoảng trắng đầu cuối.
- `formatDue` chỉ cắt chuỗi `YYYY-MM-DD` → `dd/MM`, **không** đi qua `new Date(iso)`.

`invertTaskOps(tasks, deviceId)`: với mỗi task tạo op `{ patch: { deleted: false } }` (khôi phục) hoặc
nếu task đã `deleted` thì `{ deleted: true }`; dùng cho undo xoá và undo "xoá việc đã xong".
`invertPatchOps(before, after)`: so sánh từng field trong `TaskPatch` giữa bản before/after, sinh op đặt lại
giá trị cũ. Không được tạo op rỗng.

**UI cần thêm:**
- Dưới ô nhập: một hàng chip chọn hạn (`Hôm nay`, `Mai`, `Chọn ngày…`, `Không hạn`). Mặc định "Không hạn".
  `Chọn ngày…` mở `<input type="date">` ẩn.
- `TodoItem`: hiện `formatDue(task.dueDate)` cạnh tiêu đề; quá hạn thì thêm class `is-overdue` (màu đỏ nhạt,
  không đỏ tươi). Nút mở rộng (chevron) hiện `TaskDetails`: note (textarea 2 dòng tự giãn) + nút gắn cờ ưu tiên.
- Filter: `Hôm nay` (dueDate ≤ today hoặc dueDate null, chưa xong), `Sắp tới` (dueDate > today), `Tất cả`, `Đã xong`.
  Count trên tab đúng theo định nghĩa trên.
- `TrashView`: danh sách task `deleted === true`, mỗi dòng có "Khôi phục" và ngày xoá (`updatedAt` → `dd/MM`).
  Đi vào bằng link nhỏ ở footer "Đã xoá (N)".
- Undo: bỏ cơ chế snapshot mảng. Mỗi thao tác phá huỷ lưu `UndoEntry.inverse` (ops), `⌘Z` chạy các op đó
  qua cùng đường sync (`applyOp` local + `enqueue` + `shot`). Toast giữ nguyên chữ tiếng Việt, ví dụ
  `Đã xoá “Mua cà phê”`.
- Toàn bộ chuỗi còn lại dịch sang tiếng Việt: `Hôm nay`, `Việc`, `chưa có việc nào`, `x của y xong`,
  `Xong hết rồi.`, `Thêm việc…`, `Đã xong`, `Tất cả`, `Sắp tới`.

**Tests:**
`src/lib/dates.test.ts`
1. `todayISO(new Date("2026-11-02T16:30:00Z"))` → `"2026-11-02"` (đã là 23:30 giờ VN).
2. `todayISO(new Date("2026-11-02T17:30:00Z"))` → `"2026-11-03"` (qua nửa đêm giờ VN).
3. `formatDue("2026-11-02")` → `"02/11"` với `TZ=UTC` trong env test.
4. `parseDue("mai", new Date("2026-11-02T03:00:00Z"))` → `"2026-11-03"`.
5. `parseDue("thứ 2", ...)` → ngày thứ Hai kế tiếp.
6. `parseDue("31/02/2026")` → `null` (ngày không tồn tại).
7. `isOverdue("2026-11-01","2026-11-02")` → true; `("2026-11-02","2026-11-02")` → false.

`src/lib/undo.test.ts`
8. xoá 2 task → `invertTaskOps` trả 2 op `deleted:false`, đúng `taskId`.
9. `invertPatchOps` cho 1 task đổi `title` + `done` → 2 op đặt lại giá trị cũ, không có field thừa.
10. before/after giống nhau → trả `[]`.

**Steps:** test trước (fail), implement, `npm test` xanh, `npm run build` xanh, chạy
`npm run build && npx vite preview --port 4183 &` + `python3 scripts/verify_ui.py` (sửa script nếu cần vì
nhãn filter đổi sang tiếng Việt — sửa selector, không nới assertion), commit `feat(web): due dates, notes, trash, op-based undo`.

**Báo cáo:** ghi vào `docs/superpowers/plans/briefs/task-8-report.md`. Trả lời cuối: status, commit hash,
1 dòng test summary, lo ngại.
