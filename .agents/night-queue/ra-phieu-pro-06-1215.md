# Task: Rà PHIEU-PRO-06 và 15 ảnh brooks-thu trước khi gói Pro hết hạn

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
approved_at=2026-12-15T09:18:00+07:00
map_note=khong-doi: chi ra soat phieu va bao cao, khong doi he thong
muc_tieu_cha=M2412-4X4
write_scope=.agents/reports/pro-06-brooks-thu-1215/**
qc=test -s .agents/reports/pro-06-brooks-thu-1215/BAO-CAO.md
qc=grep -q "PHIEU-PRO-06" .agents/reports/pro-06-brooks-thu-1215/BAO-CAO.md
-->

## Mục tiêu
Rà phiếu PHIEU-PRO-06 và 15 ảnh brooks-thu đã nghiệm thu, ghi báo cáo ngắn xác định ảnh nào dùng được cho gói Pro trước khi Pro hết hạn 15/12 và việc còn thiếu.

## Input
- `assets/reusable/brooks-thu/` và `assets/INDEX.md` (chỉ đọc)
- PHIEU-PRO-06 trong `.agents/decisions/` hoặc `.agents/tasks/` nếu có (chỉ đọc)
- `NOW.md` mục 8 (tài nguyên mở)

## Việc phải làm
1. Đọc danh mục 15 ảnh brooks-thu, đối chiếu PHIEU-PRO-06 để biết yêu cầu sử dụng.
2. Ghi rõ từng ảnh (tên file) dùng cho việc gì, trạng thái đã dùng/chưa dùng; thiếu bằng chứng thì ghi "chưa nghiệm thu", không suy đoán.
3. Ghi 1–3 việc tiếp theo nếu còn thiếu trước hạn 15/12.

## Acceptance (đo được)
- [ ] File `.agents/reports/pro-06-brooks-thu-1215/BAO-CAO.md` tồn tại, có mục `PHIEU-PRO-06`, liệt kê đủ 15 ảnh brooks-thu.
- [ ] Mọi `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc và báo cáo, không sửa asset, không giao việc, không gọi mạng.
- Không đọc file khoá; không in khoá/token.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
