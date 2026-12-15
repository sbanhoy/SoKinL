# Task: Phân loại 2 QC đỏ trong 24h — mth3ban-pro-p1b3b và qc1000-mcp-p1

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-12T06:10+07:00
map_note=khong-doi: chỉ đọc log/QC.json có sẵn và ghi báo cáo, không sửa công cụ
muc_tieu_cha=M-NEN
write_scope=.agents/runs/phan-loai-2-qc-do-1212/**
qc=test -s .agents/runs/phan-loai-2-qc-do-1212/PHAN-LOAI.md
qc=grep -q "mth3ban-pro-p1b3b" .agents/runs/phan-loai-2-qc-do-1212/PHAN-LOAI.md
qc=grep -q "qc1000-mcp-p1" .agents/runs/phan-loai-2-qc-do-1212/PHAN-LOAI.md
qc=grep -Eq "loi_xuong|loi_du_lieu|chua_ro" .agents/runs/phan-loai-2-qc-do-1212/PHAN-LOAI.md
-->

## Mục tiêu
Biết mỗi QC đỏ là lỗi xưởng (script/bộ kiểm sai) hay lỗi dữ liệu (đầu vào hỏng), để Team nền quyết
chạy lại hay sửa. Chỉ đọc và ghi báo cáo, không chạy lại task, không sửa bộ kiểm.

## Vũ khí bắt buộc (Power Bundle)
- Không áp dụng (việc đọc log, không dựng hình).

## Input
- `.agents/runs/mth3ban-pro-p1b3b/` và `.agents/runs/qc1000-mcp-p1/` (đọc `RESULT.md`, `QC.json`, file log nếu có).
- `NOW.md` mục 2 (QC đỏ trong 24h).

## Việc phải làm
1. Mở từng run, đọc `QC.json` để lấy đúng lệnh QC fail và dòng lỗi đầu tiên.
2. Phân loại mỗi run vào một nhãn: `loi_xuong` (script/bộ kiểm/khung sai), `loi_du_lieu` (input thiếu/hỏng),
   hoặc `chua_ro` (thiếu log để kết luận) — kèm bằng chứng trích nguyên văn dòng lỗi.
3. Ghi `.agents/runs/phan-loai-2-qc-do-1212/PHAN-LOAI.md`: mỗi run một mục, có nhãn, bằng chứng,
   và một câu khuyến nghị (chạy lại / sửa bộ kiểm / bỏ qua). Không đề xuất sửa bộ kiểm có khoá.
4. Không chạy lại task, không gọi `run-task.sh`, không sửa file ngoài `write_scope`.

## Acceptance (đo được)
- [ ] `PHAN-LOAI.md` tồn tại, có cả hai tên run, mỗi run có đúng một nhãn trong ba nhãn trên.
- [ ] Mỗi nhãn kèm trích dòng lỗi (không in khoá/token).
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc ngoài `write_scope`; không xoá, không `git push`, không gọi mạng, không `launchctl`.
- Thời gian tối đa: `timeout_min` phút.

## Gợi ý kỹ thuật
- `QC.json` có thể là mảng `{cmd,status}`; đọc bằng `python3 -m json.tool` nếu cần.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
