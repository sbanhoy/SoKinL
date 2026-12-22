# Task: render lại 10 hiệu ứng đợt 2 (thêm chuyển động khi giữ để qua check_dong) + lưới/dump

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R1
approved_by=lead
approved_at=2026-12-19T22:05+07:00
resource=render
depends_on=dot2-render-l3-1912
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render hieu ung hoc, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot2/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for p in frame-break.v3:150 doodle.v3:120 headline-wall.v3:135 cover-story.v3:135 glass-typography.v2:120 screenplay-page.v2:135 echo-clones.v2:120 couch-wall.v2:135 digital-zoom.v2:120 focus-pull.v2:120; do n=${p%%:*}; d=${p##*:}; s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $n.mp4); test "$s" = "1080,1920,$d" || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && r=0; for n in frame-break.v3 doodle.v3 headline-wall.v3 cover-story.v3 glass-typography.v2 screenplay-page.v2 echo-clones.v2 couch-wall.v2 digital-zoom.v2 focus-pull.v2; do python3 ../checks/check_dong.py $n.mp4 || r=1; done; exit $r'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for n in frame-break.v3 doodle.v3 headline-wall.v3 cover-story.v3 glass-typography.v2 screenplay-page.v2 echo-clones.v2 couch-wall.v2 digital-zoom.v2 focus-pull.v2; do for x in a b; do f=luoi-$n-$x.jpg; test -s $f || exit 1; w=$(sips -g pixelWidth $f | awk "/pixelWidth/{print \$2}"); test "$w" -ge 1200 -a "$w" -le 2400 || exit 1; done; test -s dong-$n.txt || exit 1; done'
-->

## Mục tiêu
Việc học (`loai: hieu-ung`). Phiếu `dot2-render-l3-1912` báo 9 file đứng im > 0,8 s (check_dong) — người dựng đã thêm trôi khi giữ (L17/L23) và sửa nhịp lộ ô của couch-wall. DSH chỉ render và trích lưới, **không sửa mã**.

## Việc phải làm
1. Như phiếu `dot2-render-l3-1912` mục 1 (khoá render, scope-claim `dot2`, tuần tự, chạy trực tiếp từng lệnh, không chạy nền).
2. Trong `work/2026-12-18-bylucus-kit/remotion/`, mỗi cặp chạy
   `npx remotion render src/index.ts <id> ../../2026-12-18-art-direction-hieu-ung/dot2/<file> --codec=h264 --crf=16`
   - tap50-frame-break-v3 → frame-break.v3.mp4
   - tap50-doodle-v3 → doodle.v3.mp4
   - tap50-headline-wall-v3 → headline-wall.v3.mp4
   - tap50-cover-story-v3 → cover-story.v3.mp4
   - tap50-glass-typo-v3 → glass-typography.v2.mp4
   - tap50-screenplay-v3 → screenplay-page.v2.mp4
   - tap50-echo-clones-v3 → echo-clones.v2.mp4
   - tap50-couch-wall-v3 → couch-wall.v2.mp4
   - tap50-digital-zoom-v3 → digital-zoom.v2.mp4
   - tap50-focus-pull-v3 → focus-pull.v2.mp4
   Không ghi đè file đã có. Lỗi: chạy lại 1 lần thêm `--timeout=120000 --concurrency=2`; vẫn lỗi thì ghi 30 dòng lỗi cuối và làm tiếp.
3. Lưới + dump cho 10 file trên, y hệt phiếu `dot2-render-l3-1912` mục 3–4.
4. Không sửa mã, không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh (check_dong đỏ: ghi các dòng ĐỨNG IM theo từng file, status=failed là được, không sửa).
- [ ] RESULT.md ≤ 30 dòng.