# CONTRACTS — pipeline "human-evolution-10min"

Đây là hợp đồng kỹ thuật giữa các worker. **Không sửa file ngoài write_scope của mình.** Mọi con số dưới đây đã
được Lead smoke-test trên máy này (M4, 16 GB, macOS).

## 0. Môi trường (đã verify)
| Thứ | Đường dẫn / lệnh | Ghi chú |
|---|---|---|
| Node | `/opt/homebrew/bin/node` (v≥20), `npx` | Remotion 4.0.538 |
| Remotion node_modules dùng chung | `shinhan-mylife-9x16/node_modules` (1 GB) | Trong project mới: `ln -s ../../shinhan-mylife-9x16/node_modules node_modules` **hoặc** copy; verify `npx remotion --version` |
| ffmpeg/ffprobe | `/opt/homebrew/bin/ffmpeg` (9.0.2) | có loudnorm, adelay, amix, xfade |
| Python nặng (numpy/scipy) | `~/.agentvid/py/bin/python3` | dùng cho synth nhạc/SFX. **KHÔNG** dùng python3 hệ thống (không có numpy) |
| Python TTS/ASR | `~/.agentvid/vieneu-env/bin/python` | có `vieneu` + `faster_whisper` + soundfile/librosa; model whisper small+medium ở `~/.agentvid/models/whisper` (env `AGENTVID_HOME=~/.agentvid`) |
| VieNeu TTS API | `from vieneu import Vieneu; t=Vieneu(); t.save(t.infer(text, voice="Thiền Tâm Đức"), "out.wav")` | model load ~7 s; ~3,1 âm tiết/s; preset voices: xem `~/.claude/skills/agentvid-motion-tech-brief-9x16/scripts/lib/vieneu-voices.json`. Giọng narrator chốt: **"Thiền Tâm Đức"** (nam, kể chuyện, Bắc). |
| Align word timing | `~/.agentvid/vieneu-env/bin/python ~/.claude/skills/agentvid-motion-tech-brief-9x16/scripts/transcribe-words-local.py clip.wav --language vi --out words.json --prompt-file script.txt --model medium` | nhận ~130/130 từ đúng; ~1,8× realtime (560 s audio ≈ 17 phút). `--model small` nhanh hơn nhưng sai nhiều. |
| Ảnh Commons | `https://commons.wikimedia.org/w/api.php` + `https://vi.wikipedia.org/api/rest_v1/page/summary/...` | cần `User-Agent` rõ ràng: `SoKinL-AI-Doc/1.0 (contact: long@sokinl.ai)`; tải thumbnail `.../thumb/.../1280px-....jpg` |
| Brand | `sokinl-brand/assets/{logo-dark-bg.png,logo-mark.png,watermark.png}` | logo 1200×307, mark 449×384, watermark 192×192 |
| Fonts có tiếng Việt | `agentvid-kits-2026-10/staging/smoke-product-promo-9x16/assets/fonts/` (Playfair Display, Be Vietnam Pro, Cormorant Garamond, Oswald, JetBrains Mono) | copy vào `public/fonts/`; load bằng `@remotion/fonts` (`loadFont({family,url:staticFile(...)})`) |

Smoke đã pass: `npx remotion still src/index.jsx Main /tmp/x.jpg --frame=10` trong project có node_modules → 4,3 s.
VieNeu synth 130 âm tiết = 42,2 s audio (13,3 s máy). Whisper medium: 42 s audio = 22,9 s máy.

## 1. Ownership (write_scope, tuyệt đối không lấn)
| Worker | Được ghi |
|---|---|
| Lead | `brief.md`, `CONTRACTS.md`, `CONTENT-SPEC.md`, `out/`, `README.md` |
| content-writer | `facts.md`, `content-review.md`, `data/script.json`, `data/shotlist.json`, `scripts/content/**` |
| media-scout | `scripts/fetch-wikimedia.mjs`, `public/images/**`, `data/assets.json`, `CREDITS.md`, `.agents/reports/LONGFORM-REPO-TEST.md`, `src/vendor/**` |
| audio-dev | `scripts/audio/**`, `assets/audio/**`, `data/audio-*.json`, `data/captions.json`, `data/timeline.json` |
| render-dev | `package.json`, `src/**` (trừ `src/vendor/`), `public/brand/**`, `public/fonts/**`, `public/fx/**`, `scripts/render/**`, `render/**` |

