# Task: ghép bảng moodboard 59 khung có nhãn id (gửi anh xem)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=lead
approved_at=2026-12-19T00:10+07:00
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: anh ghep xem moodboard, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/moodboard/bang-*.jpg
qc=bash -c 'for n in 1 2; do f="work/2026-12-18-art-direction-hieu-ung/moodboard/bang-$n.jpg"; test -f "$f" || exit 1; w=$(sips -g pixelWidth "$f" | awk "/pixelWidth/{print \$2}"); test "$w" -le 2400 || exit 1; done'
-->

## Mục tiêu
Việc học (`MUC-DICH.md` = `loai: hieu-ung`). Ghép khung trong `work/2026-12-18-art-direction-hieu-ung/MOODBOARD.md` thành 2 bảng để gửi anh qua Telegram. DSH chỉ ghép, không chọn.

## Việc phải làm
1. Đọc các dòng bảng `| Mxx | nguồn | `file` | ...` trong `MOODBOARD.md` (59 dòng; cột 3 là đường dẫn tương đối so với thư mục MOODBOARD).
2. `bang-1.jpg` = M01–M36 (nguồn ankush), `bang-2.jpg` = M37–M59 (kreatively, bylucus).
3. Mỗi ô: ảnh co về cao 400 px giữ tỉ lệ, nền `#111`, nhãn dưới ô `Mxx · nguồn · nhóm` (ImageMagick `montage -label ... -tile 9x -geometry +6+6 -background "#111" -fill "#eee" -pointsize 18`). Rộng bảng ≤ 2400 px (co lại nếu cần).
4. Không ghi ngoài `write_scope`.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 40 dòng: số ô từng bảng (36 và 23).
