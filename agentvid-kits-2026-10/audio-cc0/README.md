# Audio CC0 — cinematic hip-hop bed 110 BPM + 9 comic SFX

Bộ audio **tự soạn 100% bằng synthesis** (numpy/scipy) cho video comic hype 9:16
(`comic-hype-free-music-sfx-9x16`). Không sample, không loop, không preset, không
AI music service, không vocal. Generator deterministic: chạy lại `make-music.py`
ra đúng byte-for-byte (seed cố định).

> Trạng thái: **READY / FROZEN (V1)** — xem [`READY.md`](READY.md). Không ghi đè
> `music/bgm-raw.mp3` và `sfx/*.mp3`; bản polish (nếu có) sẽ là `music/bgm-raw-v2.mp3`.

## 1. File giao

| File | Nội dung | Đo thật |
|---|---|---|
| [`music/bgm-raw.mp3`](music/bgm-raw.mp3) | Music bed 110 BPM, 4/4, 30 bars | 65.454535 s · 44100 Hz · 2 ch · 320 kbps CBR · sample peak −7.16 dBFS · true peak −6.1 dBFS · −16.4 LUFS |
| [`sfx/scratch.mp3`](sfx/scratch.mp3) | turntable scratch, 2 chirps | 0.700 s · 44.1 kHz stereo · 320 kbps |
| [`sfx/punch.mp3`](sfx/punch.mp3) | comic punch impact | 0.600 s |
| [`sfx/boom.mp3`](sfx/boom.mp3) | cinematic impact boom (sub drop) | 1.800 s |
| [`sfx/page.mp3`](sfx/page.mp3) | comic page flip / paper whoosh | 0.600 s |
| [`sfx/glitch.mp3`](sfx/glitch.mp3) | multiverse glitch stutter + bass thump | 1.000 s |
| [`sfx/swing.mp3`](sfx/swing.mp3) | superhero whoosh | 0.800 s |
| [`sfx/shimmer.mp3`](sfx/shimmer.mp3) | magical sparkle shimmer | 1.400 s |
| [`sfx/pop.mp3`](sfx/pop.mp3) | cartoon bubble pop | 0.500 s |
| [`sfx/stamp.mp3`](sfx/stamp.mp3) | heavy rubber stamp slam | 0.500 s |
| [`make-music.py`](make-music.py) | generator deterministic (numpy/scipy) | 1 file, tái tạo toàn bộ output |
| [`MUSIC-LICENSE.md`](MUSIC-LICENSE.md) | khai báo CC0 1.0 | — |
| [`READY.md`](READY.md) | marker bàn giao cho builder | — |

Tất cả SFX: stereo 44.1 kHz, 320 kbps CBR, sample peak ≤ −7.1 dBFS,
true peak từ −7.2 đến −6.2 dBFS (đo bằng `ebur128=peak=true`), duration đúng
từng ms như bảng trên. Thư mục `.build/` chứa WAV intermediate + output
`fit-beat-grid` (không phải file giao).

## 2. Music bed — thông số chính xác

| Thuộc tính | Giá trị |
|---|---|
| BPM | **110.0 chính xác** (beat = 60/110 = 0.545454… s, bar = 4 beat = 2.181818… s) |
| Nhịp | 4/4, lưới beat đều, không tempo change |
| **BEAT0** | **0.000 s** — downbeat bar 1 nằm đúng sample 0 (`t = 0.0`) |
| Số bars | 30 bars (60–66 s window) |
| Duration | **65.454535 s** (đo ffprobe trên chính file mp3) |
| **DROP** | **bar 17 = t = 16 bars × 4 × 60/110 = 34.909 s** (beat index 64) |
| Loudness | **−16.4 LUFS** integrated, LRA 11.1 LU |
| Peak | sample peak **−7.16 dBFS**, true peak **−6.1 dBFS** — không clip |
| Mono compat | L/R correlation **+0.932**; fold-down peak −7.42 dBFS; side RMS −31.2 dBFS (không có nội dung out-of-phase) |
| Vocal | không có |

