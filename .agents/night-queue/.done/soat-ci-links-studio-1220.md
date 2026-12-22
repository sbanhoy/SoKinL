# Task: Soát CI đỏ mục links (thiếu studio-next.html:/studio.html) (chỉ đọc, shadow)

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
approved_at=2026-12-20T00:15+07:00
map_note=khong-doi: chi doc va ghi bao cao chan doan
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-ci-links-studio-1220/**
qc=test -s .agents/reports/soat-ci-links-studio-1220/REPORT.md
qc=grep -q "studio-next.html" .agents/reports/soat-ci-links-studio-1220/REPORT.md
qc=grep -q "studio.html" .agents/reports/soat-ci-links-studio-1220/REPORT.md
-->

## Mục tiêu
Tìm nguồn gốc lỗi CI `links` báo thiếu `studio-next.html:/studio.html`, chỉ ra file/cấu hình nào tạo lệch và đề xuất bản vá nhỏ trong 1 file nếu an toàn (chưa sửa).

## Input
- `NOW.md` mục 6 (CI gần nhất ĐỎ, links thiếu studio-next.html:/studio.html).
- Bộ kiểm links/CI trong repo (chỉ đọc, không sửa): tìm chỗ khai báo `studio-next.html` và `studio.html` trong `tools/**` và thư mục web/studio liên quan.
- Log CI gần nhất nếu có trong `.agents/reports/**` hoặc `tmp/**`.

## Việc phải làm
1. Xác định lệnh kiểm links đang chạy và nơi khai báo đường dẫn bị thiếu.
2. Ghi `REPORT.md` trong `write_scope`: đường dẫn thiếu, file nguồn, lệnh tái hiện, 2 phương án (sửa danh sách links hay tạo/đổi tên file), phương án đề xuất + rủi ro.
3. Không sửa code, không chạy render, không gọi mạng, không push.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-ci-links-studio-1220/REPORT.md` tồn tại, nêu cả `studio.html` và `studio-next.html`.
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
