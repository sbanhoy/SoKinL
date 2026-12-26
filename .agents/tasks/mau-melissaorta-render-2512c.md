# Task: render cuộn chữ melissaorta v2 và cuộn 8 chuyển cảnh v1

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R1
approved_by=lead
approved_at=2026-12-25T19:35+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render mau hoc kieu chu cho anh Long xem, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-24-chu-melissaorta/mau/**
write_scope=.claims/render/**
qc=python3 work/2026-12-24-chu-melissaorta/src/kiem_cuon.py work/2026-12-24-chu-melissaorta/mau/mau-them-12.v2.mp4 13
qc=python3 work/2026-12-24-chu-melissaorta/src/kiem_cuon.py work/2026-12-24-chu-melissaorta/mau/mau-canh-8.v1.mp4 8 72
-->

## Mục tiêu
Việc học hiệu ứng (`work/2026-12-24-chu-melissaorta/MUC-DICH.md` = `loai: hieu-ung`), không phải video đăng. Việc cơ khí: render hai composition đã viết xong ra MP4. Không sửa mã, không chỉnh chữ, không nhận xét đẹp xấu. Chat khác đang viết tệp trong `src/melissaorta/nhom/`: không đọc, không đụng.

## Việc phải làm
1. `bash tools/core/render-lock.sh status`: đang có ai render thì chờ, mỗi 2 phút xem lại.
2. Từ `work/2026-12-18-bylucus-kit/remotion/` chạy tách rời, xong lệnh đầu mới chạy lệnh sau, log ra `/tmp/mau-melissa-c.log`:
   `npx remotion render src/melissaorta/xem-them.tsx mau-them "../../2026-12-24-chu-melissaorta/mau/mau-them-12.v2.mp4" --crf 17 --concurrency 3`
   `npx remotion render src/canh-melissa/xem.tsx mau-canh "../../2026-12-24-chu-melissaorta/mau/mau-canh-8.v1.mp4" --crf 17 --concurrency 3 --gl=angle`
3. Mỗi 2 phút xem 1 dòng `tail -1` của log. Lỗi thì chép nguyên dòng lỗi vào RESULT rồi dừng, không tự sửa mã.
4. Giữ nguyên các MP4 đã có. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 12 dòng: thời gian render, dung lượng, thời lượng.