### Bar map (bar 1 = 0.0 s)

| Bars | Thời gian | Nội dung | RMS thật (decoded mp3) |
|---|---|---|---|
| 1–8 | 0.000 – 17.4545 s | **intro** filtered/sparse: pad lowpass mở dần, sub drone mỗi 2 bar, kick nhẹ lowpass từ bar 3, hat thưa từ bar 5, vinyl crackle, 3 scratch accent, brass xa (bar 4, 8), riser cuối bar 8 | −24.40 dBFS |
| 9–16 | 17.4545 – 34.9091 s | **build**: kick (beat 1 & 3) + snare backbeat (beat 2 & 4) + hats 8th→16th + 808 vào, brass stab mỗi 2 bar, crash bar 9, snare roll 16th crescendo bar 15–16 + riser; **beat cuối bar 16 (34.364–34.909 s) = 1 beat im lặng hoàn toàn** trước drop | −17.10 dBFS |
| **17** | **34.9091 s** | **DROP**: impact boom + crash + toàn bộ dàn nhạc vào | — |
| 17–26 | 34.9091 – 56.7273 s | **drop** đầy đủ: boom-bap kick syncopated, snare 2&4, hats 16th, 808 sub 43.7–77.8 Hz, brass/orchestral stabs, glitch arp, scratch accent, vinyl nhẹ; crash + hit lớn ở bar 17/21/25 | −13.41 dBFS |
| 27–30 | 56.7273 – 65.4545 s | **outro**: bar 27 drums mỏng, bar 28 (58.909 s) final hit rồi drums dừng, chord Gm sustain + vinyl + reverb tail, fade về 0 đúng cuối file | −21.45 dBFS |

Đo chuyển năng lượng tại drop: 1.5 s trước drop **−17.53 dBFS** → 1.5 s sau drop
**−13.10 dBFS** (tăng **+4.4 dB**), drop rõ ràng; intro → drop chênh **+11.0 dB**.

Kick/snare/808 nằm đúng lưới beat 110 BPM (event đặt tại `n × 60/110`, không
swing lệch lưới): kick beat 1 & 3 (drop thêm syncopation 2.5/3.5 nhưng beat 1–3
luôn có kick), snare beat 2 & 4, 808 attack mỗi beat. Beat index `n` → giây
`n × 0.545454…`; bar `k` → giây `(k−1) × 2.181818…`.

> **Lưu ý cho builder / `data/music-arrangement.json`:** dùng **`"bpm": 110.0`,
> `"beat0": 0.0`** — đây là grid thật của file (mọi event dựng chính xác từ hằng
> số 110.0). `fit-beat-grid` in ra `109.98 / 0.004` do hop envelope 11.6 ms của
> tool không phân giải nổi sai lệch 0.02 BPM (drift tối đa 12.5 ms/120 beat ≈
> 1 frame). Nếu điền số fit vào plan, mỗi splice sẽ cắt trễ **5.6–14.7 ms** so
> với downbeat thật (tối đa ~0.44 frame ở 30 fps) và `timeline-config` cũng lấy
> bpm đó để đổi beat→giây nên nhạc lệch nhẹ so với lưới hình — `verify-arrangement.py`
> **không** bắt được lỗi này (nó so sánh arranged vs source bằng chính grid của
> plan, cả hai phía cùng lệch), nên phải điền đúng 110.0/0.0 ngay từ đầu.

## 3. Verify (số đo thật, chạy trên file đang giao)

```bash
cd "agentvid-kits-2026-10/audio-cc0"
export PATH="$HOME/.agentvid/py/bin:$PATH"

# container / stream
ffprobe -v error -show_entries stream=codec_name,sample_rate,channels,bit_rate:format=duration \
  -of json music/bgm-raw.mp3

# loudness + true peak
ffmpeg -hide_banner -nostats -i music/bgm-raw.mp3 -af ebur128=peak=true -f null - 2>&1 | tail -15

# beat grid
python3 ~/.claude/skills/agentvid-motion-comic-hype-9x16/scripts/fit-beat-grid.py \
  music/bgm-raw.mp3 --min-bpm 100 --max-bpm 140
```

