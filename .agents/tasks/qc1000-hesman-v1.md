# Task: Tái tạo audio + render v1.mp4 cho kits/sample-comic-hesman (TC-0318)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R1
approved_by=anh-long
resource=render
depends_on=
subagents=no
constitution=
approved_at=2026-12-09T21:40+07:00
map_note=khong-doi: khôi phục video snapshot bị thiếu cho review hiện có
muc_tieu_cha=M-NEN
write_scope=kits/sample-comic-hesman/assets/audio/**
write_scope=kits/sample-comic-hesman/renders/**
write_scope=kits/sample-comic-hesman/out/**
write_scope=kits/sample-comic-hesman/data/render-report.json
write_scope=kits/sample-comic-hesman/review/framejam-store/rev_617c33af4a/**
qc=test -f kits/sample-comic-hesman/review/framejam-store/rev_617c33af4a/versions/v1.mp4
qc=test -f kits/sample-comic-hesman/out/versions/v1.mp4
qc=node tools/kit-gate/qc-kit.mjs kits/sample-comic-hesman/out/versions/v1.mp4 --kit comic --aspect 9:16 --timeline kits/sample-comic-hesman/data/timeline.json --out kits/sample-comic-hesman/out/versions/qc.json
-->

## Mục tiêu
Tái tạo file âm thanh `assets/audio/mix.m4a` và render lại video `32.4s` (1080×1920, 30fps) từ `kits/sample-comic-hesman` để lấp đúng 2 đường dẫn `v1.mp4` mà `rev_617c33af4a.json` và `data/framejam.json` đang trỏ tới (phục vụ TC-0318).

## Điều kiện dừng bắt buộc (kiểm trước khi chạy)
- `df -h .` phải còn **≥ 4 GiB trống** (hiện tại 09/12 chỉ còn `3.7 GiB` — DỪNG NGAY nếu chưa dọn đĩa).
- `bash tools/core/render-lock.sh status` không có khoá render sống khác.
- Nếu khâu `generate-voiceover.mjs` hoặc `arrange-music.mjs` thiếu API key/env `vieneu` không chạy được: **DỪNG và báo `blocked`**, không tự bịa audio im lặng.

## Input
- `kits/sample-comic-hesman/data/script.json`
- `kits/sample-comic-hesman/data/timeline.json`
- `kits/sample-comic-hesman/data/music-plan.json`
- `kits/sample-comic-hesman/scripts/render-and-verify.mjs`

## Việc phải làm
1. Kiểm tra `df -h .` (≥ 4 GiB) và `bash tools/core/render-lock.sh status`.
2. Trong `kits/sample-comic-hesman`, chạy pipeline tạo `assets/audio/mix.m4a` từ `script.json`, `vo-lines.json`, `music-plan.json` và `sfx.json` (theo đúng `scripts/generate-voiceover.mjs` / `arrange-music.mjs`).
3. Chạy `cd kits/sample-comic-hesman && node scripts/render-and-verify.mjs --out=renders/hesman-v1.mp4 --low-memory`.
4. Nếu render pass, đặt bản sao vào `kits/sample-comic-hesman/review/framejam-store/rev_617c33af4a/versions/v1.mp4` và `kits/sample-comic-hesman/out/versions/v1.mp4`.
5. Chạy toàn bộ lệnh `qc=` để xác nhận `qc.json` đạt `verdict: "pass"`.

## Acceptance (đo được)
- [ ] `kits/sample-comic-hesman/review/framejam-store/rev_617c33af4a/versions/v1.mp4` và `kits/sample-comic-hesman/out/versions/v1.mp4` tồn tại.
- [ ] `qc-kit.mjs` với `--timeline kits/sample-comic-hesman/data/timeline.json` đạt `verdict: "pass"`.
- [ ] Không xoá hoặc sửa file ngoài `write_scope`.

## Ràng buộc
- Không sửa `rev_617c33af4a.json` hoặc `data/framejam.json` trong task này (chỉ khôi phục đúng file MP4 tại đường dẫn chúng đang trỏ).
- Không đọc `.env` hay in API key ra log.

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).

## Báo cáo cần có
- Tóm tắt; file đã ghi; kết quả `qc=`; lệch spec; dung lượng đĩa sau render.
