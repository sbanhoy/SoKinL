# Comic hype 9:16 — "9 KHO NHẠC & SFX MIỄN PHÍ"

Video dọc 9:16 (1080×1920, 30 fps) phong cách comic hype cho cộng đồng người làm video ngắn:
9 nguồn nhạc nền & SFX **miễn phí** (5 kho nhạc + 4 kho SFX) — kèm nhắc đúng điều kiện giấy phép.

- **Skill dựng:** `~/.claude/skills/agentvid-motion-comic-hype-9x16` v1.3.0 (AgentVid motion kit)
- **Builder:** `comic-builder` · **Reviewer độc lập (gate A/B/C):** `gate-reviewer`
- **Ngày:** 2026-10-22 · **Voice:** VieNeu local `Thanh Bình` (tiếng Việt, Bắc), tempo 1.0, **1 take**
- **Nhạc + SFX:** bộ **CC0 tự soạn 100%** của `audio-smith` (`agentvid-kits-2026-10/audio-cc0/`) — xem `MUSIC-LICENSE.md`

## 1. File giao (`out/`)

| File | Nội dung |
|---|---|
| `master-9x16.mp4` | Master 1080×1920 30 fps, H.264 + AAC 48 kHz stereo, −14.2 LUFS, true peak −1.3 dBFS · **sha256 `b196bd10…37e61`** (file reviewer stamp gate C) |
| `master-9x16-social.mp4` | Bản upload: H.264 6.05 Mbps + AAC 268 kbps, faststart, 32.8 MB · sha256 `b09a637c…91c24` |
| `poster.jpg` | Frame cover 3.2 s (1080×1920, extract từ master đã stamp) |
| `captions.srt` | 29 caption cues sinh từ `data/timeline.json` (đúng chunk karaoke trên hình, clamp ≥ 0, monotonic non-overlap) |
| `qc-report.txt` | ffprobe + EBU R128 + blackdetect + render-report + gate A/B/C + mix balance (số đo thật) |
| `README.md`, `brief.md`, `shotlist.md` | Bản giao kèm (README này, brief 1 trang, shotlist 1 trang) |

Project root: `brief.md` (1 trang), `shotlist.md` (1 trang), `data/facts.md` (trace mọi claim), `MUSIC-LICENSE.md`.

## 2. Số đo thật (xem `out/qc-report.txt`)

| Hạng mục | Target | Đo được |
|---|---|---|
| Resolution / fps | 1080×1920, 30 fps | **1080×1920**, **30/1**, yuv420p, 1244 frame |
| Duration | 35–45 s | **41.500 s** container (1244 frame @30fps = 41.467 s) |
| Video codec | H.264 yuv420p | H.264 33.6 Mbps (master) / 6.05 Mbps (social) |
| Audio | AAC 48 kHz stereo | **AAC 48 000 Hz, 2 ch, 268 kbps** |
| Loudness (EBU R128) | −14 LUFS ±1 | **−14.2 LUFS** (LRA 4.2 LU) |
| True peak | ≤ −1 dBTP | **−1.3 dBFS** |
| Black frames | 0 | **0 interval** (blackdetect d=0.1) |
| Music vs voice (busy 24–34 s) | 4–6 dB under | **4.9 dB under** (measure-mix-balance, stems) |


## 3. Cấu trúc video (7 scene)

| # | Scene | Nội dung | Thời gian |
|---|---|---|---|
| 1 | `s01-cover` | Cover comic "9 KHO NHẠC" + "SFX cho video ngắn!" | 0.00 – 3.82 s |
| 2 | `s02-stats` | 9 nguồn = 5 kho nhạc + 4 kho SFX | 3.82 – 8.18 s |
| 3 | `s03-music` | Siêu năng lực #01 — list 5 kho nhạc (Pixabay, YouTube Audio Library, Mixkit, Jamendo, Bensound) | 8.18 – 16.36 s |
| 4 | `s04-sfx` | Siêu năng lực #02 — list 4 kho SFX (Mixkit SFX, BigSoundBank, 99Sounds, Freesound) | 16.36 – 24.00 s |
| 5 | `s05-statement` | **"HẾT MÒ!"** + "Đọc giấy phép từng bài trước khi xuất" — **đúng drop nhạc beat 44 = 24.00 s** | 24.00 – 27.27 s |
| 6 | `s06-check` | "GIẤY PHÉP" — stamp card: mỗi nơi một điều kiện / credit nếu cần / quảng cáo trả phí xem lại | 27.27 – 34.36 s |
| 7 | `s07-outro` | "LƯU LẠI ĐỂ DÙNG" + "Ebook tổng hợp ở bài viết của team" | 34.36 – 41.45 s |

Nhạc: intro bars 1–7 (0–15.27 s) → build bars 13–16 (15.27–24.00 s, có 1 beat im lặng ngay trước drop)
→ drop bars 17–23 (24.00–37.09 s) → outro bars 27–28 (37.09–41.45 s). SFX: 8 cue theo `data/cues.json`.

## 4. Lệnh chạy lại (từ project root)

