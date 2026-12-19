# Task: render mũi nhọn title-card-punch-through v2 + lưới 10 khung/giây

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-19T10:05+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render hieu ung hoc, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/mui-nhon/**
qc=python3 work/2026-12-18-art-direction-hieu-ung/checks/check_dong.py work/2026-12-18-art-direction-hieu-ung/mui-nhon/title-card-punch-through.v2.mp4
qc=bash -c 'f=work/2026-12-18-art-direction-hieu-ung/mui-nhon/title-card-punch-through.v2.mp4; s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 "$f"); test "$s" = "1080,1920,128"'
qc=bash -c 'for x in a b; do f=work/2026-12-18-art-direction-hieu-ung/mui-nhon/luoi-v2-$x.jpg; test -s "$f" || exit 1; w=$(sips -g pixelWidth "$f" | awk "/pixelWidth/{print \$2}"); test "$w" -ge 1200 -a "$w" -le 2400 || exit 1; done'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Chỉ huy đã dựng mã; DSH chỉ render và trích lưới, **không sửa mã**.

## Việc phải làm
1. `bash tools/core/render-lock.sh status` phải trống; giữ khoá render theo cách thường dùng trong lúc chạy, xong trả.
2. Trong `work/2026-12-18-bylucus-kit/remotion/` chạy
   `npx remotion render src/index.ts tap50-title-card-v3 ../../2026-12-18-art-direction-hieu-ung/mui-nhon/title-card-punch-through.v2.mp4 --codec=h264 --crf=16`
3. Lưới 10 khung/giây (ffmpeg, từ MP4 vừa render, thư mục `work/2026-12-18-art-direction-hieu-ung/mui-nhon/`):
   - `luoi-v2-a.jpg`: giây 0,0 → 2,3 (`-ss 0 -t 2.3`), `fps=10,scale=200:-1,drawtext=text='%{pts\:hms}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6,tile=8x3` (khung đầu ra có nhãn giây đúng t thật: dùng `setpts=PTS-STARTPTS` rồi cộng mốc bằng `drawtext=text='%{pts\:hms\:<mốc>}'`).
   - `luoi-v2-b.jpg`: giây 2,3 → 4,27 (hết video), cùng cách, nhãn bắt đầu 00:00:02.300.
   - ffmpeg máy này không có `drawtext`: ghi nhãn bằng ImageMagick như lần v1 (Arial 18, chữ trắng, nền đen 0.6).
4. Chạy `python3 work/2026-12-18-art-direction-hieu-ung/checks/check_dong.py <mp4> --dump > work/2026-12-18-art-direction-hieu-ung/mui-nhon/dong-v2.txt` (ghi cả khi FAIL; FAIL không phải lỗi của DSH, chỉ báo).
5. Lỗi render (font không nạp, filter SVG lỗi): **không sửa mã**, chép 30 dòng lỗi cuối vào RESULT, status=blocked.
6. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh (nếu chỉ `check_dong` đỏ: status=done_with_concerns, ghi các dòng `ĐỨNG IM`).
- [ ] RESULT.md ≤ 40 dòng: lệnh, thời gian render, kích thước 2 lưới, dòng kết luận check_dong.
