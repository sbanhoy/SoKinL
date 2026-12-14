# Task: music-lib T0 — thư viện nhạc CC0 + manifest + pick script

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T15:50+07:00
write_scope=music-lib/moods/**
write_scope=music-lib/gen-moods.py
write_scope=music-lib/manifest.json
write_scope=music-lib/MUSIC-LICENSE.md
write_scope=tools/music-pick.sh
write_scope=MUSIC-SOURCES.md
qc=test -s music-lib/manifest.json
qc=music-lib/venv/bin/python -c "import json;m=json.load(open('music-lib/manifest.json'));t=m['tracks'];assert len(t)>=5,len(t);assert all(k in t[0] for k in ('id','file','mood','bpm','license','sha256','duration_sec'))"
qc=test -s tools/music-pick.sh
qc=bash tools/music-pick.sh tech-hype 12 /tmp/qc-t0-pick.mp3
qc=music-lib/venv/bin/python -c "import subprocess;d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','/tmp/qc-t0-pick.mp3']));assert 11.4<=d<=12.6,d"
qc=ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate,channels -of csv=p=0 /tmp/qc-t0-pick.mp3 | grep -q '^44100,2$'
qc=test -s MUSIC-SOURCES.md
-->

## Mục tiêu
Dựng **tầng nhạc nền T0** của xưởng content: 4 "mood pack" nhạc tự sinh CC0 (dựa trên generator
`agentvid-kits-2026-10/audio-cc0/make-music.py`) + `manifest.json` tra cứu được + `tools/music-pick.sh`
lấy nhạc đúng mood/duration + `MUSIC-SOURCES.md` chốt nguồn & luật license.
Không dùng dịch vụ AI nào, không sample bên thứ ba, không tốn tiền.

## Input
- `agentvid-kits-2026-10/audio-cc0/make-music.py` (1270 dòng, numpy/scipy, deterministic, CC0) — **nguồn chính**.
- `agentvid-kits-2026-10/audio-cc0/MUSIC-LICENSE.md` + `music/bgm-raw.mp3` (65.45s) — tham chiếu.
- Interpreter đã cài sẵn numpy 2.5.4 + scipy 1.18.1: `music-lib/venv/bin/python` (Python 3.12).

## Việc phải làm
1. `music-lib/gen-moods.py`: viết generator mới **dựa trên** make-music.py (tái dùng ý tưởng synth:
   oscillator additive, noise shaping, filter, reverb, bus processing), sinh 4 mood, mỗi mood 1 file
   45–60s, 44.1kHz stereo, mp3 320kbps CBR qua ffmpeg:
   - `tech-hype` — 120–128 BPM, synth pulse + sub bass, năng lượng cao (tech-brief, explainer)
   - `comic-hype` — 140–150 BPM, brass stab + percussion vui, hơi lầy (comic-hype)
   - `farm-acoustic` — 88–96 BPM, pluck/guitar giả lập + shaker, ấm (farm-market, product-promo)
   - `explainer-ambient` — 70–80 BPM, pad + arp nhẹ, không lấn giọng (explainer, big-canvas)
   Mỗi mood có **seed cố định** riêng; chạy lại phải ra cùng file (ghi seed vào manifest).
2. `music-lib/moods/<mood>.mp3` — 4 file ở trên. Không đụng vào `agentvid-kits-2026-10/**` (tầng đóng băng).
3. `music-lib/manifest.json` — object `{"tracks":[...]}`, mỗi track:
   `id, file, mood, bpm, key, duration_sec, sample_rate, channels, license ("CC0-1.0"), generator, seed, sha256, generated_at`.
   Gồm 4 track mới + track cũ `../agentvid-kits-2026-10/audio-cc0/music/bgm-raw.mp3` (đường dẫn tương đối từ music-lib/).
4. `tools/music-pick.sh <mood> <seconds> <out.mp3>` — tra manifest, chọn track đúng mood (deterministic:
   nếu nhiều track cùng mood thì chọn theo `sha256` của `"<mood>:<seconds>"`), loop/cắt đúng `<seconds>`
   (sai số ±0.2s), fade in 0.3s + fade out 0.6s, chuẩn hoá peak -1.5 dBFS, xuất mp3 44.1k stereo 320k.
   Mood không tồn tại → exit 2 + in danh sách mood hợp lệ. Script phải chạy được từ **mọi cwd** (tự resolve path theo `BASH_SOURCE`).
5. `music-lib/MUSIC-LICENSE.md` — khai báo CC0 1.0, liệt kê generator + seed, "không dùng sample/AI service bên ngoài".
6. `MUSIC-SOURCES.md` (root) — bảng so sánh 3 nguồn + luật dùng. **Chỉ dùng đúng fact sau, không thêm số liệu tự nghĩ**:
   - **Suno AI**: API chính thức có ở `platform.suno.com` nhưng **đóng** — chỉ đăng nhập cho account đã cấp,
     không docs/pricing/self-serve; từ 7/2026 chỉ mở cho nhóm đối tác chọn lọc. Mọi "Suno API" bán ra
     (sunoapi.org, sunor.cc, ttapi, bản open-source gcui-art) là bên thứ ba dùng cookie → vi phạm ToS, license thương mại không đảm bảo.
   - **Giới hạn tải Suno** từ 2026-09-03: Pro 20 bài/tháng, Premier 60 bài/tháng (export từ Suno Studio của Premier không giới hạn).
   - **Pháp lý Suno**: đã settle + license với WMG, BMG, Believe; **UMG + Sony vẫn đang kiện** (đơn thứ 2, 9/2026, nhắm cả model v6).
   - **ACE-Step**: Apache-2.0, chạy local, checkpoint ~8.3GB, macOS cần `--bf16 false`; M2 Max ≈ 26s cho 1 phút nhạc (27 steps) → M4 16GB chậm hơn.
   - **CC0 local synth**: 0đ, deterministic, không AI, không sample bên thứ ba, không giới hạn số bài.
   - Luật mix của xưởng: nhạc thấp hơn giọng **12–18 dB**, ghi license vào `content-kit/` của từng project,
     không dùng nhạc AI đang tranh chấp cho video thương mại/khách hàng.

## Acceptance (đo được)
- [ ] `music-lib/moods/` có 4 mp3, mỗi file 45–60s, 44100Hz, 2 kênh, ≤ 4MB.
- [ ] `music-lib/manifest.json` ≥ 5 track, đủ field ở trên, `sha256` khớp file thật.
- [ ] `tools/music-pick.sh` chạy đúng hợp đồng ở mục 4 (test bằng `tech-hype 12`).
- [ ] `MUSIC-SOURCES.md` + `music-lib/MUSIC-LICENSE.md` có, đúng fact ở mục 6.
- [ ] Tất cả `qc=` pass.
- [ ] Không ghi ngoài `write_scope`; **không xoá/không sửa `music-lib/venv/**`**.
- [ ] Báo cáo: JSON đúng schema `.agents/result.schema.json`.

## Ràng buộc
- Không `pip install` gì thêm (chỉ numpy/scipy/ffmpeg có sẵn). Không gọi mạng.
- Không dùng Suno/ACE-Step/Udio/ElevenLabs — task này thuần synth local.
- Không sửa `agentvid-kits-2026-10/**`, `AGENTS.md`, `.agents/**`.
- Ngân sách: `timeout_min=45`. Nếu file quá nặng (>4MB/60s) thì giảm bitrate hoặc cắt ngắn, không vượt.

## Gợi ý kỹ thuật (worker được tự do hơn)
- Tách make-music.py thành hàm `render_mood(mood, seed, seconds) -> np.ndarray`; dùng chung bus/master chain.
- Viết wav tạm vào `/tmp` rồi `ffmpeg -y -i tmp.wav -codec:a libmp3lame -b:a 320k -ar 44100 -ac 2 out.mp3`.
- Peak -1.5 dBFS: chia theo max abs sau khi fade.
- Kiểm tra BPM thật bằng cách đếm onset/beat grid trong code (đừng chỉ khai báo) — nếu lệch >2 BPM thì chỉnh tempo.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); rủi ro; việc tiếp theo.
