# Task: Kiểm tuổi + tính toàn vẹn bản sao lưu cục bộ (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-11T00:05+07:00
map_note=khong-doi: task chỉ đọc và ghi báo cáo trong .agents/runs/
muc_tieu_cha=M-NEN
write_scope=.agents/runs/kiem-tuoi-backup-1211/**
qc=test -f .agents/runs/kiem-tuoi-backup-1211/REPORT.md
qc=grep -qE '^SO_BAN=[0-9]+$' .agents/runs/kiem-tuoi-backup-1211/REPORT.md
qc=grep -qE '^TUOI_NGAY=[0-9]+$' .agents/runs/kiem-tuoi-backup-1211/REPORT.md
-->

## Mục tiêu
Trả lời bằng số: bản sao lưu cục bộ mới nhất là ngày nào, cách hôm nay bao nhiêu ngày,
có bao nhiêu bản, bản nào trông không toàn vẹn (0 byte, thiếu đuôi, mtime lệch). M-NEN
ghi "sao lưu" nhưng chưa có task nào đo tuổi bản sao lưu.

## Input (chỉ đọc)
- `.agents/backup/` và các thư mục backup cục bộ khác trong `$WS` (tìm bằng `ls`/`du`, tối đa 3 gốc).
- `.agents/state/` chỉ để xem có file trạng thái backup hay không; không đọc nội dung file khoá.

## Việc phải làm (tối đa 10 lệnh)
1. Liệt kê các gốc backup có thật; với mỗi gốc ghi số bản, tổng dung lượng, mtime bản mới nhất.
2. Chỉ dùng metadata: `ls -l`, `stat`, `du -sh`, `find -maxdepth 2 -type f | wc -l`. Không mở đọc nội dung file backup.
3. Với bản mới nhất: ghi ngày, số ngày cách 2026-12-11, dung lượng, số file, có file 0 byte nào không.
4. So với ngưỡng: bản mới nhất ≤ 7 ngày = tạm ổn; > 7 ngày = cảnh báo; không có bản nào = cảnh báo nặng.
5. Ghi `REPORT.md`: dòng `SO_BAN=<n>`, dòng `TUOI_NGAY=<n>` (0 nếu không có bản nào), bảng từng gốc,
   mục `## Kết luận` 1–3 dòng, mục `## Đề xuất` (chỉ đề xuất, không xoá gì).

## Acceptance (đo được)
- [ ] `.agents/runs/kiem-tuoi-backup-1211/REPORT.md` tồn tại, chạy lại 3 dòng `qc=` đều xanh.
- [ ] `SO_BAN` và `TUOI_NGAY` là số thật, tính từ `stat`, không bịa.
- [ ] Không có lệnh xoá/di chuyển/rsync lên mạng; không in khoá hay nội dung file cấu hình.

## Ràng buộc
- Read-only với mọi thứ ngoài `write_scope`. Không nén, không dọn, không `rm`.
- Không đọc `.agents/config/*.yml`, `.env*`, `*.bak-*`, `.agents/state/*.env`.
- Thời gian tối đa 30 phút; quá thì dừng, ghi phần đã đo.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
