# Task: Đối chiếu đề xuất shadow với hàng đợi thật (chỉ đọc)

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
map_note=khong-doi: báo cáo đối chiếu, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/reports/doi-chieu-de-xuat-shadow-1218/**
qc=test -s .agents/reports/doi-chieu-de-xuat-shadow-1218/BAO-CAO.md
qc=grep -q "^## Kết luận" .agents/reports/doi-chieu-de-xuat-shadow-1218/BAO-CAO.md
qc=grep -q "^| " .agents/reports/doi-chieu-de-xuat-shadow-1218/BAO-CAO.md
-->

## Mục tiêu
Đo xem các ca shadow trực ca trước đã đề xuất gì và đề xuất nào được nhập vào hàng đợi thật, đề xuất nào bị bỏ, để cải thiện chất lượng trực ca shadow.

## Input
- `.agents/night-queue-shadow/` các ca `truc-ca-20261215-0317` đến `truc-ca-20261218-0009` (chỉ đọc)
- `.agents/night-queue/*.md` (chỉ đọc tên file + heading, trừ `README.md`)
- `.agents/runs/truc-ca-20261215-0317/RESULT.md` đến `.agents/runs/truc-ca-20261218-0009/RESULT.md` nếu tồn tại (chỉ đọc)

## Việc phải làm
1. Với mỗi ca shadow trong khoảng nêu trên, liệt kê file task đề xuất (tên file + tiêu đề).
2. Đối chiếu tên file với `.agents/night-queue/` thật: có trùng tên file không; nếu khác tên thì đọc heading để đoán tương ứng.
3. Với đề xuất không có trong hàng đợi thật, ghi lý do nếu RESULT.md cùng ca có nêu; không rõ thì ghi "chưa rõ lý do".
4. Ghi `BAO-CAO.md` gồm bảng `| ca shadow | đề xuất | có trong hàng đợi thật? | lý do/ghi chú |`, mục các đề xuất bị bỏ lặp lại nhiều ca (nếu có), và mục `## Kết luận`.
5. Chỉ đọc; không sửa hàng đợi thật, không ghi ngoài `write_scope`.

## Acceptance (đo được)
- [ ] `BAO-CAO.md` có bảng, có mục `## Kết luận`; mỗi ca shadow được liệt kê ít nhất 1 dòng.
- [ ] Tất cả `qc=` pass.

## Ràng buộc
- Chỉ đọc; không mạng, không xoá, không sửa hàng đợi thật hay file khác.
- Không đọc file khoá (`~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `.env*`, `.agents/state/*.env`).

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
