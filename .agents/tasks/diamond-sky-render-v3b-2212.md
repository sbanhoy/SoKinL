# Task: render Diamond Sky v3b (sửa nhạc cuối, kéo dài nhãn; bộ kiểu chữ mới, màu footage gốc) + lưới 1 fps

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-22T15:03+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render 1 video, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-21-diamond-sky/out/**
qc=bash -c 'cd work/2026-12-21-diamond-sky/out && s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 diamond-sky.v3b-kieu-chu.mp4); test "$s" = "1080,1920,1580"'
qc=bash -c 'cd work/2026-12-21-diamond-sky/out && ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 diamond-sky.v3b-kieu-chu.mp4 | grep -q aac'
qc=bash -c 'cd work/2026-12-21-diamond-sky/out && I=$(ffmpeg -nostats -i diamond-sky.v3b-kieu-chu.mp4 -af ebur128 -f null - 2>&1 | awk "/I:/{v=\$2} END{print v}"); python3 -c "import sys; v=float(sys.argv[1]); sys.exit(0 if -24<=v<=-12 else 1)" "$I"'
qc=bash -c 'cd work/2026-12-21-diamond-sky/out && for x in a b c d; do test -s luoi3b-$x.jpg || exit 1; done; test -s dong3b.txt'
qc=bash -c 'cd work/2026-12-21-diamond-sky/out && ! ffmpeg -nostats -t 51.5 -i diamond-sky.v3b-kieu-chu.mp4 -af silencedetect=n=-45dB:d=0.6 -f null - 2>&1 | grep -q silence_start'
qc=bash -c 'cd work/2026-12-21-diamond-sky/out && test $(stat -f %z diamond-sky.v3b-gui.mp4) -lt 30000000 && test "$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 diamond-sky.v3b-gui.mp4)" = 1580'
-->

## Mục tiêu
Anh Long giao video quảng cáo căn hộ 2PN 2WC Diamond Sky (Vạn Phúc City) từ footage anh gửi. Opus đã dựng xong mã `work/2026-12-18-bylucus-kit/remotion/src/diamond/DiamondSkyV3.tsx` (entry `src/diamond/xem-v3.tsx`, composition `diamond-sky-v3`, 1580 khung, 30 fps) và đã soát ảnh tĩnh. DSH chỉ render và trích lưới, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh` lấy khoá render (status trống thì lấy, đang có người thì chờ, tối đa 10 phút). Chạy trực tiếp từng lệnh, không chạy nền rồi chờ.
2. `mkdir -p work/2026-12-21-diamond-sky/out`, rồi trong `work/2026-12-18-bylucus-kit/remotion/`:
   `npx remotion render src/diamond/xem-v3.tsx diamond-sky-v3 ../../2026-12-21-diamond-sky/out/diamond-sky.v3b-kieu-chu.mp4 --codec=h264 --crf=16 --audio-codec=aac`
   Lỗi: chạy lại 1 lần thêm `--timeout=120000 --concurrency=2`; vẫn lỗi thì ghi 30 dòng lỗi cuối, status=failed.
3. Lưới 1 khung/giây, 4 tấm (0–14 s, 14–28 s, 28–42 s, 42–hết), mỗi tấm 7 cột × 2 hàng, ô rộng 216 px:
   `ffmpeg -ss <đầu> -t 14 -i diamond-sky.v3b-kieu-chu.mp4 -vf "fps=1,scale=216:-1,tile=7x2" -frames:v 1 luoi3b-<a|b|c|d>.jpg`
4. `python3 work/2026-12-18-art-direction-hieu-ung/checks/check_dong.py --dump work/2026-12-21-diamond-sky/out/diamond-sky.v3b-kieu-chu.mp4 > work/2026-12-21-diamond-sky/out/dong3b.txt` (chỉ ghi lại, đỏ không chặn).
5. Ghi độ to: `ffmpeg -i diamond-sky.v3b-kieu-chu.mp4 -af ebur128 -f null -` → I (LUFS) và True peak vào RESULT.
6. Bản nhẹ gửi điện thoại: `ffmpeg -y -i diamond-sky.v3b-kieu-chu.mp4 -c:v libx264 -preset slow -b:v 4000k -maxrate 6000k -bufsize 8000k -pix_fmt yuv420p -c:a copy -movflags +faststart diamond-sky.v3b-gui.mp4`.
7. Trả khoá render. Giữ nguyên file v1, v2, v3 đang có trong `out/`. Không sửa mã, không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 30 dòng: lệnh đã chạy, thời gian render, I/TP, số đoạn ĐỨNG IM trong dong3b.txt.
