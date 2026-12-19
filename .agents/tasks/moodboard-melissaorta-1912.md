# Task: tải reel công khai melissaortarealtor (anh gửi thêm 19/12) + lưới 1 khung/giây (moodboard, nguồn wow)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
approved_at=2026-12-19T01:10+07:00
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: thu nguon hoc cho moodboard, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/nguon-tac-gia/melissaorta/**
qc=bash -c 'd="work/2026-12-18-art-direction-hieu-ung/nguon-tac-gia/melissaorta"; test -f "$d/TONG-HOP.tsv" && test "$(ls "$d"/*.mp4 2>/dev/null | wc -l | tr -d " ")" -ge 1'
qc=bash -c 'for m in work/2026-12-18-art-direction-hieu-ung/nguon-tac-gia/melissaorta/*.mp4; do test -f "${m%.mp4}.luoi.jpg" || exit 1; done'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Anh Long chỉ tác giả **melissaortarealtor** làm chuẩn wow. Tải **công khai, không đăng nhập** 6–8 reel nhiều lượt xem nhất.

## Nguồn (thử theo thứ tự, dừng ở nguồn đầu tiên lấy được)
1. `https://www.tiktok.com/@melissaortarealtor`
2. `https://www.tiktok.com/@melissaorta.realtor`, `https://www.tiktok.com/@melissaorta`
3. `https://www.youtube.com/@melissaortarealtor/shorts` (và `/videos`)
4. `https://www.instagram.com/melissaortarealtor/`

## Việc phải làm
1. `uvx --quiet yt-dlp@latest --flat-playlist --dump-json --playlist-end 40 <url>` để lấy `view_count`; chọn 6–8 cái nhiều view nhất (ưu tiên ≤ 90 s); tải `-f "bv*+ba/b" --merge-output-format mp4 --write-info-json --sleep-interval 3 --max-sleep-interval 6 -o ".../melissaorta/%(upload_date)s_%(id)s.%(ext)s"`. Không cookie, không tài khoản anh.
2. Nguồn bị chặn: ghi `CAN-DANG-NHAP <url> <1 dòng lỗi>` vào `melissaorta/LOI.txt`. Tất cả bị chặn → RESULT ghi rõ, status blocked.
3. Lưới 1 khung/giây (90 s đầu), 10 cột, ô 180×320, có mốc giây. **Lấy khung đúng tại t = 0, 1, 2… (`-vf "select='isnan(prev_selected_t)+gte(t-prev_selected_t,1)'"` hoặc `-ss` từng giây) và nhãn = t thật** (phiếu trước nhãn lệch ~1 s): `<id>.luoi.jpg`.
4. `melissaorta/TONG-HOP.tsv`: `tac_gia file url view_count duration_s tieu_de_60_ky_tu`.

## Acceptance
- [ ] Mọi `qc=` xanh; không ghi ngoài `write_scope`.
- [ ] RESULT.md ≤ 40 dòng: nguồn lấy được, số video, nguồn bị chặn.
