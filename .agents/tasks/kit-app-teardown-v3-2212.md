# Task: dựng bản cuối kit app-teardown v3 (render-and-verify có bước chọn máy dựng)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
approved_at=2026-12-22T13:03+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render ban nhap trong work, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-22-app-teardown/kit/renders/**
write_scope=work/2026-12-22-app-teardown/kit/data/render-report.json
write_scope=work/2026-12-22-app-teardown/out/**
qc=bash -c 'cd work/2026-12-22-app-teardown/kit && node scripts/render-and-verify.mjs --verify-only --out=renders/master-9x16.mp4'
qc=bash -c 'cd work/2026-12-22-app-teardown/out && test -s kit3-luoi-a.jpg && test -s kit3-luoi-b.jpg'
-->

## Mục tiêu
Opus đã dựng xong bản nháp kit ở `work/2026-12-22-app-teardown/kit/`. Việc còn lại là render và xuất lưới; không đụng thiết kế.

## Việc phải làm
1. `bash tools/core/render-lock.sh status`: trống thì làm; đang có người thì chờ, tối đa 10 phút.
2. Chạy trực tiếp (không chạy nền), không thêm cờ nào khác:
   `cd work/2026-12-22-app-teardown/kit && npm_config_cache=/tmp/npmcache node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4`
   Cấm `--skip-check`. Đỏ thì chép 40 dòng cuối vào RESULT, status=failed, dừng.
3. Không chạy so-sanh.mjs (chỉ huy tự chạy ngoài sandbox).
4. Trong `work/2026-12-22-app-teardown/out/`, lưới 4 khung/giây, 10 cột × 3 hàng, ô rộng 240 px, từ `../kit/renders/master-9x16.mp4`:
   `ffmpeg -y -ss 0 -t 7.5 -i ../kit/renders/master-9x16.mp4 -vf "fps=4,scale=240:-1,tile=10x3" -frames:v 1 kit3-luoi-a.jpg`
   `ffmpeg -y -ss 7.5 -t 7.5 -i ../kit/renders/master-9x16.mp4 -vf "fps=4,scale=240:-1,tile=10x3" -frames:v 1 kit3-luoi-b.jpg`
5. Không sửa mã, không sửa bộ kiểm, không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh. Đỏ thì báo đỏ, không sửa để ép xanh.
- [ ] RESULT.md ≤ 30 dòng: thời gian render, kết quả các cổng, và chép nguyên trường `engine` trong data/render-report.json. Máy dựng nào chạy thì ghi đúng máy đó, không ép, không chêm ps hay đổi biến môi trường.

## Lệch spec
- Liệt kê, hoặc ghi đúng chữ `không`.
