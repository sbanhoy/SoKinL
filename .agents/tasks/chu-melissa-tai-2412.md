# Task: tải 80 video công khai @melissaortarealtor + lưới 2 khung/giây (học hệ chữ)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=lead
approved_at=2026-12-24T23:50+07:00
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: thu nguon hoc kieu chu, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-24-chu-melissaorta/nguon/**
write_scope=work/2026-12-24-chu-melissaorta/luoi2/**
qc=bash -c 'test "$(ls work/2026-12-24-chu-melissaorta/nguon/*.mp4 | wc -l | tr -d " ")" -ge 78'
qc=bash -c 'cd work/2026-12-24-chu-melissaorta; for m in nguon/*.mp4; do id=$(basename "$m" .mp4); ls luoi2/${id}_*.jpg >/dev/null 2>&1 || exit 1; done'
-->

## Mục tiêu
Việc học (`work/2026-12-24-chu-melissaorta/MUC-DICH.md` = `loai: hieu-ung`). Có đủ video gốc và lưới 2 khung/giây để chỉ huy soi chữ. DSH chỉ chạy script có sẵn, không chọn, không nhận xét thẩm mỹ.

## Việc phải làm
1. Chạy tách rời: `nohup bash work/2026-12-24-chu-melissaorta/src/tai.sh > /tmp/mel-tai.log 2>&1 &` (khoảng 15 đến 30 phút). Không sửa script.
2. Mỗi 3 đến 5 phút xem 1 dòng: `ls work/2026-12-24-chu-melissaorta/nguon/*.mp4 | wc -l`. Xong khi có `nguon/xong.txt`.
3. `nguon/loi.txt` còn id thì chạy lại script đúng 1 lần (script bỏ qua file đã có). Vẫn lỗi thì ghi id vào RESULT, không đổi nguồn, không dùng cookie hay tài khoản.
4. Không ghi ngoài `write_scope`, không xoá video.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 20 dòng: số mp4, số lưới, id lỗi.
