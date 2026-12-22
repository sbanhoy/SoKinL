# Task: render mẫu premium v2 (chữ bám không gian, Diamond Sky) + lưới

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-22T07:20+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render 1 clip mau, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-22-premium-mau/out/**
qc=bash -c 'cd work/2026-12-22-premium-mau/out && s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 mau-premium.v2.mp4); test "$s" = "1080,1920,200"'
qc=bash -c 'cd work/2026-12-22-premium-mau/out && ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 mau-premium.v2.mp4 | grep -q aac'
qc=bash -c 'cd work/2026-12-22-premium-mau/out && test -s luoi2-a.jpg && test -s luoi2-b.jpg && test -s dong2.txt && test -s k-046.png && test -s k-110.png && test -s k-172.png'
-->

## Mục tiêu
Anh Long duyệt dựng thử 1 clip 6 giây chữ nằm trong không gian, đã chọn màu «A, đêm ấm» 22/12 (`work/2026-12-22-premium-mau/look.md`). Opus đã dựng xong mã `work/2026-12-18-bylucus-kit/remotion/src/premium/` (composition `mau-premium`, 200 khung, 30 fps, entry riêng `src/premium/index.ts`, màu mặc định đã là `demAm`) và đã soát ảnh tĩnh. Bản v1 giữ nguyên, không ghi đè. DSH chỉ render và trích lưới, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh status`: trống thì làm, đang có người thì chờ, tối đa 10 phút. Chạy trực tiếp từng lệnh, không chạy nền rồi chờ.
2. `mkdir -p work/2026-12-22-premium-mau/out`, rồi trong `work/2026-12-18-bylucus-kit/remotion/`:
   `npx remotion render src/premium/index.ts mau-premium ../../2026-12-22-premium-mau/out/mau-premium.v2.mp4 --codec=h264 --crf=16 --audio-codec=aac --concurrency=3`
   Lỗi: chạy lại 1 lần thêm `--timeout=120000 --concurrency=2`; vẫn lỗi thì ghi 30 dòng lỗi cuối, status=failed.
3. Trong `work/2026-12-22-premium-mau/out/`, lưới 5 khung/giây, 2 tấm, mỗi tấm 8 cột × 2 hàng, ô rộng 240 px:
   `ffmpeg -y -ss 0 -t 3.2 -i mau-premium.v2.mp4 -vf "fps=5,scale=240:-1,tile=8x2" -frames:v 1 luoi2-a.jpg`
   `ffmpeg -y -ss 3.2 -t 3.4 -i mau-premium.v2.mp4 -vf "fps=5,scale=240:-1,tile=8x2" -frames:v 1 luoi2-b.jpg`
4. `python3 work/2026-12-18-art-direction-hieu-ung/checks/check_dong.py --dump work/2026-12-22-premium-mau/out/mau-premium.v2.mp4 > work/2026-12-22-premium-mau/out/dong2.txt` (chỉ ghi lại, đỏ không chặn).
5. `ffmpeg -i mau-premium.v2.mp4 -af ebur128=peak=true -f null -` → I (LUFS) và True peak vào RESULT.
6. Trích 3 khung cỡ gốc (đánh số từ 0): khung 46, 110, 172 → `k-046.png`, `k-110.png`, `k-172.png` bằng ffmpeg `select=eq(n\,46)` v.v.
7. Không sửa mã, không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 30 dòng: lệnh đã chạy, thời gian render, I/TP, số đoạn ĐỨNG IM.
