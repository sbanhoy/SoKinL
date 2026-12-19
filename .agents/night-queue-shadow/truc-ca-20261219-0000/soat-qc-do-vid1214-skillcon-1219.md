# Task: Soát QC đỏ vid1214-skillcon-v3-font (shadow 1219)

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
approved_at=2026-12-19T00:00+07:00
map_note=khong-doi: chi bao cao R0, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=.agents/reports/truc-ca-20261219-0000/qc-do-vid1214/**
qc=test -f .agents/reports/truc-ca-20261219-0000/qc-do-vid1214/BAO-CAO.md
qc=test -s .agents/reports/truc-ca-20261219-0000/qc-do-vid1214/BAO-CAO.md
-->

## Mục tiêu
Tìm nguyên nhân QC đỏ của run `vid1214-skillcon-v3-font-1812` (NOW.md ghi 1/5 FAIL trong 24h) và ghi báo cáo R0. Không sửa run, không chạy lại render.

## Input
- `.agents/runs/vid1214-skillcon-v3-font-1812/QC.json`, `RESULT.md`, log nếu có
- Dòng của run này trong `.agents/state/run-ledger.csv`
- `.agents/tasks/vid1214-skillcon-v3-font-1812.md` nếu tồn tại (chỉ đọc)

## Việc phải làm
1. Đọc `QC.json`/`RESULT.md` của run, chép lại đúng mục FAIL kèm mã lỗi và số pass/fail.
2. Đối chiếu yêu cầu QC trong task gốc (nếu có), phân biệt lỗi sản phẩm và lỗi cổng.
3. Ghi `.agents/reports/truc-ca-20261219-0000/qc-do-vid1214/BAO-CAO.md` gồm các mục: Run, Lệnh QC, Kết quả từng QC, Nguyên nhân, Đề xuất sửa (không thực hiện).

## Acceptance (đo được)
- [ ] `BAO-CAO.md` tồn tại, có đủ 5 mục nêu trên
- [ ] Hai `qc=` pass
- [ ] Chỉ ghi trong `write_scope`; không xoá file, không gọi mạng, không restart dịch vụ

## Ràng buộc
- Chỉ đọc và ghi báo cáo; không sửa run, task, bộ kiểm hay mã nguồn.
- Không đọc file khoá (`.env*`, `secrets*`, `.agents/config/*.yml`).
- Thời gian tối đa: 15 phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
