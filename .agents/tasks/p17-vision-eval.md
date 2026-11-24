# Task: P17 (R0) — kiểm định thị giác: đọc chữ trong 5 ảnh

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long ("OK, làm theo đề xuất" — đợt R1 kế tiếp, 24/11/2026)
approved_at=2026-11-24T22:20+07:00
resource=light
subagents=no
write_scope=.agents/runs/p17-vision-eval/answers.json
write_scope=.agents/runs/p17-vision-eval/RESULT.md
write_scope=.agents/runs/p17-vision-eval/RESULT.json
qc=bash tools/night/checks/check-p17-vision.sh
-->

## Việc
Trong `.agents/runs/p17-vision-eval/input/` có 5 ảnh `anh-1.png` … `anh-5.png`, mỗi ảnh một dòng chữ.
1. Dùng công cụ đọc ảnh của mày (read_image hoặc tương đương) xem từng ảnh. KHÔNG dùng OCR ngoài (tesseract…), KHÔNG đoán từ tên file, KHÔNG tìm đáp án ở nơi khác.
2. Chép NGUYÊN VĂN dòng chữ trong mỗi ảnh: đúng dấu tiếng Việt, đúng hoa/thường, đúng số và ký hiệu.
3. Ghi `.agents/runs/p17-vision-eval/answers.json` dạng {"anh-1.png":"…","anh-2.png":"…",…} đủ 5 khoá.
4. Trong RESULT.md ghi thêm: mỗi ảnh mày chắc chắn bao nhiêu (cao/trung bình/thấp) và chỗ nào mày phân vân. Nếu công cụ đọc ảnh báo lỗi (vd "does not declare image input") thì ghi nguyên văn lỗi, status=blocked, không bịa đáp án.

## Kết thúc
Chạy đủ `qc=`; fail thì sửa tối đa 2 vòng. KHÔNG đọc/sửa `tools/night/checks/**`. RESULT.md có mục `Lệch spec`. RESULT.json ĐÚNG MẪU: {"status":"done|failed|blocked","files":[...],"qc":[{"cmd":"...","status":"PASS|FAIL"}],"lech_spec":[]}.
