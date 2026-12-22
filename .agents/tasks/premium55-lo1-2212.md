# Task: render bộ chữ mới, nền gốc, lô 1/4 + ghép cạnh bản cũ

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=80
risk=R1
approved_by=lead
approved_at=2026-12-22T07:17+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render 55 hieu ung bo chu moi lo 1/4
muc_tieu_cha=M-NEN
write_scope=work/2026-12-22-premium-mau/out55/lo1/**
qc=bash -c 'cd work/2026-12-22-premium-mau/out55/lo1 && for x in vertigo:120 shockwave:105 giant-captions:120 cover-story:135 dust-blowaway:120 film-look:120 background-removal:120 before-after:150 frame-break:150 zoom-through:105 magnifier-lens:120 jiggle-delete:135 phone-mockup:135 kinetic-opening-line:120; do n=${x%%:*}; s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $n.p1.mp4); test "$s" = "1080,1920,${x##*:}" || exit 1; test -s luoi-$n.jpg || exit 1; done'
qc=bash -c 'cd work/2026-12-22-premium-mau/out55/lo1 && test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 so-lo1.v1.mp4)" = "1080,960"'
-->

## Mục tiêu
Anh Long 22/12: «Bộ chữ ok, nhưng cái tông nền màu nâu ấm kia không đưa vào nhé, chỉ đổi về chữ thôi đúng không ?». Opus đã trả nền gốc, đổi chữ ở `src/premium50/` và soát ảnh tĩnh cả 55. DSH render để soi chuyển động, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh status`: trống thì làm, có người thì chờ tối đa 10 phút.
2. Chạy trực tiếp (không chạy nền), từ gốc workspace:
   `bash work/2026-12-22-premium-mau/src/render50.sh work/2026-12-22-premium-mau/out55/lo1 lo1 vertigo:v2-1x shockwave:v2 giant-captions:v2-1x cover-story:v3-1x dust-blowaway:v2-1x film-look:v1 background-removal:v1-1x before-after:v1-1x frame-break:v3-1x zoom-through:v1-1x magnifier-lens:v2-1x jiggle-delete:v1-1x phone-mockup:v1-1x kinetic-opening-line:v4-1x`
   Lỗi giữa chừng: chép 30 dòng lỗi cuối vào RESULT, status=failed, không sửa mã.
3. Với từng `work/2026-12-22-premium-mau/out55/lo1/<tên>.p1.mp4`: `python3 work/2026-12-18-art-direction-hieu-ung/checks/check_dong.py <file>`, ghi dòng kết quả vào RESULT (đỏ không chặn).

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 30 dòng: thời gian render, kết quả check_dong từng file.
