# Task: render đợt 2 lô 1 (6 hiệu ứng A-roll) + lưới 10 khung/giây

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=lead
approved_at=2026-12-19T21:30+07:00
resource=render
depends_on=dot2-tach-nguoi-1912
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render hieu ung hoc, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot2/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for p in orbit:150 frame-break:150 doodle:120 headline-wall:135 pull-back:150 cover-story:135; do n=${p%%:*}; d=${p##*:}; s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $n.v1.mp4); test "$s" = "1080,1920,$d" || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for n in orbit frame-break doodle headline-wall pull-back cover-story; do python3 ../checks/check_dong.py $n.v1.mp4 || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for n in orbit frame-break doodle headline-wall pull-back cover-story; do for x in a b; do f=luoi-$n.v1-$x.jpg; test -s $f || exit 1; w=$(sips -g pixelWidth $f | awk "/pixelWidth/{print \$2}"); test "$w" -ge 1200 -a "$w" -le 2400 || exit 1; done; done'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Người dựng đã viết mã; DSH chỉ render và trích lưới, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh status` phải trống; giữ khoá render trong lúc chạy, xong trả. Render **tuần tự**, không song song.
2. Trong `work/2026-12-18-bylucus-kit/remotion/`, mỗi cặp (composition → file) chạy
   `npx remotion render src/index.ts <id> ../../2026-12-18-art-direction-hieu-ung/dot2/<file> --codec=h264 --crf=16`
   - tap50-orbit-v3 → orbit.v1.mp4
   - tap50-frame-break-v3 → frame-break.v1.mp4
   - tap50-doodle-v3 → doodle.v1.mp4
   - tap50-headline-wall-v3 → headline-wall.v1.mp4
   - tap50-pull-back-v3 → pull-back.v1.mp4
   - tap50-cover-story-v3 → cover-story.v1.mp4
   Không ghi đè file đã có. (Các hiệu ứng dùng `aroll-nguoi.webm` có alpha qua `OffthreadVideo transparent`: render chậm hơn đợt 1 là bình thường.)
3. Lưới 10 khung/giây cho mỗi MP4 `<n>.v1` ở `work/2026-12-18-art-direction-hieu-ung/dot2/`:
   - `luoi-<n>.v1-a.jpg`: giây 0 → 2,5; `luoi-<n>.v1-b.jpg`: giây 2,5 → hết. Mỗi khung rộng 200 px, `tile=9x3`, nhãn giây đúng t thật ở góc trên trái (ffmpeg máy này không có drawtext: ghi nhãn bằng ImageMagick, Arial 18, chữ trắng nền đen 0.6), như phiếu `dot1-render-by-1912`.
4. `python3 work/2026-12-18-art-direction-hieu-ung/checks/check_dong.py <mp4> --dump > work/2026-12-18-art-direction-hieu-ung/dot2/dong-<n>.v1.txt` cho cả 6 (ghi cả khi FAIL).
5. Lỗi render: **không sửa mã**, chép 30 dòng lỗi cuối vào RESULT, status=blocked.
6. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh (nếu chỉ check_dong đỏ: status=done_with_concerns, ghi các dòng `ĐỨNG IM` theo từng file).
- [ ] RESULT.md ≤ 40 dòng: lệnh, thời gian render từng file, kết luận check_dong từng file.
