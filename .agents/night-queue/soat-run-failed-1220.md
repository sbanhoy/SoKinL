# Task: Soát các run failed/blocked và run đang chạy trong 24h (chỉ đọc, shadow)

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
approved_at=2026-12-20T09:11+07:00
map_note=khong-doi: chi doc va ghi bao cao chan doan
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-run-failed-1220/**
qc=test -s .agents/reports/soat-run-failed-1220/BAO-CAO.md
qc=grep -q "run-ledger" .agents/reports/soat-run-failed-1220/BAO-CAO.md
qc=grep -q "^| " .agents/reports/soat-run-failed-1220/BAO-CAO.md
-->

## Mục tiêu
Chỉ rõ 6 run failed, 1 run blocked và 1 run đang chạy trong 24h (NOW mục 1: 46 run — done 38, failed 6, blocked 1, đang chạy 1) là run nào, vì sao, để quyết định chẩn đoán tiếp hay lập phiếu fail2. Queue hiện chỉ có các task soát ngày 13/12 và 16/12, chưa có task cho 24h hiện tại.

## Input
- `NOW.md` mục 1, 2.
- `.agents/state/run-ledger.csv` (20 dòng cuối, cột status/timeout/exit) và thư mục `.agents/runs/<id>/` của từng run liên quan (chỉ đọc `RESULT.md`, `RESULT.json`, `QC.json`, log nếu có).

## Việc phải làm
1. Đối chiếu `run-ledger.csv` với `NOW.md` để liệt kê đúng mã run failed/blocked/đang chạy trong 24h; nếu lệch số với NOW thì ghi rõ số thực đếm được.
2. Với mỗi run: status trong `RESULT.json`/`RESULT.md`, lỗi QC hoặc lý do blocked (trích nguyên văn ngắn từ output), thời gian chạy, và phân loại nguyên nhân (transient / lỗi code / thiếu dữ liệu / timeout).
3. Ghi `BAO-CAO.md` trong `write_scope`: bảng run | status | thời lượng | lỗi/lý do | phân loại | hướng xử lý đề xuất (chẩn đoán tiếp, sửa hẹp, hoặc lập phiếu fail2).
4. Không chạy lại run nào, không gọi `run-task.sh`, không sửa code, không xoá.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-run-failed-1220/BAO-CAO.md` tồn tại, có bảng cho mọi run failed/blocked/đang chạy tìm thấy.
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc
- Chỉ đọc và ghi trong `write_scope`; không xoá, không mạng, không push, không launchctl, không chạy task.
- Thời gian tối đa: 15 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
