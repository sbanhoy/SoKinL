# Task: đóng gói tiếng đợt 2 — 21 clip Gem chấm đạt + 3 reel

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
approved_at=2026-12-20T09:45+07:00
resource=render
depends_on=dot2-render-gem59-2012
subagents=no
superpowers=off
constitution=
map_note=khong-doi: dong goi hieu ung hoc
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot2/giao/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && python3 /Users/luongthanhvanlong/claude-bridge/checks/ds-dot2-giao.py > /tmp/dot2-ds.txt && test $(wc -l < /tmp/dot2-ds.txt) -eq 21 && while read n; do f=$n-sfx.v1.mp4; test "$(ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 $f | head -1)" = audio || exit 1; test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $f)" = "1080,1920" || exit 1; done < /tmp/dot2-ds.txt'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && for p in "reel-dot2-lo13.v1 59.0" "reel-dot2-lo4.v1 31.0" "reel-dot2.v1 90.0"; do set -- $p; d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $1.mp4); python3 -c "import sys; sys.exit(0 if abs(float(sys.argv[1])-float(sys.argv[2]))<0.3 else 1)" $d $2 || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && for n in reel-dot2-lo13.v1 reel-dot2-lo4.v1 reel-dot2.v1; do o=$(ffmpeg -hide_banner -nostats -i $n.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary); i=$(echo "$o" | awk "/ I:/{print \$2}"); tp=$(echo "$o" | awk "/Peak:/{print \$2}" | tail -1); python3 -c "import sys; i,tp=float(sys.argv[1]),float(sys.argv[2]); sys.exit(0 if -17.0<=i<=-15.0 and tp<=-1.0 else 1)" $i $tp || exit 1; done'
qc=bash -c 'test -s work/2026-12-18-art-direction-hieu-ung/dot2/giao/LICENSE-AM-THANH.md && grep -q CC0 work/2026-12-18-art-direction-hieu-ung/dot2/giao/LICENSE-AM-THANH.md'
-->

## Mục tiêu
Việc cơ khí, giống hệt phiếu `dot1-dong-goi-v2-1912` (đã chạy đúng, xem `.agents/runs/dot1-dong-goi-v2-1912/RESULT.md`), áp cho **21 clip đợt 2** mà Gem chấm đạt (GEM-59, 60, 61). DSH **không đổi bảng tiếng, không sửa mã, không render Remotion, không ghi đè/xoá gì**.

## Đầu vào
- Video: `work/2026-12-18-art-direction-hieu-ung/dot2/<tên>.<ban>.mp4` (chưa có tiếng), `ban` lấy trong bảng tiếng.
- Bảng tiếng: `work/2026-12-18-bylucus-kit/remotion/src/tap50/sfx-cue-dot2.json` — 21 clip, `thu_tu_reel`, `reel`. Đọc bằng python, không chép tay.
- Giọng: `work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll.mp4`. Mặc định 1 đoạn từ khung `tu` (giây = tu/30), dài = `dai`/30 s. **Riêng clip có `giong`** (paper-tear): mỗi đoạn `[khung_trong_clip, khung_aroll, so_khung]` → cắt aroll từ khung_aroll/30 s, dài so_khung/30 s, `adelay` khung_trong_clip/30 s; mỗi đoạn afade in/out 0,2 s. Khoảng giữa hai đoạn để lặng (lúc đứng hình).
- SFX: `video-lib/audio/assets/forge-sfx/<tên>.wav` (CC0-1.0), `[khung, tên, dB]` → adelay khung/30 s, volume dB.

## Việc phải làm
1. `bash tools/core/render-lock.sh status` trống; giữ khoá trong lúc chạy; scope-claim `dot2/giao`, xong thì trả.
2. Trộn 21 clip như mẫu (aformat 48 kHz stereo từng nhánh, amix normalize=0, atrim, **không alimiter ở bước trộn**), WAV pcm_f32le tạm trong `/tmp/dot2am/`.
3. Một hệ số chung G (dB): nối 21 WAV theo `thu_tu_reel`, đo `ebur128` → G = −16 − I_đo. Áp cùng G cho mọi clip rồi `alimiter=limit=0.84:level=false`. Không loudnorm riêng từng clip.
4. Mux: AAC 192k 48 kHz stereo, `-c:v copy`, `-t <dai/30>`, `+faststart` → `dot2/giao/<tên>.<ban>-sfx.v1.mp4` (21 file).
5. Reel (concat demuxer `-c copy`): `reel-dot2-lo13.v1.mp4` (14 clip), `reel-dot2-lo4.v1.mp4` (7 clip), `reel-dot2.v1.mp4` (đủ 21), đúng thứ tự trong `reel` / `thu_tu_reel`.
6. Đo `ebur128=peak=true` 3 reel; lệch ngoài −17…−15 hoặc TP > −1,0 thì chỉnh G, làm lại bước 3–5 (≤ 2 lần).
7. Viết `dot2/giao/LICENSE-AM-THANH.md` theo mẫu `dot1/giao/LICENSE-AM-THANH.md`: danh sách SFX đã dùng (tên, forge-sfx, CC0-1.0), giọng = A-roll của anh Long.
8. Không ghi ngoài `write_scope` (trừ `/tmp/dot2am/` và khoá render), không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 45 dòng: G đã dùng, lệnh ffmpeg mẫu (paper-tear), bảng 21 clip + 3 reel (dài, I LUFS, TP).
