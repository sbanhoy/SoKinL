# Task 8 report — Hạn chót, note, priority, filter mới, thùng rác, undo bằng op

**Status:** DONE
**Commit:** `2d829c0` — `feat(web): due dates, notes, trash, op-based undo` (branch `main`, chưa push)
**Tests:** root 57/57 (35 cũ + 22 mới) · `npm run build` xanh · `verify_ui` exit 0, `page_errors []`

## Đã làm

| File | Thay đổi |
|---|---|
| `src/lib/dates.ts` (mới) | `todayISO` dùng `Intl.DateTimeFormat("en-CA", {timeZone:"Asia/Saigon"})` + `formatToParts` (không phụ thuộc dấu phân cách ICU, không dùng `toISOString()`); `formatDue` cắt chuỗi; `addDays` cộng bằng `Date.UTC`; `isOverdue` so chuỗi ISO; `parseDue` hiểu `hôm nay / mai / mốt / thứ 2..7 / chủ nhật / dd/MM / dd/MM/yyyy`, không hiểu thì `null`. |
| `src/lib/dates.test.ts` (mới) | 13 test: 2 ca `todayISO` của brief, `formatDue` (kể cả ngày đầu/cuối năm), `parseDue` cho đủ 5 dạng + ca sai (31/02, 32/01, 00/01, "hôm qua", "tuần sau", chuỗi ISO), `isOverdue` 3 ca, `addDays` qua tháng/năm và qua mốc đổi giờ. |
| `src/lib/undo.ts` (mới) | `UndoEntry {opIds, label, inverse}`; `invertTaskOps` sinh op `{deleted: task.deleted === true}`; `invertPatchOps` so từng field theo đúng thứ tự `PATCH_KEYS` của `shared/merge.ts`, mỗi field một op, ghép task theo id, không tạo op rỗng. Id op lấy từ `createId()` của `lib/storage.ts` (không có bản sinh id thứ hai). |
| `src/lib/undo.test.ts` (mới) | 9 test: xoá 2 task → 2 op `deleted:false` đúng `taskId`/`deviceId`/`ts`, id op không trùng; task đã tombstone thì giữ `deleted:true`; mảng rỗng → `[]`; `invertPatchOps` 2 op cho title+done, op riêng cho `doneAt`, không field thừa, giống nhau → `[]`, ghép theo id, bỏ task chỉ có một bên. |
| `src/types.ts` | `Filter = "today" \| "upcoming" \| "all" \| "done"` + comment định nghĩa từng tab. |
| `src/App.tsx` | Đổi toàn bộ filter/count theo định nghĩa mới; thêm state `trash` + `view`; `addTodo(title, dueDate)` ghi `dueDate` vào cả task lẫn op; `patchTodo` cho note/priority; `runInverse` chạy op đảo ngược qua `db.tasks.get → applyOp → enqueue → putTask` trong `writeChain`; bỏ hẳn snapshot mảng; `restoreFromTrash` cũng là op `deleted:false`; copy tiếng Việt toàn bộ (sync chip, banner, progress, empty state, footer, aria-label). |
| `src/components/TodoInput.tsx` | Hàng chip hạn `Hôm nay` / `Mai` / `Chọn ngày…` / `Không hạn` (mặc định Không hạn), ô `<input type="date">` 1px trong suốt mở bằng `showPicker()` (fallback `focus()` cho Safari cũ), reset về "Không hạn" sau khi thêm; copy + aria tiếng Việt. |
| `src/components/TodoItem.tsx` | Chip hạn cạnh tiêu đề (qua `DueChip`), cờ ưu tiên, nút chevron mở `TaskDetails`, aria-label tiếng Việt, `spellCheck={false}` khi sửa tên. |
| `src/components/DueChip.tsx` (mới) | `formatDue` + class `is-overdue` khi quá hạn; `title` nói rõ "Quá hạn từ …" / "Hạn …". |
| `src/components/TaskDetails.tsx` (mới) | Note textarea 2 dòng tự giãn theo `scrollHeight`, lưu khi blur (Esc huỷ, ⌘/Ctrl+Enter lưu), nút cờ ưu tiên `aria-pressed`; không giật chữ đang gõ khi note sync về từ máy khác. |
| `src/components/TrashView.tsx` (mới) | Danh sách tombstone mới xoá trước, mỗi dòng: tiêu đề gạch ngang, `xoá dd/MM` (từ `updatedAt`), nút "Khôi phục"; rỗng thì "Thùng rác trống."; nút "Quay lại". |
| `src/components/FilterTabs.tsx` | 4 tab `Hôm nay` / `Sắp tới` / `Tất cả` / `Đã xong`, `aria-label="Lọc việc"`. |
| `src/components/icons.tsx` | Thêm `ChevronIcon`, `CalendarIcon`, `FlagIcon` cùng style stroke 1.7. |
| `src/components/UndoToast.tsx` | Nút "Undo" → "Hoàn tác". |
| `src/styles.css` | Chip hạn, `item__body` (wrap tiêu đề + hạn + cờ), `is-overdue` đỏ nhạt (`--overdue` / `--overdue-soft` cho cả 2 theme), nút chevron + panel details, `.trash*`, footer 3 link; breakpoint 520px và 400px để chip/tab vẫn một hàng ở 360–430px; handle kéo neo vào dòng tiêu đề (`top: 22px`) thay vì giữa cả hàng. |
| `index.html` | `lang="vi"`, title "Hôm nay — việc hằng ngày". |
| `scripts/verify_ui.py` | Selector đổi sang `.tabs__tab` + nhãn tiếng Việt (tránh đụng chip "Hôm nay" ở composer), thêm 44 assert (trước chỉ 1) phủ filter/count, chip hạn, quá hạn, undo op, thùng rác, note/priority qua reload, mobile; **không bỏ assert nào**. |
| `README.md` | Cập nhật tính năng/cấu trúc/verify; bỏ câu sai "no dates, projects or sync yet". |

