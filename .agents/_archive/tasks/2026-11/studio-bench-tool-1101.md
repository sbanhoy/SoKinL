# Task: tools/studio-bench.mjs — đo lại năng lực studio sau P0

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=25
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-01T12:22+07:00
write_scope=tools/studio-bench.mjs
qc=node --check tools/studio-bench.mjs
qc=node tools/studio-bench.mjs --url http://127.0.0.1:4317 --secs 3 --conc 20 --quick
-->

## Mục tiêu
Một lệnh cho ra bảng số đo năng lực studio (dùng lại sau mỗi lần nâng cấp):
req/s + p50/p95 cho các endpoint đọc, độ trễ upload, và RAM tăng thêm khi nhận file.

## Việc phải làm
1. `tools/studio-bench.mjs` (Node ESM, chỉ `node:` builtin, không dependency):
   - `--url` (mặc định `http://127.0.0.1:4317`), `--secs` (4), `--conc` (20), `--quick`
     (bỏ phần upload), `--json` (in JSON thay bảng).
   - Đo tuần tự, in bảng:
     `GET /health` · `GET /api/kits` · `GET /api/projects` · `GET /api/projects/<id đầu tiên>` ·
     `GET /api/queue` — mỗi dòng: req/s, p50, p95, số lỗi 5xx.
   - Phần upload (trừ `--quick`): tạo 1 file 20 MB trong `os.tmpdir()`, POST vào
     `/api/projects/<id>/raw/bench-<ts>.bin`, đo thời gian + tốc độ MB/s, **xoá file vừa upload**
     (`DELETE` không có route ⇒ gọi `POST /api/projects/<id>/raw/…` là cách duy nhất; file rác phải
     dọn bằng cách ghi vào project tạm — xem mục 2).
   - Lấy `<id>` từ `GET /api/projects` (project đầu tiên). Không có project nào → bỏ phần detail + upload.
2. Không để rác: upload vào project **tạm** tạo bằng `POST /api/projects {kit:"tech", slug:"zz-bench-<ts>"}`,
   xong thì in đường dẫn thư mục để người chạy tự xoá (script không xoá project để tránh tai nạn).
3. In dòng kết luận: `listProjects OK nếu ≥ 1000 req/s`, `detail OK nếu ≥ 500 req/s`,
   upload OK nếu ≥ 5 MB/s trên localhost. Exit code 0 nếu tất cả ngưỡng đạt, 1 nếu không (trừ `--quick`
   thì chỉ cần listProjects).
4. Không gọi endpoint ghi nào ngoài `POST /api/projects` (tạo project bench) và upload ở trên.

## Acceptance (đo được)
- [ ] `node --check` sạch; `node tools/studio-bench.mjs --url http://127.0.0.1:4317 --secs 3 --conc 20 --quick` chạy < 30 s, in bảng, exit 0.
- [ ] Không sửa file nào ngoài `tools/studio-bench.mjs`.
- [ ] Nếu server chưa có cache (`/api/projects` < 1000 req/s) thì in `FAIL` đúng ngưỡng, không bịa số.

## Ràng buộc
- Không restart, không kill server. Chỉ HTTP ra `--url`.
- Bảng in tiếng Việt có dấu, số làm tròn 1 chữ số thập phân.

## Báo cáo cần có
Output bảng mẫu (dán nguyên), exit code, rủi ro.
