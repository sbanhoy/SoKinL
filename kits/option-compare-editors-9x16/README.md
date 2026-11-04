# Option compare 9:16 — "CapCut, Premiere, After Effects hay AI agent?"

Video dọc 9:16 (1080×1920, 30 fps) dạng **so sánh 4 lựa chọn**: 4 cách dựng video hay bị lẫn, mỗi cách một định
nghĩa + giới hạn, bảng chọn nhanh, rồi đáp án "chỉ khi..." cho option cuối (AI agent) và câu chốt về chọn theo việc.

- **Skill dựng:** `~/.claude/skills/agentvid-motion-option-compare-basic-9x16` v1.1.0 (Basic edition, look `crt-signal-hud`)
- **Builder:** `comic-builder` · **Reviewer độc lập (gate A/B/C):** `gate-reviewer` · **Ngày:** 2026-10-23
- **Voice:** VieNeu local `Hải Đăng` (tiếng Việt), tempo 1.0, **1 take** · caption karaoke
- **Audio:** **bed 116 BPM + 3 SFX bundled trong skill template** (`bgm-default-a.mp3`, `sfx-glitch/stamp/tick`) —
  **không** chạy `generate-sfx-and-music` (không cần API key/audio bên ngoài), `data/sfx.json` rỗng.

## 1. File giao (`out/`)

| File | Nội dung |
|---|---|
| `master-9x16.mp4` | Master 1080×1920 30 fps, H.264 + AAC 48 kHz stereo (sha khớp receipt gate C) |
| `master-9x16-social.mp4` | Bản upload: H.264 ≤ 6 Mbps + faststart (cùng nội dung) |
| `poster.jpg` | Frame stack hook **4.55 s** — cả 4 label đúng màu option + stamp "DỄ CHỌN NHẦM" (sau khi hiệu ứng shuffle màu settle) (1080×1920, extract từ master đã stamp) |
| `captions.srt` | Caption cue sinh từ `data/timeline.json` (đúng chunk karaoke, clamp ≥ 0) |
| `qc-report.txt` | ffprobe + EBU R128 + blackdetect + render-report + gate A/B/C + mix balance |
| `README.md`, `brief.md`, `shotlist.md` | Bản giao kèm |

Project root: `data/facts.md` (trace mọi claim + nguồn/ngày đọc 23/10/2026), `brief.md`, `shotlist.md`.

## 2. Số đo thật (xem `out/qc-report.txt`)

| Hạng mục | Target | Đo được |
|---|---|---|
| Resolution / fps | 1080×1920, 30 fps | **1080×1920**, **30/1**, yuv420p, 1506 frame |
| Duration | 40–56 s (aim 46–50) | **50.200 s** container (1506 frame @30fps; 97 beat @116 BPM) |
| Video codec | H.264 yuv420p | H.264 1.424 Mbps (master) / 1.017 Mbps (social) |
| Audio | AAC 48 kHz stereo | **AAC 48 000 Hz, 2 ch, 262 kbps** |
| Loudness (EBU R128) | −14 LUFS ±1 | **−14.1 LUFS** (LRA 2.1 LU) |
| True peak | ≤ −1 dBTP | **−2.3 dBFS** |
| Black frames | 0 (>0.2 s) | blackdetect d=0.1: 1 interval **0–0.1 s** (fade-in từ đen của theme, dưới ngưỡng) · d=0.2: **none** · render-report `blackFrames []` |
| Music vs voice (busy 27–46 s) | 4–6 dB under | **5.3 dB under** (measure-mix-balance, stems) |
| Last spoken word | ≤ 54 s | **46.17 s** |

## 3. Cấu trúc 9 scene (bỏ teaser)

