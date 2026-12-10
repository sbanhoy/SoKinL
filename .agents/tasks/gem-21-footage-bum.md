# Task: gem-21-footage-bum — Render v11-danh-van.mp4 và trích khung hình kiểm tra (PHIEU-GEM-21)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=gem
resource=render
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T14:05+07:00
map_note=khong-doi: dựng lại clip mẫu G3 v11 từ plan.json đã cập nhật b4a
muc_tieu_cha=M-NEN
write_scope=footage-bum-danh-van-9x16/**
write_scope=out/g3-samples/footage-bum/**
write_scope=work/2026-12-10-gem/**
qc=test -f footage-bum-danh-van-9x16/out/danh-van.v11-danh-van.mp4
qc=test -f out/g3-samples/footage-bum/master-9x16.mp4
qc=node tools/kit-gate/qc-kit.mjs out/g3-samples/footage-bum/master-9x16.mp4 --kit footage-bum --aspect 9:16 --out out/g3-samples/footage-bum/qc.json
qc=node tools/kit-gate/qc-motion-energy.mjs out/g3-samples/footage-bum/master-9x16.mp4
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
Render `footage-bum-danh-van-9x16/plan.json` (đã có thẻ `b4a`: `C + A = CA` / `+ sắc = CÁ`, `w: 440`) ra `danh-van.v11-danh-van.mp4` (giữ nguyên `v10`), cập nhật `out/g3-samples/footage-bum/master-9x16.mp4`, và trích 2 khung hình tại `~15.5s` và `~16.5s` để kiểm tra chữ không tràn thẻ.

## Điều kiện dừng bắt buộc
- `df -h .` phải còn ≥ 4 GiB trống.
- `bash tools/core/render-lock.sh status` không có khoá đang sống.

## Việc phải làm
1. Kiểm tra `df -h .` và `bash tools/core/render-lock.sh status`.
2. Chạy:
   `python3 footage-bum-danh-van-9x16/post.py --force-overlay --stage all --out footage-bum-danh-van-9x16/out/danh-van.v11-danh-van.mp4`
3. Copy `footage-bum-danh-van-9x16/out/danh-van.v11-danh-van.mp4` sang `out/g3-samples/footage-bum/master-9x16.mp4` (giữ nguyên `danh-van.v10-motion.mp4`).
4. Cập nhật `out/g3-samples/footage-bum/poster.jpg` (tại `1.5s`) và trích 2 khung hình kiểm tra thẻ `b4a`:
   - `ffmpeg -y -ss 15.5 -i out/g3-samples/footage-bum/master-9x16.mp4 -frames:v 1 work/2026-12-10-gem/v11-f15.5.png`
   - `ffmpeg -y -ss 16.5 -i out/g3-samples/footage-bum/master-9x16.mp4 -frames:v 1 work/2026-12-10-gem/v11-f16.5.png`
5. Chạy toàn bộ các lệnh `qc=`.

## Acceptance (đo được)
- [ ] `danh-van.v11-danh-van.mp4` và `out/g3-samples/footage-bum/master-9x16.mp4` tồn tại (`danh-van.v10-motion.mp4` vẫn còn).
- [ ] `qc-motion-energy.mjs`, `qc-kit.mjs`, `theme-gate.mjs --strict` đều PASS.
- [ ] Có 2 ảnh `work/2026-12-10-gem/v11-f15.5.png` và `work/2026-12-10-gem/v11-f16.5.png`.

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
