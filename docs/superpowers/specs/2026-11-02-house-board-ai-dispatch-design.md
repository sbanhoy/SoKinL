# Bảng việc HOUSE → chạy worker AI ngay khi giao — thiết kế

Ngày: 2026-11-02 · Trạng thái: chờ anh Long duyệt · Người viết: DSH

## 1. Ý định và lý do

Bảng việc đã chạy, nhưng giao việc cho `ai:*` mới chỉ là cái nhãn: không sinh task, không chạy worker,
không ai biết. Anh Long chọn **chạy ngay khi giao**. Mục tiêu: giao việc trên điện thoại, worker chạy nền,
xong thì việc tự về `Chờ kiểm` và có tin Telegram, không phải mở thêm Job AI.

## 2. Mục tiêu / không phải mục tiêu

**Mục tiêu**
- Giao hoặc đổi người nhận sang persona `ai:*` → sinh spec worker và dispatch ngay, không cần bấm duyệt.
- Trạng thái việc phản ánh trạng thái thật của run: `doing` khi chạy, `review` khi xong, `blocked` khi lỗi.
- Có tin Telegram lúc giao và lúc xong/lỗi, kèm đường dẫn run.
- Không dispatch trùng, không dispatch lại một việc đã có run đang sống.

**Không làm (v1)**
- Không cho worker tự sửa trạng thái việc trực tiếp; chỉ server đọc run rồi ghi.
- Không tự `done`: xong luôn về `review`, người kiểm bấm `done`.
- Không hỗ trợ việc giao cho persona mà không có ghi chú (xem §7).
- Không làm hàng đợi riêng, không sửa `.agents/bin/gem-task`.

## 3. Ràng buộc

- `AGENTS.md §0.2`: worker free, không bật goal, chi phí 0đ; dispatch là spawn `gem-task` sẵn có.
- Không thêm dependency. Node 26, `node:sqlite`.
- Không đụng `/api/workflow` hiện có, không đổi format `.agents/tasks` mà `gem-task` đang đọc.
- Mọi thay đổi dữ liệu phải có `actor`, không để trống.
- Service chạy bằng launchd, restart bằng `launchctl kickstart`.

## 4. Cách làm (đã chốt với anh Long: chạy ngay)

Tái dùng dây chuyền có sẵn nhưng **chạy bằng `cc-task`**, không phải `gem-task`:
`cc-task` đã có sẵn `.agents/bin/cc-task` + `.agents/config/cc-routing.json` (role → model, giá, usage CSV).
`gem-task` chỉ dùng khi việc cần Gemini (ảnh/vision) và anh chọn rõ, không phải mặc định.

1. **Bắt sự kiện giao việc** trong `PATCH /api/tasks/:id` (và `POST` nếu tạo kèm assignee `ai:*`):
   sau khi ghi DB thành công, nếu `assignee` bắt đầu bằng `ai:` và việc chưa có run đang sống → gọi
   `dispatchBoardTask(task)`.
2. **Sinh spec** `.agents/tasks/board-<8 ký tự id>.md` từ việc: tiêu đề, ghi chú (mục tiêu + input),
   hạn, phòng của persona, acceptance mặc định. Meta: `mode=accept-edits`, `effort=medium`,
   `model=<theo bậc thang bên dưới>`, `timeout_min=20`, `risk=normal`, `approved_by=board`,
   `resource=normal`, `subagents=no`, `write_scope=sokinl-house/out/board-<short>/**`.
3. **Dispatch**: `bash .agents/bin/cc-task run .agents/tasks/board-<short>.md` (spawn nền, ghi
   `.agents/runs/<task>__<ts>/`). Không dùng `dispatchTask` của `gem-task` cho đường mặc định.
   Nếu wrapper trả lỗi (scope, thiếu file, hết slot, chạm trần chi phí) → việc sang `blocked` với
   `blockedReason` tiếng Việt, có event.

### 4.1 Bậc thang model (mặc định rẻ, leo thang có kiểm soát)

| Bậc | Model | Giá in/out ($/1M) | Khi nào |
|---|---|---|---|
| 1 | `z-ai/glm-5.3-flash` | 0.15 / 0.50 | Mặc định mọi việc giao AI (anh Long chốt 2026-11-02) |
| 2 | `xiaomi/mimo-v2.6-pro` | 0.43 / 0.87 | Bậc 1 fail 1 lần, hoặc việc nhiều bước |
| 3 | `z-ai/glm-5.3-flashx` | 0.37 / 1.25 | Bậc 2 fail, cần tốc độ |
| 4 | `moonshotai/Kimi-K3.1-Pro` | 2.00 / 10.00 | Bậc 3 fail, việc khó nhiều bước |
| 5 | Gemini 3.8 Flash High (`gem-task`) | 0đ nhưng quota | Anh chọn rõ, hoặc 4 bậc trên fail |

- Model ghi thẳng trong meta task (`model=z-ai/glm-5.3-flash`), không phụ thuộc role trong
  `cc-routing.json`; role `code_fast` chỉ dùng khi cần đổi nhanh toàn bộ.
