# Task: Phân loại 11 run failed trong 24h theo nguyên nhân gốc (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
timeout_min=20
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T06:18:00+07:00
map_note=khong-doi: task chỉ đọc và ghi báo cáo trong .agents/runs, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/runs/phan-loai-run-failed-1216/**
qc=test -s .agents/runs/phan-loai-run-failed-1216/BAO-CAO.md
qc=test -s .agents/runs/phan-loai-run-failed-1216/run-failed.csv
qc=grep -q "^run," .agents/runs/phan-loai-run-failed-1216/run-failed.csv
qc=grep -q "^| " .agents/runs/phan-loai-run-failed-1216/BAO-CAO.md
-->

## Mục tiêu
Có bảng phân loại các run `failed` trong 24h qua theo nguyên nhân (QC đỏ, sai hợp đồng RESULT, hết giờ, lỗi lệnh, khác) kèm bằng chứng từng run, để quản lý biết nhóm gốc cần sửa thay vì xử lý từng run lẻ. Kế hoạch ngày 16/12 giao việc này cho `M-NEN`.

## Input
- `.agents/state/run-ledger.csv` (chỉ đọc).
- `NOW.md` mục 1–2 (số failed/QC đỏ trong 24h).
- `.agents/runs/*/RESULT.md` và `QC.json` của các run được đánh `failed` (chỉ đọc).
- `.agents/runs/<id>/` của các run QC đỏ liệt kê ở NOW.md mục 2 (chỉ đọc).

## Việc phải làm
1. Lọc các run `failed` trong 24h gần nhất từ ledger; nếu ledger không có cột thời gian rõ thì dùng thư mục `.agents/runs/` mới nhất và ghi giả định.
2. Với mỗi run, ghi: id, thời điểm, exit/trạng thái, số QC pass/tổng, lỗi đầu tiên/rút gọn (≤200 ký tự), nhóm nguyên nhân.
3. Gom thành các nhóm nguyên nhân, đếm số run mỗi nhóm, đề xuất 1 câu hành động cho từng nhóm.
4. Ghi `BAO-CAO.md` (tổng số run failed đã phân loại, bảng Markdown bắt đầu bằng `| `, đếm theo nhóm, giả định nếu thiếu cột thời gian) và `run-failed.csv` (dòng đầu tiên đúng chữ `run,`).
5. Không sửa, không xoá, không chạy lại run nào.

## Acceptance (đo được)
- [ ] Artifact `.agents/runs/phan-loai-run-failed-1216/BAO-CAO.md` tồn tại, có bảng Markdown và đếm theo nhóm.
- [ ] Artifact `.agents/runs/phan-loai-run-failed-1216/run-failed.csv` tồn tại, header bắt đầu bằng `run,`.
- [ ] Tất cả `qc=` pass; không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc dữ liệu run/ledger; chỉ ghi trong `.agents/runs/phan-loai-run-failed-1216/**`.
- Không gọi mạng, không xoá, không push, không dùng `launchctl`.
- Không đọc file khoá/`.env*`.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
