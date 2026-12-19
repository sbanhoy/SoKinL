# Task: tải 3 reel nontechlamai (anh gửi link) + lưới + khung nét

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=lead
approved_at=2026-12-19T00:45+07:00
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: thu nguon hoc cho moodboard, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/nguon-tac-gia/nontechlamai/**
write_scope=work/2026-12-18-art-direction-hieu-ung/moodboard/nontechlamai/**
qc=bash -c 'test "$(ls work/2026-12-18-art-direction-hieu-ung/nguon-tac-gia/nontechlamai/*.mp4 | wc -l | tr -d " ")" -eq 3'
qc=bash -c 'for m in work/2026-12-18-art-direction-hieu-ung/nguon-tac-gia/nontechlamai/*.mp4; do test -f "${m%.mp4}.luoi.jpg" || exit 1; done'
qc=bash -c 'test "$(ls work/2026-12-18-art-direction-hieu-ung/moodboard/nontechlamai/*_t*.jpg | wc -l | tr -d " ")" -ge 9'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Anh Long gửi 3 link TikTok:
- https://vm.tiktok.com/ZSG4kx4kg/
- https://vm.tiktok.com/ZSG4kvyTE/
- https://vm.tiktok.com/ZSG4kqqEW/

## Việc phải làm
1. Tải từng link bằng `uvx --quiet yt-dlp@latest -f "bv*+ba/b" --merge-output-format mp4 --write-info-json -o "work/2026-12-18-art-direction-hieu-ung/nguon-tac-gia/nontechlamai/%(upload_date)s_%(id)s.%(ext)s"`. Không cookie, không đăng nhập.
2. Lưới 1 khung/giây có mốc giây (cách làm như phiếu `moodboard-tai-tac-gia-1812`, ImageMagick nếu ffmpeg thiếu drawtext), 90 s đầu: `<id>.luoi.jpg`. **Mốc giây ghi đúng thời điểm thật của khung** (khung lấy ở t = 0, 1, 2… chứ không phải giữa khoảng).
3. Khung nét: mỗi video 3 khung ở 20 %, 50 %, 80 % thời lượng → `moodboard/nontechlamai/<upload_date>_<id>_t<giây*10, 3 chữ số>.jpg` (`ffmpeg -ss <giây> -i X.mp4 -frames:v 1 -q:v 2`).
4. Thêm 3 dòng vào cuối `nguon-tac-gia/TONG-HOP.tsv`? KHÔNG (ngoài scope); ghi thông tin `tac_gia file url view_count duration_s tieu_de` vào `nguon-tac-gia/nontechlamai/TONG-HOP.tsv`.

## Acceptance
- [ ] Mọi `qc=` xanh; không ghi ngoài `write_scope`.
- [ ] RESULT.md ≤ 40 dòng: tên 9 khung nét kèm giây.
