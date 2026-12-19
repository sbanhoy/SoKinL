# Task: ghép 1 bảng minh hoạ concept + 2 dấu tay (gửi anh duyệt Task 3)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=lead
approved_at=2026-12-19T02:30+07:00
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: bang minh hoa art direction, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/moodboard/bang-dau-tay.jpg
qc=bash -c 'f=work/2026-12-18-art-direction-hieu-ung/moodboard/bang-dau-tay.jpg; test -f "$f" || exit 1; w=$(sips -g pixelWidth "$f" | awk "/pixelWidth/{print \$2}"); h=$(sips -g pixelHeight "$f" | awk "/pixelHeight/{print \$2}"); test "$w" -le 2400 -a "$w" -ge 1600 -a "$h" -ge 1200 -a "$h" -le 3200'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Chỉ huy đã chọn khung; DSH chỉ ghép, không chọn, không đổi thứ tự.
Đường dẫn khung: cột 3 các dòng `| Mxx |` trong `work/2026-12-18-art-direction-hieu-ung/MOODBOARD.md` (tương đối so với thư mục đó).

## Bố cục (4 hàng, nền `#111`, chữ `#eee`)
1. Tiêu đề hàng: `D1 · Phác rồi thật` — ô: M18, M20, M56, M57, M59.
2. Tiêu đề hàng: `D1 · dải 10 khung/giây (bản vẽ tan thành ảnh, 900 ms)` — 1 ô duy nhất: ảnh `moodboard/bylucus/20261117_7709183938715045126_t085_dai.jpg`, co theo chiều rộng bảng.
3. Tiêu đề hàng: `D2 · Nhãn đánh số có đường dẫn` — ô: M51, M55, M53, M21.
4. Tiêu đề hàng: `Concept · người nói ở giữa + khoe tay nghề` — ô: M02, M24, M31, M05.

Ô hàng 1, 3, 4: co cao 420 px giữ tỉ lệ, nhãn dưới ô `Mxx · nguồn` (ImageMagick `montage -label ... -geometry +8+8 -background "#111" -fill "#eee" -pointsize 22`). Ghép 4 hàng dọc bằng `magick ... -append`, mỗi hàng có dải tiêu đề cao 56 px (`-pointsize 30`). Rộng cuối 1600–2400 px (co lại nếu vượt).

## Việc phải làm
1. Ghép đúng bố cục trên, ghi `work/2026-12-18-art-direction-hieu-ung/moodboard/bang-dau-tay.jpg` (`-quality 88`).
2. File tạm để ở `/tmp/ad-bang-dau-tay/`; không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 40 dòng: lệnh đã chạy, kích thước bảng, số ô mỗi hàng (5, 1, 4, 4).
