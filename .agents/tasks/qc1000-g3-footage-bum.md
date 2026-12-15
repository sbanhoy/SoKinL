# Task: Vá motionEnergy cho footage-bum (TC-0515) và cập nhật mẫu G3

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=anh-long
resource=render
depends_on=
subagents=no
constitution=
approved_at=2026-12-09T21:40+07:00
map_note=khong-doi: chỉ dựng lại clip mẫu G3 từ project sẵn có
muc_tieu_cha=M-NEN
write_scope=footage-bum-danh-van-9x16/**
write_scope=out/g3-samples/footage-bum/**
qc=test -f out/g3-samples/footage-bum/master-9x16.mp4
qc=node tools/kit-gate/qc-kit.mjs out/g3-samples/footage-bum/master-9x16.mp4 --kit footage-bum --aspect 9:16 --out out/g3-samples/footage-bum/qc.json
qc=node tools/kit-gate/qc-motion-energy.mjs out/g3-samples/footage-bum/master-9x16.mp4
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
Khắc phục lỗi `motionEnergy: false` ở cảnh `cut2 [14.33–17.8s]` của `out/g3-samples/footage-bum/master-9x16.mp4` để `qc-kit.mjs` đạt `verdict: "pass"` mà không dùng hiệu ứng rẻ tiền.

## Điều kiện dừng bắt buộc (kiểm trước khi chạy)
- `df -h .` phải còn **≥ 4 GiB trống** (hiện tại 09/12 chỉ còn `3.7 GiB` — DỪNG NGAY và báo thiếu đĩa nếu chưa dọn).
- `bash tools/core/render-lock.sh status` không có khoá đang sống (dọn lock mồ côi `vong-mnc.lock` nếu pid đã chết, rồi mới giữ khoá render).

## Input
- `footage-bum-danh-van-9x16/plan.json`
- `footage-bum-danh-van-9x16/post.py`
- `footage-bum-danh-van-9x16/out/edl.json`
- `footage-in/source.mp4`, `footage-in/bgm-24s.mp3`

## Việc phải làm
1. Kiểm tra `df -h .` (≥ 4 GiB) và `bash tools/core/render-lock.sh status`.
2. Trong `footage-bum-danh-van-9x16/plan.json` mục `bumps`, thêm 1 thẻ `card` đồng bộ style `bang-kem` vào giữa `cut2` (`start: 15.35`, `dur: 1.7`, `anchor: "mid"`, `w: 440`, `icon: "+"`, `title: "C + A = CÁ"`, `sub: "thanh sắc"`, `color: "#FFE853"`). Không đổi zoom hay thêm grain.
3. Chạy `python3 footage-bum-danh-van-9x16/post.py --force-overlay --stage all --out footage-bum-danh-van-9x16/out/danh-van.v10-motion.mp4`.
4. Copy `footage-bum-danh-van-9x16/out/danh-van.v10-motion.mp4` sang `out/g3-samples/footage-bum/master-9x16.mp4`, cập nhật `poster.jpg` (tại `1.5s`), rồi chạy lại toàn bộ lệnh `qc=`.

## Acceptance (đo được)
- [ ] `out/g3-samples/footage-bum/master-9x16.mp4` tồn tại (1080×1920, 30fps, -14 LUFS ±2, ≤ -1 dBTP).
- [ ] `qc-motion-energy.mjs` đạt `PASS`, mọi cảnh có `spikesCount >= 2` và `cut2` đạt `longestFlatSec <= 1.2s`.
- [ ] `qc-kit.mjs` ghi `out/g3-samples/footage-bum/qc.json` với `verdict: "pass"` và `motionEnergy: true`.
- [ ] Không đụng file ngoài `write_scope`.

## Ràng buộc
- Giữ nguyên bản cũ `danh-van.v9-hau-ky.mp4` (không xoá file cũ, xuất bản mới `.v10-motion.mp4`).
- Không dùng `noise` hoặc giật camera để lách `qc-motion-energy.mjs`.

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).

## Báo cáo cần có
- Tóm tắt; file đã ghi; kết quả chạy các lệnh `qc=`; lệch spec; dung lượng đĩa sau render.
