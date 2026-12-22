# Task: render lại hero «Ổ cứng 3,5 inch» v2 (Opus sửa: nắp không bay qua tiêu đề, chấm nhãn tắt cùng chữ)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
approved_at=2026-12-22T07:11+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render 1 clip hero, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-22-app-teardown/build/**
write_scope=work/2026-12-22-app-teardown/out/**
qc=python3 work/2026-12-22-app-teardown/kiem-hero.py work/2026-12-22-app-teardown/out/hero.v2-xanh-lanh.mp4
qc=bash -c 'cd work/2026-12-22-app-teardown/out && test -s luoi2-a.jpg && test -s luoi2-b.jpg && test -s k2-000.png && test -s k2-120.png && test -s k2-216.png && test -s k2-255.png'
-->

## Mục tiêu
Anh Long đã chọn màu C (`work/2026-12-22-app-teardown/work/look.md`, 22/12). Opus đã dựng xong mã `work/2026-12-22-app-teardown/hdd-hero/`. Việc còn lại chỉ là render và xuất lưới, không đụng thiết kế.

## Việc phải làm
1. `bash tools/core/render-lock.sh status`: trống thì làm; đang có người thì chờ, tối đa 10 phút.
2. `mkdir -p work/2026-12-22-app-teardown/out`, rồi chạy trực tiếp (không chạy nền), khoảng 5–10 phút:
   `bash work/2026-12-22-app-teardown/dung.sh video "$PWD/work/2026-12-22-app-teardown/out/hero.v2-xanh-lanh.mp4"`
   Lỗi thì chạy lại 1 lần; vẫn lỗi thì ghi 30 dòng lỗi cuối, status=failed.
3. Trong `work/2026-12-22-app-teardown/out/`, lưới 4 khung/giây, 10 cột × 2 hàng, ô rộng 240 px:
   `ffmpeg -y -ss 0 -t 5 -i hero.v2-xanh-lanh.mp4 -vf "fps=4,scale=240:-1,tile=10x2" -frames:v 1 luoi2-a.jpg`
   `ffmpeg -y -ss 5 -t 5 -i hero.v2-xanh-lanh.mp4 -vf "fps=4,scale=240:-1,tile=10x2" -frames:v 1 luoi2-b.jpg`
4. Trích khung cỡ gốc (đánh số từ 0) 0, 120, 216, 255 → `k2-000.png`, `k2-120.png`, `k2-216.png`, `k2-255.png` (`select=eq(n\,120)` v.v., `-frames:v 1`).
5. `python3 work/2026-12-22-app-teardown/kiem-hero.py work/2026-12-22-app-teardown/out/hero.v2-xanh-lanh.mp4`, chép nguyên kết quả vào RESULT.
6. Không sửa mã, không sửa bộ kiểm, không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh. Đỏ thì báo đỏ, không sửa để ép xanh.
- [ ] RESULT.md ≤ 30 dòng: lệnh đã chạy, thời gian render, kết quả bộ kiểm.

## Lệch spec
- Liệt kê, hoặc ghi đúng chữ `không`.
