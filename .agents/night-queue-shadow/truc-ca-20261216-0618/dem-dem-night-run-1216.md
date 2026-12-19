# Task: Đếm số đêm night-run ổn định tính đến 16/12 (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
timeout_min=15
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T06:18:00+07:00
map_note=khong-doi: task chỉ đọc và ghi báo cáo trong .agents/runs, không đổi hệ thống
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/runs/dem-dem-night-run-1216/**
qc=test -s .agents/runs/dem-dem-night-run-1216/BAO-CAO.md
qc=test -s .agents/runs/dem-dem-night-run-1216/dem-ondinh.csv
qc=grep -q "^ngay," .agents/runs/dem-dem-night-run-1216/dem-ondinh.csv
qc=grep -q "^| " .agents/runs/dem-dem-night-run-1216/BAO-CAO.md
-->

## Mục tiêu
Đo số đêm night-run ổn định tính đến 16/12 so với mốc `M2412-NIGHT10` (night-run ổn ≥10 đêm, còn 8 ngày tới hạn 24/12), dùng dữ liệu máy đang có, để biết còn cách mốc bao nhiêu đêm và đêm nào có failed/blocked phá chuỗi.

## Input
- `NOW.md` mục 1 và 3–6 (chỉ đọc).
- `.agents/state/run-ledger.csv` (chỉ đọc).
- `.agents/runs/*/RESULT.md` và `RESULT.json` của các run night (chỉ đọc), ưu tiên run có id chứa `night` hoặc chạy trong khung đêm.
- `.agents/night-queue/.done/` (chỉ đếm file, chỉ đọc).

## Việc phải làm
1. Xác định tiêu chí "đêm ổn định" từ dữ liệu đọc được (ghi rõ định nghĩa đã chọn, ví dụ: trong một ngày có run night-run done và không có run failed/blocked). Nếu dữ liệu không đủ phân biệt đêm, ghi giả định rõ.
2. Đếm theo từng ngày: số run night-run, số failed, số blocked, có clock `ok` hay không.
3. Ghi `dem-ondinh.csv` (dòng đầu tiên đúng chữ `ngay,`) và `BAO-CAO.md` gồm tổng số đêm ổn định, còn thiếu bao nhiêu đêm tới mốc ≥10, bảng Markdown bắt đầu bằng `| `, và các đêm bị phá.
4. Không chạy lại run nào, không sửa gì ngoài `write_scope`.

## Acceptance (đo được)
- [ ] Artifact `.agents/runs/dem-dem-night-run-1216/BAO-CAO.md` tồn tại, có bảng Markdown và số đêm ổn định.
- [ ] Artifact `.agents/runs/dem-dem-night-run-1216/dem-ondinh.csv` tồn tại, header bắt đầu bằng `ngay,`.
- [ ] Tất cả `qc=` pass; không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc dữ liệu; chỉ ghi trong `.agents/runs/dem-dem-night-run-1216/**`.
- Không gọi mạng, không xoá, không push, không dùng `launchctl`.
- Không đọc file khoá/`.env*`.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
