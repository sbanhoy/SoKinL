# Task: render cuộn mẫu 8 kiểu chữ melissaorta tiếng Việt

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
approved_at=2026-12-25T10:50+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render mau hoc kieu chu cho anh Long xem, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-24-chu-melissaorta/mau/**
write_scope=.claims/render/**
qc=test -f work/2026-12-24-chu-melissaorta/mau/mau-8-kieu.v1.mp4
qc=python3 work/2026-12-24-chu-melissaorta/src/kiem_mau.py work/2026-12-24-chu-melissaorta/mau/mau-8-kieu.v1.mp4
qc=test -s work/2026-12-24-chu-melissaorta/mau/luoi.jpg
-->

## Mục tiêu
Việc học hiệu ứng (`work/2026-12-24-chu-melissaorta/MUC-DICH.md` = `loai: hieu-ung`), không phải video đăng. Việc cơ khí: render composition đã viết xong ra MP4 và xuất một lưới khung. Không sửa mã, không chỉnh chữ, không nhận xét đẹp xấu.

## Việc phải làm
1. `bash tools/core/render-lock.sh status`: đang có ai render thì chờ, mỗi 2 phút xem lại.
2. `mkdir -p work/2026-12-24-chu-melissaorta/mau`. Từ `work/2026-12-18-bylucus-kit/remotion/` chạy tách rời, log ra `/tmp/mau-melissa.log`:
   `npx remotion render src/melissaorta/xem.tsx mau-melissaorta "../../2026-12-24-chu-melissaorta/mau/mau-8-kieu.v1.mp4" --crf 17 --concurrency 4`
3. Mỗi 2 phút xem 1 dòng `tail -1` của log. Lỗi thì chép nguyên dòng lỗi vào RESULT rồi dừng, không tự sửa mã.
4. Xuất lưới 8 khung (khung 52 của mỗi cảnh 84 khung), xếp 4x2, mỗi ô rộng 480, chạy trong thư mục `mau/`:
   `ffmpeg -v error -y -i mau-8-kieu.v1.mp4 -vf "select='eq(mod(n,84),52)',scale=480:-2,tile=4x2" -frames:v 1 -q:v 3 luoi.jpg`
5. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 12 dòng: thời gian render, dung lượng, thời lượng.
