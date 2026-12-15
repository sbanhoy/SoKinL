# Task: Đối soát 2 run ghi "done" nhưng QC đỏ trong 24h (chỉ đọc)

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
constitution=
approved_at=2026-12-09T20:04+07:00
map_note=khong-doi: chỉ đọc và ghi trong .agents/runs/doi-soat-qc-do-0912/, không sửa map/
muc_tieu_cha=M-NEN
write_scope=.agents/runs/doi-soat-qc-do-0912/**
qc=test -s .agents/runs/doi-soat-qc-do-0912/BANG-DOI-SOAT.md
qc=grep -c "^| " .agents/runs/doi-soat-qc-do-0912/BANG-DOI-SOAT.md
-->

## Mục tiêu
Hai run trong 24h ghi `status=done` nhưng QC đỏ (`mth-tach-skill-still-0912` QC 1/3 PASS, `mth3ban-pro-p1b` QC 0/1 PASS). Đây là vi phạm luật trung thực ở tầng báo cáo, không phải lỗi kỹ thuật đơn thuần. Cần một bảng đối soát: mỗi run, artifact mà `qc=` đòi có tồn tại thật không, `RESULT.md` nói gì, `RESULT.json` khai `qc` ra sao, và chênh lệch nằm ở đâu.

## Input (chỉ đọc)
- `.agents/runs/mth-tach-skill-still-0912/`: `RESULT.md`, `RESULT.json`, `QC.json`.
- `.agents/runs/mth3ban-pro-p1b/`: `RESULT.md`, `RESULT.json`, `QC.json`.
- `.agents/tasks/mth-tach-skill-still-0912.md` và `.agents/tasks/mth3ban-pro-p1b.md` (chỉ đọc đúng 2 file này, không quét cả thư mục).
- `.agents/WORKER.md` mục "Kết thúc" (hợp đồng RESULT.json).

## Việc phải làm
1. Với mỗi run: chép nguyên văn các dòng `qc=` trong meta, chạy lại `test -e` trên từng đường dẫn artifact mà `qc=` đòi, ghi kết quả thật (có/không, kèm `ls -l` nếu có).
2. So `RESULT.md` khai gì với `QC.json` ghi gì. Ghi rõ run nào khai "done" khi QC còn FAIL.
3. Ghi nguyên nhân gần nhất đọc được từ log/RESULT (ví dụ: render chưa chạy tới bước still, hay đường dẫn lệch). Không suy đoán quá bằng chứng có trong file.
4. Kết luận: run nào cần đổi `status` thành `failed`, run nào chỉ cần chạy lại bước thiếu, và bước thiếu là gì. Không sửa `RESULT.json` của run khác.

## Acceptance (đo được)
- [ ] `.agents/runs/doi-soat-qc-do-0912/BANG-DOI-SOAT.md` có bảng markdown, mỗi run một dòng, cột: run · artifact đòi · có thật · QC.json · RESULT khai · nguyên nhân.
- [ ] Mỗi kết luận trỏ được về một dòng bằng chứng (đường dẫn file + dòng hoặc lệnh đã chạy).
- [ ] Không ghi file nào ngoài `write_scope`; không sửa `RESULT.json`/`QC.json` của run khác.
- [ ] Báo cáo cuối đúng hợp đồng `RESULT.md` + `RESULT.json`.

## Ràng buộc
- Chỉ đọc. Không chạy lại run, không render, không gọi `run-task.sh`, không restart dịch vụ.
- Không xoá file; không mạng; không `git push`; không `launchctl`.
- Không đọc file khoá (`.env*`, `.agents/config/*.yml`, `secrets*`).
- Thời gian tối đa 20 phút. Quá thì chốt phần đã đo, ghi phần còn lại.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, hoặc ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc tiếp theo.
