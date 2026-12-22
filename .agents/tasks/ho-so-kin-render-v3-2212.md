# Task: render video mẫu kit profile-intro (hồ sơ Kin, bản kính lỏng v2), poster, ảnh động, lưới

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
approved_at=2026-12-22T22:12+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render 1 video mau, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-22-ho-so-kin/out3/**
write_scope=work/2026-12-22-ho-so-kin/du-an-v2/**
qc=bash -c 'cd work/2026-12-22-ho-so-kin/out3 && s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 ho-so-kin.v3-kinh-long.mp4); test "$s" = "1920,1080"'
qc=bash -c 'cd work/2026-12-22-ho-so-kin/out3 && d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 ho-so-kin.v3-kinh-long.mp4); python3 -c "import sys; sys.exit(0 if 33.8<=float(sys.argv[1])<=34.3 else 1)" $d'
qc=node tools/kit-gate/qc-kit.mjs work/2026-12-22-ho-so-kin/out3/ho-so-kin.v3-kinh-long.mp4 --kit profile-intro --aspect 16:9 --timeline work/2026-12-22-ho-so-kin/du-an-v2/data/timeline.json
qc=bash -c 'cd work/2026-12-22-ho-so-kin/out3 && for x in poster.jpg mau.gif luoi.jpg xem-nhanh.mp4; do test -s $x || exit 1; done; test $(stat -f %z mau.gif) -lt 900000 && test $(stat -f %z xem-nhanh.mp4) -lt 28000000'
qc=bash -c 'cd work/2026-12-22-ho-so-kin/out3 && ! ffmpeg -nostats -i ho-so-kin.v3-kinh-long.mp4 -vf blackdetect=d=0.03:pix_th=0.04 -an -f null - 2>&1 | grep -q black_start'
-->

## Mục tiêu
Dự án đã dựng xong ở `work/2026-12-22-ho-so-kin/du-an-v2`. Chỉ render và xuất ảnh. KHÔNG sửa mã, chữ, ảnh, hồ sơ. KHÔNG thêm `--skip-check`.

## Việc phải làm
1. Lấy khoá render bằng `tools/core/render-lock.sh` (đang có người thì chờ, tối đa 10 phút).
2. Trong `work/2026-12-22-ho-so-kin/du-an-v2`: `node scripts/render-and-verify.mjs --out=renders/ho-so-kin.mp4`. Lỗi thì chạy lại 1 lần với `--low-memory`; vẫn lỗi thì ghi 30 dòng cuối, status=failed.
3. Chép `renders/ho-so-kin.mp4` sang `../out3/ho-so-kin.v3-kinh-long.mp4`.
4. (Cảnh vẽ bằng WebGL, chậm hơn bản v1 là bình thường.) Trong `work/2026-12-22-ho-so-kin/out3`:
   - `ffmpeg -y -ss 9.6 -i ho-so-kin.v3-kinh-long.mp4 -frames:v 1 -q:v 2 poster.jpg`
   - `ffmpeg -y -ss 6 -t 4.5 -i ho-so-kin.v3-kinh-long.mp4 -vf "fps=7,scale=400:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=80[p];[b][p]paletteuse=dither=bayer:bayer_scale=4" mau.gif` (quá 900 KB thì hạ lần lượt: -t 3, scale 360, fps 6, max_colors 64)
   - `ffmpeg -y -i ho-so-kin.v3-kinh-long.mp4 -vf "fps=1,scale=320:-1,tile=7x5" -frames:v 1 luoi.jpg`
   - `ffmpeg -y -i ho-so-kin.v3-kinh-long.mp4 -vf scale=1280:-2 -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart xem-nhanh.mp4` (quá 28 MB thì nâng crf lên 27)
5. Trả khoá render. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 20 dòng: lệnh, thời gian render, LUFS, true peak.
