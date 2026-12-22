# Task: render Diamond Sky v2 (sửa nhịp chữ theo khung cục bộ + SĐT thẻ kết) + lưới 1 fps

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-21T22:40+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render 1 video, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-21-diamond-sky/out/**
qc=bash -c 'cd work/2026-12-21-diamond-sky/out && s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 diamond-sky.v2.mp4); test "$s" = "1080,1920,1249"'
qc=bash -c 'cd work/2026-12-21-diamond-sky/out && ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 diamond-sky.v2.mp4 | grep -q aac'
qc=bash -c 'cd work/2026-12-21-diamond-sky/out && I=$(ffmpeg -nostats -i diamond-sky.v2.mp4 -af ebur128 -f null - 2>&1 | awk "/I:/{v=\$2} END{print v}"); python3 -c "import sys; v=float(sys.argv[1]); sys.exit(0 if -24<=v<=-12 else 1)" "$I"'
qc=bash -c 'cd work/2026-12-21-diamond-sky/out && for x in a b c; do test -s luoi2-$x.jpg || exit 1; done; test -s dong2.txt'
-->

## Mục tiêu
Anh Long giao video quảng cáo căn hộ 2PN 2WC Diamond Sky (Vạn Phúc City) từ footage anh gửi. Opus đã dựng xong mã `work/2026-12-18-bylucus-kit/remotion/src/diamond/DiamondSky.tsx` (composition `diamond-sky`, 1249 khung, 30 fps) và đã soát ảnh tĩnh. DSH chỉ render và trích lưới, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh` lấy khoá render (status trống thì lấy, đang có người thì chờ, tối đa 10 phút). Chạy trực tiếp từng lệnh, không chạy nền rồi chờ.
2. `mkdir -p work/2026-12-21-diamond-sky/out`, rồi trong `work/2026-12-18-bylucus-kit/remotion/`:
   `npx remotion render src/index.ts diamond-sky ../../2026-12-21-diamond-sky/out/diamond-sky.v2.mp4 --codec=h264 --crf=16 --audio-codec=aac`
   Lỗi: chạy lại 1 lần thêm `--timeout=120000 --concurrency=2`; vẫn lỗi thì ghi 30 dòng lỗi cuối, status=failed.
3. Lưới 1 khung/giây, 3 tấm (0–14 s, 14–28 s, 28–hết), mỗi tấm 7 cột × 2 hàng, ô rộng 216 px:
   `ffmpeg -ss <đầu> -t 14 -i diamond-sky.v2.mp4 -vf "fps=1,scale=216:-1,tile=7x2" -frames:v 1 luoi2-<a|b|c>.jpg`
4. `python3 work/2026-12-18-art-direction-hieu-ung/checks/check_dong.py --dump work/2026-12-21-diamond-sky/out/diamond-sky.v2.mp4 > work/2026-12-21-diamond-sky/out/dong2.txt` (chỉ ghi lại, đỏ không chặn).
5. Ghi độ to: `ffmpeg -i diamond-sky.v2.mp4 -af ebur128 -f null -` → I (LUFS) và True peak vào RESULT.
6. Trả khoá render. Không sửa mã, không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 30 dòng: lệnh đã chạy, thời gian render, I/TP, số đoạn ĐỨNG IM trong dong2.txt.