| # | Scene | Type | Thời gian |
|---|---|---|---|
| 1 | `s01-stack` | stack — 4 tên + "4 CÁCH" + stamp "DỄ CHỌN NHẦM" | 0.00 – 4.66 s |
| 2 | `s02-capcut` | option 1 (smartphone) — ĐIỆN THOẠI / TEMPLATE CÓ SẴN / BẢN FREE CƠ BẢN | 4.66 – 9.83 s |
| 3 | `s03-premiere` | option 2 (laptop) — TIMELINE MẠNH / AUDIO, CHỈNH MÀU / THUÊ BAO ADOBE | 9.83 – 15.52 s |
| 4 | `s04-after` | option 3 (sliders-horizontal) — CHUYỂN ĐỘNG, VFX / KHÔNG PHẢI CẮT DỰNG / THUÊ BAO ADOBE | 15.52 – 20.69 s |
| 5 | `s05-ai` | option 4 (bot) — TỪ MÔ TẢ / VOICE + PHỤ ĐỀ / THEO TEMPLATE | 20.69 – 26.90 s |
| 6 | `s06-pick` | pick — bảng chọn nhanh, hàng AI AGENT "?" | 26.90 – 33.10 s |
| 7 | `s07-focus` | focus — AI agent card + kicker "CHỈ KHI CẦN HÀNG LOẠT" + 3 bullet | 33.10 – 39.31 s |
| 8 | `s08-rule` | rule — 3 dòng chốt (dòng cuối accent màu option 4) | 39.31 – 45.00 s |
| 9 | `s09-outro` | outro — wordmark AgentVid + "Lưu lại khi chọn công cụ." | 45.00 – 50.17 s |

Option n giữ đúng màu `--opt-n` (1 mint · 2 blue · 3 magenta · 4 tangerine) ở mọi scene; glitch cut mỗi scene;
SFX: `sfx-stamp` từ "nhầm", `sfx-tick` ở 4 option scene, `sfx-glitch` mỗi cut.

## 4. Lệnh chạy lại (từ project root)

```bash
export PATH="$HOME/.agentvid/py/bin:$PATH"      # python có numpy/scipy/Pillow

# (đã làm) tạo project
node ~/.claude/skills/agentvid-motion-option-compare-basic-9x16/scripts/new-project.mjs "$PWD" --language=vi

# 1. nội dung
python3 scripts/review-motion-script.py --project .            # gate A report
# 2. voice 1 take + align local (patch project-local ở mục 5)
AGENTVID_WHISPER_MODEL=medium AGENTVID_ASR_PROMPT=0 node scripts/generate-voiceover.mjs
AGENTVID_WHISPER_MODEL=medium node scripts/align-voiceover.mjs --force
# 3. nhạc bundled: 1 segment copy nguyên groove + verify
node scripts/arrange-music.mjs && python3 scripts/verify-arrangement.py .
# 4. timeline + mix + stems
node scripts/build-timeline.mjs --dry                          # 0 warning, all anchors spoken
node scripts/build-timeline.mjs --stems
python3 scripts/measure-mix-balance.py . --body 27.0 46.0      # busy section
# 5. UI gate + snapshots
rm -rf snapshots && python3 scripts/review-ui.py --project . --capture   # 0 error / 0 warning
node scripts/snapshot-scenes.mjs --at=0.93                     # renders/contact-sheet.jpg
# 6. render (chỉ sau khi reviewer stamp A+B)
node scripts/render-and-verify.mjs --social --require-review
# 7. đóng gói
bash scripts-local/package.sh
```

## 5. Môi trường & 2 patch cục bộ (skill gốc KHÔNG sửa)

- Không có API key: voice = **VieNeu local**, align = **faster-whisper local** (`medium`, CPU int8).
- **Patch 1 — `scripts/lib/recognise-words.mjs`:** take dài nhận dạng **không `initial_prompt`** (prompt làm model
  hallucination/misspell trên take dài), clip từng scene vẫn dùng prompt — nhờ vậy 9 tên tiếng Anh
  (CapCut/Premiere/After Effects/AI agent) khớp 100% cả 9 scene. Env `AGENTVID_ASR_PROMPT=0` tắt prompt cho mọi lần gọi.
- **Patch 2 — `scripts/review-ui.py`:** pin `npx --yes hyperframes@0.8.75` giống `render-and-verify.mjs`/`snapshot-scenes.mjs`.
  Bản `hyperframes` latest ghi snapshot vào `.hyperframes/artifacts/snapshots/<uuid>/` nên gate B không thấy frame.