Ai cũng được đọc mọi file. Khi cần đổi contract: nhắn Lead, **không tự đổi file người khác**.

## 2. Định dạng dữ liệu (nguồn sự thật duy nhất)

### 2.1 `data/script.json` (content-writer viết, Lead duyệt G1)
```json
{
  "meta": {"title": "TỪ VƯỢN ĐẾN NGƯỜI", "subtitle": "Bảy triệu năm tiến hoá", "language": "vi",
           "fps": 30, "width": 1920, "height": 1080, "targetSeconds": 600},
  "voice": {"engine": "vieneu", "name": "Thiền Tâm Đức"},
  "pronounce": {"Neanderthal": "Nê-an-đơ-tan", "sapiens": "sa-pi-en"},
  "chapters": [
    {
      "id": "intro", "kind": "intro", "number": 0, "title": "Lời mở", "era": "7 triệu năm trước",
      "location": "Chad · Trung Phi",
      "narration": "…lời đọc liền mạch, KHÔNG markdown…",
      "shots": [
        {"id": "intro-s01", "kind": "kenburns", "imageQuery": "Sahelanthropus tchadensis skull",
         "camera": "push-in", "focus": [0.5, 0.45], "durationSec": 6,
         "anchor": "Bảy triệu năm trước", "caption": "…(tuỳ chọn)"}
      ]
    }
  ]
}
```
- `kind` chương: `intro` | `title` | `chapter` | `outro` | `credits`.
- `kind` shot: `kenburns` | `map` | `compare` | `timeline` | `collage` | `quote` | `card`.
- **`anchor`**: 4–8 từ đầu của đoạn lời thuộc shot đó, **đúng nguyên văn** (dùng để sync cut theo lời). Duy nhất trong chương.
- `chapter` phải có `number` 1..7, `title`, `era`, `location`.
- Segment `title`/`credits`: `narration` = `""`, vẫn có shots (montage ảnh cổ / nền chữ).
- Mọi con số trong `narration` viết bằng chữ (TTS-safe): "bảy triệu năm", "ba phẩy hai triệu năm", "một nghìn không trăm năm mươi độ".
  Không viết tắt, không ký hiệu %, không ngoặc đơn giải thích.
- Không dùng tên khoa học Latin trong `narration` (để TTS đọc đúng); tên khoa học đưa vào `caption`/overlay.

### 2.2 `data/shotlist.json` (content-writer, flatten từ script.json)
```json
{"shots":[{"shotId":"ch1-s03","chapter":"ch1","index":2,"kind":"kenburns","imageQuery":"…","anchor":"…","durationSec":6}]}
```

### 2.3 `data/assets.json` (media-scout)
```json
{"generatedAt":"ISO","shots":[{"shotId":"ch1-s03","status":"ok|fallback|missing",
  "file":"public/images/ch1-s03.jpg","commonsTitle":"File:….jpg","width":1600,"height":1200,
  "license":"CC BY-SA 4.0|PD|CC0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0",
  "artist":"…","sourcePage":"https://commons.wikimedia.org/wiki/File:…","query":"…"}]}
```
Chỉ chấp nhận license: PD, CC0, CC BY (mọi version), CC BY-SA (mọi version). Từ chối NC/ND/Fair use.
Thiếu ảnh → `status:"missing"` + render-dev tự chuyển shot đó thành `card` (nền tối + chữ).

