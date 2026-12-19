# Task: Chẩn đoán QC đỏ kallaway-link-mau-1217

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
approved_at=2026-12-17T15:39:00+07:00
map_note=khong-doi: chi doc va ghi bao cao chan doan
muc_tieu_cha=M1208-KALLAWAY
write_scope=.agents/reports/kallaway-link-mau-1217-1217/**
qc=test -f .agents/reports/kallaway-link-mau-1217-1217/BAO-CAO.md
qc=grep -q '^## Kết luận' .agents/reports/kallaway-link-mau-1217-1217/BAO-CAO.md
-->

## Mục tiêu
Xác định nguyên nhân run `kallaway-link-mau-1217` failed với QC 3/3 FAIL, ghi báo cáo chẩn đoán kèm bằng chứng và đề xuất bước kế tiếp. Không sửa code, không chạy lại task.

## Input
- `.agents/runs/kallaway-link-mau-1217/` (RESULT.md, RESULT.json, QC.json, log nếu có)
- `.agents/tasks/kallaway-link-mau-1217.md` (chỉ đọc)
- `NOW.md` mục 1-2 (số liệu snapshot)

## Việc phải làm
1. Đọc QC.json/RESULT/log của run, ghi lại từng lệnh QC đỏ nguyên văn và output lỗi (không tự suy diễn).
2. Đối chiếu `write_scope` và acceptance của task gốc để tách lỗi do thực thi, do dữ liệu đầu vào, hay do bộ kiểm.
3. Ghi `.agents/reports/kallaway-link-mau-1217-1217/BAO-CAO.md` gồm: Tóm tắt, Bằng chứng (file + trích dẫn), Nguyên nhân, Kết luận, Đề xuất bước kế tiếp (task hẹp hơn hoặc phiếu fail2, không tự làm).
4. Chỉ ghi trong `write_scope`; không chạy lại task, không sửa bộ kiểm, không mạng, không xoá, không push, không launchctl.

## Acceptance (đo được)
- [ ] `.agents/reports/kallaway-link-mau-1217-1217/BAO-CAO.md` tồn tại, có mục `## Kết luận` và trích dẫn output QC đỏ.
- [ ] Mọi `qc=` pass.
- [ ] Không ghi file ngoài `write_scope`.
- [ ] RESULT.md/RESULT.json đúng hợp đồng task.

## Ràng buộc
- Thời gian tối đa 20 phút. Chỉ đọc, không ghi ngoài `.agents/reports/kallaway-link-mau-1217-1217/**`.
- Không đọc file khoá. Nếu thiếu log/QC.json thì ghi rõ "không có bằng chứng" trong báo cáo, không đoán.

## Lệch spec
- Ghi rõ mọi chỗ làm khác spec, không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
