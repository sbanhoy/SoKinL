# Task: Kiểm trước script/đường dẫn trong mọi qc= của hàng đợi thật (chỉ đọc)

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
approved_at=2026-12-18T03:09:00+07:00
map_note=khong-doi: báo cáo kiểm trước, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/reports/kiem-truoc-qc-hang-cho-1218/**
qc=test -s .agents/reports/kiem-truoc-qc-hang-cho-1218/BAO-CAO.md
qc=grep -q "^## Kết luận" .agents/reports/kiem-truoc-qc-hang-cho-1218/BAO-CAO.md
qc=grep -q "^| " .agents/reports/kiem-truoc-qc-hang-cho-1218/BAO-CAO.md
-->

## Mục tiêu
Rà mọi file task trong `.agents/night-queue/*.md` (trừ `README.md`), trích các dòng `qc=` và kiểm tĩnh xem chương trình/đường dẫn mà `qc=` tham chiếu có tồn tại trong workspace. Báo cáo giúp phát hiện task sẽ hỏng vì thiếu script/file trước khi chạy.

## Input
- `.agents/night-queue/*.md` (chỉ đọc)
- Các đường dẫn/script được nhắc trong `qc=` (chỉ `test -e`, không thực thi)

## Việc phải làm
1. Liệt kê từng task trong `.agents/night-queue/*.md` (trừ `README.md`) và các dòng `qc=` của nó.
2. Với mỗi `qc=`, lấy ra đường dẫn file/script được tham chiếu (bỏ qua lệnh hệ thống như `test`, `grep`, `test -s`, `test -f`); kiểm tồn tại bằng `test -e <đường dẫn>`.
3. Kiểm thêm các đường dẫn trong `write_scope=` của từng task có nằm trong workspace, tương đối, không chứa `..`, không đụng đường cấm (`.agents/config`, `.agents/decisions`, `.agents/roles`, `tools/night/checks`, `sokinl-ai`, `skills/minimal-talking-head`, `AGENTS.md`).
4. Ghi `BAO-CAO.md` gồm: bảng `| task | qc | đường dẫn/thành phần | tồn tại | ghi chú |`, mục các task có vấn đề, và mục `## Kết luận`.
5. Chỉ đọc; không chạy chính lệnh `qc=` của task khác (đề phòng ghi đè), không sửa file ngoài `write_scope`.

## Acceptance (đo được)
- [ ] `BAO-CAO.md` có bảng, có mục `## Kết luận`; mọi vấn đề (nếu có) ghi rõ task + đường dẫn thiếu.
- [ ] Tất cả `qc=` pass.

## Ràng buộc
- Chỉ đọc; không mạng, không xoá, không sửa hàng đợi hay file khác.
- Không đọc file khoá (`~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `.env*`, `.agents/state/*.env`).

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
