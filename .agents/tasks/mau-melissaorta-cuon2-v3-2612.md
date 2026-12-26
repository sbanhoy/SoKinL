# Task: render lại cuộn 2 chữ melissaorta, cảnh 66 đúng font gốc

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=lead
approved_at=2026-12-26T12:29+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render mau hoc kieu chu cho anh Long xem, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-24-chu-melissaorta/ma-89/mau-dot2/**
write_scope=.claims/render/**
qc=python3 work/2026-12-24-chu-melissaorta/src/kiem_cuon.py work/2026-12-24-chu-melissaorta/ma-89/mau-dot2/mau-dot2-49.v3.mp4 49 90
qc=test "$(ls work/2026-12-24-chu-melissaorta/ma-89/mau-dot2/dai-v3/canh-*.jpg | wc -l | tr -d ' ')" = 49
-->

## Mục tiêu
Việc học hiệu ứng (`loai: hieu-ung`), không phải video đăng. Việc cơ khí: render một composition đã viết xong ra MP4. Không sửa mã, không chỉnh chữ, không nhận xét đẹp xấu. Không ghi đè, không xoá bản cũ.

## Việc phải làm
1. `df -h /System/Volumes/Data`: trống dưới 3 GB thì dừng, báo `blocked`. `bash tools/core/render-lock.sh status`: đang có ai render thì chờ, mỗi 2 phút xem lại.
2. Từ `work/2026-12-18-bylucus-kit/remotion/` chạy tách rời, thêm `</dev/null`, log `/tmp/mau-melissa-cuon2-v3.log`:
   `npx remotion render src/melissaorta/xem-dot2.tsx mau-dot2 "../../2026-12-24-chu-melissaorta/ma-89/mau-dot2/mau-dot2-49.v3.mp4" --crf 17 --concurrency 3`
3. Mỗi 2 phút xem 1 dòng `tail -1` của log. Lỗi thì chép nguyên dòng lỗi vào RESULT rồi dừng, không tự sửa mã.
4. Từ MP4 xuất dải khung: cảnh i (đếm từ 0) một ảnh gồm 12 khung ở i*90 + 8,10,12,14,17,20,25,32,45,61,64,68, mỗi khung rộng 180, xếp 1 hàng, vào `work/2026-12-24-chu-melissaorta/ma-89/mau-dot2/dai-v3/canh-<i+50>.jpg` (49 ảnh).
5. Trước khi kết thúc, trả mọi khoá `scope-claim` đã nhận, kể cả khi dừng vì lỗi.
6. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 12 dòng: thời gian render, dung lượng, thời lượng.
