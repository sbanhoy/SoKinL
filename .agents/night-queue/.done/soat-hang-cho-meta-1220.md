# Task: Soát meta và qc của 25 task trong hàng đợi thật (chỉ đọc, shadow)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-20T03:20+07:00
map_note=khong-doi: chi doc va ghi bao cao kiem tra hang cho
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-hang-cho-meta-1220/**
qc=test -s .agents/reports/soat-hang-cho-meta-1220/REPORT.md
qc=grep -q "muc_tieu_cha" .agents/reports/soat-hang-cho-meta-1220/REPORT.md
qc=grep -q "write_scope" .agents/reports/soat-hang-cho-meta-1220/REPORT.md
-->

## Mục tiêu
Soát hợp lệ meta của các task đang chờ trong hàng đợi thật trước khi chúng tốn một lượt chạy đêm: meta bắt buộc, `muc_tieu_cha` có thật trong bảng Mốc, `write_scope` hẹp/không đụng đường cấm, `qc=` đo được và chạy được bằng máy, không trùng nội dung rõ rệt. Ghi báo cáo chẩn đoán, không sửa task nào.

## Input
- `NOW.md` mục 1 (hàng đợi thật 25 task chờ).
- `map/kenh/lo-trinh.md` bảng "## Mốc" (lấy danh sách ID hợp lệ).
- `.agents/task-template.md` (khung meta/section chuẩn).
- Toàn bộ file `.agents/night-queue/*.md` (trừ `README.md`; chỉ đọc).
- `.agents/config/schema.json` nếu cần đối chiếu đường cấm (không bắt buộc).

## Việc phải làm
1. Với từng task trong hàng đợi: ghi mã meta thiếu, `approved_by`, `risk`, `timeout_min`, `muc_tieu_cha` (đối chiếu bảng Mốc), `write_scope` (đường tương đối, không `..`, không đụng `.agents/config`, `.agents/decisions`, `.agents/roles`, `tools/night/checks`, `sokinl-ai`, `skills/minimal-talking-head`, `AGENTS.md`), các dòng `qc=`.
2. Với từng `qc=`: trích đường dẫn script/file tương đối đầu tiên; kiểm tồn tại bằng `test -f` (không đọc nội dung bộ kiểm), đánh dấu lệnh dạng xoá/mạng/push/launchctl nếu có.
3. Chỉ ra cặp task trùng hoặc gần trùng `write_scope`/mục tiêu, và task có dấu hiệu quá cũ (ngày trong tên/approved_at) để Team nền quyết có giữ.
4. Ghi `REPORT.md` trong `write_scope`: bảng task | meta thiếu | ID mốc hợp lệ? | scope hợp lệ? | qc script tồn tại? | lỗi/rủi ro | đề nghị (giữ/sửa/bỏ).
5. Không sửa/xoá task, không ghi vào `.agents/night-queue/`, không chạy task nào, không gọi mạng.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-hang-cho-meta-1220/REPORT.md` tồn tại, nêu tổng số task đã soát và từng lỗi tìm thấy (hoặc "0 lỗi").
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc
- Chỉ đọc và ghi trong `write_scope`; không xoá, không mạng, không push, không launchctl.
- Thời gian tối đa: 15 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