## Đối chiếu interface của brief

Đúng chữ ký: `todayISO(now?)`, `formatDue(iso)`, `parseDue(input, now?)`, `isOverdue(iso, today)`,
`addDays(iso, n)`, `invertTaskOps(tasks, deviceId, now?)`, `invertPatchOps(before, after, deviceId, now?)`,
`UndoEntry {opIds, label, inverse}`, `Filter = "today" | "upcoming" | "all" | "done"`.
Copy đúng: `Hôm nay`, `Sắp tới`, `Tất cả`, `Đã xong`, `Thêm việc…`, `chưa có việc nào`, `x của y xong`,
`Xong hết rồi.`, `Đã xoá “Mua cà phê”` (toast), `Đã xoá (N)`, `Khôi phục`, `Thùng rác`.

## Quyết định (brief không nói, hoặc nói khác thực tế)

1. **"Thứ X" là lần kế tiếp, không bao giờ là hôm nay.** Hôm nay đúng thứ đó thì +7 ngày. Brief ghi
   "ngày thứ Hai kế tiếp" nên hiểu theo nghĩa strict; có test riêng cho ca hôm nay là thứ Hai → 09/11.
2. **`invertPatchOps` sinh một op cho mỗi field đổi** (đúng câu "2 op" của test 9 khi chỉ title+done đổi).
   `doneAt` đổi thì có op riêng, nếu gộp vào op `done` sẽ để lại `doneAt` cũ trên task chưa xong.
   Nhờ vậy cũng không bao giờ có op rỗng.
3. **`invertTaskOps` giữ nguyên `deleted` của snapshot**: App truyền trạng thái TRƯỚC khi xoá nên ra
   `deleted:false`; task vốn đã trong thùng rác thì không bị hồi sinh.
4. **Undo chạy trên dòng thật trong IndexedDB**, không dựng task từ op: đọc row → `applyOp` → `enqueue` →
   `putTask` trong `writeChain`, rồi mới setState. Mỗi lần chạy cấp `opId` mới và `ts = Date.now()`, nên op
   khôi phục luôn mới hơn op xoá ở merge theo field.
