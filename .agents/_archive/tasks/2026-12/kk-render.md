# Task: Video Kin Kallaway — K3 RENDER + TIẾNG (giọng + nhạc) + bản xem nhanh + lưới soát
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=R1
approved_by=anh-long-0112
resource=heavy
depends_on=kk-sua1
subagents=no
constitution=
approved_at=2026-12-01T01:30+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-12-01-kin-kallaway-the/**
qc=KK="$PWD/work/2026-12-01-kin-kallaway-the"; test -s "$KK/work/RESULT_k3.md" && test -s "$KK/qc/luoi_1s.v1.jpg"
qc=KK="$PWD/work/2026-12-01-kin-kallaway-the"; source ~/mth-env/env.sh; python -X utf8 ~/claude-bridge/checks/check-kk.py "$KK" render
qc=KK="$PWD/work/2026-12-01-kin-kallaway-the"; source ~/mth-env/env.sh; python -X utf8 ~/claude-bridge/checks/check-kk.py "$KK" canh
-->

`KK` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-01-kin-kallaway-the`. `J` = job thẻ (chỉ đọc).

## Việc
1. **Render hình:** `bash KK/render.sh v1` → `KK/video/kin_hinh.v1.mp4` (2645 khung). Một render mỗi lúc (khoá), xong không còn bundle tạm.
2. **Tiếng:**
   - giọng `J/work/audio/voice.wav` (đã −14 LUFS, giữ hơi thở);
   - nhạc `J/work/audio/music.wav`: chỉnh độ to sao cho **thấp hơn giọng ~18 dB** (đo LUFS cả bài, mức đều, không nhấp nhô);
   - kéo nhạc phủ đủ 88,17 s, tắt dần 2 s cuối.
   - Trộn → đo lại: tổng −14 LUFS ± 1,5, đỉnh ≤ −1 dBTP. Dùng ffmpeg (`loudnorm` hai lượt nếu cần).
   - **Không SFX ở v1.**
3. Ghép tiếng vào hình (giữ nguyên hình, chỉ chép luồng video) → `KK/output/kin_kallaway.v1.mp4`; ghi `KK/output/KHOA.txt` = `v1`.
4. **Bản xem nhanh** `KK/output/thu/v1_720.mp4` (720×1280, giữ tiếng).
5. **Lưới soát** `KK/qc/luoi_1s.v1.jpg`:
   - 1 khung/giây cả bài (88 ô), 8 cột, ô 135×240, góc ô in giây;
   - ≤ 400 KB (hạ chất lượng nếu cần);
   - mở xem bằng mắt.
6. Chạy 3 lệnh qc. FAIL thì sửa đúng chỗ, tối đa 2 vòng.

## Nộp
`KK/work/RESULT_k3.md` (≤ 30 dòng) gồm:
- số đo: độ dài, LUFS tổng, LUFS giọng / nhạc, chênh lệch, đỉnh;
- thời gian render;
- TỔNG bộ kiểm.

Cộng `RESULT.md` + `RESULT.json` trong `.agents/runs/kk-render/`.
