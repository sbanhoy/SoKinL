# Task: task trực ca có ngân sách bước + ảnh chụp đầu vào; NOW.md không đếm README là task chờ
<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=30
risk=R1
approved_by=lead
resource=normal
depends_on=p39-truc-ca-shadow-2711
subagents=no
constitution=
approved_at=2026-11-27T14:35+07:00
map_note=map/phong-ban/truc-ca.md
muc_tieu_cha=M2412-NIGHT10
write_scope=tools/brain/truc-ca.mjs
write_scope=tools/brain/truc-ca.test.mjs
write_scope=tools/brain/now.mjs
write_scope=tools/brain/now.test.mjs
write_scope=map/phong-ban/truc-ca.md
write_scope=.agents/runs/p42-truc-ca-ngan-sach-2711/**
qc=bash tools/night/checks/check-p42-truc-ca-ngan-sach-2711.sh
qc=bash tools/night/checks/check-p39-truc-ca-shadow-2711.sh
qc=bash tools/night/checks/check-p12-the-vai-now-2711.sh
qc=bash -c 'cd tools/brain && node --test truc-ca.test.mjs now.test.mjs'
qc=python3 tools/map-lint.py map
-->

## Vì sao
Ca thử `truc-ca-20261127-1348` (shadow) tìm được việc thật nhưng khảo sát 66 bước (đọc lướt 450 file `.agents/tasks/`, đọc cả bộ kiểm), tốn 5,4M token, hết giờ mà **0 đề xuất, không RESULT**. Thêm ngân sách và cho sẵn ảnh chụp đầu vào để ca khỏi tự đi khảo sát. Ca cũng phát hiện `NOW.md` ghi "Hàng đợi: 1 task chờ" trong khi hàng đợi chỉ có `README.md`.

## Cấm (đọc trước)
- Không sửa `tools/night/checks/**`, `tools/brain/tick.mjs`, `.agents/roles/**`, `.agents/decisions/**`. Không tạo `.agents/tasks/truc-ca-*` thật, không chạy `now.mjs` ghi đè `NOW.md` thật (test dùng `--root`/`--out` tạm).
- Không đọc file khoá. Không mạng, không LLM, không cài gói.

## Hợp đồng `tools/brain/truc-ca.mjs` (mọi hành vi p39 giữ nguyên, check p39 phải còn xanh)
1. Thân task thêm mục mới **ngay sau dòng tiêu đề, trước `## Vai`**, nguyên văn:
```
## Ngân sách (đọc trước, bắt buộc)
- Tối đa 12 lần đọc hoặc chạy lệnh để khảo sát; quá số đó thì dừng khảo sát và viết đầu ra.
- Viết mỗi đề xuất ra file ngay khi chốt, không đợi đủ bộ rồi mới viết.
- Tới phút 12 mà chưa có đề xuất nào: ghi RESULT `done`, 0 đề xuất, kèm danh sách ứng viên đã thấy (mỗi cái 1 dòng).
- Không quét `.agents/tasks/` (hơn 400 file) và không đọc bộ kiểm: dùng ảnh chụp bên dưới. Muốn biết bộ kiểm đầu ra đòi gì thì đọc mục "Đầu ra".
```
2. Thêm mục `## Ảnh chụp lúc tạo ca` (đặt sau `## Ngân sách`, trước `## Vai`), máy điền lúc `tao`:
   - `- Hàng đợi thật: <n> task chờ` — đếm file `*.md` trực tiếp trong `<root>/.agents/night-queue/`, **bỏ** `README.md` và tên bắt đầu bằng `.` hoặc `_`.
   - `- Phiếu chờ: <n>` — số file `*.json` trong `<root>/.agents/decisions/pending/` (thiếu thư mục = 0).
   - `- ID mốc: <ID1>, <ID2>, …` — cột ID (giá trị trong backtick) của bảng `## Mốc` trong `<root>/map/kenh/lo-trinh.md`.
   - `- 5 run gần nhất:` rồi 5 dòng `  - <id> · <result_status> · <note cắt 80 ký tự>` lấy từ 5 dòng cuối `<root>/.agents/state/run-ledger.csv` (bỏ header; thiếu file = ghi `  - (chưa có sổ)`).
3. Tổng độ dài task sinh ra ≤ 90 dòng.

## Hợp đồng `tools/brain/now.mjs`
- `lineQueue`: chỉ đếm `*.md` là file thường, bỏ `README.md` và tên bắt đầu bằng `.` hoặc `_` (giống night-run). Còn lại giữ nguyên (chuỗi `Hàng đợi: <n> task chờ`).

## Test
- `truc-ca.test.mjs`: thêm test ngân sách + ảnh chụp (đếm bỏ README/ẩn/nháp, 5 dòng sổ cuối, thiếu sổ).
- `now.test.mjs` (nếu chưa có thì tạo): hàng đợi chỉ có README → 0 task chờ.

## Bản đồ
`map/phong-ban/truc-ca.md`, mục "Máy sinh ca": thêm 1–2 dòng về ngân sách 12 bước + ảnh chụp, và bài học ca thử 27/11 (66 bước, 0 đề xuất).

## Hoàn thành khi
Mọi `qc=` xanh khi chạy lại độc lập. RESULT.md có mục **Lệch spec**.
