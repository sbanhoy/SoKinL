# Task: render thư viện kiểu chữ: 1 hiệu ứng × 30 kiểu + 9 hiệu ứng trộn, ghép bảng chọn

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=80
risk=R1
approved_by=lead
approved_at=2026-12-22T08:19+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render thu vien kieu chu
muc_tieu_cha=M-NEN
write_scope=work/2026-12-22-kieu-chu/out/**
qc=bash -c 'cd work/2026-12-22-kieu-chu/out && test $(ls *--*.mp4 | wc -l) -eq 39 && for f in shockwave--*.mp4; do test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $f)" = "720,1280,105" || exit 1; done'
qc=bash -c 'cd work/2026-12-22-kieu-chu/out && test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 bang-kieu-chu.v1.mp4)" = "1080,1920,840" && test -s bang-tron.v1.mp4'
-->

## Mục tiêu
Anh Long 22/12: «kiểu hiệu ứng chữ có thể thay đổi linh hoạt ( giống cách hoạt động capcut muốn chọn cái nào chọn)». Opus đã viết `kieu-chu.tsx` và soát ảnh tĩnh. DSH chỉ render, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh status`: trống thì làm, có người thì chờ tối đa 10 phút.
2. Chạy trực tiếp (không chạy nền), từ gốc workspace:
   `bash work/2026-12-22-kieu-chu/src/render.sh shockwave:ink-sweep shockwave:neon-sign shockwave:lavender-shine shockwave:plum-serif shockwave:teal-satin shockwave:copper-satin shockwave:steel-chrome shockwave:gold-3d shockwave:smoke-fade shockwave:smoke-italic shockwave:red-strike shockwave:thin-bold shockwave:italic-duo shockwave:hairline-italic shockwave:hairline-giant shockwave:serif-lead shockwave:hang-word shockwave:stair-steps shockwave:soft-glow shockwave:zoom-punch shockwave:ground-tilt shockwave:roof-perspective shockwave:check-box shockwave:word-by-word shockwave:gold-pill shockwave:liquid-glass shockwave:search-bar shockwave:slate-violet shockwave:magenta-italic shockwave:bronze-outline vertigo:neon-sign film-look:gold-3d giant-captions:teal-satin cover-story:copper-satin digital-zoom:steel-chrome background-removal:gold-pill dust-blowaway:ground-tilt before-after:lavender-shine glass-crack:zoom-punch`
   Lỗi giữa chừng: chép 30 dòng lỗi cuối vào RESULT, status=failed, không sửa mã.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 20 dòng: thời gian render, số file.
