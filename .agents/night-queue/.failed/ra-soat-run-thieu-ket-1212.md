# Task: Rà run nào thiếu RESULT.md/RESULT.json hoặc RESULT.md quá 40 dòng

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
constitution=
approved_at=2026-12-12T03:10:00+07:00
map_note=khong-doi: đề xuất shadow, chỉ đọc sổ run
muc_tieu_cha=M-NEN
write_scope=tmp/m-nen-run-audit-1212/**
qc=test -f tmp/m-nen-run-audit-1212/PHAT-HIEN.md
qc=grep -q "RESULT.json" tmp/m-nen-run-audit-1212/PHAT-HIEN.md
-->

## Mục tiêu
Danh sách run trong `.agents/runs/` vi phạm hợp đồng đầu ra: thiếu `RESULT.md`, thiếu `RESULT.json`,
`RESULT.json` thiếu khoá `status`/`files`/`qc`, hoặc `RESULT.md` dài quá 40 dòng. Chỉ đọc, không sửa run nào.

## Input
- `.agents/runs/` (mỗi run một thư mục). Không quét `.agents/tasks/`.
- Hợp đồng: `.agents/WORKER.md` mục "Kết thúc".

## Việc phải làm
1. Liệt kê thư mục run (nếu > 200 thì lấy 200 run mtime mới nhất, ghi rõ đã lấy bao nhiêu).
2. Với mỗi run, kiểm 4 điều kiện ở Mục tiêu; đếm `wc -l` cho `RESULT.md`.
3. Ghi bảng: run, vi phạm (mã ngắn), tuổi run. Sắp theo mức vi phạm (thiếu hẳn file trước).
4. Kết luận: số run sạch / số run vi phạm, và run nào là của night-run (tên chứa `-12`).

## Acceptance (đo được)
- [ ] `tmp/m-nen-run-audit-1212/PHAT-HIEN.md` tồn tại, có bảng vi phạm và dòng tổng "sạch X / vi phạm Y".
- [ ] Có ghi rõ số run đã quét và mốc thời gian quét.
- [ ] Không ghi ngoài `write_scope`; không sửa file trong `.agents/runs/`.

## Ràng buộc
- Chỉ đọc. Không `rm`, không `git`, không gọi mạng.
- Thời gian tối đa 15 phút; quá thì ghi phần đã quét và dừng.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
