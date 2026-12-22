# Task: đóng gói tiếng 2 clip Gem 63 đạt (chart-grow v2, kinetic v4) + reel lô 5 v2 (10 clip)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-20T23:25+07:00
resource=render
depends_on=dot2-dong-goi-lo5-2012
subagents=no
superpowers=off
constitution=
map_note=khong-doi: dong goi hieu ung hoc
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot2/giao/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && python3 -c "import json;d=json.load(open(\"../../../2026-12-18-bylucus-kit/remotion/src/tap50/sfx-cue-dot2-lo5.json\"));[print(k+\".\"+v[\"ban\"]) for k,v in d[\"clip\"].items() if k in (\"chart-grow\",\"kinetic-opening-line\")]" > /tmp/dot2-l5.txt && test $(wc -l < /tmp/dot2-l5.txt) -eq 2 && while read n; do f=$n-sfx.v1.mp4; test "$(ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 $f | head -1)" = audio || exit 1; test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $f)" = "1080,1920" || exit 1; done < /tmp/dot2-l5.txt'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 reel-dot2-lo5.v2.mp4) && python3 -c "import sys; sys.exit(0 if abs(float(sys.argv[1])-42.5)<0.3 else 1)" $d'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && o=$(ffmpeg -hide_banner -nostats -i reel-dot2-lo5.v2.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary); i=$(echo "$o" | awk "/ I:/{print \$2}"); tp=$(echo "$o" | awk "/Peak:/{print \$2}" | tail -1); python3 -c "import sys; i,tp=float(sys.argv[1]),float(sys.argv[2]); sys.exit(0 if -17.0<=i<=-15.0 and tp<=-1.0 else 1)" $i $tp'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && test -s reel-dot2-lo5.v1.mp4 && test -s stamp-text.v2-sfx.v1.mp4 && grep -q CC0 LICENSE-AM-THANH.md'
-->

## Mục tiêu
Việc cơ khí, giống hệt phiếu `dot2-dong-goi-lo5-2012` (đã chạy đúng, xem RESULT.md của nó). Gem 63 chấm đạt `chart-grow.v2` (91) và `kinetic-opening-line.v4` (92); bảng `sfx-cue-dot2-lo5.json` đã bỏ cờ chờ. DSH **không đổi bảng tiếng, không sửa mã, không render Remotion, không ghi đè/xoá gì** (8 clip lô 5 + `reel-dot2-lo5.v1.mp4` + mọi file cũ giữ nguyên).

## Việc phải làm
1. Kiểm khoá render (khoá phiên khác thì chờ, không gỡ); giữ khoá trong lúc chạy; scope-claim `dot2/giao`, xong thì trả.
2. Trộn đúng **2 clip** `chart-grow` (v2) và `kinetic-opening-line` (v4) theo bảng, như phiếu trước (giọng 1 đoạn từ `tu`, afade 0,2 s; SFX adelay + volume; amix normalize=0; WAV tạm `/tmp/dot2am5b/`).
3. G cố định = `G_dB` (+10,00 dB) + `alimiter=limit=0.84:level=false`. Mux AAC 192k 48 kHz stereo, `-c:v copy`, `-t dai/30`, `+faststart` → `dot2/giao/<tên>.<ban>-sfx.v1.mp4`.
4. Reel **`reel-dot2-lo5.v2.mp4`** (concat `-c copy`) gồm cả 10 clip theo `thu_tu_reel` (8 file `-sfx.v1` đã có + 2 file mới). Dài 42,5 s.
5. Đo `ebur128=peak=true` reel; ngoài −17…−15 LUFS hoặc TP > −1,0 thì báo, không tự đổi G cho 8 clip cũ.
6. Thêm vào mục «Lô 5» của `LICENSE-AM-THANH.md` SFX mới nếu có (riser, success-ding…) — chỉ thêm.
7. Không ghi ngoài `write_scope` (trừ `/tmp/dot2am5b/` và khoá render), không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 30 dòng: bảng 2 clip + reel v2 (dài, I LUFS, TP).
