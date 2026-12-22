# Task: render đợt 2 — couch-wall v1 + lô 3 (6 hiệu ứng) + lưới/dump cho 17 file mới

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=lead
approved_at=2026-12-19T21:40+07:00
resource=render
depends_on=dot2-render-l12-1912
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render hieu ung hoc, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot2/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for p in orbit.v2:150 frame-break.v2:150 doodle.v2:120 headline-wall.v2:135 pull-back.v2:150 cover-story.v2:135 glass-typography.v1:120 screenplay-page.v1:135 text-mask-video.v1:120 couch-wall.v1:135 echo-clones.v1:120 digital-zoom.v1:120 magnifier-lens.v1:120 focus-pull.v1:120 zoom-through.v1:105 paper-tear.v1:105 storyboard-fan.v1:135; do n=${p%%:*}; d=${p##*:}; s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $n.mp4); test "$s" = "1080,1920,$d" || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for n in orbit.v2 frame-break.v2 doodle.v2 headline-wall.v2 pull-back.v2 cover-story.v2 glass-typography.v1 screenplay-page.v1 text-mask-video.v1 couch-wall.v1 echo-clones.v1 digital-zoom.v1 magnifier-lens.v1 focus-pull.v1 zoom-through.v1 paper-tear.v1 storyboard-fan.v1; do python3 ../checks/check_dong.py $n.mp4 || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for n in orbit.v2 frame-break.v2 doodle.v2 headline-wall.v2 pull-back.v2 cover-story.v2 glass-typography.v1 screenplay-page.v1 text-mask-video.v1 couch-wall.v1 echo-clones.v1 digital-zoom.v1 magnifier-lens.v1 focus-pull.v1 zoom-through.v1 paper-tear.v1 storyboard-fan.v1; do for x in a b; do f=luoi-$n-$x.jpg; test -s $f || exit 1; w=$(sips -g pixelWidth $f | awk "/pixelWidth/{print \$2}"); test "$w" -ge 1200 -a "$w" -le 2400 || exit 1; done; test -s dong-$n.txt || exit 1; done'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Phiếu trước `dot2-render-l12-1912` đã render 10/11 file rồi treo (người dựng đã dừng); couch-wall lỗi `delayRender` vì 12 ô cùng giải mã aroll.mp4 bản đầy đủ — người dựng đã chuyển các ô sang `aroll-nho.mp4` (360×640). DSH chỉ render và trích lưới, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh status` phải trống; giữ khoá render trong lúc chạy, xong trả. Giữ `scope-claim` thư mục `dot2`, xong trả. Render **tuần tự**, chạy **trực tiếp từng lệnh (không chạy nền rồi chờ job)**.
2. Trong `work/2026-12-18-bylucus-kit/remotion/`, mỗi cặp chạy
   `npx remotion render src/index.ts <id> ../../2026-12-18-art-direction-hieu-ung/dot2/<file> --codec=h264 --crf=16`
   - tap50-couch-wall-v3 → couch-wall.v1.mp4
   - tap50-digital-zoom-v3 → digital-zoom.v1.mp4
   - tap50-magnifier-v3 → magnifier-lens.v1.mp4
   - tap50-focus-pull-v3 → focus-pull.v1.mp4
   - tap50-zoom-through-v3 → zoom-through.v1.mp4
   - tap50-paper-tear-v3 → paper-tear.v1.mp4
   - tap50-storyboard-fan-v3 → storyboard-fan.v1.mp4
   Không ghi đè file đã có. Một file lỗi: chạy lại đúng 1 lần thêm `--timeout=120000 --concurrency=2`; vẫn lỗi thì ghi 30 dòng lỗi cuối vào RESULT và **làm tiếp file sau**.
3. Lưới 10 khung/giây cho **17 file** trong danh sách `qc=` thứ nhất (10 file đã có từ phiếu trước + 7 file mới), y hệt cách ở RESULT của `dot2-render-l1-1912`: `luoi-<tên>-a.jpg` giây 0 → 2,4, `luoi-<tên>-b.jpg` giây 2,5 → hết, `<tên>` = tên file bỏ `.mp4`. Bỏ qua lưới đã có đủ.
4. `python3 work/2026-12-18-art-direction-hieu-ung/checks/check_dong.py <mp4> --dump > work/2026-12-18-art-direction-hieu-ung/dot2/dong-<tên>.txt` cho cả 17 (ghi cả khi FAIL).
5. Không sửa mã, không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh (chỉ check_dong đỏ hoặc 1 file render lỗi: status=done_with_concerns, ghi rõ).
- [ ] RESULT.md ≤ 40 dòng: thời gian render từng file, kết luận check_dong từng file.
