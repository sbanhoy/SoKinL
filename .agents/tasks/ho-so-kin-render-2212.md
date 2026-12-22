# Task: render video mẫu kit profile-intro (hồ sơ Kin), poster, ảnh động, lưới

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=25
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
write_scope=work/2026-12-22-ho-so-kin/out/**
write_scope=work/2026-12-22-ho-so-kin/du-an/**
qc=bash -c 'cd work/2026-12-22-ho-so-kin/out && s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 ho-so-kin.v1.mp4); test "$s" = "1920,1080"'
qc=bash -c 'cd work/2026-12-22-ho-so-kin/out && d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 ho-so-kin.v1.mp4); python3 -c "import sys; sys.exit(0 if 33.8<=float(sys.argv[1])<=34.3 else 1)" $d'
qc=node tools/kit-gate/qc-kit.mjs work/2026-12-22-ho-so-kin/out/ho-so-kin.v1.mp4 --kit profile-intro --aspect 16:9
qc=bash -c 'cd work/2026-12-22-ho-so-kin/out && for x in poster.jpg mau.gif luoi.jpg; do test -s $x || exit 1; done; test $(stat -f %z mau.gif) -lt 900000'
-->

## Mục tiêu
Dự án đã dựng xong ở `work/2026-12-22-ho-so-kin/du-an`. Chỉ render và xuất ảnh. KHÔNG sửa mã, chữ, ảnh, hồ sơ. KHÔNG thêm `--skip-check`.

## Việc phải làm
1. Lấy khoá render bằng `tools/core/render-lock.sh` (đang có người thì chờ, tối đa 10 phút).
2. Trong `work/2026-12-22-ho-so-kin/du-an`: `node scripts/render-and-verify.mjs --out=renders/ho-so-kin.mp4`. Lỗi thì chạy lại 1 lần với `--low-memory`; vẫn lỗi thì ghi 30 dòng cuối, status=failed.
3. Chép `renders/ho-so-kin.mp4` sang `../out/ho-so-kin.v1.mp4`.
4. Trong `work/2026-12-22-ho-so-kin/out`:
   - `ffmpeg -y -ss 9.6 -i ho-so-kin.v1.mp4 -frames:v 1 -q:v 2 poster.jpg`
   - `ffmpeg -y -ss 6 -t 4.5 -i ho-so-kin.v1.mp4 -vf "fps=8,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=bayer:bayer_scale=4" mau.gif` (quá 900 KB thì hạ scale còn 400)
   - `ffmpeg -y -i ho-so-kin.v1.mp4 -vf "fps=1,scale=320:-1,tile=7x5" -frames:v 1 luoi.jpg`
5. Trả khoá render. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 20 dòng: lệnh, thời gian render, LUFS, true peak.
