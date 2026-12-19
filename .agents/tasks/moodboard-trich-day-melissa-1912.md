# Task: trích khung nét + dải 10 khung/giây quanh 22 mốc premium melissaorta (moodboard)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-19T07:10+07:00
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: trich khung hoc cho moodboard, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/moodboard/melissaorta/**
qc=bash -c 'n=$(ls work/2026-12-18-art-direction-hieu-ung/moodboard/melissaorta/*_t*.jpg 2>/dev/null | grep -vc _dai); test "$n" -eq 22'
qc=bash -c 'n=$(ls work/2026-12-18-art-direction-hieu-ung/moodboard/melissaorta/*_dai.jpg 2>/dev/null | wc -l | tr -d " "); test "$n" -eq 22'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Chỉ huy đã chọn mốc; DSH chỉ trích, không chọn.

Nguồn: `work/2026-12-18-art-direction-hieu-ung/nguon-tac-gia/<tác giả>/<id>.mp4`. Ra: `moodboard/<tác giả>/<id>_t<giây*10, 3 chữ số>.jpg` và `..._dai.jpg`.

## Mốc (tác giả | id | giây)
- melissaorta | 20261012_7695759831826713887 | 4.5, 8.5, 20.8, 22.5, 24.6, 26.5, 32.6
- melissaorta | 20261118_7709501220599205150 | 1.0, 3.6, 4.5, 6.0, 14.0, 16.3, 19.3, 25.3
- melissaorta | 20261027_7701313101202853151 | 0.3, 2.5, 5.3, 8.0, 12.5, 16.3, 23.3

Ví dụ tên: mốc 4.5 → `20261012_7695759831826713887_t045.jpg`.

## Việc phải làm
1. Khung nét: `ffmpeg -ss <giây> -i X.mp4 -frames:v 1 -q:v 2 <ra>_tNNN.jpg` (độ phân giải gốc).
2. Dải: 12 khung từ `giây-0.6` tới `giây+0.5`, 10 khung/giây, mỗi ô cao 480, ghép 1 hàng 12 cột → `<ra>_tNNN_dai.jpg` (ffmpeg `fps=10,scale=-2:480,tile=12x1`; mốc gần đầu/cuối video thì kẹp vào khoảng có thật).
3. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh; không ghi ngoài `write_scope`.
- [ ] RESULT.md ≤ 40 dòng: lệnh đã chạy, mốc nào phải kẹp.
