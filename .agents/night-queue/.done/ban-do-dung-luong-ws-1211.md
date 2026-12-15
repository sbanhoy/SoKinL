# Task: Bản đồ dung lượng trong workspace + phần chưa ai đụng (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=25
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-11T00:05+07:00
map_note=khong-doi: task chỉ đọc và ghi báo cáo trong .agents/runs/
muc_tieu_cha=M1208-O40
write_scope=.agents/runs/ban-do-dung-luong-ws-1211/**
qc=test -f .agents/runs/ban-do-dung-luong-ws-1211/REPORT.md
qc=grep -qE '^TRONG_GB=[0-9]+([.][0-9]+)?$' .agents/runs/ban-do-dung-luong-ws-1211/REPORT.md
qc=grep -q '^## Chưa ai đụng' .agents/runs/ban-do-dung-luong-ws-1211/REPORT.md
-->

## Mục tiêu
Đĩa còn 16.7 GB, mốc O40 đòi ~40 GB. Hàng đợi đã có 2 task dọn
(`do-o-ngoai-workspace-1210`, `ra-soat-luong-3-kallaway-1210`) nhưng chưa có bản đồ tổng
trong `$WS`, nên không biết phần nào chưa ai đụng. Task này đo và chốt danh sách đó.

## Input (chỉ đọc)
- Cây thư mục `$WS` (top-level + 2 tầng ở các thư mục nặng).
- `.agents/night-queue/do-o-ngoai-workspace-1210.md`, `.agents/night-queue/ra-soat-luong-3-kallaway-1210.md`
  (chỉ đọc phần mục tiêu/scope để biết đã phủ gì).
- `.agents/backup/` nếu có, để tách khỏi phần dọn.

## Việc phải làm (tối đa 10 lệnh)
1. Đo dung lượng: `du -sk <thư-mục> | sort -n | tail -20` cho các gốc top-level; ghi MB/GB.
2. Đo dung lượng trống thật (`df -k .`) và ghi `TRONG_GB=<số thực>`.
3. Đối chiếu từng gốc nặng với 2 task dọn đang chờ: ghi rõ "đã có task" hay "chưa ai đụng".
4. Với mỗi gốc "chưa ai đụng", ghi ước tính thu hồi được và rủi ro nếu xoá (có bản sao chưa).
5. Ghi `REPORT.md`: dòng `TRONG_GB=`, bảng top 15 gốc (đường dẫn, GB, đã có task?, ghi chú),
   mục `## Chưa ai đụng` (danh sách + ước tính), mục `## Đề xuất` (chỉ đề xuất, không xoá).

## Acceptance (đo được)
- [ ] `.agents/runs/ban-do-dung-luong-ws-1211/REPORT.md` tồn tại, 3 dòng `qc=` xanh.
- [ ] Bảng ≥15 dòng, mỗi dòng có số đo thật từ `du`; `TRONG_GB` khớp `df`.
- [ ] Không xoá/di chuyển file nào; không nén; không gọi mạng.

## Ràng buộc
- Read-only ngoài `write_scope`. Không `rm`, không `mv`, không `du` vào `/` hay `~/`.
- Không đọc nội dung file khoá; chỉ đo dung lượng.
- Thời gian tối đa 25 phút; quá thì dừng, ghi phần đã đo.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
