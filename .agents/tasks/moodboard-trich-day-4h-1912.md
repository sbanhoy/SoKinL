# Task: trích khung nét + dải 10 khung/giây quanh 18 mốc wow fourhorsemen (moodboard)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-19T01:20+07:00
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: trich khung hoc cho moodboard, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/moodboard/fourhorsemen/**
qc=bash -c 'n=$(ls work/2026-12-18-art-direction-hieu-ung/moodboard/fourhorsemen/*_t*.jpg 2>/dev/null | grep -vc _dai); test "$n" -eq 18'
qc=bash -c 'n=$(ls work/2026-12-18-art-direction-hieu-ung/moodboard/fourhorsemen/*_dai.jpg 2>/dev/null | wc -l | tr -d " "); test "$n" -eq 18'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Chỉ huy đã chọn mốc; DSH chỉ trích, không chọn.

Nguồn: `work/2026-12-18-art-direction-hieu-ung/nguon-tac-gia/<tác giả>/<id>.mp4`. Ra: `moodboard/<tác giả>/<id>_t<giây*10, 3 chữ số>.jpg` và `..._dai.jpg`.

## Mốc (tác giả | id | giây)
- fourhorsemen | 20251015_7561442735954087223 | 11.5, 16.5, 22.0, 42.5, 49.5
- fourhorsemen | 20260220_7608955182273154335 | 1.5, 5.0, 7.5, 14.5
- fourhorsemen | 20260812_7673144412674837791 | 2.0, 5.5, 9.5, 12.5, 17.5, 18.5, 20.0, 24.5, 30.5

Ví dụ tên: mốc 11.5 → `20251015_7561442735954087223_t115.jpg`.

## Việc phải làm
1. Khung nét: `ffmpeg -ss <giây> -i X.mp4 -frames:v 1 -q:v 2 <ra>_tNNN.jpg` (độ phân giải gốc).
2. Dải: 12 khung từ `giây-0.6` tới `giây+0.5`, 10 khung/giây, mỗi ô cao 480, ghép 1 hàng 12 cột → `<ra>_tNNN_dai.jpg` (ffmpeg `fps=10,scale=-2:480,tile=12x1`; mốc gần đầu/cuối video thì kẹp vào khoảng có thật).
3. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `- [ ] RESULT.md ≤ 40 dòng: lệnh đã chạy, mốc nào phải kẹp.
