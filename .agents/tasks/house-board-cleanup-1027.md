# Task: Dọn bảng việc house + sync trạng thái thật từ .agents/runs

<!-- meta
mode=accept-edits
effort=medium
timeout_min=25
risk=normal
approved_by=lead
approved_at=2026-10-27T08:42+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/scripts/cleanup-board-1027.mjs
write_scope=sokinl-house/data/tasks/**
write_scope=sokinl-house/data/inbox/**
write_scope=.agents/reports/board-cleanup-1027.md
qc=cd sokinl-house && node --check scripts/cleanup-board-1027.mjs
qc=cd sokinl-house && node scripts/cleanup-board-1027.mjs --verify
qc=test -d sokinl-house/data/tasks/archive-20261027
-->

## Bối cảnh
Bảng việc house đang sai trạng thái: 37 registry task (16 `running`, 19 `draft`, 2 `queued`) trong đó 16 "running" thực tế đã có run `.agents/runs/<task_id>__*/RESULT.json` status=done từ tối qua. Nhiều task rác tự sinh từ chat gemma4 với tiêu đề lặp ("Điều phối và kiểm soát chất lượng tác vụ các phòng ban", "Chưa có kế hoạch", "Chờ chỉ đạo", "Vì sao?", "Sao cứ điều phối hoài vậy", "Đang hỏi em..."). Cần: sync trạng thái thật + archive task rác (KHÔNG xoá).

## Việc phải làm
1. Viết `sokinl-house/scripts/cleanup-board-1027.mjs` (idempotent, hỗ trợ `--dry-run` và `--verify`):
   - Quét `sokinl-house/data/tasks/*.json` (bỏ qua thư mục archive).
   - Map run: tìm `.agents/runs/<task_id>__*` (glob theo prefix; lấy run mới nhất nếu nhiều). Nếu có `RESULT.json` → cập nhật registry: `status` = status trong RESULT (`done|failed|partial|blocked|running`), thêm `run_id`, `synced_at`.
   - Task không có run và đang `running|queued|verifying` → đổi về `draft` (chưa từng chạy thật).
   - Task rác (tiêu đề plan khớp regex `Điều phối và kiểm soát chất lượng tác vụ các phòng ban|Chưa có kế hoạch|Chờ chỉ đạo|Vì sao\?|Sao cứ điều phối hoài vậy|Đang hỏi em`) → chuyển cặp `<id>.json` + `<id>.md` sang `sokinl-house/data/tasks/archive-20261027/` (dùng rename, không xoá), kèm `data/inbox/<id>.json` nếu có.
   - `--verify`: exit 0 khi (a) không còn JSON nào status `running` không khớp run đang chạy; (b) mọi task có run đã được sync; (c) archive dir tồn tại; (d) idempotent (chạy lại không đổi gì).
2. Chạy `node scripts/cleanup-board-1027.mjs --dry-run` → ghi số liệu; sau đó chạy thật.
3. Verify: `node scripts/cleanup-board-1027.mjs --verify` exit 0; in counts trước/sau (tổng, done/draft/failed, đã archive); `ls sokinl-house/data/tasks/archive-20261027 | wc -l` ≥ 13*2 (json+md).
4. Không đụng `data/jobs/**` (giữ báo cáo/patch cũ). Không restart service (chỉ đọc/ghi dữ liệu).
5. Ghi `.agents/reports/board-cleanup-1027.md`: trước/sau, danh sách archive (5 id đầu), mapping run→status, cách rollback (chuyển file từ archive về).

## Acceptance
- [ ] `--verify` exit 0; không còn trạng thái `running` giả; task có run đã sync đúng status.
- [ ] Archive có ≥13 task rác (json+md), dữ liệu không bị xoá; idempotent.
- [ ] Không sửa file ngoài write_scope; JSON result đúng schema.

## Ràng buộc
- Chỉ thao tác trong `sokinl-house/data/{tasks,inbox}`; không sửa `.agents/runs/**`.
- Không in token/mật khẩu. Không tạo task mới.

## Báo cáo cần có
Số liệu trước/sau; danh sách archive; mapping run; rollback; next.
