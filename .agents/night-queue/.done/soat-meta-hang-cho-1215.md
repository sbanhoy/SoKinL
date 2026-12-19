# Task: Soát meta 15 task trong hàng đợi thật (chỉ đọc)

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
approved_at=2026-12-15T03:20+07:00
map_note=khong-doi: chỉ đọc hàng đợi, không sửa task nào
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-meta-hang-cho-1215/**
qc=test -f .agents/reports/soat-meta-hang-cho-1215/bao-cao.md
qc=test -f .agents/reports/soat-meta-hang-cho-1215/task-loi.csv
-->

## Mục tiêu
15 task đang chờ trong `.agents/night-queue/` sẽ được ca đêm thi hành tự động. Một task thiếu meta hoặc trỏ `muc_tieu_cha` không có trong bảng Mốc sẽ bị wrapper đánh failed hoặc chạy sai phạm vi. Cần bản soát máy đọc được để quản lý sửa trước đêm.

## Input
- `.agents/night-queue/*.md` (bỏ `.agents/night-queue/_cho-anh/`, `README.md`).
- `.agents/task-template.md` (mẫu meta).
- `map/kenh/lo-trinh.md` bảng `## Mốc` (danh sách ID hợp lệ).

## Việc phải làm
1. Với mỗi file task: đọc khối `<!-- meta ... -->`, ghi nhận `risk`, `approved_by`, `muc_tieu_cha`, `timeout_min`, số dòng `write_scope`, số dòng `qc=`.
2. Chấm lỗi theo 5 quy tắc: (a) thiếu `risk` hoặc `risk` ngoài R0/R1/R2/R3; (b) `muc_tieu_cha` không có trong cột ID bảng Mốc; (c) `timeout_min` ngoài 1–60 hoặc thiếu; (d) `write_scope` chứa `..` hoặc đụng `.agents/config`, `.agents/decisions`, `.agents/roles`, `tools/night/checks`, `sokinl-ai`, `skills/minimal-talking-head`, `AGENTS.md`; (e) không có dòng `qc=` nào.
3. Ghi `task-loi.csv`, mỗi dòng `task,loi,chi_tiet` (task không lỗi thì không có dòng).
4. Ghi `bao-cao.md` ≤ 40 dòng: tổng số task, số task sạch, số task lỗi, bảng lỗi theo quy tắc, và danh sách file cần quản lý sửa.
5. Chỉ đọc. Không sửa, không xoá, không di chuyển task nào.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-meta-hang-cho-1215/bao-cao.md` tồn tại, có số liệu tổng và số task lỗi.
- [ ] `.agents/reports/soat-meta-hang-cho-1215/task-loi.csv` tồn tại, đúng 3 cột.
- [ ] Không file nào trong `.agents/night-queue/` bị đổi (ghi `git status --porcelain .agents/night-queue` vào báo cáo, phải rỗng).

## Ràng buộc
- Chỉ đọc. Cấm `rm`, `mv`, `git checkout`, `git restore`, mọi lệnh ghi vào `.agents/night-queue/`.
- Không gọi mạng, không gọi `run-task.sh`, không chạy task nào.
- Tối đa 15 phút; quá thì dừng và ghi phần còn lại.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc còn lại.