Kết quả ffprobe:

```json
{"streams":[{"codec_name":"mp3","sample_rate":"44100","channels":2,"bit_rate":"320000"}],
 "format":{"duration":"65.454535","bit_rate":"320301"}}
```

Kết quả ebur128 (tail):

```
Integrated loudness:  I: -16.4 LUFS   (threshold -26.5)
Loudness range:       LRA: 11.1 LU    (low -24.3, high -13.1)
True peak:            Peak: -6.1 dBFS
```

Kết quả `fit-beat-grid.py` (nguyên văn, lưu thêm ở `.build/fit-beat-grid.txt`):

```
music/bgm-raw.mp3
 duration 65.45s  grid fit: BPM 109.98 BEAT0 0.004
 beat   0    0.00s  K...   -22.5 dB  #################
 beat   4    2.19s  ....   -23.9 dB  ################
 beat   8    4.37s  K...   -21.7 dB  ##################
 beat  12    6.55s  ....   -23.5 dB  ################
 beat  16    8.73s  K...   -21.9 dB  ##################
 beat  20   10.92s  ....   -23.0 dB  ################
 beat  24   13.10s  K...   -21.3 dB  ##################
 beat  28   15.28s  ....   -22.4 dB  #################
 beat  32   17.46s  K.K.   -15.0 dB  ########################
 beat  36   19.64s  K.K.   -15.2 dB  ########################
 beat  40   21.83s  K.K.   -14.9 dB  #########################
 beat  44   24.01s  K.K.   -14.4 dB  #########################
 beat  48   26.19s  K.K.   -14.6 dB  #########################
 beat  52   28.37s  K.KK   -15.0 dB  #########################
 beat  56   30.56s  KKKK   -14.4 dB  #########################
 beat  60   32.74s  KKKK   -15.3 dB  #########################
 beat  64   34.92s  KKKK   -10.9 dB  #############################   <-- DROP
 beat  68   37.10s  K.KK   -11.2 dB  ############################
 beat  72   39.28s  K.KK   -10.8 dB  #############################
 beat  76   41.47s  KKKK   -10.5 dB  #############################
 beat  80   43.65s  KK.K   -10.9 dB  #############################
 beat  84   45.83s  K.KK   -11.1 dB  ############################
 beat  88   48.01s  K.KK   -10.7 dB  #############################
 beat  92   50.19s  KK.K   -10.4 dB  #############################
 beat  96   52.38s  KK.K   -10.9 dB  #############################
 beat 100   54.56s  KKKK   -11.3 dB  ############################
 beat 104   56.74s  K.KK   -18.2 dB  #####################
 beat 108   58.92s  KK..   -18.0 dB  ######################
 beat 112   61.11s  ....   -21.3 dB  ##################
```

Đọc bảng: bar 1–8 yên (không kick hoặc kick nhẹ), bar 9–16 năng lượng tăng dần,
**bar 17 (beat 64, 34.92 s) nhảy +4.4 dB** và giữ tới bar 26, bar 27–30 fade.

> Delta fit: **BPM 109.98 so với 110.0 thật = 0.02 BPM = 0.018 %** (dưới 1 bước
> search 0.02 BPM của tool) — theo dõi theo yêu cầu "báo nếu lệch > 0.2 BPM".
> BEAT0 fit 0.004 s = 1/3 frame envelope; beat 0 thật = 0.000 s.

## 4. SFX — số đo thật (peak ≤ −6 dBFS)

