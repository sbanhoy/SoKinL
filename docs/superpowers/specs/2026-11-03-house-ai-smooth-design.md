# Bảng việc HOUSE — AI chạy mượt, có leo bậc và có tiền — thiết kế

Ngày: 2026-11-03 · Trạng thái: anh Long đã nói "cứ làm" (bỏ vòng duyệt) · Người viết: DSH

## 1. Ý định

Plan trước đã làm được việc "giao cho `ai:*` là worker chạy". Nhưng đường chạy còn ba lỗ hổng
khiến nó chưa dùng được như hệ thống thật: model rẻ fail là việc chết luôn (không leo bậc), trạng thái
có thể trôi (orphan run, báo tin sai cho việc người đã đóng, mất tin lúc boot), và tiền không nhìn thấy
ở đâu ngoài file CSV.

Mục tiêu: giao việc một lần, hệ thống tự chọn model rẻ nhất còn chạy được, tự leo bậc khi fail,
không bao giờ để run mồ côi, không báo tin sai, và tiền hiện ngay trên bảng.

## 2. Mục tiêu / không phải mục tiêu

**Mục tiêu**
- Leo bậc model tự động: `glm-5.3-flash` → `mimo-v2.6-pro` → `glm-5.3-flashx` (tối đa 3 lần thử/việc).
- Mỗi lần thử là một run riêng, có model và giá ghi lại, không đè lên lần trước.
- Không sinh run mồ côi: dòng `task_runs` ghi trước khi spawn, spawn lỗi thì đóng dòng đó ngay.
- Không báo Telegram sai: chỉ báo khi trạng thái việc thật sự đổi do worker.
- Tiền hiện trên bảng: hôm nay/tuần so với trần, cập nhật mỗi lần tải.
- Tải bảng không N+1: một query lấy run cho cả danh sách.

**Không làm (v1)**
- Không tự chọn model theo loại việc (chỉ leo bậc khi fail).
- Không dashboard riêng, không biểu đồ.
- Không đụng tầng CEO planner/jobs của workstream khác.

## 3. Ràng buộc

- Không thêm dependency. Node 26, `node:sqlite`, `node:test`.
- `HOUSE_AI_DISPATCH=0` vẫn tắt sạch (dispatch, leo bậc, watcher).
- Trần chi phí giữ nguyên: `HOUSE_AI_DAILY_CAP` (20), `HOUSE_AI_WEEKLY_CAP` (50), đọc `cc-usage.csv`.
- Mọi ghi dữ liệu có `actor`; actor của worker là `worker:<persona>`.
- Chuỗi tiếng Việt có dấu; giờ `Asia/Saigon`; commit nhỏ theo task.

## 4. Cách làm

### 4.1 Leo bậc (`board-dispatch.mjs`, `run-watcher.mjs`)

- `MODEL_LADDER` giữ nguyên thứ tự, thêm `MAX_ATTEMPTS = 3`.
- `dispatchBoardTask(db, task, deps)` nhận `attempt` (mặc định 1) và chọn `MODEL_LADDER[attempt-1]`;
  `task.model` nếu có thì thắng ladder (đường anh chỉ định tay).
- Task file mỗi lần thử: `.agents/tasks/board-<short>-a<attempt>.md`, `write_scope`
  `sokinl-house/out/board-<short>/a<attempt>/**` để hai lần thử không giẫm lên nhau.
- `task_runs` thêm hai cột `attempt INTEGER NOT NULL DEFAULT 1` và `model TEXT`
  (migrate idempotent bằng `PRAGMA table_info`).
- Watcher, khi run `failed|timeout` và `attempt < MAX_ATTEMPTS` và ngân sách còn: đóng dòng cũ
  (`finishRun`), gọi `dispatchBoardTask(..., {attempt: attempt+1})`, ghi event `to_value = model=...`,
  Telegram "leo bậc 2/3 sang mimo-v2.6-pro vì glm-5.3-flash lỗi". Hết bậc hoặc chạm trần → `blocked`
  kèm lý do nêu đủ model đã thử.

### 4.2 Không run mồ côi (`board-dispatch.mjs`)

Đổi thứ tự: ghi task file → `upsertRun(state='dispatched', model, attempt)` → spawn. Spawn lỗi thì
`finishRun(failed)` rồi trả `{ok:false, code:"spawn_failed"}`. Như vậy không còn cửa sổ "đã spawn
nhưng chưa có dòng run".

### 4.3 Không báo sai, không báo hai lần (`run-watcher.mjs`, `tasks-db.mjs`)

- `finishRun` chỉ cập nhật khi `state IN ('dispatched','running')` và trả `null` khi không đổi gì;
  watcher chỉ gửi Telegram khi `finishRun` trả về dòng thật (tức là chính nó giành được quyền đóng run).
  Hai process cùng DB thì chỉ một cái báo.
- Chỉ báo khi worker thật sự đổi trạng thái việc (patchTask ok và trạng thái cũ là `todo`/`doing`).
  Việc người đã đóng (`review|done|blocked`) chỉ ghi event, không gửi tin.

### 4.4 Boot đúng thứ tự (`index.mjs`)

`loadDotEnv` → `initTelegram` → `startRunWatcher` trong callback `server.listen`, để lượt sync đầu
đã có token Telegram. Shutdown vẫn `runWatcher.stop()`.

### 4.5 Tải bảng không N+1 (`tasks-db.mjs`, `tasks-api.mjs`)

`listRunsFor(db, taskIds)` một query `WHERE task_id IN (...)`, trả Map; `listRoute` dùng Map đó thay
cho `getRun` từng việc.

### 4.6 Tiền trên bảng (`tasks-api.mjs`, `ViecPage.jsx`, `viec.css`)

`GET /api/ai-usage` → `{today, week, dailyCap, weeklyCap}` (dùng `readSpend` + `checkBudget`).
Dòng nhỏ trên đầu bảng: `AI hôm nay $0.02 / $20 · tuần $0.02 / $50`, ẩn khi cả hai bằng 0.
Không thêm route UI mới.

## 5. Dữ liệu

```sql
ALTER TABLE task_runs ADD COLUMN attempt INTEGER NOT NULL DEFAULT 1;
ALTER TABLE task_runs ADD COLUMN model TEXT;
```
(áp bằng kiểm `PRAGMA table_info`, chỉ chạy khi thiếu cột)

## 6. Nghiệm thu

1. Task fail bậc 1 → tự chạy bậc 2 với model khác, event ghi model mới, Telegram nói rõ lý do leo.
2. Fail cả 3 bậc → việc `blocked`, lý do nêu 3 model đã thử, không leo nữa.
3. Chạm trần chi phí giữa chừng → không leo, `blocked` lý do trần.
4. `cc-task` không tồn tại → không có dòng `task_runs` sống sót.
5. Việc người đã chuyển `review` khi worker xong → không tin Telegram, chỉ event.
6. Hai watcher cùng DB → chỉ một tin Telegram cho một run.
7. `GET /api/ai-usage` trả số khớp `cc-usage.csv`; bảng hiện dòng tiền, không tràn 390px.
8. `npm test` xanh, `npm run build` xanh, `python3 scripts/verify_viec.py` exit 0.

## 7. Việc để builder tự quyết

- Tên cột/thứ tự migrate, cách đặt tên hậu tố `-a<attempt>`.
- Nội dung câu Telegram, vị trí dòng tiền trên bảng.
- Có gộp `readSpend` vào `tasks-api` hay tách `ai-usage.mjs`.