- `HOUSE_AI_FREE_ONLY=1` → luôn dùng role `free` (`reflection/beam:free`, 0đ) trước.
- Trước mỗi dispatch đọc `.agents/state/cc-usage.csv`: chi hôm nay ≥ `cap_5h` ($20) hoặc tuần ≥ `cap_week`
  ($50) → không dispatch, việc `blocked` lý do "Chạm trần chi phí Command Code hôm nay".
- Model thực tế và tiền của run ghi vào event (`to_value` = `model=$0.0xx`) và tin Telegram.
4. **Theo dõi**: một vòng quét trong server (10 giây/lần, chỉ chạy khi có việc đang chờ) đọc trạng thái run
   từ `.agents/queue` và `.agents/runs/*/RESULT.json` (đúng nguồn `workflow.mjs` đang dùng):
   `queued|running` → `doing`; `done` → `review`; `failed|timeout|stopped` → `blocked`.
   Ghi event `action='status'` với `actor='worker:<personaId>'`, chống ghi đè bằng `version` (conflict thì
   đọc lại một lần, không ghi đè thay đổi của người).
5. **Telegram**: gửi khi dispatch ("Đã giao … cho Bảo Ngọc, đang chạy") và khi kết thúc (xong → chờ kiểm,
   hoặc lỗi + lý do), kèm đường dẫn run. Dùng `sendTelegramMessage` sẵn có.

## 5. Dữ liệu

Bảng mới `task_runs` (migrate idempotent, cùng file `tasks-db.mjs`):

```sql
CREATE TABLE task_runs (
  task_id TEXT PRIMARY KEY,      -- 1 run sống / việc
  run_id TEXT NOT NULL,          -- id của gem-task / thư mục run
  task_file TEXT NOT NULL,       -- .agents/tasks/board-<short>.md
  persona TEXT NOT NULL,         -- ai:staff-p1-1
  state TEXT NOT NULL,           -- dispatched|running|done|failed|stopped
  dispatched_at INTEGER NOT NULL,
  finished_at INTEGER,
  last_checked INTEGER NOT NULL
);
```

Một việc có run ở trạng thái `dispatched|running` thì không dispatch lại. Giao lại cho persona khác chỉ
được khi run cũ đã kết thúc.

## 6. Giao diện

- Chip trên thẻ/sheet: `AI đang chạy`, `AI xong, chờ kiểm`, `AI lỗi` + nút `Xem run` (mở Job AI, lọc theo id).
- Nút `Chạy lại` trong sheet khi việc `blocked` do worker lỗi (gọi lại dispatch, có xác nhận).
- Không thêm màn hình mới.

## 7. Chặn và thoát hiểm

- Việc giao cho `ai:*` mà ghi chú rỗng hoặc < 40 ký tự → **không dispatch**, việc sang `blocked` với lý do
  "Thiếu mô tả để giao AI"; tránh worker chạy mò trên tiêu đề một dòng.
- Công tắc chung: biến môi trường `HOUSE_AI_DISPATCH=0` tắt toàn bộ (không spawn, không đổi trạng thái).
- Trần chi phí: `HOUSE_AI_DAILY_CAP` (mặc định $20) và `HOUSE_AI_WEEKLY_CAP` (mặc định $50), đọc từ
  `cc-usage.csv`; chạm trần thì chặn như trên.
- Run quá `timeout_min` → coi như `failed`, việc `blocked` kèm lý do; không tự chạy lại.
- Mất kết nối Telegram: chỉ log, không chặn dispatch.
- Nếu `dispatchTask` không tìm thấy `.agents/bin/gem-task` → `blocked` + lý do rõ, không crash server.

## 8. Nghiệm thu

1. Trên điện thoại: tạo việc có ghi chú ≥ 40 ký tự, giao Bảo Ngọc → trong 15 giây việc `doing`, có file
   `.agents/tasks/board-*.md`, có tin Telegram.
2. Worker xong → việc tự sang `review`, lịch sử có dòng của `worker:ai:staff-p1-1`, Telegram báo xong.
3. Worker lỗi (giả lập bằng task sai scope) → `blocked` + lý do, không có run thứ hai.
4. Giao lại cùng persona khi đang chạy → không sinh task thứ hai.
5. `HOUSE_AI_DISPATCH=0` → giao việc không chạy gì, việc vẫn lưu bình thường.
6. `npm test` xanh, có test cho các nhánh trên.

## 9. Việc để builder tự quyết

- Tên hàm/file (`board-dispatch.mjs`), cách đặt tên `board-<short>`.
- Cách đọc trạng thái run chi tiết (dùng lại helper nào của `workflow.mjs`).
- Khoảng quét 10 giây có thể chỉnh.
- Nội dung câu Telegram.

## 10. Ghi chú rủi ro

- Việc "sắp xếp nhân sự" là quyết định của người, không phải việc code; worker sẽ trả báo cáo chứ không
  làm thay. Vì vậy acceptance mặc định là "RESULT.json status=done + báo cáo trong out/board-<short>/".
- Chạy ngay nghĩa là mỗi lần giao cho AI tốn một slot worker (2 slot). Việc dồn dập sẽ xếp hàng, không mất.
