# Task: đóng gói 7 kiểu bylucus (tiếng giọng + SFX) + reel ghép 7

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-19T17:25+07:00
resource=render
depends_on=dot1-render-td2-1912
subagents=no
superpowers=off
constitution=
map_note=khong-doi: dong goi hieu ung hoc
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot1/giao/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot1/giao && for n in drone-map.v1-sfx listing-card.v1-sfx before-after.v1-sfx globe.v1-sfx teardown.v2-sfx blueprint.v1-sfx drone-hud.v1-sfx; do test "$(ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 $n.mp4 | head -1)" = audio || exit 1; test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $n.mp4)" = "1080,1920" || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot1/giao && d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 reel-bylucus.v1.mp4); python3 -c "import sys; d=float(sys.argv[1]); sys.exit(0 if abs(d-31.500)<0.3 else 1)" $d'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot1/giao && for n in drone-map.v1-sfx listing-card.v1-sfx before-after.v1-sfx globe.v1-sfx teardown.v2-sfx blueprint.v1-sfx drone-hud.v1-sfx reel-bylucus.v1; do p=$(ffmpeg -hide_banner -i $n.mp4 -af volumedetect -f null - 2>&1 | awk "/max_volume/{print \$5}"); python3 -c "import sys; sys.exit(0 if float(sys.argv[1])<=-0.5 else 1)" $p || exit 1; done'
-->

## Mục tiêu
Việc cơ khí: ghép tiếng cho 7 clip đã được Gem chấm đạt (GEM-57). Chỉ huy đã chọn tiếng + khung; DSH **không đổi bảng tiếng, không sửa mã, không render Remotion**.

## Đầu vào
- Video: `work/2026-12-18-art-direction-hieu-ung/dot1/<tên>.<bản>.mp4` (bản theo trường `ban` trong bảng; teardown = v2).
- Bảng tiếng: `work/2026-12-18-bylucus-kit/remotion/src/tap50/sfx-cue-bylucus.json` (đọc bằng python, không chép tay).
- Giọng: `work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll.mp4`, bắt đầu ở khung `tu` (giây = tu/30), dài đúng bằng clip, 0 dB, afade in 0,2 s đầu / out 0,2 s cuối.
- SFX: `video-lib/audio/assets/forge-sfx/<tên>.wav` (CC0-1.0, catalog.json), đặt ở khung `[khung, tên, dB]` → adelay = khung/30 s, volume = dB.

## Việc phải làm
1. `bash tools/core/render-lock.sh status` trống; giữ khoá trong lúc chạy.
2. Mỗi clip: ffmpeg trộn giọng + các SFX (amix normalize=0), alimiter limit=0.89, AAC 192k 48 kHz; video `-c:v copy`; `-shortest` không được làm hụt khung (độ dài = video). Ra `dot1/giao/<tên>.<bản>-sfx.mp4`.
3. Reel: nối 7 file trên theo `thu_tu_reel` (concat demuxer, cùng thông số) → `dot1/giao/reel-bylucus.v1.mp4`.
4. `dot1/giao/LICENSE-AM-THANH.md`: liệt kê SFX đã dùng (tên, nguồn forge-sfx, CC0-1.0) + giọng = A-roll của anh Long.
5. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 40 dòng: lệnh ffmpeg mẫu, độ dài từng file, max_volume từng file.
