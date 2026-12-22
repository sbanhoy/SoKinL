# Task: Soát chất lượng đề xuất shadow của các ca trực ca gần đây (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-20T17:11:52.365Z
map_note=khong-doi: chi doc va ghi bao cao trong .agents/reports, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=.agents/reports/shadow-truc-ca-1221/**
qc=test -s .agents/reports/shadow-truc-ca-1221/BAO-CAO.md
-->

## Mục tiêu
Soát các đề xuất shadow của trực ca từ 2026-12-14 tới 2026-12-20 (task trong `.agents/night-queue-shadow/truc-ca-202612*/` và phiếu trong `.agents/decisions/shadow-truc-ca/truc-ca-202612*/`) so với luật ghi ở `.agents/roles/truc-ca/CARD.md` và mẫu `.agents/task-template.md`, xuất một báo cáo một trang nêu lỗi lặp lại và cách sửa.

## Input
- `.agents/night-queue-shadow/truc-ca-2026121*/`, `.agents/decisions/shadow-truc-ca/truc-ca-2026121*/` (các ca 14–20/12).
- `.agents/roles/truc-ca/CARD.md`, `.agents/task-template.md`, `.agents/decisions/schema.json`, `map/kenh/lo-trinh.md`.
- Tên task trong hàng đợi thật `.agents/night-queue/` để dò trùng.

## Việc phải làm
1. Với mỗi task đề xuất: kiểm meta đủ và đúng (`risk`, `approved_by=truc-ca`, `muc_tieu_cha` có trong bảng Mốc, `timeout_min` 1–60, `write_scope` tương đối không `..` không chạm vùng cấm, có `qc=` đo được, không có lệnh xoá/mạng/push/launchctl). Ghi rõ task nào dò trùng tên với hàng đợi thật.
2. Với mỗi phiếu: kiểm `loai` có trong schema, `options` khớp đúng danh mục của `loai`, `mac_dinh` là hoãn/không làm, `chon_dsh` nằm trong options, `nguoi_tao=dsh-truc-ca`, `tham_so` đủ và hợp lệ.
3. Xuất `.agents/reports/shadow-truc-ca-1221/BAO-CAO.md`: bảng đếm số task/phiếu đã soát, số lỗi theo loại, danh sách file lỗi (mỗi file 1 dòng kèm lỗi), và 3 việc sửa nên đưa vào CARD nếu lỗi lặp lại.

## Acceptance (đo được)
- [ ] Artifact: `.agents/reports/shadow-truc-ca-1221/BAO-CAO.md` tồn tại, có số đếm và danh sách file lỗi.
- [ ] Mọi `qc=` pass.
- [ ] Không ghi ngoài `write_scope`, không sửa/xoá file hàng đợi thật hay phiếu thật.

## Ràng buộc
- Chỉ đọc hàng đợi thật và phiếu thật; không chạy task, không gọi mạng, không xoá file.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
