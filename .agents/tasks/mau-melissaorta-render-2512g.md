# Task: render cuộn chữ melissaorta đợt 1, 28 cảnh, bản v3 (viền mép, tương phản chữ đảo)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R1
approved_by=lead
approved_at=2026-12-25T20:59+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render mau hoc kieu chu cho anh Long xem, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-24-chu-melissaorta/ma-89/mau-dot1/**
write_scope=.claims/render/**
qc=python3 work/2026-12-24-chu-melissaorta/src/kiem_cuon.py work/2026-12-24-chu-melissaorta/ma-89/mau-dot1/mau-dot1-21.v3.mp4 28 90
-->

## Mục tiêu
Việc học hiệu ứng (`work/2026-12-24-chu-melissaorta/MUC-DICH.md` = `loai: hieu-ung`), không phải video đăng. Việc cơ khí: render một composition đã viết xong ra MP4. Không sửa mã, không chỉnh chữ, không nhận xét đẹp xấu.

## Việc phải làm
1. `bash tools/core/render-lock.sh status`: đang có ai render thì chờ, mỗi 2 phút xem lại.
2. `mkdir -p work/2026-12-24-chu-melissaorta/ma-89/mau-dot1`, rồi từ `work/2026-12-18-bylucus-kit/remotion/` chạy tách rời, log ra `/tmp/mau-melissa-g.log`:
   `npx remotion render src/melissaorta/xem-dot1.tsx mau-dot1 "../../2026-12-24-chu-melissaorta/ma-89/mau-dot1/mau-dot1-21.v3.mp4" --crf 17 --concurrency 3`
3. Mỗi 2 phút xem 1 dòng `tail -1` của log. Lỗi thì chép nguyên dòng lỗi vào RESULT rồi dừng, không tự sửa mã.
4. Render xong, từ MP4 xuất dải khung vào `mau-dot1/dai-v3/`: mỗi cảnh i (0-27) một ảnh `canh-<i+22>.jpg`, gồm 12 khung ở vị trí i*90 + 8,10,12,14,17,20,25,32,45,61,64,68, mỗi khung rộng 180, xếp 1 hàng.
5. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh, đủ 28 ảnh dải khung.
- [ ] RESULT.md ≤ 12 dòng: thời gian render, dung lượng, thời lượng.