| id | duration | sample rate | ch | bitrate | sample peak | true peak |
|---|---|---|---|---|---|---|
| scratch | 0.700 s | 44100 | 2 | 320k | −7.37 dBFS | −6.6 dBFS |
| punch | 0.600 s | 44100 | 2 | 320k | −7.16 dBFS | −6.2 dBFS |
| boom | 1.800 s | 44100 | 2 | 320k | −7.11 dBFS | −6.9 dBFS |
| page | 0.600 s | 44100 | 2 | 320k | −7.11 dBFS | −7.1 dBFS |
| glitch | 1.000 s | 44100 | 2 | 320k | −7.12 dBFS | −7.1 dBFS |
| swing | 0.800 s | 44100 | 2 | 320k | −7.13 dBFS | −7.1 dBFS |
| shimmer | 1.400 s | 44100 | 2 | 320k | −7.18 dBFS | −7.1 dBFS |
| pop | 0.500 s | 44100 | 2 | 320k | −7.19 dBFS | −7.1 dBFS |
| stamp | 0.500 s | 44100 | 2 | 320k | −7.21 dBFS | −7.2 dBFS |

## 5. Chạy lại / tái tạo

```bash
cd "agentvid-kits-2026-10/audio-cc0"
$HOME/.agentvid/py/bin/python3 make-music.py              # music + 9 SFX (~10 s)
$HOME/.agentvid/py/bin/python3 make-music.py --only music # chỉ music
$HOME/.agentvid/py/bin/python3 make-music.py --only sfx   # chỉ 9 SFX
$HOME/.agentvid/py/bin/python3 make-music.py --bars 40    # bản 40 bars / 87.27 s (không giao)
```

Python dùng: `$HOME/.agentvid/py/bin/python3` (Python 3.12, numpy 2.x, scipy 1.x).
FFmpeg/ffprobe 9.0.2 (libmp3lame) từ PATH.

Deterministic: mọi random draw đi qua `numpy.random.default_rng(seed cố định)`
(`MUSIC_SEED = 20261022`, `SFX_SEED = 777001`). Render lại lần 2 cho ra **đúng
cùng sha256** (đã kiểm):

```
694db5077cb6a5e166339e2ae5a1ce073404d0c1fcb2ff646a6432c35821ed69  music/bgm-raw.mp3
266b1e2edcf2ae9fb4769eee9cec859d6b1662ee7bea2ee0e98ab1d9b93d7bd9  sfx/scratch.mp3
f3ae168194308fe1b94e30938c1dded06b066116e8fa551c1abd81014db32f53  sfx/punch.mp3
21db25dff14f855b8108ec73a557f2602040d6d0e0295bf1b892d61e254bdd19  sfx/boom.mp3
a09c9c091cf66bd1037a7987fd88fd12e5ddafaf7ac8b38b16f2d3704c84b995  sfx/page.mp3
adbab18d32290ed8627811294b0144e0f37feeb50e03d5a42800c999732ecb07  sfx/glitch.mp3
7bde705780441ad89d3adb24de64baec5debcf2c3d8f1d743055bad0430b834b  sfx/swing.mp3
c829015ec9ef99b8eba57190febcab5cd639b6f15c06cff444b224a5646ff1f1  sfx/shimmer.mp3
f33e8565ddb683aea88c736cc90d825afbf91c3ef55a555574445cee166ad7bf  sfx/pop.mp3
a86907216030235fe2644226b97651a276c8a55f1b1a93afb04fbbed7f1ba364  sfx/stamp.mp3
```

## 6. Ghi chú spec

- Spec gốc gợi ý bars 1–8 / 9–16 / 17–32 / 33–40 = **40 bars = 87.27 s**, mâu
  thuẫn với yêu cầu thời lượng **60–66 s**. Bản giao ưu tiên đúng 60–66 s nên
  rút còn **30 bars**: intro 8, build 8, drop 10 (17–26), outro 4 (27–30).
  Drop vẫn đúng **bar 17 = 34.909 s** theo công thức spec.
- Generator có `--bars 40` → 87.27 s nếu sau này cần bản dài (không giao mặc định).
- Peak headroom: sample peak −7.2 dBFS / true peak −6.1 dBFS (yêu cầu ≤ −6 dBFS);
  không clip, không giới hạn reverb (send reverb ~0.22, highpass 320 Hz trên send
  để low-end không bị mud).
- Mono-compatible: panning equal-power, pad/arp width decorrelated nhưng
  correlation +0.932, fold-down không triệt tiêu.
