# READY — AUDIO V1 (frozen) · audio-smith · 2026-10-22 16:46 +07

**STATUS: READY / FROZEN.** Bộ audio CC0 đã xong, đo kiểm và đóng băng. Hai đường
dẫn dưới đây sẽ **không bị ghi đè**; mọi bản polish sau này sẽ là tên khác
(`music/bgm-raw-v2.mp3`) và báo riêng.

```
agentvid-kits-2026-10/audio-cc0/music/bgm-raw.mp3        # 65.454535 s, 44.1 kHz, stereo, 320 kbps
agentvid-kits-2026-10/audio-cc0/sfx/{scratch,punch,boom,page,glitch,swing,shimmer,pop,stamp}.mp3
agentvid-kits-2026-10/audio-cc0/README.md                # bar map + số đo thật + lệnh chạy lại
agentvid-kits-2026-10/audio-cc0/MUSIC-LICENSE.md         # CC0 1.0 (tự soạn 100%, không sample/AI)
agentvid-kits-2026-10/audio-cc0/make-music.py            # generator deterministic
```

## Copy vào project video A

```bash
cp agentvid-kits-2026-10/audio-cc0/music/bgm-raw.mp3  comic-hype-free-music-sfx-9x16/assets/audio/music/bgm-raw.mp3
for id in scratch punch boom page glitch swing shimmer pop stamp; do
  cp "agentvid-kits-2026-10/audio-cc0/sfx/$id.mp3" "comic-hype-free-music-sfx-9x16/assets/audio/sfx/$id.mp3"
done
```
(Đường dẫn project tuỳ bạn; 9 id đúng bằng `data/sfx.json` mặc định của kit.)

## Music — thông số cho `data/music-arrangement.json`

| Key | Giá trị dùng | Ghi chú |
|---|---|---|
| `source` | `assets/audio/music/bgm-raw.mp3` | file ở trên |
| `bpm` | **110.0** | đúng tuyệt đối: beat = 60/110 = 0.545454… s |
| `beat0` | **0.0** | downbeat bar 1 ở t=0 (fit in ra 0.004 s chỉ là 1/3 frame envelope 11.6 ms) |
| tổng | **30 bars = 65.454535 s** | nằm trong yêu cầu 60–66 s |
| **drop** | **bar 17 = beat 64 = 34.909 s** | công thức spec: 16 bars × 4 × 60/110 |
| loudness | **−16.4 LUFS**, LRA 11.1 LU | true peak **−6.1 dBFS**, sample peak −7.16 dBFS |
| fit-beat-grid | BPM 109.98 / BEAT0 0.004 (in ra) | **ĐỪNG copy 2 số fit vào plan** — dùng 110.0 / 0.0 ở trên |

> Vì sao: `arrange-music.mjs` cắt source theo grid `at(n) = beat0 + (60/bpm)·n`.
> Với **110.0 / 0.0** mọi splice rơi đúng downbeat **sample-exact**. Với số fit
> (109.98 / 0.004) splice sẽ trễ **5.6–14.7 ms** so với downbeat thật (tối đa
> ~0.44 frame ở 30 fps) và `timeline-config.mjs` cũng dùng `arrangement.bpm` để
> đổi beat→giây, nên nhạc lệch nhẹ so với lưới hình. `verify-arrangement.py`
> **không** báo lỗi này (nó so sánh bằng chính grid của plan, hai phía cùng lệch),
> vì vậy điền đúng 110.0/0.0 ngay từ đầu.

## Bar map

| Bars | Seconds | Role |
|---|---|---|
| 1–8 | 0.000 – 17.4545 | intro filtered/sparse (pad, sub, kick nhẹ từ bar 3, hat từ bar 5, scratch, riser cuối bar 8) |
| 9–16 | 17.4545 – 34.9091 | build (kick+snare 2&4, hats 16th dần, 808, brass stabs, snare roll + riser bar 15–16) |
| 16 (cuối) | 34.364 – 34.909 | **1 beat im lặng** trước drop (hợp để chèn shout line) |
| **17** | **34.9091** | **DROP / impact** — beat 64 |
| 17–26 | 34.9091 – 56.7273 | drop đầy đủ (10 bars): kick boom-bap, snare 2&4, hats 16th, 808 43.7–77.8 Hz, brass/orchestral stabs, glitch arp, scratch; crash+hits bar 17/21/25 |
| 27–30 | 56.7273 – 65.4545 | outro: drums mỏng bar 27, final hit bar 28 = 58.909 s, chord Gm sustain + vinyl, fade hết ở 65.4545 |

Năng lượng đo thật: intro −24.4 dBFS → build −17.1 → **drop −13.4** → outro −21.5;
1.5 s trước drop −17.5 dB → 1.5 s sau drop −13.1 dB (**+4.4 dB**).

## SFX (id · duration, tất cả stereo 44.1 kHz 320 kbps, peak ≤ −6 dBFS)

`scratch` 0.700 · `punch` 0.600 · `boom` 1.800 · `page` 0.600 · `glitch` 1.000 ·
`swing` 0.800 · `shimmer` 1.400 · `pop` 0.500 · `stamp` 0.500 (giây).
True peak cao nhất: punch −6.2 dBFS; còn lại −6.6…−7.2 dBFS.

## Verify nhanh (đã chạy, số ở README)

```bash
cd agentvid-kits-2026-10/audio-cc0
export PATH="$HOME/.agentvid/py/bin:$PATH"
ffprobe -v error -show_entries stream=codec_name,sample_rate,channels,bit_rate:format=duration -of json music/bgm-raw.mp3
ffmpeg -hide_banner -nostats -i music/bgm-raw.mp3 -af ebur128=peak=true -f null - 2>&1 | tail -15
python3 ~/.claude/skills/agentvid-motion-comic-hype-9x16/scripts/fit-beat-grid.py music/bgm-raw.mp3 --min-bpm 100 --max-bpm 140
```

License: **CC0 1.0** — dùng thương mại, không cần credit (`MUSIC-LICENSE.md`).
Không vocal, không sample/loop/preset, không AI music service.
