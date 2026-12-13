# Task: Bảng chỗ ăn đĩa trong tmp/ và out/ (chỉ đọc, không xoá)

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
map_note=khong-doi: đề xuất shadow, chỉ đo dung lượng, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=tmp/m-nen-dia-1212/**
qc=test -f tmp/m-nen-dia-1212/BAO-CAO.md
qc=grep -q "Kết luận" tmp/m-nen-dia-1212/BAO-CAO.md
-->

## Mục tiêu
Một báo cáo đo được: thư mục nào ăn đĩa trong `tmp/` và `out/`, còn bao nhiêu GB trống, và đề xuất
dọn theo thứ tự an toàn. Chỉ đo và ghi báo cáo, không xoá file nào.

## Input
- `tmp/`, `out/` trong workspace; `df -h .` tại thời điểm đo.
- Ảnh chụp lúc tạo ca: ổ trống ~30.4 GB (mốc M1208-O40 đòi ≥40 GB).

## Việc phải làm
1. Ghi ngày đo và `df -h .` (dòng dung lượng trống).
2. `du -sh` từng thư mục con cấp 1 của `tmp/` và `out/`, sắp giảm dần; lấy top 20 mục ≥50 MB.
3. Với mỗi mục: đường dẫn, dung lượng, tuổi (mtime), và một dòng phân loại: `bản giao` / `tạm` / `không rõ`.
4. Kết luận: tổng GB có thể thu hồi nếu chỉ dọn mục `tạm` cũ hơn 14 ngày, và cảnh báo mục không được xoá.

## Acceptance (đo được)
- [ ] `tmp/m-nen-dia-1212/BAO-CAO.md` tồn tại, có bảng top 20 kèm dung lượng và mục `## Kết luận`.
- [ ] Có dòng ghi rõ "không xoá file nào" và dung lượng trống lúc đo.
- [ ] Không ghi ngoài `write_scope`; không chạy `rm`, `mv`, `git`, mạng.

## Ràng buộc
- Chỉ đọc ngoài `write_scope`. Không xoá, không nén, không đổi tên.
- Thời gian tối đa 15 phút. Số liệu ghi đúng `du -sh` thật, không ước lượng.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
