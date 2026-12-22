# Task: đóng gói tiếng lô 7 đợt 2 (5 clip Gem 69 đạt) + reel lô 7

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-21T19:25+07:00
resource=render
depends_on=dot2-render-lo7-2112
subagents=no
superpowers=off
constitution=
map_note=khong-doi: dong goi hieu ung hoc
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot2/giao/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && python3 -c "import json;d=json.load(open(\"../../../2026-12-18-bylucus-kit/remotion/src/tap50/sfx-cue-dot2-lo7.json\"));[print(k+\".\"+v[\"ban\"]) for k,v in d[\"clip\"].items()]" > /tmp/dot2-l7.txt && test $(wc -l < /tmp/dot2-l7.txt) -eq 5 && while read n; do f=$n-sfx.v1.mp4; test "$(ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 $f | head -1)" = audio || exit 1; test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $f)" = "1080,1920" || exit 1; done < /tmp/dot2-l7.txt'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 reel-dot2-lo7.v1.mp4) && python3 -c "import sys; sys.exit(0 if abs(float(sys.argv[1])-18.5)<0.3 else 1)" $d'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && o=$(ffmpeg -hide_banner -nostats -i reel-dot2-lo7.v1.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary); i=$(echo "$o" | awk "/ I:/{print \$2}"); tp=$(echo "$o" | awk "/Peak:/{print \$2}" | tail -1); python3 -c "import sys; i,tp=float(sys.argv[1]),float(sys.argv[2]); sys.exit(0 if -17.0<=i<=-15.0 and tp<=-1.0 else 1)" $i $tp'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && grep -q "Lô 7" LICENSE-AM-THANH.md && for s in riser impact whoosh scratch shimmer stamp typewriter click pop; do sed -n "/Lô 7/,\$p" LICENSE-AM-THANH.md | grep -q "forge-sfx/$s.wav" || exit 1; done && test -s reel-dot2-lo6.1x.v2.mp4'
-->

## Mục tiêu
Việc cơ khí, giống hệt phiếu `dot2-dong-goi-lo6c-2012` (đã chạy đúng, xem RESULT.md của nó), chỉ đổi bảng sang `src/tap50/sfx-cue-dot2-lo7.json` (5 clip, Gem 69 đạt cả 5, không cờ chờ). Video nguồn: `dot2/<n>.v1.mp4`. DSH **không đổi bảng tiếng, không sửa mã, không render Remotion, không ghi đè/xoá gì** (mọi file cũ trong `giao/` giữ nguyên).

## Việc phải làm
1. Khoá render (khoá phiên khác thì chờ, không gỡ); giữ khoá trong lúc chạy; scope-claim `dot2/giao`, xong thì trả.
2. Trộn **5 clip** theo bảng như phiếu lo6c (giọng 1 đoạn từ `tu`, afade 0,2 s; SFX adelay + volume; amix normalize=0; WAV tạm `/tmp/dot2am7/`).
3. G cố định = `G_dB` (+10,00 dB) + `alimiter=limit=0.84:level=false`. Mux AAC 192k 48 kHz stereo, `-c:v copy`, `-t dai/30`, `+faststart` → `dot2/giao/<n>.v1-sfx.v1.mp4` (vd `shockwave.v1-sfx.v1.mp4`).
4. Reel **`reel-dot2-lo7.v1.mp4`** (concat `-c copy`) gồm 5 clip theo `thu_tu_reel`. Dài 18,5 s.
5. Đo `ebur128=peak=true` reel; ngoài −17…−15 LUFS hoặc TP > −1,0 thì báo, không tự đổi G.
6. Thêm mục **«## Lô 7 (GEM-69, 21/12/2026)»** cuối `giao/LICENSE-AM-THANH.md`, cùng khuôn mục «Lô 6»: dòng Giọng (bảng lo7), dòng SFX, bảng 9 SFX dùng: riser, impact, whoosh, scratch, shimmer, stamp, typewriter, click, pop (`video-lib/audio/assets/forge-sfx/<tên>.wav`, CC0-1.0 (self-synthesised)). Không sửa các mục cũ.
7. Không ghi ngoài `write_scope` (trừ `/tmp/dot2am7/` và khoá render), không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 25 dòng: 5 clip + reel (dài, I LUFS, TP).
