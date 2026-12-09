---
name: sokinl-kit-comic-hype
description: "Playbook làm video comic hype 20–60 s bằng kit comic-halftone (engine agentvid-motion-comic-hype-9x16): cover → stats → POWER #01..#0x → statement rơi đúng drop → outro; voice VieNeu 1 take; nhạc CC0 110 BPM + 9 SFX tự soạn; gate A/B/C; render + đóng gói. Dùng khi cần 'comic hype', 'video ra mắt sản phẩm/tính năng', 'kho tài nguyên', 'video 9:16 năng lượng cao', 'reels launch'."
metadata:
  version: 1.0.0
  kitId: comic
  engine: agentvid-motion-comic-hype-9x16
  brandDefault: "SoKinL AI"
  output: "1080x1920 @30fps · 20–60 s"
  tags: comic, hype, launch, 9x16, halftone, cc0-audio
---

# Comic hype — hype 1 thông điệp bằng ngôn ngữ truyện tranh

> 1 video = 1 thông điệp = 1 kit. Router + luật chung: `~/.claude/skills/sokinl-video/SKILL.md`.
> `SK="$HOME/.claude/skills/agentvid-motion-comic-hype-9x16"` · `SKV="$HOME/.claude/skills/sokinl-video"`.

## Đường Hypit (engine 2 — tuỳ chọn, không thay engine gốc)

Dùng khi cần bản **sửa lại nhanh / chạy nhiều biến thể** hoặc cần caption karaoke word-level khớp audio có sẵn;
cần transition mượt thì giữ engine gốc. Đọc trước: `~/.claude/skills/sokinl-video/references/hypit-engine.md`.

- Component map cho kit này: hook · big-number · three-cards · flow-steps · outro-cta · karaoke.
- Lưu ý riêng: hype nhanh nên cắt cứng của Hypit chấp nhận được, nhưng phải giữ SFX + beat.
- Quy trình: `node hypit-lab/lib/bin/generate.mjs` (SRT/words + `plan.json`) → `hypit check` → `hypit build --follow`
  → `hypit get` → `node hypit-lab/lib/bin/qc.mjs`. **qc.mjs không thay gate A/B/C** — vẫn stamp review như mục gate.
- 1 video vẫn = 1 kit = 1 look; Hypit là engine, không phải kit thứ 10.

## Bước chuẩn bị — lưới phách (beatcut)

Bắt buộc cho mọi video có nhạc nền + ≥5 mốc cảnh/SFX để drop và statement rơi chuẩn:

```bash
python3 tools/beat-sync/beatcut.py assets/audio/music/bgm-raw.mp3 --fps 30 --min-cut 1.2 > data/beatgrid.json
```

- **Luật snap:** Mọi mốc chuyển cảnh, SFX punch và drop statement phải lệch ≤ 40 ms so với phách (hoặc bội nhịp). Nhạc half-time ép `--bpm` gấp đôi.
- **Đo kiểm:** Dùng `python3 tools/beat-sync/beatcut.py ... --emit-ffmpeg` và đếm `on_beat_ratio` (tham khảo `hypit-lab/beatlock/output/beatlock.json`).
- **Ngưỡng đạt:** Bắt buộc đạt **`on_beat_ratio ≥ 0,8`** (chuẩn 15s đạt 1.0, lệch max ≤ 15 ms) trước khi sang bước render.

## 1. Khi nào dùng / không dùng

- **Dùng:** ra mắt sản phẩm/tính năng, kho tài nguyên/repo list, sale, sự kiện; cần năng lượng cao, 1 ý lớn, 3–5 "power".
- **Không dùng:** so sánh 3–4 lựa chọn (→ `option-compare`), giải thích chuyên sâu (→ `tech-brief`/`explainer`), bán hàng vật lý (→ `farm`).

## 2. Engine & môi trường

```bash
SK="$HOME/.claude/skills/agentvid-motion-comic-hype-9x16"
node "$SK/scripts/new-project.mjs" --list-voices
npx --yes hyperframes@0.8.75 --version
$HOME/.agentvid/py/bin/python3 -c "import numpy, scipy, PIL; print('ok')"
```

## 3. Look & giới hạn

- 1 look: `comic-halftone` (mực dày, chấm halftone, cyan/magenta lệch bản in, motion "on twos").
- Scene types: `cover · stats · power · statement · outro`; card trong power: `list · flow · chat · terminal · stamp`.
- Title Anton **1–3 từ**; kicker VI "Siêu năng lực #01"; **statement càng ngắn càng mạnh (≤12 ký tự)** và phải rơi đúng **drop** nhạc.
- 3–5 power (mỗi power = 1 ý + 1 card); outro CTA. Video 20–60 s; voice mặc định `Thanh Bình`.

## 4. Pipeline

