# Task: đóng gói tiếng vertigo v2, dust-blowaway v2, layer-explode v2 (Gem 67/68 đạt) + reel lô 6 v3 (7 clip)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-21T01:40+07:00
resource=render
depends_on=dot2-dong-goi-lo6b-2012
subagents=no
superpowers=off
constitution=
map_note=khong-doi: dong goi hieu ung hoc
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot2/giao/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && python3 -c "import json;d=json.load(open(\"../../../2026-12-18-bylucus-kit/remotion/src/tap50/sfx-cue-dot2-lo6.json\"));[print(k+\".\"+v[\"ban\"]) for k,v in d[\"clip\"].items() if k in (\"vertigo\",\"dust-blowaway\",\"layer-explode\")]" > /tmp/dot2-l6.txt && test $(wc -l < /tmp/dot2-l6.txt) -eq 3 && while read n; do f=$n-sfx.v1.mp4; test "$(ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 $f | head -1)" = audio || exit 1; test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $f)" = "1080,1920" || exit 1; done < /tmp/dot2-l6.txt'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 reel-dot2-lo6.v3.mp4) && python3 -c "import sys; sys.exit(0 if abs(float(sys.argv[1])-28.0)<0.3 else 1)" $d'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && o=$(ffmpeg -hide_banner -nostats -i reel-dot2-lo6.v3.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary); i=$(echo "$o" | awk "/ I:/{print \$2}"); tp=$(echo "$o" | awk "/Peak:/{print \$2}" | tail -1); python3 -c "import sys; i,tp=float(sys.argv[1]),float(sys.argv[2]); sys.exit(0 if -17.0<=i<=-15.0 and tp<=-1.0 else 1)" $i $tp'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && grep -q "Lô 6" LICENSE-AM-THANH.md && test -s reel-dot2-lo6.v1.mp4 && test -s reel-dot2-lo6.v2.mp4 && test -s background-removal.v1-sfx.v1.mp4'
-->

## Mục tiêu
Việc cơ khí, giống hệt phiếu `dot2-dong-goi-lo6b-2012` (đã chạy đúng, xem RESULT.md của nó). Gem 67 chấm đạt `vertigo.v2` (92), `dust-blowaway.v2` (92); Gem 68 chấm đạt `layer-explode.v2` (91); bảng `sfx-cue-dot2-lo6.json` đã có 7 clip, không còn cờ chờ. DSH **không đổi bảng tiếng, không sửa mã, không render Remotion, không ghi đè/xoá gì** (4 clip lô 6 đã có + `reel-dot2-lo6.v1/.v2.mp4` + mọi file cũ giữ nguyên).

## Việc phải làm
1. Khoá render (khoá phiên khác thì chờ, không gỡ); giữ khoá trong lúc chạy; scope-claim `dot2/giao`, xong thì trả.
2. Trộn đúng **3 clip** `vertigo` (v2), `dust-blowaway` (v2), `layer-explode` (v2) theo bảng, như phiếu trước (giọng 1 đoạn từ `tu`, afade 0,2 s; SFX adelay + volume; amix normalize=0; WAV tạm `/tmp/dot2am6c/`).
3. G cố định = `G_dB` (+10,00 dB) + `alimiter=limit=0.84:level=false`. Mux AAC 192k 48 kHz stereo, `-c:v copy`, `-t dai/30`, `+faststart` → `dot2/giao/<n>.<ban>-sfx.v1.mp4` (vd `vertigo.v2-sfx.v1.mp4`).
4. Reel **`reel-dot2-lo6.v3.mp4`** (concat `-c copy`) gồm cả 7 clip theo `thu_tu_reel` (4 clip `-sfx.v1` đã có + 3 clip mới). Dài 28,0 s.
5. Đo `ebur128=peak=true` reel; ngoài −17…−15 LUFS hoặc TP > −1,0 thì báo, không tự đổi G.
6. Mục «Lô 6» của `LICENSE-AM-THANH.md` đã đủ SFX (3 clip mới chỉ dùng scratch, whoosh, pop, shimmer, click — đều đã có) — không cần sửa.
7. Không ghi ngoài `write_scope` (trừ `/tmp/dot2am6c/` và khoá render), không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 25 dòng: 3 clip + reel v3 (dài, I LUFS, TP).
