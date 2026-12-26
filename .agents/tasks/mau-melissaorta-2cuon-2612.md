# Task: render lại hai cuộn chữ melissaorta với giãn chữ mới

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=80
risk=R1
approved_by=lead
approved_at=2026-12-26T11:23+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render mau hoc kieu chu cho anh Long xem, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-24-chu-melissaorta/ma-89/mau-dot1/**
write_scope=work/2026-12-24-chu-melissaorta/ma-89/mau-dot2/**
write_scope=.claims/render/**
qc=python3 work/2026-12-24-chu-melissaorta/src/kiem_cuon.py work/2026-12-24-chu-melissaorta/ma-89/mau-dot1/mau-dot1-28.v4.mp4 28 90
qc=python3 work/2026-12-24-chu-melissaorta/src/kiem_cuon.py work/2026-12-24-chu-melissaorta/ma-89/mau-dot2/mau-dot2-49.v2.mp4 49 90
qc=test "$(ls work/2026-12-24-chu-melissaorta/ma-89/mau-dot1/dai-v4/canh-*.jpg work/2026-12-24-chu-melissaorta/ma-89/mau-dot2/dai-v2/canh-*.jpg | wc -l | tr -d ' ')" = 77
-->

## Mục tiêu
Việc học hiệu ứng (`work/2026-12-24-chu-melissaorta/MUC-DICH.md` = `loai: hieu-ung`), không phải video đăng. Việc cơ khí: render hai composition đã viết xong ra MP4. Không sửa mã, không chỉnh chữ, không nhận xét đẹp xấu. Không ghi đè, không xoá bản cũ.

## Việc phải làm
1. `df -h /System/Volumes/Data`: trống dưới 3 GB thì dừng, báo `blocked`. `bash tools/core/render-lock.sh status`: đang có ai render thì chờ, mỗi 2 phút xem lại.
2. Từ `work/2026-12-18-bylucus-kit/remotion/` chạy tách rời, LẦN LƯỢT, không song song, log `/tmp/mau-melissa-2cuon.log`:
   - `npx remotion render src/melissaorta/xem-dot1.tsx mau-dot1 "../../2026-12-24-chu-melissaorta/ma-89/mau-dot1/mau-dot1-28.v4.mp4" --crf 17 --concurrency 3`
   - `npx remotion render src/melissaorta/xem-dot2.tsx mau-dot2 "../../2026-12-24-chu-melissaorta/ma-89/mau-dot2/mau-dot2-49.v2.mp4" --crf 17 --concurrency 3`
3. Mỗi 2 phút xem 1 dòng `tail -1` của log. Lỗi thì chép nguyên dòng lỗi vào RESULT rồi dừng, không tự sửa mã.
4. Từ mỗi MP4 xuất dải khung: cảnh i (đếm từ 0) một ảnh gồm 12 khung ở i*90 + 8,10,12,14,17,20,25,32,45,61,64,68, mỗi khung rộng 180, xếp 1 hàng. Cuộn 1 vào `mau-dot1/dai-v4/canh-<i+22>.jpg` (28 ảnh), cuộn 2 vào `mau-dot2/dai-v2/canh-<i+50>.jpg` (49 ảnh).
5. Trước khi kết thúc, trả mọi khoá `scope-claim` đã nhận, kể cả khi dừng vì lỗi.
6. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 12 dòng: thời gian render, dung lượng, thời lượng từng cuộn.
