# Task: tải reel công khai của 3 tác giả + lưới 1 khung/giây (moodboard art direction)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
approved_at=2026-12-18T23:20+07:00
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: thu nguon hoc cho moodboard, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/nguon-tac-gia/**
qc=bash -c 'd="work/2026-12-18-art-direction-hieu-ung/nguon-tac-gia"; test -f "$d/TONG-HOP.tsv" && test "$(tail -n +2 "$d/TONG-HOP.tsv" | wc -l | tr -d " ")" -ge 1'
qc=bash -c 'd="work/2026-12-18-art-direction-hieu-ung/nguon-tac-gia"; for m in "$d"/*/*.mp4; do test -f "${m%.mp4}.luoi.jpg" || { echo "thieu luoi $m"; exit 1; }; done'
-->

## Mục tiêu
Việc học (training, `work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Tải **công khai, không đăng nhập** 5–8 reel nhiều lượt xem nhất của mỗi tác giả, trích lưới khung 1 khung/giây để chỉ huy chọn khung moodboard. DSH chỉ tải + trích khung, không chọn gu.

## Tác giả (thư mục con = tên)
- `kreatively` — Instagram `https://www.instagram.com/kreatively.ke/` (thử cả `https://www.tiktok.com/@kreatively.ke`)
- `bylucus` — Instagram `https://www.instagram.com/bylucus/` (thử cả `https://www.tiktok.com/@bylucus`)
- `nontechlamai` — TikTok `https://www.tiktok.com/@nontechlamai` (thử cả `https://www.instagram.com/nontechlamai/`)

## Việc phải làm
1. Công cụ: `uvx --quiet yt-dlp@latest` (giống `skills/minimal-talking-head/dl.sh`). Liệt kê trước bằng `--flat-playlist --dump-json --playlist-end 40` để lấy `view_count`; chọn 5–8 cái nhiều lượt xem nhất, rồi mới tải (`-f "bv*+ba/b" --merge-output-format mp4 --write-info-json --sleep-interval 3 --max-sleep-interval 6`). Tên file: `<thư mục tác giả>/<upload_date>_<id>.mp4`.
2. **Không dùng cookie, không đăng nhập, không dùng tài khoản anh.** Nguồn nào đòi đăng nhập/chặn: ghi dòng `CAN-DANG-NHAP <url> <1 dòng lỗi>` vào `nguon-tac-gia/LOI.txt`, chuyển sang nền tảng còn lại; cả hai đều chặn thì bỏ qua tác giả đó (không coi là fail).
3. Mỗi mp4: lưới 1 khung/giây `ffmpeg -i X.mp4 -vf "fps=1,scale=180:320,drawtext=text='%{pts\:gmtime\:0\:%M\\\\\:%S}':x=4:y=4:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6,tile=10x<số hàng đủ>" -frames:v 1 X.luoi.jpg` (có mốc giây trên từng ô; video > 90 s thì chỉ 90 s đầu).
4. `nguon-tac-gia/TONG-HOP.tsv` cột: `tac_gia	file	url	view_count	duration_s	tieu_de_60_ky_tu`.

## Acceptance
- [ ] Mọi `qc=` xanh; không ghi ngoài `write_scope`.
- [ ] RESULT.md ≤ 40 dòng: mỗi tác giả tải được bao nhiêu, nguồn nào cần đăng nhập (trích `LOI.txt`).
