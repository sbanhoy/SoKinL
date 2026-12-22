# Task: Đếm số đêm night-run ổn định và hạn mức tuần (chỉ đọc, shadow)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=10
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-20T06:11:00+07:00
map_note=khong-doi: chi đếm từ sổ chạy, không đổi hệ thống
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/reports/dem-night-run-on-1220/**
qc=test -s .agents/reports/dem-night-run-on-1220/BAO-CAO.md
qc=grep -q "M2412-NIGHT10" .agents/reports/dem-night-run-on-1220/BAO-CAO.md
qc=grep -q "run-ledger" .agents/reports/dem-night-run-on-1220/BAO-CAO.md
-->

## Mục tiêu
Đếm (chỉ đọc) số đêm night-run ổn định tính tới 2026-12-20 để biết còn thiếu bao nhiêu đêm tới mốc ≥10 đêm của M2412-NIGHT10, và tình trạng hạn mức tuần. Ghi BAO-CAO.md có bảng số liệu và công thức đếm.

## Input
- `.agents/state/run-ledger.csv` (toàn bộ, ít nhất các run night/truc-ca)
- `NOW.md` mục 1 (việc chạy trong 24h) và mục 2 (QC đỏ)
- `.agents/runs/**/RESULT.json` của các run night gần đây nếu cần đối chiếu
- `map/kenh/lo-trinh.md` bảng `## Mốc` (dòng `M2412-NIGHT10`)

## Việc phải làm
1. Xác định tiêu chí "đêm ổn định" (run đêm done, qc pass, không failed/blocked; ghi giả định nếu ledger thiếu cột) và đếm lại bằng máy (script hoặc lệnh một dòng đọc CSV, không sửa dữ liệu).
2. Ghi bảng: ngày, run night, trạng thái, QC, đếm ổn định/tổng; kết luận còn thiếu bao nhiêu đêm và có nguy cơ hết hạn mức tuần không.
3. Chỉ đọc, không gọi mạng, không chạy task nào, không sửa code.

## Acceptance (đo được)
- [ ] Artifact: `.agents/reports/dem-night-run-on-1220/BAO-CAO.md` tồn tại, có bảng và kết luận
- [ ] Tất cả `qc=` pass
- [ ] Không đụng file ngoài `write_scope`
- [ ] Báo cáo: JSON đúng schema

## Ràng buộc
- Chỉ đọc; không xoá file, không sửa bộ kiểm, không gọi mạng.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
