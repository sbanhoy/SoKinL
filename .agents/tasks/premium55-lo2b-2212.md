# Task: render bộ chữ mới, nền gốc, lô 2b (render lại 8 hiệu ứng đã sửa chữ) + ghép cạnh bản cũ

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=80
risk=R1
approved_by=lead
approved_at=2026-12-22T07:56+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render 55 hieu ung bo chu moi lo 2b (sua 8 cai)
muc_tieu_cha=M-NEN
write_scope=work/2026-12-22-premium-mau/out55/**
qc=bash -c 'cd work/2026-12-22-premium-mau/out55/lo2b && for x in digital-zoom:120 animated-checklist:120 text-mask-video:120 title-card:120 trang-nhat:150 glass-crack:105 ink-bleed-behind:120 headline-wall:135; do n=${x%%:*}; s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $n.p1.mp4); test "$s" = "1080,1920,${x##*:}" || exit 1; test -s luoi-$n.jpg || exit 1; done'
qc=bash -c 'cd work/2026-12-22-premium-mau/out55/lo2b && test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 so-lo2b.v1.mp4)" = "1080,960"'
qc=bash -c 'cd work/2026-12-22-premium-mau/out55/chot && test $(ls *.p1.mp4 | wc -l) -eq 55 && test $(wc -l < ds-55.txt) -eq 55 && test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 so-55.v1.mp4)" = "1080,1020,7020"'
-->

## Mục tiêu
Anh Long 22/12: «Bộ chữ ok, nhưng cái tông nền màu nâu ấm kia không đưa vào nhé, chỉ đổi về chữ thôi đúng không ?». Opus đã trả nền gốc, đổi chữ ở `src/premium50/` và soát ảnh tĩnh cả 55. DSH render để soi chuyển động, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh status`: trống thì làm, có người thì chờ tối đa 10 phút. Chỉ claim `out55/lo2b` và `out55/chot`, KHÔNG claim cả `out55` (các lô khác chỉ đọc).
2. Chạy trực tiếp (không chạy nền), từ gốc workspace:
   `bash work/2026-12-22-premium-mau/src/render50.sh work/2026-12-22-premium-mau/out55/lo2b lo2b digital-zoom:v2-1x animated-checklist:v2-1x text-mask-video:v1-1x title-card:v9-1x trang-nhat:v3-1x glass-crack:v2 ink-bleed-behind:v1-1x headline-wall:v5-1x`
   Lỗi giữa chừng: chép 30 dòng lỗi cuối vào RESULT, status=failed, không sửa mã.
3. Với từng `work/2026-12-22-premium-mau/out55/lo2b/<tên>.p1.mp4`: `python3 work/2026-12-18-art-direction-hieu-ung/checks/check_dong.py <file>`, ghi dòng kết quả vào RESULT (đỏ không chặn).

4. Sau khi bước 2 xong: `bash work/2026-12-22-premium-mau/src/gop55.sh` (gom 55 bản cuối vào `out55/chot/`, ghép `so-14.v1.mp4` và `so-55.v1.mp4`). Lỗi thì chép 30 dòng cuối vào RESULT, status=failed, không sửa mã.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 30 dòng: thời gian render, kết quả check_dong từng file.
