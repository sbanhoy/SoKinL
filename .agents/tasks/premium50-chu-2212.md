# Task: render 6 hiệu ứng premium50 với bộ chữ mới (v2) + ghép cạnh bản cũ

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
approved_at=2026-12-22T06:48+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render thu 6 hieu ung bo chu moi
muc_tieu_cha=M-NEN
write_scope=work/2026-12-22-premium-mau/out50v2/**
qc=bash -c 'cd work/2026-12-22-premium-mau/out50v2 && for x in giant-captions:120 cover-story:135 vertigo:120 orbit:150 notification-stack:135 shockwave:105; do n=${x%%:*}; s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $n.p1.mp4); test "$s" = "1080,1920,${x##*:}" || exit 1; test -s luoi-$n.jpg || exit 1; done'
qc=bash -c 'cd work/2026-12-22-premium-mau/out50v2 && test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 so-thu6.v1.mp4)" = "1080,960"'
-->

## Mục tiêu
Anh Long 22/12: «Premium của kelssie3 dễ đọc được đó là chữ + hiệu ứng của chữ + font chữ cao cấp». Opus đã thay bộ chữ (`premium50/chu.tsx`) và soát ảnh tĩnh. DSH render để soi chuyển động, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh status`: trống thì làm, có người thì chờ tối đa 10 phút.
2. Chạy trực tiếp (không chạy nền), từ gốc workspace:
   `bash work/2026-12-22-premium-mau/src/render50.sh work/2026-12-22-premium-mau/out50v2 thu6 giant-captions:v2-1x cover-story:v3-1x vertigo:v2-1x orbit:v4-1x notification-stack:v3-1x shockwave:v2`
   Lỗi giữa chừng: chép 30 dòng lỗi cuối vào RESULT, status=failed, không sửa mã.
3. Với từng `work/2026-12-22-premium-mau/out50v2/<tên>.p1.mp4`: `python3 work/2026-12-18-art-direction-hieu-ung/checks/check_dong.py <file>`, ghi dòng kết quả vào RESULT (đỏ không chặn).

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 30 dòng: thời gian render, kết quả check_dong từng file.
