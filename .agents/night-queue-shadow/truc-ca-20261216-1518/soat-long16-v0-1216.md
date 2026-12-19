# Task: Rà trạng thái long16 v0 so với mốc M1208-LONG16 (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-16T15:18:00+07:00
map_note=khong-doi: chỉ đọc mã long16 và ghi báo cáo, chưa sửa hay dựng
muc_tieu_cha=M1208-LONG16
write_scope=.agents/runs/soat-long16-v0-1216/**
qc=test -f .agents/runs/soat-long16-v0-1216/BAO-CAO.md
qc=test -f .agents/runs/soat-long16-v0-1216/RESULT.json
-->

## Mục tiêu
Rà trạng thái `long16` v0 so với mốc `M1208-LONG16` ("`long16` v0 qua bộ kiểm") và yêu cầu còn thiếu ghi trong lộ trình (phụ đề/b-roll/cắt lặng). Chỉ đọc mã, dữ liệu và kết quả bộ kiểm đã có trong workspace; ghi báo cáo làm căn cứ trước khi đề xuất việc v1. Không sửa mã, không render, không gọi mạng.

## Input (chỉ đọc)
- `map/kenh/lo-trinh.md` mốc `M1208-LONG16` và mục "Hiện trạng so với mốc 08/12" (dòng 22, 38–40)
- `tools/vfx/long16/` (gồm `make.sh`, `loud.py`) và file/kết quả kiểm liên quan nếu có
- `.agents/night-queue/` danh mục task chờ để tránh trùng (chỉ liệt kê tên, không quét `.agents/tasks/`)

## Việc phải làm
1. Liệt kê file hiện có trong `tools/vfx/long16/` (đường dẫn + thời điểm sửa cuối) và tóm tắt việc mỗi script làm.
2. Xác định bộ kiểm nào đã chạy trên `long16` v0 và kết quả gần nhất (tìm trong `.agents/runs/`, `out/`, `tmp/` nếu có); ghi rõ "không thấy bằng chứng bộ kiểm" nếu không có.
3. Đối chiếu với yêu cầu lộ trình: phần nào v0 đã có (khung ngang 1920×1080, loudnorm), phần nào lộ trình ghi chưa có (phụ đề, b-roll, cắt lặng).
4. Nêu 1–3 bước R1/R2 tiếp theo để đưa v0 qua bộ kiểm và tiến tới v1, mỗi bước 1 dòng, ghi rõ bước nào cần duyệt.

## Acceptance (đo được)
- [ ] `.agents/runs/soat-long16-v0-1216/BAO-CAO.md` tồn tại, ≤ 30 dòng, có bảng 2 cột × 3 dòng (yêu cầu · hiện trạng/bằng chứng).
- [ ] `.agents/runs/soat-long16-v0-1216/RESULT.json` đúng khung `status|files|qc|lech_spec`.
- [ ] Mọi kết luận quy về file cụ thể (đường dẫn + dòng); thiếu dữ liệu ghi rõ "không có dữ liệu".
- [ ] Không ghi file ngoài `write_scope`; không sửa mã, không chạy `make.sh`, không render, không gọi mạng.

## Ràng buộc
- Chỉ đọc workspace và ghi báo cáo. Không xoá file, không chạy dựng/render, không gọi mạng.
- Không đọc file khoá, không in khoá/token ra báo cáo. Không sửa `skills/minimal-talking-head/`.
- Thời gian tối đa: 20 phút.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc tiếp theo.
