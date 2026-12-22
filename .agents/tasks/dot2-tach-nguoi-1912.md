# Task: đợt 2 — lớp người tách nền cho A-roll (aroll.mp4 khung 0–329)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
approved_at=2026-12-19T21:00+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: tai nguyen hieu ung hoc
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll-nguoi.*
qc=bash -c 'f=work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll-nguoi.webm; test -s $f && test "$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height -of csv=p=0 $f)" = "1080,1920,330"'
qc=bash -c 'ffprobe -v error -show_entries stream_tags=alpha_mode -of csv=p=0 work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll-nguoi.webm | grep -q 1'
qc=bash -c 'python3 -c "import json,sys; d=json.load(open(sys.argv[1])); k=d[\"khung\"]; assert len(k)==330 and k[0][\"f\"]==0; assert all(0.15<r[\"phu\"]<0.8 and \"dinh\" in r for r in k)" work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll-nguoi.json'
-->

## Mục tiêu
Việc cơ khí cho đợt 2 (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Nhiều hiệu ứng A-roll cần đặt vật **sau** người: cần lớp người có alpha. Script đã viết sẵn, DSH **chỉ chạy, không sửa script**.

## Việc phải làm
1. `bash tools/core/render-lock.sh status` trống; giữ khoá trong lúc chạy, xong trả.
2. Chạy (trong `$WS`):
   ```
   WS="$PWD" .venv-vfx/bin/python work/2026-12-18-art-direction-hieu-ung/dot2/cong-cu/tach-nguoi.py \
     work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll.mp4 0 330 \
     work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll-nguoi.webm \
     work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll-nguoi.json /tmp/dot2-tach
   ```
   (~330 khung Apple Vision, vài phút.) Khung tạm nằm ở `/tmp/dot2-tach/`, để nguyên.
3. Ảnh kiểm: ghép 6 khung RGBA (`/tmp/dot2-tach/rgba/f0000,0060,0120,0180,0240,0300.png`) lên nền xám `#808080`, mỗi khung rộng 270 px, 1 hàng → `work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll-nguoi.kiem.jpg` (ImageMagick).
4. Lỗi script: **không sửa**, chép 30 dòng lỗi cuối vào RESULT, status=blocked.
5. Không ghi gì khác, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 20 dòng: lệnh, thời gian, dòng `OK ...` của script.
