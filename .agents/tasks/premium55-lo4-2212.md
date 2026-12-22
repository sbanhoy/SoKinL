# Task: render bộ chữ mới, nền gốc, lô 4/4 + ghép cạnh bản cũ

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
map_note=khong-doi: render 55 hieu ung bo chu moi lo 4/4
muc_tieu_cha=M-NEN
write_scope=work/2026-12-22-premium-mau/out55/lo4/**
qc=bash -c 'cd work/2026-12-22-premium-mau/out55/lo4 && for x in paper-tear:105 pull-back:150 real-cursor-click:120 screenplay-page:135 split-flap-board:120 stamp-text:105 storyboard-fan:135 teardown:135 text-mask-video:120 title-card:120 trang-nhat:150 tuong-video:150 ui-world:150; do n=${x%%:*}; s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $n.p1.mp4); test "$s" = "1080,1920,${x##*:}" || exit 1; test -s luoi-$n.jpg || exit 1; done'
qc=bash -c 'cd work/2026-12-22-premium-mau/out55/lo4 && test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 so-lo4.v1.mp4)" = "1080,960"'
-->

## Mục tiêu
Anh Long 22/12: «Bộ chữ ok, nhưng cái tông nền màu nâu ấm kia không đưa vào nhé, chỉ đổi về chữ thôi đúng không ?». Opus đã trả nền gốc, đổi chữ ở `src/premium50/` và soát ảnh tĩnh cả 55. DSH render để soi chuyển động, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh status`: trống thì làm, có người thì chờ tối đa 10 phút.
2. Chạy trực tiếp (không chạy nền), từ gốc workspace:
   `bash work/2026-12-22-premium-mau/src/render50.sh work/2026-12-22-premium-mau/out55/lo4 lo4 paper-tear:v2-1x pull-back:v2 real-cursor-click:v2-1x screenplay-page:v2-1x split-flap-board:v1-1x stamp-text:v2-1x storyboard-fan:v1-1x teardown:v2-1x text-mask-video:v1-1x title-card:v9-1x trang-nhat:v3-1x tuong-video:v2-1x ui-world:v2-1x`
   Lỗi giữa chừng: chép 30 dòng lỗi cuối vào RESULT, status=failed, không sửa mã.
3. Với từng `work/2026-12-22-premium-mau/out55/lo4/<tên>.p1.mp4`: `python3 work/2026-12-18-art-direction-hieu-ung/checks/check_dong.py <file>`, ghi dòng kết quả vào RESULT (đỏ không chặn).

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 30 dòng: thời gian render, kết quả check_dong từng file.
