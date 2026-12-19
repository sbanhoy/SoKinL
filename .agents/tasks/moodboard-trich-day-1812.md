# Task: trích khung nét + dải 10 khung/giây quanh 23 mốc wow (moodboard)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-18T23:55+07:00
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: trich khung hoc cho moodboard, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/moodboard/kreatively/**
write_scope=work/2026-12-18-art-direction-hieu-ung/moodboard/bylucus/**
qc=bash -c 'n=$(ls work/2026-12-18-art-direction-hieu-ung/moodboard/kreatively/*_t*.jpg work/2026-12-18-art-direction-hieu-ung/moodboard/bylucus/*_t*.jpg 2>/dev/null | grep -vc _dai); test "$n" -eq 23'
qc=bash -c 'n=$(ls work/2026-12-18-art-direction-hieu-ung/moodboard/kreatively/*_dai.jpg work/2026-12-18-art-direction-hieu-ung/moodboard/bylucus/*_dai.jpg 2>/dev/null | wc -l | tr -d " "); test "$n" -eq 23'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Chỉ huy đã chọn mốc; DSH chỉ trích, không chọn.

Nguồn: `work/2026-12-18-art-direction-hieu-ung/nguon-tac-gia/<tác giả>/<id>.mp4`. Ra: `moodboard/<tác giả>/<id>_t<giây*10, 3 chữ số>.jpg` và `..._dai.jpg`.

## Mốc (tác giả | id | giây)
- kreatively | 20260828_7679087847919406350 | 1.0, 2.0, 3.0, 5.0, 6.0, 8.0, 11.0
- kreatively | 20260529_7645240334447938830 | 1.0, 2.0, 6.5, 9.0, 13.0, 16.0
- bylucus | 20261114_7708101595505937670 | 1.0, 5.5, 9.0, 12.5, 17.0
- bylucus | 20261117_7709183938715045126 | 2.5, 7.5, 8.5, 13.0, 17.0

Ví dụ tên: mốc 6.5 → `20260529_7645240334447938830_t065.jpg`.

## Việc phải làm
1. Khung nét: `ffmpeg -ss <giây> -i X.mp4 -frames:v 1 -q:v 2 <ra>_tNNN.jpg` (độ phân giải gốc).
2. Dải: 12 khung từ `giây-0.6` tới `giây+0.5`, 10 khung/giây, mỗi ô cao 480, ghép 1 hàng 12 cột → `<ra>_tNNN_dai.jpg` (ffmpeg `fps=10,scale=-2:480,tile=12x1`; mốc gần đầu/cuối video thì kẹp vào khoảng có thật).
3. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh (23 khung nét, 23 dải).
- [ ] RESULT.md ≤ 40 dòng: lệnh đã chạy, mốc nào phải kẹp.
