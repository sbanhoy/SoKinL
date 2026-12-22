# Task: Soát QC đỏ kieu-chu-2212 (2/2 FAIL) và chỉ nguyên nhân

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
approved_at=2026-12-22T12:05:00+07:00
map_note=khong-doi: bao cao chan doan QC do, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-qc-do-kieu-chu-2212/**
qc=test -s .agents/reports/soat-qc-do-kieu-chu-2212/REPORT.md
qc=grep -q "kieu-chu-2212" .agents/reports/soat-qc-do-kieu-chu-2212/REPORT.md
qc=grep -q "^## Kết luận" .agents/reports/soat-qc-do-kieu-chu-2212/REPORT.md
-->

## Mục tiêu
Đọc kết quả run `kieu-chu-2212` (failed, QC 0/2) để xác định tiêu chí nào trượt, nguyên nhân và có đủ căn cứ lập phiếu `fail2` hay không. Chỉ đọc và ghi báo cáo, không sửa code, không giao lại task.

## Input
- `.agents/runs/kieu-chu-2212/RESULT.md`, `RESULT.json`, `QC.json`, log nếu có.
- `.agents/tasks/kieu-chu-2212.md` (task gốc, chỉ đọc).
- `NOW.md` mục 1 và mục 2 (run 24h và QC đỏ 24h).

## Việc phải làm
1. Đọc `RESULT.md`/`RESULT.json`/`QC.json` của `kieu-chu-2212`: ghi lại từng tiêu chí QC kèm trạng thái PASS/FAIL và thông điệp lỗi (rút gọn).
2. Đối chiếu task gốc để nêu nguyên nhân trượt và phân loại: lỗi thi công của worker, lỗi bộ kiểm, hay thiếu dữ liệu.
3. Ghi `.agents/reports/soat-qc-do-kieu-chu-2212/REPORT.md`: bảng tiêu chí, nguyên nhân, mục `## Kết luận` nêu có/không đủ căn cứ cho phiếu `fail2` và đề xuất bước kế tiếp (ví dụ task hẹp hơn), không tự tạo phiếu.

## Acceptance (đo được)
- [ ] Artifact: `.agents/reports/soat-qc-do-kieu-chu-2212/REPORT.md` tồn tại, có tên `kieu-chu-2212`, bảng và mục `## Kết luận`.
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc
- Chỉ đọc, không sửa `.agents/runs/kieu-chu-2212/`, không sửa `.agents/tasks/kieu-chu-2212.md`, không ghi `.agents/decisions/pending/`.
- Không gọi mạng, không chạy lệnh xoá, push, launchctl, không đọc file khoá.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
