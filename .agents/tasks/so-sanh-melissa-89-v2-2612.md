# Task: render bản v2 của 3 cuộn so sánh chữ melissaorta theo số chuẩn 1-89

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=lead
approved_at=2026-12-26T15:10+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render mau hoc kieu chu cho anh Long xem, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-24-chu-melissaorta/ma-89/so-sanh/ra/**
write_scope=.claims/render/**
qc=/opt/homebrew/bin/python3.11 work/2026-12-24-chu-melissaorta/ma-89/so-sanh/kiem.py work/2026-12-24-chu-melissaorta/ma-89/so-sanh/ra/so-sanh-01-30.v2.mp4 1 30
qc=/opt/homebrew/bin/python3.11 work/2026-12-24-chu-melissaorta/ma-89/so-sanh/kiem.py work/2026-12-24-chu-melissaorta/ma-89/so-sanh/ra/so-sanh-31-60.v2.mp4 31 60
qc=/opt/homebrew/bin/python3.11 work/2026-12-24-chu-melissaorta/ma-89/so-sanh/kiem.py work/2026-12-24-chu-melissaorta/ma-89/so-sanh/ra/so-sanh-61-89.v2.mp4 61 89
qc=test "$(ls work/2026-12-24-chu-melissaorta/ma-89/so-sanh/ra/dai-v2/*.jpg | wc -l | tr -d ' ')" = 98
-->

## Mục tiêu
Việc học hiệu ứng (`loai: hieu-ung`), không phải video đăng. Việc cơ khí: render một composition đã viết xong ra 3 MP4. Không sửa mã, không chỉnh chữ, không nhận xét đẹp xấu. Không ghi đè, không xoá gì.

## Việc phải làm
1. `df -h /System/Volumes/Data`: trống dưới 3 GB thì dừng, báo `blocked`. `bash tools/core/render-lock.sh status`: đang có ai render thì chờ, mỗi 2 phút xem lại.
2. Tạo thư mục `work/2026-12-24-chu-melissaorta/ma-89/so-sanh/ra`. Từ `work/2026-12-18-bylucus-kit/remotion/` render LẦN LƯỢT 3 cuộn (xong cuộn này mới chạy cuộn sau), mỗi lệnh chạy tách rời, thêm `</dev/null`, log `/tmp/so-sanh-<tu>.log`. Mẫu cho cuộn 1-30:
   `npx remotion render src/melissaorta/so-sanh.tsx so-sanh "../../2026-12-24-chu-melissaorta/ma-89/so-sanh/ra/so-sanh-01-30.v2.mp4" --public-dir="../../2026-12-24-chu-melissaorta/ma-89/so-sanh/pub" --props='{"tu":1,"den":30}' --crf 20 --concurrency 3`
   Cuộn 2: `so-sanh-31-60.v2.mp4`, props `{"tu":31,"den":60}`. Cuộn 3: `so-sanh-61-89.v2.mp4`, props `{"tu":61,"den":89}`.
3. Mỗi 2 phút xem 1 dòng `tail -1` của log. Lỗi thì chép nguyên dòng lỗi vào RESULT rồi dừng, không tự sửa mã.
4. Xuất dải khung (thư mục `ra/dai-v2`, 98 ảnh) bằng chính bộ kiểm, chạy từ gốc workspace, cho cả 3 cuộn:
   `/opt/homebrew/bin/python3.11 work/2026-12-24-chu-melissaorta/ma-89/so-sanh/kiem.py <mp4> <tu> <den> work/2026-12-24-chu-melissaorta/ma-89/so-sanh/ra/dai-v2`
5. Trước khi kết thúc, trả mọi khoá `scope-claim` đã nhận, kể cả khi dừng vì lỗi.
6. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 12 dòng: thời gian render, dung lượng, thời lượng từng cuộn.
