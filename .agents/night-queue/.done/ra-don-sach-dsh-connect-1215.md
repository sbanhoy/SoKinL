# Task: Rà run don-sach-dsh-connect-1214 QC 1/5 — chỉ ra 4 check đỏ và cách sửa (chỉ đọc)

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
approved_at=2026-12-15T06:25+07:00
map_note=khong-doi: chi doc va ghi bao cao trong tmp/
muc_tieu_cha=M-NEN
write_scope=tmp/ra-don-sach-dsh-connect-1215/**
qc=test -s tmp/ra-don-sach-dsh-connect-1215/BAO-CAO.md
qc=grep -q '^## Nguyên nhân' tmp/ra-don-sach-dsh-connect-1215/BAO-CAO.md
-->

## Mục tiêu
Chốt danh sách 4 check đỏ của run `don-sach-dsh-connect-1214`, chỉ ra nguyên nhân từng check bằng log/QC.json, và viết đề xuất sửa hẹp để quản lý giao task R1.

## Input
- `.agents/runs/don-sach-dsh-connect-1214/` (RESULT.md, RESULT.json, QC.json, log nếu có)
- `.agents/runs/qc-do-24h-gom-nhom-1214/RESULT.md` (đã gom nhóm 11 ca QC đỏ, có ghi chú ca này)
- `.agents/state/run-ledger.csv`

## Việc phải làm
1. Đọc QC.json của run, liệt kê đúng 5 check: check nào PASS, check nào FAIL, lệnh và output lỗi thật.
2. Đối chiếu RESULT.md và ghi chú của `qc-do-24h-gom-nhom-1214` để phân biệt lỗi thật của sản phẩm với lỗi đo môi trường (sandbox).
3. Với mỗi check đỏ: nêu nguyên nhân, file/dòng liên quan, cách sửa tối thiểu và task R1 nào nên giao (không tự sửa code).

## Acceptance (đo được)
- [ ] `tmp/ra-don-sach-dsh-connect-1215/BAO-CAO.md` có bảng 5 dòng check (tên, PASS/FAIL, nguyên nhân) và mục `## Nguyên nhân`.
- [ ] Không sửa file nào ngoài `write_scope`; không chạy mạng, không xoá, không push, không launchctl.
- [ ] Báo cáo ghi rõ giả định nếu thiếu log.

## Ràng buộc
- Chỉ đọc log/QC, không chạy lại task `don-sach-dsh-connect-1214`.
- Thời gian tối đa 15 phút.

## Lệch spec
- Ghi rõ mọi chỗ khác spec, không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
