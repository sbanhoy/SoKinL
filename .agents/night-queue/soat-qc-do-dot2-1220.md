# Task: Soát QC đỏ các run dot1/dot2 render 1912 (chỉ đọc, shadow)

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
approved_at=2026-12-20T00:15+07:00
map_note=khong-doi: chi doc va ghi bao cao chan doan
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-qc-do-dot2-1220/**
qc=test -s .agents/reports/soat-qc-do-dot2-1220/REPORT.md
qc=grep -q "dot2-render-l12-1912" .agents/reports/soat-qc-do-dot2-1220/REPORT.md
qc=grep -q "dot1-render-a-1912" .agents/reports/soat-qc-do-dot2-1220/REPORT.md
-->

## Mục tiêu
Chỉ ra nguyên nhân từng mục QC đỏ của các run dot1/dot2 render ngày 19/12 (dot2-render-l12-1912, dot2-render-l3-1912, dot1-render-a-1912 và các run QC đỏ khác trong 24h theo NOW.md) để chọn hướng sửa ở task sau.

## Input
- `NOW.md` mục 1 và 2 (danh sách run/QC đỏ).
- `.agents/runs/dot2-render-l12-1912/`, `.agents/runs/dot2-render-l3-1912/`, `.agents/runs/dot1-render-a-1912/`, `.agents/runs/dot2-render-l4-1912/` (chỉ đọc RESULT.md, RESULT.json, QC.json, log nếu có).
- `.agents/state/run-ledger.csv` 20 dòng cuối.

## Việc phải làm
1. Với mỗi run QC đỏ: ghi lệnh QC đỏ, thông số đo được, mục fail, và đoán nguyên nhân từ log/RESULT (không đoán bừa nếu thiếu log).
2. Ghi `REPORT.md` trong `write_scope`: bảng run | mục QC | số đo | nguyên nhân | hướng sửa đề xuất | rủi ro.
3. Không chạy lại render, không sửa code, không gọi mạng.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-qc-do-dot2-1220/REPORT.md` tồn tại, nêu đủ các run QC đỏ tìm thấy.
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc
- Chỉ đọc và ghi trong `write_scope`; không xoá, không mạng, không push, không launchctl.
- Thời gian tối đa: 20 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
