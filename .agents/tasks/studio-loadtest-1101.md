# Task: load test 10 client + verify chống nghẽn

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=studio-jobs-queue-1101,studio-server-rescue-1101
subagents=no
approved_at=2026-11-01T10:40+07:00
write_scope=tools/studio-loadtest.mjs
write_scope=.agents/state/LOADTEST-REPORT.md
qc=node tools/studio-loadtest.mjs --clients 10 --report .agents/state/LOADTEST-REPORT.md --dry
-->

## Mục tiêu
Chứng minh bằng số: 10 người dùng cùng dựng (cùng kit và khác kit) không làm sập studio, không ai chờ vô hạn,
không vượt ngân sách Chrome/RAM, restart giữa lúc chạy thì không mất job.

## Việc phải làm
1. Viết `tools/studio-loadtest.mjs` (Node ESM, chỉ `node:` builtin):
   - `--clients N` (default 10), `--port` (default 4399), `--kit` (default: xoay vòng 3 kit khác nhau),
     `--report <path>`, `--dry` (mặc định bật: server chạy `SOKINL_JOB_DRYRUN=1`),
     `--workspace <dir>` (tạo workspace tạm `mkdtemp`, dùng `SOKINL_WORKSPACE`).
   - Khởi động server con: `node sokinl-ai/app/server.mjs` với env `PORT`, `SOKINL_WORKSPACE`, `SOKINL_JOB_DRYRUN=1`,
     chờ `/health` ok (timeout 20 s), tắt sạch ở cuối (`SIGTERM` + đợi).
   - Mỗi client: cookie riêng `sokinl_client=c<i>`, `POST /api/quickstart` (prompt ngắn + kit), rồi `POST /run`
     action pipeline; poll `GET /api/jobs/:id` mỗi 500 ms; ghi lại: thời điểm queued/started/done, `queue.position`,
     `etaSec`, lỗi.
   - Đo và **assert** (fail exit 1 nếu sai):
     a) 10/10 job `done`, không job nào `failed` vì `queue_full`/`timeout`/`client_busy`;
     b) số job heavy chạy đồng thời ≤ `SOKINL_MAX_HEAVY` (2) — suy từ mốc started/finished;
     c) công bằng: max(chờ) ≤ 3 × min(chờ) giữa các client (trừ 2 client đầu được phục vụ trước);
     d) không request nào trả 5xx trong suốt bài test;
     e) `/api/queue` tại đỉnh tải có `heavy.queued.length` > 0 (tức là có xếp hàng thật, không phải chạy hết ngay).
   - Pha 2 (restart): sau 3 s, `SIGKILL` server, start lại **cùng workspace**, `GET /api/jobs?limit=20` phải thấy job
     ở trạng thái `interrupted` (không 404), và `ps` không còn tiến trình con mồ côi của server cũ.
2. Ghi `.agents/state/LOADTEST-REPORT.md` (≤ 40 dòng): bảng 10 client (chờ/ chạy/ tổng giây), số heavy tối đa,
   kết luận pass/fail từng mục a–e, cách chạy lại.

## Acceptance (đo được)
- [ ] `node tools/studio-loadtest.mjs --clients 10 --report .agents/state/LOADTEST-REPORT.md --dry` → exit 0.
- [ ] Report có bảng + 5 dòng a–e đều PASS (hoặc ghi rõ FAIL kèm số đo — không được bịa).
- [ ] Script tự dọn: không để server con chạy, không để workspace tạm > 50 MB, xoá được khi `--keep` không bật.
- [ ] Chỉ ghi 2 file trong `write_scope`.

## Ràng buộc
- Không render video thật (dry-run `sleep 2`), không gọi LLM thật: nếu quickstart cần draft thì chấp nhận dùng
  fallback regex (dry-run đã chặn LLM) — nếu server không hỗ trợ, dùng `POST /api/projects` (tạo rỗng, không draft)
  rồi `POST /run` với action `pipeline` là đủ.
- Nếu phát hiện server chưa có `SOKINL_WORKSPACE`, ghi chú vào report và dùng workspace thật với prefix
  `zz-loadtest-` + dọn sạch sau khi xong (không xoá project của người dùng).

## Báo cáo cần có
Số liệu 5 mục a–e; 1 dòng lệnh chạy lại; rủi ro/điểm nghẽn còn lại.