### 2.4 `data/timeline.json` (audio-dev) — **frame-accurate, tổng 18000 frame**
```json
{"fps":30,"width":1920,"height":1080,"totalSeconds":600,"totalFrames":18000,
 "segments":[
   {"id":"intro","kind":"intro","startFrame":0,"durationFrames":390,"audioFile":"assets/audio/voice/intro.wav",
    "audioStartSec":0.0,"audioDurationSec":11.2,"cardFrames":0,"leadFrames":30,"tailFrames":18}
 ],
 "music":{"file":"assets/audio/music/bgm.wav","fadeInSec":3,"fadeOutSec":5},
 "sfx":[{"file":"assets/audio/sfx/whoosh.wav","atSec":34.2,"gainDb":-7}]}
```
Quy tắc dựng thời lượng (audio-dev tính và ghi vào `timeline.json`):
- `chapter` segment = card (42 frame = 1,4 s, chữ chapter card, chưa có lời) + lời + tail (18–30 frame).
- `intro`: lead 30 frame + lời + tail 18.
- `title`/`credits`: không lời, thời lượng nhận phần dư để tổng = 600,0 s.
- Tổng `durationFrames` **bắt buộc** = 18000 (Lead sẽ verify `jq`).
- `audioStartSec` = vị trí bắt đầu file voice của segment trong tổng take (chỉ để trace; file cắt riêng).

### 2.5 `data/captions.json` (audio-dev) — karaoke
```json
{"words":[{"w":"Bảy","s":0.42,"e":0.61,"seg":"intro"}],
 "lines":[{"s":0.4,"e":3.2,"seg":"intro","text":"Bảy triệu năm trước, ở một vùng đất","words":[{"w":"Bảy","s":0.42,"e":0.61}]}]}
```
- `s`,`e` = giây **tuyệt đối trên timeline video** (0 → 600), đã cộng offset segment + card.
- Từ lowercase giữ nguyên dấu; bỏ dấu câu khỏi `w` (giữ ở `text` của line). Line ≤ 44 ký tự, ≤ 2 dòng.
- Word timing không chồng lấn, tăng dần; chương cuối ≤ 600.

## 3. Audio (audio-dev)
1. `assets/audio/voice/take.wav`: **1 take duy nhất** toàn bộ narration (intro+7 chương+outro, nối bằng dấu xuống dòng),
   48 kHz mono PCM. Áp `pronounce` trước khi đọc; text dùng dấu câu để ngắt hơi.
2. Align cả take bằng whisper medium → `data/audio-align.json` (`[{"t","s","e"}]`).
3. Cắt take thành từng segment tại khoảng lặng giữa chương (dò silence bằng ffmpeg), ghi `assets/audio/voice/<id>.wav`,
   cắt **giữ nguyên** âm thanh (không fade trong file voice).
4. Trộn: `assets/audio/mix/master.wav` 48 kHz stereo, dài **đúng 600,000 s**: voice theo timeline, music bed
   (duck thủ công bằng volume automation hoặc sidechain trong ffmpeg), SFX ở chapter card + transition.
   Loudness đích −16 LUFS ±1, TP ≤ −1.5 dB, không clip. Xuất kèm `out/loudness.txt`.
5. Nhạc: `scripts/audio/make-music.py` (numpy/scipy, CC0) → `assets/audio/music/bgm.wav` ≥ 610 s, 48 kHz stereo.
   Cấu trúc gợi ý: intro drone → pad 4 hợp âm (Dm–Bb–F–C, ~62 BPM) → lớp piano thưa → heartbeat nhẹ ở ch3–ch5 →
   swell trước outro → fade. Deterministic (seed cố định).
6. SFX tự soạn: `whoosh.wav` (0.8 s), `boom.wav` (1.8 s), `riser.wav` (2.5 s), `page.wav` (0.6 s), `tick.wav` (0.2 s),
   `heartbeat.wav` (1.2 s), `shimmer.wav` (1.5 s).
7. QC bắt buộc (script `scripts/audio/verify-audio.mjs`): duration = 600.0 ± 0.1 s; −16 ±1 LUFS; TP ≤ −1.5;
   mọi segment có audio; `words` count khớp tổng từ script (sai ≤ 2%).

