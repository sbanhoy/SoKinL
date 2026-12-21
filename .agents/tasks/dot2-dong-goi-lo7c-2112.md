# Task: đóng gói tiếng 2 clip lô 7 bản v2 (Gem 70) + reel lô 7 v3

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-21T20:10+07:00
resource=render
depends_on=dot2-render-lo7v2-2112
subagents=no
superpowers=off
constitution=
map_note=khong-doi: dong goi hieu ung hoc
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot2/giao/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && for f in shockwave.v2-sfx.v1.mp4 glass-crack.v2-sfx.v1.mp4; do test "$(ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 $f | head -1)" = audio || exit 1; test "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $f)" = "1080,1920" || exit 1; done && for f in icon-slam.v1-sfx.v2.mp4 film-look.v1-sfx.v2.mp4 color-grade-slider.v1-sfx.v2.mp4 reel-dot2-lo7.v2.mp4 shockwave.v1-sfx.v2.mp4 glass-crack.v1-sfx.v2.mp4; do test -s $f || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 reel-dot2-lo7.v3.mp4) && python3 -c "import sys; sys.exit(0 if abs(float(sys.argv[1])-18.5)<0.3 else 1)" $d'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && o=$(ffmpeg -hide_banner -nostats -i reel-dot2-lo7.v3.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary); i=$(echo "$o" | awk "/ I:/{print \$2}"); tp=$(echo "$o" | awk "/Peak:/{print \$2}" | tail -1); python3 -c "import sys; i,tp=float(sys.argv[1]),float(sys.argv[2]); sys.exit(0 if -17.0<=i<=-15.0 and tp<=-1.0 else 1)" $i $tp'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2/giao && n=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 reel-dot2-lo7.v3.mp4) && test "$n" -ge 550 -a "$n" -le 560'
-->

## Mục tiêu
Anh Long duyệt sửa 2 hiệu ứng lô 7 theo Gem 69; bản v2 đã render (`dot2-render-lo7v2-2112`) và Gem 70 chấm đạt. Việc cơ khí, giống hệt phiếu `dot2-dong-goi-lo7b-2112` (đã chạy đúng, xem RESULT.md của nó), cùng bảng `src/tap50/sfx-cue-dot2-lo7.json` (G_dB +10,60; chỉ huy đã đổi `ban` của shockwave, glass-crack thành `v2`, giữ `ban_cu`). DSH **không đổi bảng tiếng, không sửa mã, không render Remotion, không ghi đè/xoá gì** (mọi file cũ trong `giao/` giữ nguyên, kể cả `*.v1-sfx.v1/v2.mp4`, `reel-dot2-lo7.v1/v2.mp4`).

## Việc phải làm
1. Khoá render (khoá phiên khác thì chờ, không gỡ); giữ khoá trong lúc chạy; scope-claim `dot2/giao`, xong thì trả.
2. Trộn **chỉ 2 clip** `shockwave`, `glass-crack` theo bảng như phiếu lo7b (giọng 1 đoạn từ `tu`, afade 0,2 s; SFX adelay + volume; amix normalize=0; G = `G_dB` + `alimiter=limit=0.84:level=false`; WAV tạm `/tmp/dot2am7c/`). Video nguồn: `dot2/<n>.v2.mp4`. Mux AAC 192k 48 kHz stereo, `-c:v copy`, `-t dai/30`, `+faststart` → `dot2/giao/shockwave.v2-sfx.v1.mp4`, `dot2/giao/glass-crack.v2-sfx.v1.mp4`.
3. Reel **`reel-dot2-lo7.v3.mp4`** (concat `-c copy`) gồm 5 clip theo `thu_tu_reel`: `shockwave.v2-sfx.v1.mp4`, `glass-crack.v2-sfx.v1.mp4`, `icon-slam.v1-sfx.v2.mp4`, `film-look.v1-sfx.v2.mp4`, `color-grade-slider.v1-sfx.v2.mp4`. Dài 18,5 s.
4. Đo `ebur128=peak=true` reel; ngoài −17…−15 LUFS hoặc TP > −1,0 thì báo, không tự đổi G.
5. `LICENSE-AM-THANH.md` mục «Lô 7» đã có, cùng bộ SFX: không sửa.
6. Không ghi ngoài `write_scope` (trừ `/tmp/dot2am7c/` và khoá render), không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 25 dòng: 2 clip + reel (dài, I LUFS, TP).
