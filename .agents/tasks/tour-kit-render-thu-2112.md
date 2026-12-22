# Task: render thử engine kit Review nhà (tour) bằng dự án mẫu Diamond Sky

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-21T22:38+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render thu 1 video bang engine moi, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-21-tour-kit/thu/out/**
qc=bash -c 'cd work/2026-12-21-tour-kit/thu/out && s=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=width,height,nb_read_packets -of csv=p=0 diamond-sky.v1.mp4); test "$s" = "1080,1920,1249"'
qc=bash -c 'cd work/2026-12-21-tour-kit/thu/out && ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 diamond-sky.v1.mp4 | grep -q aac'
qc=bash -c 'cd work/2026-12-21-tour-kit/thu/out && I=$(ffmpeg -nostats -i diamond-sky.v1.mp4 -af ebur128 -f null - 2>&1 | awk "/I:/{v=\$2} END{print v}"); python3 -c "import sys; v=float(sys.argv[1]); sys.exit(0 if -24<=v<=-12 else 1)" "$I"'
qc=bash -c 'cd work/2026-12-21-tour-kit/thu/out && grep -q "\"pass\": true" diamond-sky.v1.qc.json && test -s diamond-sky.v1.luoi-a.jpg'
-->

## Mục tiêu
Opus đã viết engine mới `tools/house-review/tour/` (Remotion) cho kit Review nhà. DSH chỉ chạy lệnh render có sẵn để thử engine. **Không sửa mã, không sửa project.json.**

## Việc phải làm
1. `bash tools/core/render-lock.sh` lấy khoá render (status trống thì lấy; có người thì chờ, tối đa 10 phút). Chạy thẳng từng lệnh, không chạy nền.
2. `cd work/2026-12-21-tour-kit/thu && node ../../../tools/house-review/tour/scripts/tour.mjs render --config project.json --out out --ban v1`
   Lệnh tự kiểm dữ liệu, render, rồi QC + lưới. Lỗi: chạy lại 1 lần thêm `--concurrency 2`; vẫn lỗi thì ghi 30 dòng lỗi cuối, status=failed.
3. Ghi vào RESULT: dòng `QC ...` cuối cùng của lệnh, LUFS, thời gian render.
4. Trả khoá render. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
