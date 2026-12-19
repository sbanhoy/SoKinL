# Task: trích khung nét + dải 10 khung/giây quanh 26 mốc premium kelssie3 (moodboard)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-19T07:40+07:00
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: trich khung hoc cho moodboard, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/moodboard/kelssie3/**
qc=bash -c 'n=$(ls work/2026-12-18-art-direction-hieu-ung/moodboard/kelssie3/*_t*.jpg 2>/dev/null | grep -vc _dai); test "$n" -eq 26'
qc=bash -c 'n=$(ls work/2026-12-18-art-direction-hieu-ung/moodboard/kelssie3/*_dai.jpg 2>/dev/null | wc -l | tr -d " "); test "$n" -eq 26'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Chỉ huy đã chọn mốc; DSH chỉ trích, không chọn.

Nguồn: `work/2026-12-18-art-direction-hieu-ung/nguon-tac-gia/<tác giả>/<id>.mp4`. Ra: `moodboard/<tác giả>/<id>_t<giây*10, 3 chữ số>.jpg` và `..._dai.jpg`.

## Mốc (tác giả | id | giây)
- kelssie3 | 20260707_7659746514616552734 | 1.3, 3.3, 6.5, 9.3, 15.5, 18.5, 26.3, 29.3, 33.0, 35.5
- kelssie3 | 20260905_7682019109357374750 | 2.3, 4.0, 5.5, 8.3, 16.3, 22.0, 31.5, 59.3
- kelssie3 | 20260831_7680171892296125727 | 1.3, 3.3, 12.3, 14.3, 22.3, 26.5, 32.3, 34.5

Ví dụ tên: mốc 1.3 → `20260707_7659746514616552734_t013.jpg`.

## Việc phải làm
1. Khung nét: `ffmpeg -ss <giây> -i X.mp4 -frames:v 1 -q:v 2 <ra>_tNNN.jpg` (độ phân giải gốc).
2. Dải: 12 khung từ `giây-0.6` tới `giây+0.5`, 10 khung/giây, mỗi ô cao 480, ghép 1 hàng 12 cột → `<ra>_tNNN_dai.jpg` (ffmpeg `fps=10,scale=-2:480,tile=12x1`; mốc gần đầu/cuối video thì kẹp vào khoảng có thật).
3. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh; không ghi ngoài `write_scope`.
- [ ] RESULT.md ≤ 40 dòng: lệnh đã chạy, mốc nào phải kẹp.
