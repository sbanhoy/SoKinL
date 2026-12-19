# Task: render lại (v3, sau sửa mặt nạ D1 + nhãn) 3 khung tĩnh composition `tap50-he-thong-mau` (soát module hệ thống)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=lead
approved_at=2026-12-19T11:00+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render still soat token, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/he-thong/**
qc=bash -c 'for n in 030 038 044; do f=work/2026-12-18-art-direction-hieu-ung/he-thong/v3/he-thong-mau_f$n.png; test -s "$f" || exit 1; w=$(sips -g pixelWidth "$f" | awk "/pixelWidth/{print \$2}"); test "$w" -eq 1080 || exit 1; done'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Chỉ huy viết mã; DSH chỉ render, không sửa mã.

## Việc phải làm
1. `bash tools/core/render-lock.sh status` phải trống; giữ khoá render theo cách thường dùng trong lúc chạy, xong trả.
2. Trong `work/2026-12-18-bylucus-kit/remotion/`: với N = 30, 38, 44 chạy
   `npx remotion still src/index.ts tap50-he-thong-mau ../../2026-12-18-art-direction-hieu-ung/he-thong/v3/he-thong-mau_f0NN.png --frame=N`
   (tên 3 chữ số: f030, f038, f044).
3. Lỗi render (font không nạp, filter SVG lỗi): **không sửa mã**, chép 30 dòng lỗi cuối vào RESULT, status=blocked.
4. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 40 dòng: lệnh, thời gian render mỗi khung, cảnh báo console (nếu có, nhất là `[he-thong]`).
