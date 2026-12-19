# Task: đóng gói tiếng v2 (nâng tiếng 7 bylucus + đóng gói 5 clip 1A) + 3 reel

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-19T18:00+07:00
resource=render
depends_on=dot1-dong-goi-bylucus-1912
subagents=no
superpowers=off
constitution=
map_note=khong-doi: dong goi hieu ung hoc
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot1/giao/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot1/giao && for n in title-card.v9 chen-giua.v3 tuong-video.v2 trang-nhat.v3 bang-tin.v2 drone-map.v1 listing-card.v1 before-after.v1 globe.v1 teardown.v2 blueprint.v1 drone-hud.v1; do f=$n-sfx.v2.mp4; test "$(ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 $f | head -1)" = audio || exit 1; test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $f)" = "1080,1920" || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot1/giao && for p in "reel-bylucus.v2 31.5" "reel-1a.v1 24.0" "reel-dot1.v1 55.5"; do set -- $p; d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $1.mp4); python3 -c "import sys; sys.exit(0 if abs(float(sys.argv[1])-float(sys.argv[2]))<0.3 else 1)" $d $2 || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot1/giao && for n in reel-bylucus.v2 reel-1a.v1 reel-dot1.v1; do o=$(ffmpeg -hide_banner -nostats -i $n.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary); i=$(echo "$o" | awk "/ I:/{print \$2}"); tp=$(echo "$o" | awk "/Peak:/{print \$2}" | tail -1); python3 -c "import sys; i,tp=float(sys.argv[1]),float(sys.argv[2]); sys.exit(0 if -17.0<=i<=-15.0 and tp<=-1.0 else 1)" $i $tp || exit 1; done'
qc=bash -c 'test -f work/2026-12-18-art-direction-hieu-ung/dot1/giao/reel-bylucus.v1.mp4 && test -f work/2026-12-18-art-direction-hieu-ung/dot1/giao/drone-map.v1-sfx.mp4'
-->

## Mục tiêu
Việc cơ khí. Bản v1 bylucus tiếng quá nhỏ (reel −25,4 LUFS, đỉnh −12,6 dB). Làm lại tiếng cho **12 clip** (7 bylucus + 5 đợt 1A, Gem đã chấm đạt GEM-55, GEM-57) to đúng chuẩn, giữ nguyên tương quan giọng/SFX mà chỉ huy đã chọn. DSH **không đổi bảng tiếng, không sửa mã, không render Remotion, không ghi đè/xoá bản v1**.

## Đầu vào
- Video (thư mục `work/2026-12-18-art-direction-hieu-ung/dot1/`): title-card.v9, chen-giua.v3, tuong-video.v2, trang-nhat.v3, bang-tin.v2, drone-map.v1, listing-card.v1, before-after.v1, globe.v1, teardown.v2, blueprint.v1, drone-hud.v1 (`.mp4`, chưa có tiếng).
- Bảng tiếng: `work/2026-12-18-bylucus-kit/remotion/src/tap50/sfx-cue-dot1.json` (có đủ 12 clip + `thu_tu_reel` 12). Đọc bằng python, không chép tay.
- Giọng: `work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll.mp4` từ khung `tu` (giây = tu/30), dài đúng bằng clip, afade in/out 0,2 s.
- SFX: `video-lib/audio/assets/forge-sfx/<tên>.wav` (CC0-1.0), `[khung, tên, dB]` → adelay khung/30 s, volume dB.
- Cách trộn mẫu đã chạy đúng: `.agents/runs/dot1-dong-goi-bylucus-1912/RESULT.md` (aformat 48 kHz stereo từng nhánh, amix normalize=0, atrim, `-t <dur>`, `-c:v copy`).

## Việc phải làm
1. `bash tools/core/render-lock.sh status` trống; giữ khoá trong lúc chạy.
2. Trộn 12 clip như mẫu nhưng **bỏ alimiter ở bước trộn**, ra WAV tạm trong `/tmp/dot1v2/`.
3. Một hệ số chung G (dB) cho cả 12 clip: nối 12 WAV theo `thu_tu_reel`, đo `ebur128` → G = −16 − I_đo. Áp cùng G cho mọi clip (giữ tương quan giữa các clip), rồi `alimiter=limit=0.84:level=false` (đỉnh ≤ −1,5 dBFS). Không dùng loudnorm riêng từng clip.
4. Mux: AAC 192k 48 kHz stereo, video `-c:v copy`, `-t <dur>`, `+faststart` → `dot1/giao/<tên>.<bản>-sfx.v2.mp4` (12 file).
5. Reel (concat demuxer `-c copy`): `reel-bylucus.v2.mp4` (7 bylucus theo thứ tự trong `thu_tu_reel`), `reel-1a.v1.mp4` (5 clip 1A theo thứ tự), `reel-dot1.v1.mp4` (đủ 12).
6. Đo `ebur128=peak=true` 3 reel; nếu I lệch ngoài −17…−15 hoặc TP > −1,0 thì chỉnh G và làm lại bước 3–5 (≤ 2 lần).
7. Cập nhật `dot1/giao/LICENSE-AM-THANH.md`: thêm SFX mới của 1A (tên, forge-sfx, CC0-1.0); giọng = A-roll của anh Long.
8. Không ghi ngoài `write_scope` (trừ `/tmp/dot1v2/` và khoá render), không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 40 dòng: G đã dùng, lệnh ffmpeg mẫu, bảng 12 clip + 3 reel (dài, I LUFS, TP).
