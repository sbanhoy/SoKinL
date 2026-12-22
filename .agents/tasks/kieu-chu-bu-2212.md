# Task: render bù 8 clip kiểu chữ (3 kiểu mới + 2 bản sửa + 3 trộn), ghép lại bảng v2

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
approved_at=2026-12-22T13:39+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render thu vien kieu chu
muc_tieu_cha=M-NEN
write_scope=work/2026-12-22-kieu-chu/out/**
qc=bash -c 'cd work/2026-12-22-kieu-chu/out && test $(ls *--*.mp4 | wc -l) -eq 45 && for f in shockwave--*.mp4; do test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $f)" = "720,1280,105" || exit 1; done'
qc=bash -c 'cd work/2026-12-22-kieu-chu/out && test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 bang-kieu-chu.v2.mp4)" = "1080,1920,840" && test -s bang-tron.v2.mp4'
-->

## Mục tiêu
Anh Long 22/12: «kiểu hiệu ứng chữ có thể thay đổi linh hoạt ( giống cách hoạt động capcut muốn chọn cái nào chọn)». Opus đã viết `kieu-chu.tsx` và soát ảnh tĩnh. DSH chỉ render, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh status`: trống thì làm, có người thì chờ tối đa 10 phút.
2. Chạy trực tiếp (không chạy nền), từ gốc workspace:
   `bash work/2026-12-22-kieu-chu/src/render.sh shockwave:wide-vermilion shockwave:emerald-serif shockwave:tall-ink shockwave:word-by-word background-removal:gold-pill vertigo:emerald-serif giant-captions:tall-ink film-look:wide-vermilion`
   Lỗi giữa chừng: chép 30 dòng lỗi cuối vào RESULT, status=failed, không sửa mã.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 20 dòng: thời gian render, số file.
