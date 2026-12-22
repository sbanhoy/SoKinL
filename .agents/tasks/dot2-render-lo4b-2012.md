# Task: render lại 4 hiệu ứng lô 4 đợt 2 (v2: thêm trôi khi giữ, sửa đường ra) + lưới/dump

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R1
approved_by=lead
approved_at=2026-12-20T07:30+07:00
resource=render
depends_on=dot2-render-lo4-2012
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render hieu ung hoc, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot2/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for p in ui-world.v2:150 file-drop.v2:135 real-cursor-click.v2:120 notification-stack.v2:135; do n=${p%%:*}; d=${p##*:}; s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $n.mp4); test "$s" = "1080,1920,$d" || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && r=0; for n in ui-world.v2 file-drop.v2 real-cursor-click.v2 notification-stack.v2; do python3 ../checks/check_dong.py $n.mp4 || r=1; done; exit $r'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for n in ui-world.v2 file-drop.v2 real-cursor-click.v2 notification-stack.v2; do for x in a b; do f=luoi-$n-$x.jpg; test -s $f || exit 1; w=$(sips -g pixelWidth $f | awk "/pixelWidth/{print \$2}"); test "$w" -ge 1200 -a "$w" -le 2400 || exit 1; done; test -s dong-$n.txt || exit 1; done'
-->

## Mục tiêu
Việc học (`loai: hieu-ung`). Phiếu `dot2-render-lo4-2012` báo 3 file đứng im (check_dong); người dựng đã thêm trôi khi giữ, sửa bong bóng ra chưa hết khung (ui-world) và nhoè con trỏ (real-cursor-click). `check_he_thong.sh` PASS. DSH chỉ render và trích lưới, **không sửa mã**.

## Việc phải làm
1. Như phiếu `dot2-render-l3-1912` mục 1 (khoá render, scope-claim `dot2`, tuần tự, **chạy trực tiếp từng lệnh, không chạy nền rồi chờ**).
2. Trong `work/2026-12-18-bylucus-kit/remotion/`, mỗi cặp chạy
   `npx remotion render src/index.ts <id> ../../2026-12-18-art-direction-hieu-ung/dot2/<file> --codec=h264 --crf=16`
   - tap50-ui-world-v3 → ui-world.v2.mp4
   - tap50-file-drop-v3 → file-drop.v2.mp4
   - tap50-real-cursor-v3 → real-cursor-click.v2.mp4
   - tap50-noti-stack-v3 → notification-stack.v2.mp4
   Không ghi đè file đã có. Lỗi: chạy lại 1 lần thêm `--timeout=120000 --concurrency=2`; vẫn lỗi thì ghi 30 dòng lỗi cuối và làm tiếp.
3. Lưới + dump cho 4 file trên, y hệt phiếu `dot2-render-l3-1912` mục 3–4 (lưới 10 khung/giây `luoi-<tên>-a.jpg` 0 → 2,4 s, `luoi-<tên>-b.jpg` 2,5 s → hết; `check_dong.py --dump > dong-<tên>.txt`).
4. Không sửa mã, không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh (check_dong đỏ: ghi các dòng ĐỨNG IM theo từng file, status=failed là được, không sửa).
- [ ] RESULT.md ≤ 30 dòng.
