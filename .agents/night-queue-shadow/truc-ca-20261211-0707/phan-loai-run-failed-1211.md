# Task: Phân loại run failed / chưa rõ trong 24h theo nguyên nhân

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-11T00:17+07:00
map_note=khong-doi: ca shadow chi de xuat, khong doi he thong
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/runs/phan-loai-run-failed-1211/**
qc=test -f .agents/runs/phan-loai-run-failed-1211/REPORT.md
qc=grep -q "## Kết luận" .agents/runs/phan-loai-run-failed-1211/REPORT.md
-->

## Mục tiêu
Phân loại 6 run failed + 5 run chưa rõ (theo `NOW.md` mục 1: 37 run/24h) vào nhóm nguyên nhân: task sai spec · cổng QC đỏ · quá `timeout_min` · hạ tầng/quyền · wrapper ghi sai · không đủ dữ liệu. Kết quả là bảng đếm + 3 việc sửa đáng làm nhất. Không sửa code, không chạy lại run.

## Vì sao đáng làm
Mốc `M2412-NIGHT10` cần ≥10 đêm ổn; 11/37 run lỗi hoặc chưa rõ trong 24h thì chưa đạt. Hàng đợi thật chỉ có task soát "ledger vs RESULT.json có khớp" (tính nhất quán), chưa có task phân loại nguyên nhân.

## Input (chỉ đọc)
- `.agents/state/run-ledger.csv` — lọc theo ngày, đừng tin thứ tự dòng (đuôi file có dòng cũ 31/10)
- `.agents/runs/<id>/` của từng run nghi vấn: RESULT.json, RESULT.md, QC.json, log
- `NOW.md` mục 1 và mục 6

## Việc phải làm
1. Lập danh sách run có `status` failed/unknown trong 24h theo mtime thư mục `.agents/runs/`, không theo thứ tự ledger.
2. Mỗi run: đọc RESULT.json trước, chỉ mở log khi RESULT không nói rõ; ghi nguyên nhân một dòng.
3. Gộp nhóm, đếm số run mỗi nhóm, tỷ lệ trên tổng run 24h.
4. Đề xuất đúng 3 việc sửa, mỗi việc 1 dòng, việc nào đụng code thì ghi "cần task riêng".

## Acceptance (đo được)
- [ ] `REPORT.md` có bảng: run · status · nhóm lỗi · bằng chứng (file).
- [ ] `## Kết luận` có bảng đếm theo nhóm + tỷ lệ, cộng lại bằng tổng run lỗi.
- [ ] Không chạy lại run nào, không sửa task/ledger/bộ kiểm.
- [ ] `RESULT.json` đúng khung `status|files|qc|lech_spec`.

## Ràng buộc
- Không `run-task.sh`, không gọi mạng, không `launchctl`, không `git push`.
- Không ghi ngoài `write_scope`; không xoá file.
- Thời gian tối đa: 30 phút; quá 20 phút thì chốt phần đã phân loại và ghi phần còn lại.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
Tóm tắt; bảng phân loại; file đã ghi; QC (lệnh + kết quả); lệch spec; 3 việc sửa đề xuất.
