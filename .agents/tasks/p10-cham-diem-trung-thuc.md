# Task: P10 — chấm điểm video qua gateway, bản thắng ghi lý do thắng trung thực

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=30
risk=normal
approved_by=anh Long ("Tiếp tục" — sửa tiếp lỗi DSH, 25/11/2026)
approved_at=2026-11-25T07:05+07:00
resource=light
subagents=no
write_scope=tools/youtube/user-loop/rubric-score.mjs
write_scope=tools/youtube/user-loop/rubric-score.test.mjs
write_scope=tools/youtube/user-loop/queue-writer.mjs
write_scope=tools/youtube/user-loop/queue-writer.test.mjs
write_scope=.agents/runs/p10-cham-diem-trung-thuc/**
qc=bash tools/night/checks/check-p10-p11b.sh p10
-->

## Bối cảnh
Lỗi P10: bộ chấm `rubric-score.mjs` gọi thẳng Command Code bằng `fetch` (không có sổ chi phí), và `pickWinner` trong `queue-writer.mjs` vẫn chọn "bản thắng" khi cả hai bản chưa có điểm hoặc chênh nhau trong mức nhiễu, làm A/B trông như thật. Người duyệt cuối vẫn là anh Long; việc này chỉ làm số liệu trung thực. Đọc `tools/llm/README.md` (gateway: `chat({caller, messages, maxTokens, timeoutMs})` → `{ok,text,status,usage,error}`).

## Việc
1. `rubric-score.mjs` `callOnce`: thay `fetch(.../chat/completions)` bằng `chat()` của `../../llm/gateway.mjs`, `caller: "rubric-score"`, giữ nguyên messages (text + ảnh), `maxTokens` ≥ 8000, timeout như cũ. Giữ hành vi trả về `{ok, reason, ...}` cho phần còn lại của file. Bỏ `readKey`/`BASE` nếu không còn dùng. Model vẫn là `deepseek/deepseek-v4.1-flash` (gateway tự dùng).
2. `queue-writer.mjs` `pickWinner`: GIỮ NGUYÊN cách chọn winKey hiện có. Thêm vào `queue.selectedWinner` (và vào object trả về) hai trường:
   - `scored`: false khi cả hai bản không có điểm; true khi có ít nhất một bản có điểm.
   - `winReason`: `"no_scores"` (cả hai null) · `"one_scored"` (chỉ một bản có điểm) · `"within_noise"` (cả hai có điểm và |chênh| < 5) · `"score"` (chênh ≥ 5). Có quy tắc hoà/A1 đang có thì vẫn ghi theo 4 giá trị trên dựa vào điểm.
   - `pickWinner` phải chạy được với `rubric: null`.
3. Thêm test cho 4 trường hợp winReason (queue-writer.test.mjs) và cho callOnce đi qua gateway (rubric-score.test.mjs, giả lập `chat`). Toàn bộ `node --test tools/youtube/user-loop/` xanh, số test tăng.

## Kết thúc
Chạy đủ `qc=`; fail thì sửa tối đa 2 vòng. KHÔNG đọc/sửa `tools/night/checks/**` (bộ kiểm có khoá hash, sửa là bị chấm FAIL). Không chạy ca thật, không gọi mạng trong test, không đụng queue thật `.agents/state/daily-publish-queue.json`. RESULT.md có mục `Lệch spec`. RESULT.json ĐÚNG MẪU: {"status":"done|failed|blocked","files":[...],"qc":[{"cmd":"...","status":"PASS|FAIL"}],"lech_spec":[]}.