```bash
export PATH="$HOME/.agentvid/py/bin:$PATH"     # python có numpy/scipy/Pillow (+ xem mục 5)

# (đã làm) tạo project
node ~/.claude/skills/agentvid-motion-comic-hype-9x16/scripts/new-project.mjs "$PWD" --language=vi --voice="Thanh Bình"

# 1. nội dung
python3 scripts/review-motion-script.py --project .            # gate A report
# 2. voice 1 take + align local
AGENTVID_WHISPER_MODEL=medium AGENTVID_ASR_PROMPT=0 node scripts/generate-voiceover.mjs
AGENTVID_WHISPER_MODEL=medium node scripts/align-voiceover.mjs
# 3. nhạc: copy pack CC0 → assets/audio/{music,sfx}/ rồi
node scripts/arrange-music.mjs && python3 scripts/verify-arrangement.py .
# 4. timeline + mix + stems
node scripts/build-timeline.mjs --dry                          # 0 warning, all anchors spoken
node scripts/build-timeline.mjs --stems
python3 scripts/measure-mix-balance.py . --body 24.0 34.0      # busy section
# 5. UI gate + snapshots
python3 scripts/review-ui.py --project . --capture             # 0 error / 0 warning
node scripts/snapshot-scenes.mjs                               # renders/contact-sheet.jpg
# 6. render (chỉ sau khi reviewer stamp A+B)
node scripts/render-and-verify.mjs --social --require-review
# 7. đóng gói
python3 scripts-local/gen-srt.py . && bash scripts-local/qc.sh renders/agentvid.mp4
```

## 5. Môi trường & 2 patch cục bộ (skill gốc KHÔNG sửa)

- Không có API key ElevenLabs/Gemini/Soniox: voice = **VieNeu local**, align = **faster-whisper local** (`medium`, CPU int8).
- **Patch 1 — `scripts/lib/recognise-words.mjs`:** faster-whisper với cả script làm `initial_prompt` bị hallucination
  trên take 36 s (chỉ nghe 43/120 từ, từ 22 s trở đi). Patch: take dài nhận dạng **không prompt** (120 từ, đúng),
  clip từng scene vẫn dùng prompt (giúp đúng tên riêng) → match 100/100/100/94/100/100/92 %.
  Biến môi trường `AGENTVID_ASR_PROMPT=0` tắt prompt cho mọi lần gọi.
- **Patch 2 — `scripts/review-ui.py`:** pin `npx --yes hyperframes@0.8.75` giống `render-and-verify.mjs`/`snapshot-scenes.mjs`.
  Bản `hyperframes` latest ghi snapshot vào `.hyperframes/artifacts/snapshots/<uuid>/` nên gate B không thấy frame.
- HyperFrames: các script tự gọi `npx --yes hyperframes@0.8.75` (Chrome cache sẵn) — **không đổi pin**.

## 6. Sự thật & license

- Mọi chữ trên hình/voice trace về `data/facts.md` ← `agentvid-kits-2026-10/FACTS-free-music-sfx.md`
  (bài tổng hợp của chủ dự án 2026-10-22; license kiểm tra lại 2026-10-22).
- "Miễn phí" đúng cho cả 9 nguồn (đều có phần dùng miễn phí) nhưng **không** nói "9/9 dùng thương mại tự do".
  Câu chốt trên hình + voice: **"Miễn phí — đọc giấy phép từng bài trước khi xuất."**
- Không claim "an toàn 100%", không xếp hạng, không bịa số/link/giá. Số trên hình: 9 / 5 / 4 (đúng facts).
- Không logo/nhân vật bên thứ ba; tên kho chỉ là chữ.
- Nhạc + 9 SFX: **CC0 1.0** tự soạn 100% bằng synthesis (numpy/scipy, generator deterministic
  `scripts-local/make-music.py`), không sample/loop/preset/AI music service → xem `MUSIC-LICENSE.md`.
- Font/art: asset đóng gói trong kit (OFL / art gốc AgentVid).

## 7. Review gate (độc lập, không tự duyệt)

| Gate | Nội dung | Kết quả |
|---|---|---|
| A — content | `python3 scripts/review-motion-script.py --project .` | **pass** · 0 error · 1 warning (policy "miễn phí" — reviewer reconcile: caveat giấy phép có ở scene 5+6, 9/9 có phần miễn phí theo facts, không claim "an toàn 100%"/xếp hạng) · 2026-10-22 16:56 |
| B — UI | `python3 scripts/review-ui.py --project . --capture` | **pass** · 0 error · 0 warning · 7 frame fresh + `review/ui-contact-sheet.jpg` · hyperframes lint/check pass · 2026-10-22 16:56 |
| C — render | reviewer probe + xem frame MP4 (hook/từng scene/outro) + caption/caption timing + audio | **pass** · receipt artifactSha khớp `b196bd10…`, inputsSha khớp dataSha B; ebur128 −14.2 LUFS / TP −1.3; audio corr 0.9984 với mix đã duyệt · 2026-10-22 17:01 |

`review-gate.py status` → **A: pass; B: pass; C: pass**; `require --purpose sale` → OK. Stamp do `gate-reviewer` chạy (reviewer ≠ builder).

Stamp do `gate-reviewer` chạy (`scripts/review-gate.py stamp`), không phải builder.

## 8. File dự án

```
comic-hype-free-music-sfx-9x16/
├── brief.md, shotlist.md, README.md, MUSIC-LICENSE.md
├── brand.json, index.html, theme.css, scenes.css, fonts.css
├── data/           script.json, storyboard.json, cues.json, facts.md, timeline-config.json,
│                   music-arrangement.json, vo-lines.json, timeline.json, theme.json, aspect.json, ...
├── assets/         fonts/, images/, brand/, audio/{music/bgm-raw.mp3, sfx/*.mp3, vo/, mix.m4a}
├── scripts/        kit scripts (2 patch cục bộ ghi ở mục 5)
├── scripts-local/  gen-srt.py, qc.sh, make-music.py (generator audio CC0)
├── renders/        agentvid.mp4, agentvid-social.mp4, contact-sheet.jpg
├── snapshots/      frame-00..06 ảnh từng scene
├── review/         content-review.md, ui-review.md, ui-contact-sheet.jpg, gates.json
└── out/            master-9x16.mp4, master-9x16-social.mp4, poster.jpg, captions.srt, qc-report.txt
```
