# Task: Soát trùng write_scope trong hàng đợi đêm trước giờ chạy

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
constitution=
approved_at=2026-12-12T15:10+07:00
map_note=khong-doi: chỉ đọc hàng đợi và ghi báo cáo trong .agents/runs/, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/runs/soat-dung-do-write-scope-1212/**
qc=test -f .agents/runs/soat-dung-do-write-scope-1212/bao-cao.md
qc=grep -q "## Cặp trùng write_scope" .agents/runs/soat-dung-do-write-scope-1212/bao-cao.md
-->

## Mục tiêu
Hàng đợi đêm đang có 19 task chờ; quy ước là task chỉ chạy song song khi `write_scope` không giao nhau. Soát toàn bộ meta `write_scope=` của hàng đợi và liệt kê mọi cặp giao nhau (trùng hệt hoặc lồng nhau) để trực ca/Team nền dời lịch trước giờ chạy. Chỉ đọc và báo cáo, không sửa task nào.

## Input
- `.agents/night-queue/*.md` (19 task; bỏ `README.md`).
- Quy ước chạy song song: `.agents/task-template.md` mục "Ràng buộc" (dòng về write_scope không giao nhau).

## Việc phải làm
1. Parse khối `<!-- meta ... -->` của từng file, lấy **mọi** dòng `write_scope=`.
2. Chuẩn hoá để so: bỏ hậu tố `/**`, so theo tiền tố thư mục; scope này là tiền tố của scope kia cũng tính là giao nhau. Scope `.agents/runs/<id>/**` khác `<id>` thì **không** tính.
3. Ghi `.agents/runs/soat-dung-do-write-scope-1212/bao-cao.md` gồm đúng 4 mục: bảng `task | write_scope` (đủ 19 task), `## Cặp trùng write_scope` (mỗi cặp một dòng, ghi mức "trùng hệt" hoặc "lồng nhau"), `## Task thiếu write_scope`, `## Đề xuất dời lịch` (chỉ đề xuất thứ tự chạy, không sửa hàng đợi).
4. Không có cặp trùng thì vẫn giữ mục, ghi đúng chữ `không có cặp trùng`.

## Acceptance (đo được)
- [ ] `bao-cao.md` tồn tại, đủ 4 mục, bảng có đủ 19 task.
- [ ] Mỗi cặp trùng nêu tên 2 task + đường dẫn scope giao nhau.
- [ ] Không ghi gì ngoài `.agents/runs/soat-dung-do-write-scope-1212/`.
- [ ] Cả 2 `qc=` pass.

## Ràng buộc
- Chỉ đọc `.agents/night-queue/`; không sửa, không xoá, không dời file ở đó.
- Không chạy task nào, không gọi `run-task.sh`, không gọi mạng, không `launchctl`.
- Thời gian tối đa 15 phút.

## Lệch spec
- Ghi mọi chỗ khác spec (bỏ bước, thêm file, giả định khi thiếu thông tin), mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc tiếp theo.
