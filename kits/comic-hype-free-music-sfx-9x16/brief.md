# BRIEF — Comic hype 9:16 "9 KHO NHẠC & SFX MIỄN PHÍ"

- **Dự án:** `comic-hype-free-music-sfx-9x16` · **Skill:** `~/.claude/skills/agentvid-motion-comic-hype-9x16` v1.3.0
- **Ngày:** 2026-10-22 · **Builder:** `comic-builder` · **Reviewer:** `gate-reviewer` (độc lập, stamp A/B/C)
- **Định dạng:** 1080×1920 (9:16), 30 fps, ~35–45 s, H.264 + AAC 48 kHz stereo, −14 LUFS ±1, true peak ≤ −1 dBTP.
- **Ngôn ngữ:** tiếng Việt (voice VieNeu `Thanh Bình`, tempo 1.0) + caption karaoke tiếng Việt.

## 1. Mục tiêu

Video comic-hype cho cộng đồng người làm video ngắn: khoe **9 nguồn nhạc nền & SFX miễn phí**
(5 kho nhạc + 4 kho SFX) và nhắc đúng điều kiện giấy phép — giọng hype vui nhưng **không claim quá**.

## 2. Khán giả & thông điệp

- Khán giả: người làm video ngắn / chủ shop / editor mới, đang mò nhạc & SFX thủ công.
- Thông điệp: "Có 9 kho free để dùng — nhưng mỗi nơi một giấy phép, đọc trước khi xuất."
- Không hứa "an toàn 100%", không xếp hạng, không bịa số/link/giá.

## 3. Nguồn sự thật (duy nhất)

`agentvid-kits-2026-10/FACTS-free-music-sfx.md` → chép có trace vào `data/facts.md`.
- 9 nguồn = **5 kho nhạc** (Pixabay Music, YouTube Audio Library, Mixkit Stock Music, Jamendo, Bensound)
  + **4 kho SFX** (Mixkit SFX, BigSoundBank, 99Sounds, Freesound).
- Câu chốt an toàn: **"Miễn phí — đọc giấy phép từng bài trước khi xuất video."**
- CTA: "Ebook tổng hợp ở bài viết của team" (không link, không giá).

## 4. Cấu trúc 7 scene (storyboard)

| # | Scene | Nội dung | Vai trò |
|---|---|---|---|
| 1 | `s01-cover` | "9 KHO NHẠC" + "SFX cho video ngắn!" | hook 3 s, comic cover |
| 2 | `s02-stats` | 9 nguồn = 5 kho nhạc + 4 kho SFX | con số thật |
| 3 | `s03-music` | Power #01 — list 5 kho nhạc nền | khối kiến thức 1 |
| 4 | `s04-sfx` | Power #02 — list 4 kho SFX | khối kiến thức 2 |
| 5 | `s05-statement` | "HẾT MÒ!" + sub "Đọc giấy phép từng bài trước khi xuất" | **statement trên drop nhạc** |
| 6 | `s06-check` | Trước khi xuất: mỗi nơi một điều kiện, credit, quảng cáo trả phí | caveat bắt buộc |
| 7 | `s07-outro` | "LƯU LẠI ĐỂ DÙNG" + Ebook ở bài viết của team | CTA |

## 5. Audio & license

- Nhạc hip-hop **110 BPM tự soạn CC0** + **9 SFX CC0** (teammate `audio-smith`, pack `agentvid-kits-2026-10/audio-cc0/`).
  Không sample bên thứ ba → ghi `MUSIC-LICENSE.md`, không chạy `generate-sfx-and-music.mjs` (cần ElevenLabs key).
- Mix: nhạc 4–6 dB dưới voice ở đoạn busy; master −14 LUFS, TP ≤ −1 dBTP.
- Font/art: asset đóng gói trong kit (OFL / art gốc AgentVid). Không logo/nhân vật bên thứ ba.

## 6. Quy trình & gate (BẮT BUỘC)

1. Gate A (content): `python3 scripts/review-motion-script.py --project .` → 0 error; warning ghi rõ.
2. Voice 1 take (VieNeu) → align local faster-whisper (mỗi scene ≥ 85% matched).
3. Beat grid → arrangement (verify `ok` từng segment) → `build-timeline --dry` (no warning, all anchors spoken) → `--stems`.
4. Gate B (UI): `python3 scripts/review-ui.py --project . --capture` → xem contact sheet 3 lớp (snapshot/still/ui).
5. Reviewer stamp A+B trên đúng file hiện tại.
6. Render: `node scripts/render-and-verify.mjs --social --require-review` (all gates ok) → reviewer stamp C.
7. Đóng gói `out/` + README + brief + shotlist + QC thật.

## 7. Tiêu chí xong

- 1080×1920, 30 fps, 35–45 s, audio AAC 48 kHz stereo, −14 LUFS ±1, TP ≤ −1 dBTP, không black frame.
- Chữ nằm safe box (x 60–950, y 220–1500), caption rõ, không overlap.
- Mọi chữ trên hình/voice trace được về `data/facts.md`; "miễn phí" luôn kèm "đọc giấy phép từng bài".
- Gate A/B/C pass do `gate-reviewer` stamp (không tự stamp).
