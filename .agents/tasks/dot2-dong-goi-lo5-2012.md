# Task: đóng gói tiếng đợt 2 lô 5 — 8 clip Gem 62 chấm đạt + 1 reel

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-20T11:45+07:00
resource=render
depends_on=dot2-render-kl4-2012
subagents=no
superpowers=off
constitution=
map_note=khong-doi: dong goi hieu ung hoc
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot2/giao/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && python3 -c "import json;d=json.load(open(\"../../../2026-12-18-bylucus-kit/remotion/src/tap50/sfx-cue-dot2-lo5.json\"));[print(k+\".\"+v[\"ban\"]) for k,v in d[\"clip\"].items() if not v.get(\"cho_gem\")]" > /tmp/dot2-l5.txt && test $(wc -l < /tmp/dot2-l5.txt) -eq 8 && while read n; do f=$n-sfx.v1.mp4; test "$(ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 $f | head -1)" = audio || exit 1; test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $f)" = "1080,1920" || exit 1; done < /tmp/dot2-l5.txt'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 reel-dot2-lo5.v1.mp4) && python3 -c "import sys; sys.exit(0 if abs(float(sys.argv[1])-33.5)<0.3 else 1)" $d'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && o=$(ffmpeg -hide_banner -nostats -i reel-dot2-lo5.v1.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary); i=$(echo "$o" | awk "/ I:/{print \$2}"); tp=$(echo "$o" | awk "/Peak:/{print \$2}" | tail -1); python3 -c "import sys; i,tp=float(sys.argv[1]),float(sys.argv[2]); sys.exit(0 if -17.0<=i<=-15.0 and tp<=-1.0 else 1)" $i $tp'
qc=bash -c 'grep -q "stamp" work/2026-12-18-art-direction-hieu-ung/dot2/giao/LICENSE-AM-THANH.md && grep -q CC0 work/2026-12-18-art-direction-hieu-ung/dot2/giao/LICENSE-AM-THANH.md'
-->

## Mục tiêu
Việc cơ khí, giống hệt phiếu `dot2-dong-goi-2012` (đã chạy đúng, xem `.agents/runs/dot2-dong-goi-2012/RESULT.md`), áp cho **8 clip lô 5** mà Gem 62 chấm đạt. DSH **không đổi bảng tiếng, không sửa mã, không render Remotion, không ghi đè/xoá gì** (21 file `*-sfx.v1.mp4` và 3 reel cũ trong `giao/` giữ nguyên).

## Đầu vào
- Bảng tiếng: `work/2026-12-18-bylucus-kit/remotion/src/tap50/sfx-cue-dot2-lo5.json`. **Bỏ qua mọi clip có `"cho_gem": true`** (chart-grow, kinetic-opening-line — đang chờ Gem 63). Còn đúng 8 clip. Đọc bằng python, không chép tay.
- Video: `work/2026-12-18-art-direction-hieu-ung/dot2/<tên>.<ban>.mp4` (chưa có tiếng).
- Giọng: `work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll.mp4`, 1 đoạn từ khung `tu` (giây = tu/30), dài `dai`/30 s, afade in/out 0,2 s.
- SFX: `video-lib/audio/assets/forge-sfx/<tên>.wav` (CC0-1.0), `[khung, tên, dB]` → adelay khung/30 s, volume dB.

## Việc phải làm
1. `bash tools/core/render-lock.sh status` trống (khoá của phiên khác thì chờ, không gỡ); giữ khoá trong lúc chạy; scope-claim `dot2/giao`, xong thì trả.
2. Trộn 8 clip như mẫu (aformat 48 kHz stereo từng nhánh, amix normalize=0, atrim, không alimiter ở bước trộn), WAV tạm trong `/tmp/dot2am5/`.
3. **Dùng G cố định = `G_dB` trong bảng (+10,00 dB)** — không đo lại để tính G (để lô 5 to bằng 21 clip trước). Áp G rồi `alimiter=limit=0.84:level=false`.
4. Mux: AAC 192k 48 kHz stereo, `-c:v copy`, `-t <dai/30>`, `+faststart` → `dot2/giao/<tên>.<ban>-sfx.v1.mp4` (8 file).
5. Reel `reel-dot2-lo5.v1.mp4` (concat demuxer `-c copy`) gồm 8 clip theo thứ tự `thu_tu_reel` (bỏ 2 clip chờ Gem). Dài 33,5 s.
6. Đo `ebur128=peak=true` reel; ngoài −17…−15 LUFS hoặc TP > −1,0 thì chỉnh G (ghi rõ G mới), làm lại bước 3–5 (≤ 2 lần).
7. Bổ sung vào `dot2/giao/LICENSE-AM-THANH.md` một mục «Lô 5» liệt kê SFX mới dùng (stamp, notification, riser…: tên, forge-sfx, CC0-1.0) — chỉ thêm, không xoá dòng cũ.
8. Không ghi ngoài `write_scope` (trừ `/tmp/dot2am5/` và khoá render), không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 40 dòng: G đã dùng, bảng 8 clip + reel (dài, I LUFS, TP).
