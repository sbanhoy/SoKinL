# Task: đo seek2mp4 (đã vá khung 0) so với HyperFrames trên video thứ 2 (bản sao kit-mascot-3d, 14 s, WebGL) kèm ghép tiếng

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
approved_at=2026-12-21T21:55+07:00
resource=render
depends_on=thu-seek2mp4-kinetic-2112
subagents=no
superpowers=off
constitution=
map_note=khong-doi: thu cong cu trong tmp, chua doi he thong
muc_tieu_cha=M-NEN
write_scope=tmp/seek2mp4-thu/out2/**
qc=bash -c 'cd tmp/seek2mp4-thu/out2 && for n in hf s2m-am; do s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $n.mp4); test "$s" = "1080,1920,420" || exit 1; test "$(ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 $n.mp4 | head -1)" = audio || exit 1; done'
qc=bash -c 'cd tmp/seek2mp4-thu/out2 && for n in hf hf2 s2m s2m2 mux mux2; do grep -qE "^real [0-9.]+$" time-$n.txt || exit 1; done && test -s luoi-hf.jpg && test -s luoi-s2m.jpg && grep -qE "All:[0-9.]+" ssim.txt && test -s ssim-khung.txt'
-->

## Mục tiêu
Anh Long: «sửa lỗi nháy rồi test thử 1 video khác». Lỗi nháy khung 0 đã vá (bản vá `tmp/seek2mp4-thu/patch-media-seek-khung0.diff`, đã áp trong `tmp/seek2mp4-thu/run/`). Đo lại trên **bản sao** `tmp/seek2mp4-thu/kit-mascot-3d/` (Three.js/WebGL, nhạc nền `assets/audio/mix.m4a`), cùng chất lượng Studio (`-q high`). Việc đo, cơ khí. **Không sửa bản sao, không sửa seek2mp4, không cài gì, không xoá gì**; không đụng `kits/`, `sokinl-ai/`, Studio.

## Việc phải làm
Chạy ở gốc repo, tuần tự, **chạy trực tiếp từng lệnh, không chạy nền rồi chờ**. `mkdir -p tmp/seek2mp4-thu/out2`.
1. Khoá render và chờ Studio y hệt phiếu `thu-seek2mp4-kinetic-2112` mục 1 (chờ cả `pgrep -f "hyperframes.*render"` không phải của phiếu này). Ghi `out2/may.txt` (date, uptime, pgrep) trước mỗi lần đo.
2. HyperFrames, 2 lần (`hf`, `hf2`):
   `HF="$PWD/sokinl-ai/.npm-cache/_npx/56de3f8b9956197b/node_modules/.bin/hyperframes"; cd tmp/seek2mp4-thu/kit-mascot-3d && /usr/bin/time -p "$HF" render . -o ../out2/hf.mp4 -f 30 -q high --quiet 2> ../out2/time-hf.txt; cd -`
3. seek2mp4, 2 lần (`s2m`, `s2m2`), luôn có 2 biến môi trường phiếu trước đã cần:
   `/usr/bin/time -p env -u ELECTRON_RUN_AS_NODE SEEK2MP4_CHROMIUM_ARGS="--no-sandbox" tmp/seek2mp4-thu/run/node_modules/.bin/seek2mp4 render tmp/seek2mp4-thu/kit-mascot-3d/index.html -o tmp/seek2mp4-thu/out2/s2m.mp4 --width 1080 --height 1920 --fps 30 --duration 14 --crf 15 2> tmp/seek2mp4-thu/out2/time-s2m.txt`
4. Ghép tiếng cho mỗi bản seek2mp4 (`mux` cho s2m → `s2m-am.mp4`, `mux2` cho s2m2 → `s2m2-am.mp4`), bấm giờ riêng:
   `/usr/bin/time -p ffmpeg -y -loglevel error -i tmp/seek2mp4-thu/out2/s2m.mp4 -i tmp/seek2mp4-thu/kit-mascot-3d/assets/audio/mix.m4a -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -t 14 -movflags +faststart tmp/seek2mp4-thu/out2/s2m-am.mp4 2> tmp/seek2mp4-thu/out2/time-mux.txt`
5. Lưới 1 khung/giây cho hf, s2m: `ffmpeg -y -loglevel error -i out2/<n>.mp4 -vf "fps=1,scale=216:-1,tile=5x3" -frames:v 1 out2/luoi-<n>.jpg`.
6. Độ giống: `ffmpeg -i out2/s2m.mp4 -i out2/hf.mp4 -lavfi "ssim=stats_file=out2/ssim-khung.txt" -f null - 2>&1 | grep -o "All:[0-9.]*.*" > out2/ssim.txt`; ghi 5 khung SSIM thấp nhất (số khung + giá trị) vào RESULT.
7. Lỗi: ghi 30 dòng cuối, chạy lại 1 lần; không tự thêm cờ khác ngoài các cờ trên (cần thêm thì ghi rõ cờ gì, vì sao).
8. Không ghi ngoài `write_scope` (trừ khoá render), không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 25 dòng: bảng real 6 lần đo (hf, hf2, s2m, s2m2, mux, mux2), dung lượng, SSIM toàn bài + 5 khung thấp nhất, tình trạng máy, lỗi/cờ.
