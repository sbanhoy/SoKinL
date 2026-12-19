# Task: Soát hiện trạng sao lưu và bản sao gần nhất (chỉ đọc)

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
map_note=khong-doi: báo cáo hiện trạng, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-sao-luu-1218/**
qc=test -s .agents/reports/soat-sao-luu-1218/BAO-CAO.md
qc=grep -q "^## Kết luận" .agents/reports/soat-sao-luu-1218/BAO-CAO.md
qc=grep -q "^| " .agents/reports/soat-sao-luu-1218/BAO-CAO.md
-->

## Mục tiêu
Soát hiện trạng sao lưu tự động và bản sao gần nhất trong workspace, đo tuổi bản sao, chỉ ra vùng cần chú ý (quá cũ, đang tạm dừng, thiếu bản khôi phục đã thử). Việc nền `M-NEN` gồm sao lưu.

## Input
- `NOW.md`, `map/kenh/lo-trinh.md` mục Hiện trạng (chỉ đọc)
- `map/he-thong/dich-vu.md`, tài liệu sao lưu trong `map/` (chỉ đọc, tìm bằng grep/glob)
- Tên + mtime + kích thước file trong thư mục backup được tài liệu nêu (chỉ liệt kê, không đọc nội dung file khoá)

## Việc phải làm
1. Tìm tài liệu mô tả cơ chế sao lưu (`backup-drive`, cron/LaunchAgent sao lưu, thư mục sao lưu) trong `map/` và `NOW.md`.
2. Liệt kê bản sao mới nhất tìm được (tên, mtime, kích thước) bằng `ls`/`stat`; tính tuổi theo ngày so với hiện tại.
3. Đối chiếu: `backup-drive` có đang tạm dừng không; có bản khôi phục thử được ghi nhận không; tuổi bản sao có quá 7 ngày không.
4. Ghi `BAO-CAO.md` gồm bảng `| hạng mục | giá trị đo | đạt? | ghi chú |`, danh sách rủi ro, và mục `## Kết luận` (nêu việc tiếp theo nếu có).
5. Chỉ đọc; không chạy lệnh sao lưu/khôi phục, không mạng, không sửa file ngoài `write_scope`.

## Acceptance (đo được)
- [ ] `BAO-CAO.md` có bảng, có mục `## Kết luận`; mỗi kết luận kèm số đo (ngày tuổi, kích thước).
- [ ] Tất cả `qc=` pass.

## Ràng buộc
- Chỉ đọc; không mạng, không xoá, không restart dịch vụ.
- Không đọc nội dung file khoá (`~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `.env*`, `.agents/state/*.env`).

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
