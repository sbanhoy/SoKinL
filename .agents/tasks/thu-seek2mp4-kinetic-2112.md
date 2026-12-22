# Task: đo tốc độ seek2mp4 so với HyperFrames trên 1 kit (bản sao kit-kinetic-type, 15 s)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
approved_at=2026-12-21T21:25+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: thu cong cu trong tmp, chua doi he thong
muc_tieu_cha=M-NEN
write_scope=tmp/seek2mp4-thu/out/**
qc=bash -c 'cd tmp/seek2mp4-thu/out && for n in hf s2m; do s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $n.mp4); test "$s" = "1080,1920,450" || exit 1; done'
qc=bash -c 'cd tmp/seek2mp4-thu/out && for n in hf s2m; do grep -qE "^real [0-9.]+$" time-$n.txt || exit 1; test -s luoi-$n.jpg || exit 1; done && grep -qE "All:[0-9.]+" ssim.txt'
-->

## Mục tiêu
Anh Long duyệt «Thử 1 kit»: đo xem `seek2mp4` (đã cài sẵn, đã qua `setup`, ở `tmp/seek2mp4-thu/run/`) dựng nhanh hơn HyperFrames hiện tại không. Nguồn là **bản sao** `tmp/seek2mp4-thu/kit-kinetic-type/` (không đụng `kits/`, `sokinl-ai/`, Studio). Việc đo, cơ khí. **Không sửa bản sao, không cài gì thêm, không xoá gì.**

## Việc phải làm
Chạy ở gốc repo, tuần tự, **chạy trực tiếp từng lệnh, không chạy nền rồi chờ**.
1. Khoá render: `bash tools/core/render-lock.sh status`. Có khoá phiên khác thì chờ (tối đa 15 phút), không gỡ. Studio dựng nền không giữ khoá này: nếu `pgrep -f "hyperframes.*render"` còn tiến trình **không phải của phiếu này** thì cũng chờ (tối đa 15 phút) rồi mới đo, và ghi lại nếu vẫn phải đo khi máy bận. Lấy khoá trong lúc đo, xong thì trả. `mkdir -p tmp/seek2mp4-thu/out`.
2. Trước mỗi lần đo ghi vào `out/may.txt`: `date`, `uptime`, và `pgrep -fl "hyperframes|remotion|ffmpeg|Electron" || echo khong-co`. Máy đang có tiến trình dựng khác thì ghi rõ trong RESULT.
3. HyperFrames (cách Studio đang dùng, CRF 16 mặc định):
   `HF="$PWD/sokinl-ai/.npm-cache/_npx/56de3f8b9956197b/node_modules/.bin/hyperframes"; cd tmp/seek2mp4-thu/kit-kinetic-type && /usr/bin/time -p "$HF" render . -o ../out/hf.mp4 -f 30 --quiet 2> ../out/time-hf.txt; cd -`
   (`time-hf.txt` phải còn dòng `real <giây>`; lỗi thì ghi 30 dòng cuối vào RESULT.)
4. seek2mp4 (cùng 1080×1920, 30 fps, 15 s, CRF 16):
   `/usr/bin/time -p tmp/seek2mp4-thu/run/node_modules/.bin/seek2mp4 render tmp/seek2mp4-thu/kit-kinetic-type/index.html -o tmp/seek2mp4-thu/out/s2m.mp4 --width 1080 --height 1920 --fps 30 --duration 15 --crf 16 2> tmp/seek2mp4-thu/out/time-s2m.txt`
   Lỗi «no seek driver» thì chạy lại 1 lần thêm `--seek hyperframes` → ghi rõ đã thêm.
5. Đo lần 2 cho mỗi bên (cùng lệnh, ra `hf2.mp4`/`time-hf2.txt`, `s2m2.mp4`/`time-s2m2.txt`) để thấy số có ổn định không.
6. Lưới 1 khung/giây mỗi bản: `ffmpeg -y -loglevel error -i out/<n>.mp4 -vf "fps=1,scale=216:-1,tile=5x3" -frames:v 1 out/luoi-<n>.jpg` cho n = hf, s2m.
7. Độ giống: `ffmpeg -i out/s2m.mp4 -i out/hf.mp4 -lavfi ssim -f null - 2>&1 | grep -o "All:[0-9.]*.*" > out/ssim.txt`.
8. Không ghi ngoài `write_scope` (trừ khoá render), không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 25 dòng: bảng thời gian (real) 4 lần đo, dung lượng 2 file, SSIM, tình trạng máy lúc đo, lỗi/cờ đã thêm.