5. **Không `dropOps` op xoá cũ khi hoàn tác.** Op xoá có thể đã lên server; giữ cả hai và để op khôi phục
   thắng theo `ts` là đường an toàn nhất. `UndoEntry.opIds` vì thế chỉ là dấu vết để lần outbox, chưa dùng
   để huỷ (xem Concerns).
6. **Filter mặc định vẫn là "Tất cả"** (brief không đổi default, và `verify_ui` cần thấy đủ dòng sau reload).
   Nếu đang ở tab khác mà thêm việc không thuộc tab đó, app tự nhảy sang "Tất cả" thay vì để việc mới biến mất.
7. **Số đếm và danh sách dùng chung một hàm `matchesFilter`**, nên tab và list không thể lệch định nghĩa.
8. **Chip "Không hạn" là mặc định**, và mỗi lần thêm việc xong chip reset về "Không hạn" (giống ô nhập reset).
9. **`Chọn ngày…` mở picker native** bằng `showPicker()`, ô date thật nằm ở 1px opacity 0, `tabIndex=-1`;
   Safari cũ không có `showPicker` thì `focus()` để gõ tay. `verify_ui` bấm chip và kiểm tra không có page error.
10. **Ngày xoá trong thùng rác** = `todayISO(new Date(updatedAt))` rồi `formatDue`, tức ngày Việt Nam, không
    phải ngày UTC của máy.
11. **`sameTasks` so thêm `note/dueDate/priority`** — thiếu ba field này thì sync về sẽ không vẽ lại UI.
12. **`updateAt`-based sort cho thùng rác**, mới xoá lên đầu.
13. **Tương phản và bàn phím**: nhãn nhỏ dùng `--muted` thay `--faint` (4.86:1 light / 7.55:1 dark); icon
    xoá/mở rộng trên cảm ứng để `opacity: 1` (0.72 cũ tụt còn ~2.6:1); `spellCheck={false}` vì từ điển
    trình duyệt là tiếng Anh, gạch đỏ dưới chữ Việt chỉ là nhiễu.
14. **Mobile**: 360/375/390/430px đều một hàng chip và tab 30px, không tràn ngang (đo bằng Playwright).
15. **`README.md` ngoài danh sách file của brief** nhưng đang mô tả sai app ("no dates … or sync yet"), sửa
    luôn trong cùng commit.

## Bằng chứng test

```
npm test            → 7 files, 57/57 passed (35 cũ + 13 dates + 9 undo)
npm run build       → tsc --noEmit + vite build, CSS 20.29 kB / JS 279.55 kB, xanh
python3 scripts/verify_ui.py (vite preview :4183) → exit 0, 45 assert, page_errors []
```

`verify_ui` (47 key, rút gọn phần mới):

```json
{"added":4,"done":2,"counter":"2 của 4 xong","theme":"dark",
 "after_reload":4,"done_after_reload":2,
 "today_filter":2,"upcoming_filter":0,"done_filter":2,"all_filter":4,
 "upcoming_empty":"Chưa có việc nào sắp tới.","tab_counts":["2","0","4","2"],
 "edited":"Reply to Mai — confirm 9am call",
 "picker_active":"Chọn ngày…","due_chip":"03/11","overdue_chip":"01/01","overdue_count":1,
 "chips_reset":"Không hạn","items_with_due":6,
 "after_delete":5,"toast":"Đã xoá “Việc quá hạn”","trash_link_after_delete":"Đã xoá (1)",
 "after_undo":6,"trash_link_after_undo":"Đã xoá (0)",
 "after_clear":4,"after_cmd_z":6,
 "trash_rows":1,"trash_date":"xoá 02/11","trash_after_restore":0,
 "trash_empty_copy":"Thùng rác trống.","after_restore":6,
 "details_open":1,"priority_active":"true","saved_note":"Mang theo storyboard bản 3",
 "saved_priority":"true","flag_in_list":1,
 "keyboard_editor_open":1,"mobile_hint":"Chạm để sửa việc",
 "mobile_no_h_overflow":true,"mobile_editor_open":1,"page_errors":[]}
```

