# Task: render đợt 2 — lô 1 bản v2 (sửa tốc độ A-roll) + lô 2 bản v1, lưới 10 khung/giây

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=lead
approved_at=2026-12-19T22:30+07:00
resource=render
depends_on=dot2-render-l1-1912
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render hieu ung hoc, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot2/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for p in orbit.v2:150 frame-break.v2:150 doodle.v2:120 headline-wall.v2:135 pull-back.v2:150 cover-story.v2:135 glass-typography.v1:120 screenplay-page.v1:135 text-mask-video.v1:120 couch-wall.v1:135 echo-clones.v1:120; do n=${p%%:*}; d=${p##*:}; s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $n.mp4); test "$s" = "1080,1920,$d" || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for n in orbit.v2 frame-break.v2 doodle.v2 headline-wall.v2 pull-back.v2 cover-story.v2 glass-typography.v1 screenplay-page.v1 text-mask-video.v1 couch-wall.v1 echo-clones.v1; do python3 ../checks/check_dong.py $n.mp4 || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for n in orbit.v2 frame-break.v2 doodle.v2 headline-wall.v2 pull-back.v2 cover-story.v2 glass-typography.v1 screenplay-page.v1 text-mask-video.v1 couch-wall.v1 echo-clones.v1; do for x in a b; do f=luoi-$n-$x.jpg; test -s $f || exit 1; w=$(sips -g pixelWidth $f | awk "/pixelWidth/{print \$2}"); test "$w" -ge 1200 -a "$w" -le 2400 || exit 1; done; done'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Người dựng đã sửa mã (A-roll trước đây chạy 2×, nay ghim đúng khung bằng `Freeze` trong `tap50/dot2-chung.tsx`); DSH chỉ render và trích lưới, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh status` phải trống; giữ khoá render trong lúc chạy, xong trả. Render **tuần tự**, không song song. Giữ `scope-claim` thư mục `dot2` trong lúc làm, xong trả.
2. Trong `work/2026-12-18-bylucus-kit/remotion/`, mỗi cặp (composition → file) chạy
   `npx remotion render src/index.ts <id> ../../2026-12-18-art-direction-hieu-ung/dot2/<file> --codec=h264 --crf=16`
   - tap50-orbit-v3 → orbit.v2.mp4
   - tap50-frame-break-v3 → frame-break.v2.mp4
   - tap50-doodle-v3 → doodle.v2.mp4
   - tap50-headline-wall-v3 → headline-wall.v2.mp4
   - tap50-pull-back-v3 → pull-back.v2.mp4
   - tap50-cover-story-v3 → cover-story.v2.mp4
   - tap50-glass-typo-v3 → glass-typography.v1.mp4
   - tap50-screenplay-v3 → screenplay-page.v1.mp4
   - tap50-text-mask-v3 → text-mask-video.v1.mp4
   - tap50-couch-wall-v3 → couch-wall.v1.mp4
   - tap50-echo-clones-v3 → echo-clones.v1.mp4
   Không ghi đè file đã có (các bản `.v1` của lô 1 giữ nguyên).
3. Lưới 10 khung/giây cho mỗi MP4 mới, y hệt cách đã làm ở `dot2-render-l1-1912` (RESULT của phiếu đó): `luoi-<tên>-a.jpg` giây 0 → 2,4, `luoi-<tên>-b.jpg` giây 2,5 → hết, với `<tên>` = tên file bỏ `.mp4` (vd `luoi-orbit.v2-a.jpg`).
4. `python3 work/2026-12-18-art-direction-hieu-ung/checks/check_dong.py <mp4> --dump > work/2026-12-18-art-direction-hieu-ung/dot2/dong-<tên>.txt` cho cả 11 (ghi cả khi FAIL).
5. Lỗi render: **không sửa mã**, chép 30 dòng lỗi cuối vào RESULT, status=blocked.
6. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh (nếu chỉ check_dong đỏ: status=done_with_concerns, ghi các dòng `ĐỨNG IM` theo từng file).
- [ ] RESULT.md ≤ 40 dòng: lệnh, thời gian render từng file, kết luận check_dong từng file.
