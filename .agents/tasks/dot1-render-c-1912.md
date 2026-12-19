# Task: render lại đợt 1A vòng sửa 2 theo GEM-54 (5 hiệu ứng) + lưới 10 khung/giây

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=lead
approved_at=2026-12-19T15:10+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render hieu ung hoc, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot1/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot1 && for n in chen-giua.v3 trang-nhat.v3 tuong-video.v2 bang-tin.v2; do s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $n.mp4); test "$s" = "1080,1920,150" || exit 1; done; s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 title-card.v9.mp4); test "$s" = "1080,1920,120"'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot1 && for n in chen-giua.v3 trang-nhat.v3 tuong-video.v2 bang-tin.v2 title-card.v9; do python3 ../checks/check_dong.py $n.mp4 || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot1 && for n in chen-giua.v3 trang-nhat.v3 tuong-video.v2 bang-tin.v2 title-card.v9; do for x in a b; do f=luoi-$n-$x.jpg; test -s $f || exit 1; w=$(sips -g pixelWidth $f | awk "/pixelWidth/{print \$2}"); test "$w" -ge 1200 -a "$w" -le 2400 || exit 1; done; done'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Chỉ huy đã dựng mã; DSH chỉ render và trích lưới, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh status` phải trống; giữ khoá render trong lúc chạy, xong trả. Render **tuần tự**, không song song.
2. Trong `work/2026-12-18-bylucus-kit/remotion/`, mỗi cặp (composition → file) chạy
   `npx remotion render src/index.ts <id> ../../2026-12-18-art-direction-hieu-ung/dot1/<file> --codec=h264 --crf=16`
   - tap50-chen-giua-v3 → chen-giua.v3.mp4
   - tap50-trang-nhat-v3 → trang-nhat.v3.mp4
   - tap50-tuong-video-v3 → tuong-video.v2.mp4
   - tap50-bang-tin-v3 → bang-tin.v2.mp4
   - tap50-title-card-v3 → title-card.v9.mp4
   Không ghi đè bản cũ.
3. Lưới 10 khung/giây cho mỗi MP4 `<n>` (tên không đuôi), ở `work/2026-12-18-art-direction-hieu-ung/dot1/`:
   - `luoi-<n>-a.jpg`: giây 0 → 2,5; `luoi-<n>-b.jpg`: giây 2,5 → hết. Mỗi khung rộng 200 px, `tile=9x3`, nhãn giây đúng t thật ở góc trên trái (ffmpeg máy này không có drawtext: ghi nhãn bằng ImageMagick, Arial 18, chữ trắng nền đen 0.6, như phiếu `mui-nhon-render-v6-1912`).
4. `python3 work/2026-12-18-art-direction-hieu-ung/checks/check_dong.py <mp4> --dump > work/2026-12-18-art-direction-hieu-ung/dot1/dong-<n>.txt` cho cả 5 (ghi cả khi FAIL).
5. Lỗi render: **không sửa mã**, chép 30 dòng lỗi cuối vào RESULT, status=blocked.
6. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh (nếu chỉ check_dong đỏ: status=done_with_concerns, ghi các dòng `ĐỨNG IM` theo từng file).
- [ ] RESULT.md ≤ 40 dòng: lệnh, thời gian render từng file, kết luận check_dong từng file.