`api_errors_ignored` có 21 dòng, tất cả là 500 của `/api/me|health|sync` khi preview không có worker —
đúng trạng thái offline có chủ đích của AuthGate (Task 7), không phải lỗi trang.

Đo bằng computed style (Playwright): nhãn hạn 11px tương phản 4.86:1 (light) / 7.55:1 (dark); nhãn ghi chú
5.12:1 / 6.65:1; icon xoá trên cảm ứng 4.86:1; `handle` là `display:none` trên `hover:none`.

Soi ảnh bằng `gemini-3.8-flash-high` qua proxy local (4 lượt, `scripts/look.py`). Đã sửa theo nó: chip/tab
rớt dòng ở mobile (thêm breakpoint 520/400px), nhãn overline thiếu tương phản, icon xoá mờ trên cảm ứng,
gạch spellcheck dưới chữ Việt, panel ghi chú lồng hộp (đã làm phẳng), handle kéo lạc xuống đáy hàng mở rộng.
Các than phiền còn lại của model là sai hoặc có từ trước: nó nói checkbox lệch vì handle (handle là
`position:absolute`, mọi checkbox cùng x=185px), "banner lỗi trôi nổi" (dải offline của Task 7), "progress
lệch baseline" (bố cục cũ) — không sửa vì ngoài phạm vi và không đúng.

## Ảnh (gitignored, trong `react-todo/screenshots/`)

`task8-final-light.png`, `task8-final-dark.png`, `task8-final-mobile.png`, `task8-final-trash.png`
+ bộ cũ `desktop-light/dark/hover/empty`, `mobile.png` do `verify_ui` chụp lại.

## Concerns

- **`UndoEntry.opIds` hiện chưa được dùng** để huỷ op xoá trong outbox. Hướng tối ưu sau: nếu op xoá chưa
  rời outbox thì `dropOps` + chỉ ghi op khôi phục, giảm một vòng request; hiện chấp nhận gửi cả hai.
- **Hoàn tác chèn việc về cuối danh sách** (UI lạc quan), vị trí cũ chỉ trở lại sau lần sync/reload kế tiếp vì
  `meta.order` vẫn giữ id đó. Không sai dữ liệu, chỉ là một nhịp nhảy thị giác.
- **`today` tính lại mỗi lần render**, không có timer nửa đêm: app mở qua 00:00 mà không có thao tác/sync nào
  thì tab "Hôm nay" vẫn theo ngày cũ tới lần render sau. Muốn chắc thì thêm `setInterval` cập nhật `today`.
- **Thùng rác không có "xoá vĩnh viễn" và không dọn định kỳ**: tombstone chỉ lớn dần. Cần purge ở Task 9 nếu
  muốn giới hạn dung lượng.
- **`parseDue` không hiểu "tuần sau", "thứ 2 tuần sau", "25/12/26"** (năm 2 số) — cố ý trả `null` thay vì đoán.
- **`dd/MM` luôn lấy năm nay**: gõ "20/12" vào tháng 1 sẽ ra hạn gần 11 tháng trước (quá hạn ngay). Không đoán
  sang năm sau vì như thế là tự sửa ý người dùng.
- **Note/priority không có undo** — brief chỉ yêu cầu undo cho thao tác phá huỷ; `invertPatchOps` đã sẵn để
  nối vào nếu muốn mở rộng.
- **`verify_ui` phụ thuộc ngày chạy thật** ở chip "Mai" (`dd/MM` so bằng regex) và ở ngày xoá trong thùng rác
  (`xoá \d{2}/\d{2}`), nên không brittle theo ngày, nhưng nếu chạy sát nửa đêm thì chip "Mai" có thể đổi ngày
  giữa lúc thêm và lúc assert — rủi ro rất nhỏ, đã ghi lại đây.
- **Sync engine gọi `/api/sync` lặp lại khi offline** (21 request trong một lượt verify) — hành vi có từ Task 6,
  không phải task này, nhưng đáng xem lại ở Task 9.
