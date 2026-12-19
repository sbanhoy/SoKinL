# Task: Soát ổ đĩa dưới cảnh báo 10 GB — lập bảng thủ phạm và ứng viên dọn an toàn (chỉ đọc)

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
approved_at=2026-12-17T00:39:00+07:00
map_note=khong-doi: báo cáo R0 ghi trong .agents/reports, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-o-dia-1217/**
qc=test -s .agents/reports/soat-o-dia-1217/BAO-CAO.md
qc=grep -q "^## Ứng viên dọn an toàn" .agents/reports/soat-o-dia-1217/BAO-CAO.md
qc=grep -q "^| " .agents/reports/soat-o-dia-1217/BAO-CAO.md
-->

## Mục tiêu
NOW.md lúc 00:39 ghi ổ chỉ còn 2.4 GB, dưới cảnh báo 10 GB và dưới mốc M-NEN (ổ luôn ≥40 GB). Lập một báo cáo chỉ đọc: top thư mục chiếm chỗ trong workspace và ứng viên dọn an toàn kèm rủi ro, không xoá gì.

## Input
- `NOW.md` mục "4. Đĩa" và `map/kenh/lo-trinh.md` mục `M-NEN`.
- Không đọc file khoá: `.agents/config/**`, `.env*`, `secrets*`. Không đọc bộ kiểm.

## Việc phải làm
1. Chạy `df -h .` và đo kích thước các thư mục cấp 1 và cấp 2 trong workspace bằng `du -s` (chỉ đọc; bỏ qua thư mục khoá).
2. Ghi `.agents/reports/soat-o-dia-1217/BAO-CAO.md` gồm: số liệu trống/còn lại, bảng top thư mục (kích thước, đường dẫn), và mục `## Ứng viên dọn an toàn` liệt kê ứng viên kèm rủi ro và bậc cần duyệt (R0/R1/R2 hoặc cao hơn).
3. Nếu thấy nguyên nhân thổi phồng gần đây (log, tmp, backup), ghi 1 mục riêng kèm mốc thời gian; chỉ nêu tên file, không in nội dung có khoá.
4. Không sửa, dời, bỏ bất kỳ file nào ngoài thư mục báo cáo; không cài/gỡ; không gọi mạng; không chạy render.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-o-dia-1217/BAO-CAO.md` tồn tại, có bảng và mục `## Ứng viên dọn an toàn`.
- [ ] Mọi `qc=` pass.
- [ ] Không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc và ghi báo cáo; mọi việc xoá/dời phải tách task sau có duyệt riêng.
- Thời gian tối đa 15 phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