## 4. Render (render-dev)
- Composition `Longform` 1920×1080 @30 fps, duration từ `timeline.json` = 18000.
- `src/index.jsx` (hoặc tsx) + `src/Root.jsx`; đọc `public/data/*.json` (copy hoặc symlink `data/` vào `public/data/`
  lúc render — render script tự copy).
- Thứ tự lớp chuẩn: base image → grade overlay → grain → vignette → overlays (era/location/source/watermark)
  → chapter card (segment chương) → karaoke subtitle (trên cùng, trừ credits).
- Karaoke: đọc `captions.json`; active word đổi màu #FFC21A + scale 1.02; chuyển line mềm; KHÔNG bounce.
- Chapter card: 42 frame đầu của mỗi chương; title segment: montage + title;
  credits segment: nền tối + logo SoKinL AI + credit ngắn + "Nguồn: Wikimedia Commons / Wikipedia".
- Ảnh `status:"missing"` → render scene `card` fallback (không crash).
- Render từng segment bằng `scripts/render/render-segment.mjs --id ch1` → `render/raw/<id>.mp4` (h264 crf 18,
  yuv420p, no audio). Script `scripts/render/render-all.mjs` render tuần tự tất cả segment, log ra `render/render.log`.
  **Không chạy 2 process Remotion cùng lúc.**
- `scripts/render/verify-render.mjs`: mỗi segment ffprobe đúng w/h/fps/thời lượng ±1 frame; ghép list concat; xuất
  `out/master-video.mp4` (video-only) + 6 still kiểm tra (`out/stills/`).
- Lead lo bước mux audio và QC cuối.

## 5. QC gates (Lead chạy)
- G0: smoke TTS + whisper + remotion still (đã pass một phần).
- G1: `content-review.md` đạt: 0 cliché, 0 banned phrase, syllable/frame khớp, mọi fact có URL, anchor hợp lệ.
- G2: 20 s demo có ảnh thật + karaoke + logo + grade đúng brief; 6 still đạt.
- G3: `out/master-16x9.mp4` 600 s, 1080p30, −16 LUFS, TP ≤ −1.5; karaoke sync ±120 ms trên 6 điểm kiểm;
  không frame đen > 0.2 s ngoài chủ ý; credits license đầy đủ.

## 6. Báo cáo
Mỗi worker ghi kết quả vào file riêng của mình + nhắn Lead **≤ 10 dòng**: file đã tạo, lệnh verify, số đo,
blocker. Không paste log dài.

## 2.6 Bổ sung: shot đặc biệt (`sceneData`) + slot ảnh
- `compare` shot: `"sceneData": {"left": {"imageQuery": "...", "label": "...", "sub": "..."}, "right": {...}}` — 2 slot ảnh `left`/`right`.
- `map` shot: `"sceneData": {"title": "...", "routes": [{"from": "Đông Phi", "to": "Dmanisi, Georgia", "year": "1,8 triệu năm trước"}]}`.
  Render có gazetteer sẵn các địa danh: Đông Phi, Ethiopia, Chad, Nam Phi, Dmanisi/Georgia, Tây Á, Đông Á, Trung Đông,
  châu Âu, Australia, Beringia, châu Mỹ, châu Đại Dương. Không cần toạ độ.
- `timeline` shot: `"sceneData": {"title": "...", "markers": [{"label": "...", "year": "..."}]}` — 5–7 mốc.
- `card` shot: `cardTitle`, `cardSub` (≤ 40 ký tự mỗi dòng).
- `caption` (mọi shot, tuỳ chọn): chữ overlay 1–2 dòng (tên khoa học/niên đại) — render đặt trên subtitle, dưới era label.
- `assets.json` trở thành mảng `files` khi shot có nhiều slot:
```json
{"shotId":"ch1-s09","status":"ok","files":[
  {"slot":"left","file":"public/images/ch1-s09-left.jpg","commonsTitle":"File:…","license":"CC BY-SA 4.0",
   "licenseUrl":"…","artist":"…","sourcePage":"…","width":1600,"height":1200},
  {"slot":"right", "…":"…"}]}
```
Shot 1 slot vẫn dùng dạng cũ (`file`, `commonsTitle`, …) để tương thích.