```bash
cd "<project mới>"
node "$SK/scripts/new-project.mjs" "$PWD" --language=vi [--profile=comic-hype] [--voice=<tên-khác>] [--brand=brand.json]

# 1. data: facts.md → script.json (5–10 scene) → storyboard.json → cues.json
#    script 40–45 s ≈ 120–140 từ; scene cuối "outro": true
# 2. voice + align (1 take)
node scripts/generate-voiceover.mjs
node scripts/align-voiceover.mjs                   # mỗi scene ≥85%

# 3. NHẠC: kit KHÔNG kèm audio. Hai đường:
#   (a) không key → tự soạn CC0 110 BPM + 9 SFX (khuyến nghị, deterministic):
cd assets/audio
$HOME/.agentvid/py/bin/python3 "$SKV/scripts/make-cc0-music.py" --only music
$HOME/.agentvid/py/bin/python3 "$SKV/scripts/make-cc0-music.py" --only sfx
cd ../..
#   (b) có GEMINI/ELEVENLABS/multix → node scripts/generate-sfx-and-music.mjs all
#   (c) track có license → đặt assets/audio/music/bgm-raw.mp3 + MUSIC-LICENSE.md

# 4. arrangement + timeline (CC0: dùng BPM DANH NGHĨA 110.0, beat0 0.0)
#    viết data/music-arrangement.json — DROP rơi scene statement (bar 17 = 34.909 s)
node scripts/arrange-music.mjs
python scripts/verify-arrangement.py .             # mỗi segment "ok" (±2 ms)
#    data/timeline-config.json: duration ≤ 65.4545 s (CC0 30 bar), anchors/drops/musicDb
node scripts/build-timeline.mjs --dry              # 0 warning + all anchors spoken
node scripts/build-timeline.mjs --stems
python scripts/measure-mix-balance.py .            # 4–6 dB dưới voice

# 5. snapshot + tự soi (0.93 để card/chip hiện đủ)
node scripts/snapshot-scenes.mjs --at=0.93
# mở renders/contact-sheet.jpg: chữ trong safe box, dấu Việt, statement/drop đúng

# 6. gate A → B → render → C
python scripts/review-motion-script.py --project .
python scripts/review-ui.py --project . --capture
python scripts/review-gate.py stamp --project . --gate A --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
python scripts/review-gate.py stamp --project . --gate B --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
node scripts/render-and-verify.mjs --social --require-review
python scripts/review-gate.py stamp --project . --gate C --artifact "$PWD/renders/<slug>.mp4" --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
python scripts/review-gate.py status --project .
```

- Nếu cần dài hơn 65.45 s: `make-cc0-music.py --bars 40` (87.27 s) — nhưng comic nên ≤60 s; rút lời trước.

## 5. Đóng gói `out/`

Như playbook farm: `master-9x16.mp4` (copy byte), `-social`, `poster.jpg` (frame statement/outro), `captions.srt` (copy `$SKV/scripts/gen-srt.py` → `scripts-local/` rồi `python scripts-local/gen-srt.py .`), `qc-report.txt` (lead-qc + gates), `README.md` (spec, license CC0/nhạc, reviewer).

## 6. Lỗi hay gặp riêng kit

- **ASR hallucination take dài** (nghe thiếu từ/lặp "cảm ơn mọi người"): patch project-local `scripts/lib/recognise-words.mjs` để take dài chạy **không prompt** (scene clip vẫn prompt) — chi tiết `$SKV/references/troubleshooting.md` mục 2; viết acronym bằng tiếng Việt trong lời.
- **Gate B stale snapshots / 0 frame**: `rm -rf snapshots renders/contact-sheet.jpg` rồi `review-ui.py --capture`; pin `hyperframes@0.8.75` nếu bản latest ghi vào `.hyperframes/artifacts/`.
- Frame 85% bắt card đang reveal → dùng snapshot 0.93 độc lập xác nhận, ghi notes cho reviewer.
- Không nhồi >5 power; statement dài sẽ vỡ layout.

## 7. Checklist trước khi giao

- [ ] Mỗi số/tên/count trên hình trace về `data/facts.md`.
- [ ] Statement ≤12 ký tự rơi đúng drop; outro có CTA.
- [ ] SFX id khớp file có trong `assets/audio/sfx/`; verify-arrangement "ok".
- [ ] Align ≥85%; mix 4–6 dB; duration 20–60 s.
- [ ] Gate A/B/C pass; brand SoKinL AI (hoặc brand khách); `out/` đủ file.

## 8. Ví dụ cấu trúc

Project mẫu: `comic-hype-free-music-sfx-9x16/` — xem `data/{script.json,storyboard.json,cues.json,music-arrangement.json,timeline-config.json}` + audio CC0 trong `assets/audio/`. (Bản render cũ mang brand AgentVid; chỉ dùng tham chiếu shape, không dùng làm chuẩn brand.)
