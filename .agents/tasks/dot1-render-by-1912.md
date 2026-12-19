# Task: render đợt 1B (7 kiểu kit @bylucus, Task 6) + lưới 10 khung/giây

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=lead
approved_at=2026-12-19T16:30+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render hieu ung hoc, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot1/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot1 && for p in drone-map:135 listing-card:150 before-after:150 globe:135 teardown:135 blueprint:120 drone-hud:120; do n=${p%%:*}; d=${p##*:}; s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $n.v1.mp4); test "$s" = "1080,1920,$d" || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot1 && for n in drone-map.v1 listing-card.v1 before-after.v1 globe.v1 teardown.v1 blueprint.v1 drone-hud.v1; do python3 ../checks/check_dong.py $n.mp4 || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot1 && for n in drone-map.v1 listing-card.v1 before-after.v1 globe.v1 teardown.v1 blueprint.v1 drone-hud.v1; do for x in a b; do f=luoi-$n-$x.jpg; test -s $f || exit 1; w=$(sips -g pixelWidth $f | awk "/pixelWidth/{print \$2}"); test "$w" -ge 1200 -a "$w" -le 2400 || exit 1; done; done'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Chỉ huy đã dựng mã; DSH chỉ render và trích lưới, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh status` phải trống; giữ khoá render trong lúc chạy, xong trả. Render **tuần tự**, không song song.
2. Trong `work/2026-12-18-bylucus-kit/remotion/`, mỗi cặp (composition → file) chạy
   `npx remotion render src/index.ts <id> ../../2026-12-18-art-direction-hieu-ung/dot1/<file> --codec=h264 --crf=16`
   - tap50-drone-map-v3 → drone-map.v1.mp4
   - tap50-listing-card-v3 → listing-card.v1.mp4
   - tap50-before-after-v3 → before-after.v1.mp4
   - tap50-globe-v3 → globe.v1.mp4
   - tap50-teardown-v3 → teardown.v1.mp4
   - tap50-blueprint-v3 → blueprint.v1.mp4
   - tap50-drone-hud-v3 → drone-hud.v1.mp4
   Không ghi đè file đã có.
3. Lưới 10 khung/giây cho mỗi MP4 `<n>` (tên không đuôi), ở `work/2026-12-18-art-direction-hieu-ung/dot1/`:
   - `luoi-<n>-a.jpg`: giây 0 → 2,5; `luoi-<n>-b.jpg`: giây 2,5 → hết. Mỗi khung rộng 200 px, `tile=9x3`, nhãn giây đúng t thật ở góc trên trái (ffmpeg máy này không có drawtext: ghi nhãn bằng ImageMagick, Arial 18, chữ trắng nền đen 0.6, như phiếu `dot1-render-c-1912`).
4. `python3 work/2026-12-18-art-direction-hieu-ung/checks/check_dong.py <mp4> --dump > work/2026-12-18-art-direction-hieu-ung/dot1/dong-<n>.txt` cho cả 7 (ghi cả khi FAIL).
5. Lỗi render: **không sửa mã**, chép 30 dòng lỗi cuối vào RESULT, status=blocked.
6. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh (nếu chỉ check_dong đỏ: status=done_with_concerns, ghi các dòng `ĐỨNG IM` theo từng file).
- [ ] RESULT.md ≤ 40 dòng: lệnh, thời gian render từng file, kết luận check_dong từng file.
