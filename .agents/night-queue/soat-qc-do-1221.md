# Task: Soát 6 run QC đỏ trong 24h (dot2 render lo4/lo5, dong-goi lo5b, ...) (chỉ đọc, shadow)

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
approved_at=2026-12-21T06:12:00+07:00
map_note=khong-doi: chi doc va ghi bao cao chan doan trong .agents/reports/soat-qc-do-1221
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-qc-do-1221/**
qc=test -s .agents/reports/soat-qc-do-1221/REPORT.md
qc=grep -q "dot2-dong-goi-lo5b-2012" .agents/reports/soat-qc-do-1221/REPORT.md
qc=grep -q "dot2-render-lo4-2012" .agents/reports/soat-qc-do-1221/REPORT.md
-->

## Mục tiêu
Chỉ ra nguyên nhân từng mục QC đỏ của 6 run FAIL trong 24h theo NOW.md mục 2 (hiển thị `dot2-dong-goi-lo5b-2012`, `dot2-render-lo4-2012`, `dot2-render-lo5-2012` và 3 run còn lại) để chọn hướng sửa ở task sau, không sửa gì trong task này.

## Input
- `NOW.md` mục 2 (6 run QC đỏ trong 24h).
- `.agents/runs/<run>/RESULT.md`, `RESULT.json`, `QC.json` và log QC (nếu có) của 6 run đó (chỉ đọc). Tìm 3 run còn lại từ thư mục `.agents/runs/` gần nhất có `QC.json` FAIL trong 24h; không quét `.agents/tasks/`.
- `.agents/state/run-ledger.csv` nếu cần đối chiếu tên/trạng thái run.

## Việc phải làm
1. Với mỗi run QC đỏ: ghi lệnh QC đỏ, mục fail, số đo được, và nguyên nhân nghi từ log/RESULT (không đoán bừa nếu thiếu log; ghi rõ chưa đủ bằng chứng).
2. Ghi `.agents/reports/soat-qc-do-1221/REPORT.md`: bảng `run | mục QC | số đo | nguyên nhân nghi | hướng sửa đề xuất | rủi ro`.
3. Không chạy lại render, không sửa code, không gọi mạng, không xoá file.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-qc-do-1221/REPORT.md` tồn tại, nêu đủ 6 run QC đỏ tìm thấy, có bảng markdown.
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc
- Chỉ đọc và ghi trong `write_scope`; không xoá, không mạng, không push, không launchctl.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
