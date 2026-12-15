# Task: Soát hợp đồng 18 task trong hàng đợi thật trước khi giao

<!-- meta
mode=accept-edits
# depth: spec 1 trang
depth=spec 1 trang
model=
timeout_min=20
# risk=R0: chỉ đọc task + chạy test -f/grep, ghi 1 báo cáo trong tmp/
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-14T15:07+07:00
map_note=khong-doi: việc soát chỉ đọc, không sửa task hay hàng đợi
muc_tieu_cha=M-NEN
write_scope=tmp/truc-ca-1214-hop-dong-hang-cho/**
qc=test -s tmp/truc-ca-1214-hop-dong-hang-cho/BANG-HOP-DONG.md
qc=grep -c '^| ' tmp/truc-ca-1214-hop-dong-hang-cho/BANG-HOP-DONG.md
-->

## Mục tiêu
Trước khi tick giao 18 task đang chờ, chốt task nào **đủ hợp đồng để giao**, task nào phải sửa, task nào bỏ.
Dựng bảng mỗi file một dòng với các cột: file · `muc_tieu_cha` có thật trong bảng "## Mốc" ·
mọi script trong `qc=` tồn tại · `write_scope` nằm trong $WS và không đụng vùng cấm · `timeout_min` 1–60 ·
tiêu đề còn ghi "shadow, chưa giao" dù đã ở hàng đợi thật · kết luận GIAO / SỬA / BỎ.
Cuối bảng đúng 3 dòng chốt: task giao ngay, task phải sửa gì, task bỏ vì sao.

## Input (chỉ đọc)
- `.agents/night-queue/*.md` (bỏ `README.md`, file bắt đầu `.`/`_`).
- Bảng "## Mốc" trong `map/kenh/lo-trinh.md`.
- `.agents/task-template.md` và danh sách vùng cấm ghi trong `AGENTS.md` §9 + `map/luat/vung-cam.md`.

## Việc phải làm
1. Với từng file hàng đợi: đọc meta, tách từng dòng `qc=`, lấy path đầu tiên của mỗi lệnh rồi `test -e` path đó.
   Không chạy lệnh `qc=` của task khác, chỉ kiểm path tồn tại.
2. Đối chiếu `muc_tieu_cha` với cột ID bảng Mốc; đối chiếu `write_scope` với vùng cấm.
3. Ghi bảng vào `tmp/truc-ca-1214-hop-dong-hang-cho/BANG-HOP-DONG.md` ngay sau khi soát xong từng nửa danh sách,
   không đợi hết mới ghi.
4. Không sửa file nào trong `.agents/night-queue/`, không chạy task, không gọi `run-task.sh`.

## Acceptance (đo được)
- [ ] `BANG-HOP-DONG.md` có ≥ 18 dòng bắt đầu bằng `| ` (mỗi task 1 dòng) và đủ các cột nêu trên.
- [ ] Có mục `## Kết luận` với đúng 3 dòng: giao ngay / phải sửa / bỏ.
- [ ] Mọi dòng GIAO đã kiểm path `qc=` tồn tại thật, ghi rõ số path đã kiểm.
- [ ] Không đụng file ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc và ghi trong `tmp/truc-ca-1214-hop-dong-hang-cho/`.
- Không chạy lệnh dịch vụ, không gọi mạng, không đọc file khoá.
- Không sửa `qc=` của task khác, không nới cổng, không sửa bộ kiểm.
