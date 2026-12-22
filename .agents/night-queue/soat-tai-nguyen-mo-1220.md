# Task: Soát 2 tài nguyên mở chưa dùng hết ở NOW mục 8 (chỉ đọc, shadow)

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
approved_at=2026-12-20T03:20+07:00
map_note=khong-doi: chi doc va ghi bao cao hien trang tai nguyen
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-tai-nguyen-mo-1220/**
qc=test -s .agents/reports/soat-tai-nguyen-mo-1220/REPORT.md
qc=grep -q "brooks-thu" .agents/reports/soat-tai-nguyen-mo-1220/REPORT.md
qc=grep -q "DRIVE-MANIFEST" .agents/reports/soat-tai-nguyen-mo-1220/REPORT.md
-->

## Mục tiêu
Kiểm hiện trạng 2 tài nguyên mở đã xong nhưng chưa dùng hết ghi ở `NOW.md` mục 8 (`assets/reusable/brooks-thu/` và `work/2026-12-13-chi-huy-don-work/DRIVE-MANIFEST.json`): cái gì có thật trên đĩa, đã vào chỉ mục chưa, chỗ nào đang tắc để chủ sở hữu (Pro / chỉ huy) dùng tiếp. Chỉ đọc, ghi báo cáo.

## Input
- `NOW.md` mục 8 (danh sách tài nguyên mở đã xong, chưa dùng hết).
- `assets/INDEX.md` (chỉ đọc).
- `assets/reusable/brooks-thu/` (nếu tồn tại; liệt kê file, kích thước, định dạng).
- `work/2026-12-13-chi-huy-don-work/DRIVE-MANIFEST.json` (nếu tồn tại; chỉ đọc).

## Việc phải làm
1. `brooks-thu`: đếm số ảnh thực có (đối chiếu "15 ảnh" ở NOW), tổng dung lượng, định dạng, có ghi trong `assets/INDEX.md` không (kèm nguồn/license nếu có), tìm tham chiếu tên thư mục/file trong `work/**` nếu rẻ để biết đã dùng chưa.
2. `DRIVE-MANIFEST.json`: số mục, ngày lập, các nhóm file chính; đối chiếu nhanh đường dẫn local còn/tồn tại mà không mở Drive.
3. Chỉ ra chỗ tắc hoặc thiếu (thiếu file, thiếu chỉ mục, thiếu license, chưa có người nhận), chủ sở hữu theo NOW (Pro / chỉ huy) và 1–2 việc kế tiếp đề xuất.
4. Ghi `REPORT.md` trong `write_scope`: bảng tài nguyên | số đo thực | kỳ vọng NOW | khớp? | chỗ tắc | chủ sở hữu | việc kế tiếp.
5. Không sửa asset, không mở Drive/gọi mạng, không chạy generate.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-tai-nguyen-mo-1220/REPORT.md` tồn tại, có số đo cho cả `brooks-thu` và `DRIVE-MANIFEST`.
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc
- Chỉ đọc và ghi trong `write_scope`; không xoá, không mạng, không push, không launchctl.
- Thời gian tối đa: 15 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
