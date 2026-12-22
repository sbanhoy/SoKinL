# Task: đóng gói tiếng đợt 2 lô 6 — 3 clip Gem 65 chấm đạt + 1 reel

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-21T00:40+07:00
resource=render
depends_on=dot2-render-lo6d-2012
subagents=no
superpowers=off
constitution=
map_note=khong-doi: dong goi hieu ung hoc
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot2/giao/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && python3 -c "import json;d=json.load(open(\"../../../2026-12-18-bylucus-kit/remotion/src/tap50/sfx-cue-dot2-lo6.json\"));[print(k+\".\"+v[\"ban\"]) for k,v in d[\"clip\"].items() if not v.get(\"cho_gem\")]" > /tmp/dot2-l6.txt && test $(wc -l < /tmp/dot2-l6.txt) -eq 3 && while read n; do f=$n-sfx.v1.mp4; test "$(ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 $f | head -1)" = audio || exit 1; test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $f)" = "1080,1920" || exit 1; done < /tmp/dot2-l6.txt'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 reel-dot2-lo6.v1.mp4) && python3 -c "import sys; sys.exit(0 if abs(float(sys.argv[1])-12.0)<0.3 else 1)" $d'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && o=$(ffmpeg -hide_banner -nostats -i reel-dot2-lo6.v1.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary); i=$(echo "$o" | awk "/ I:/{print \$2}"); tp=$(echo "$o" | awk "/Peak:/{print \$2}" | tail -1); python3 -c "import sys; i,tp=float(sys.argv[1]),float(sys.argv[2]); sys.exit(0 if -17.0<=i<=-15.0 and tp<=-1.0 else 1)" $i $tp'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && grep -q "Lô 6" LICENSE-AM-THANH.md && test -s reel-dot2-lo5.v2.mp4 && test -s paper-cut.v2-sfx.v1.mp4'
-->

## Mục tiêu
Việc cơ khí, giống hệt phiếu `dot2-dong-goi-lo5-2012` (đã chạy đúng, xem `.agents/runs/dot2-dong-goi-lo5-2012/RESULT.md`), áp cho **3 clip lô 6** mà Gem 65 chấm đạt. DSH **không đổi bảng tiếng, không sửa mã, không render Remotion, không ghi đè/xoá gì** (mọi file `*-sfx.v1.mp4` và reel cũ trong `giao/` giữ nguyên).

## Đầu vào
- Bảng tiếng: `work/2026-12-18-bylucus-kit/remotion/src/tap50/sfx-cue-dot2-lo6.json`. **Bỏ qua clip có `"cho_gem": true`** (background-removal, chờ Gem 66). Còn đúng 3 clip. Đọc bằng python, không chép tay.
- Video: `work/2026-12-18-art-direction-hieu-ung/dot2/<tên>.<ban>.mp4` (chưa có tiếng).
- Giọng: `work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll.mp4`, 1 đoạn từ khung `tu` (giây = tu/30), dài `dai`/30 s, afade in/out 0,2 s.
- SFX: `video-lib/audio/assets/forge-sfx/<tên>.wav` (CC0-1.0), `[khung, tên, dB]` → adelay khung/30 s, volume dB.

## Việc phải làm
1. `bash tools/core/render-lock.sh status` trống (khoá của phiên khác thì chờ, không gỡ); giữ khoá trong lúc chạy; scope-claim `dot2/giao`, xong thì trả.
2. Trộn 3 clip như mẫu (aformat 48 kHz stereo từng nhánh, amix normalize=0, atrim, không alimiter ở bước trộn), WAV tạm trong `/tmp/dot2am6/`.
3. **G cố định = `G_dB` (+10,00 dB)**, không đo lại để tính G. Áp G rồi `alimiter=limit=0.84:level=false`.
4. Mux: AAC 192k 48 kHz stereo, `-c:v copy`, `-t <dai/30>`, `+faststart` → `dot2/giao/<tên>.<ban>-sfx.v1.mp4` (3 file).
5. Reel `reel-dot2-lo6.v1.mp4` (concat `-c copy`) gồm 3 clip theo `thu_tu_reel` (bỏ clip chờ Gem). Dài 12,0 s (3 × 4,0 s).
6. Đo `ebur128=peak=true` reel; ngoài −17…−15 LUFS hoặc TP > −1,0 thì **báo, không tự đổi G**.
7. Thêm vào `LICENSE-AM-THANH.md` mục «Lô 6» liệt kê SFX dùng (typewriter, pop, whoosh, scratch, impact, shimmer, page-flip, click: tên, forge-sfx, CC0-1.0) — chỉ thêm.
8. Không ghi ngoài `write_scope` (trừ `/tmp/dot2am6/` và khoá render), không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 30 dòng: G, bảng 3 clip + reel (dài, I LUFS, TP).