- HyperFrames: các script tự gọi `npx --yes hyperframes@0.8.75` — **không đổi pin**.

## 6. Sự thật & license

- Mọi chữ trên hình/voice trace về `data/facts.md` ← `agentvid-kits-2026-10/FACTS-option-compare-editors.md`
  (license/tính năng/giá kiểm từ trang chính thức **23/10/2026**: capcut.com/pricing, adobe.com Premiere/After Effects/
  Creative Cloud + tài liệu skill AgentVid + demo receipts 2026-10-22).
- 4 option đúng thứ tự; option 4 (AI agent) là "chỉ khi..." — kicker + 3 bullet điều kiện.
- Chỉ chữ tên (video nói về các công cụ này); **không logo CapCut/Adobe**, **không giá cụ thể trên hình** (giá
  niêm yết chỉ ở facts.md), không nói "CapCut miễn phí hoàn toàn", không nói AI agent "thay thế editor".
- Không absolute ("tốt nhất/nhanh nhất/số 1/an toàn 100%/luôn luôn/không bao giờ"), không bịa quote.
- Rule card là **rule of thumb tự viết** (không quote, không `source` label).
- Font/icon: asset đóng gói trong kit (Archivo/Be Vietnam Pro/JetBrains Mono OFL, Lucide ISC).
- Audio: bed + 3 SFX lấy từ template của skill (không dùng asset ngoài). Skill không kèm file license audio riêng —
  nếu dùng cho **quảng cáo trả phí**, kiểm tra lại license của kit/AgentVid trước khi chạy.

## 7. Review gate (độc lập, không tự duyệt)

| Gate | Công cụ | Kết quả |
|---|---|---|
| A — content | `python3 scripts/review-motion-script.py --project .` | **pass** · 0 error · 0 warning · 2026-10-23 09:27 |
| B — UI | `python3 scripts/review-ui.py --project . --capture` | **pass** · 0 error · 0 warning · 10 frame · hyperframes lint/check pass · 2026-10-23 09:27 |
| C — render | reviewer probe + xem frame MP4 + caption timing + audio | **pass** · receipt artifactSha khớp `102ddae7…10682c`, inputsSha khớp dataSha B; ebur128 −14.1 LUFS / TP −2.3; audio corr 0.9982 với mix đã duyệt · 2026-10-23 |

`review-gate.py status` → **A: pass; B: pass; C: pass**; `require --purpose sale` → OK.
Known của kit (reviewer đã ghi notes, không ẩn): stack shuffle màu label (settle lại đúng màu option ở ~4.4–4.55 s);
chip thứ 3 của s04/s05 bị frame gate B (85%) bắt đúng lúc reveal (ảnh 93% xác nhận đủ chip); intro flash/glitch t=0.

Stamp do `gate-reviewer` chạy (`scripts/review-gate.py stamp`), reviewer ≠ builder.

## 8. File dự án

```
option-compare-editors-9x16/
├── brief.md, shotlist.md, README.md
├── brand.json, index.html, theme.css, fonts.css
├── data/           script.json, storyboard.json, cues.json, facts.md, theme.json, aspect.json,
│                   music-arrangement.json, timeline-config.json, vo-lines.json, timeline.json, sfx.json (rỗng)
├── assets/         audio/{music/bgm-raw.mp3, music/bgm.flac, sfx/sfx-*.mp3, vo/, mix.m4a}, fonts/, icons/, brand/, images/
├── scripts/        kit scripts (2 patch cục bộ ở mục 5)
├── scripts-local/  gen-srt.py, qc.sh, package.sh
├── renders/        agentvid.mp4, agentvid-social.mp4, contact-sheet.jpg (93%)
├── snapshots/      frame từng scene (gate B)
├── review/         content-review.md, ui-review.md, ui-contact-sheet.jpg, gates.json, render-receipt.json
└── out/            master-9x16.mp4, master-9x16-social.mp4, poster.jpg, captions.srt, qc-report.txt, README/brief/shotlist
```
