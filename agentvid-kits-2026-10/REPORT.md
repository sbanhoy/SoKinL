# BÁO CÁO — 3 gói skill AgentVid mới → 3 video demo 9:16

**Ngày:** 2026-10-22 · **Lead:** `lead` · **Workspace:** `~/Documents/VScode/Content Creater`
**Team:** `comic-builder` (video A + C) · `explainer-builder` (video B) · `audio-smith` (audio CC0) · `gate-reviewer` (reviewer độc lập)
**Cập nhật cuối:** 17:25 — thêm kit thứ 3 `option-compare` + video C, reviewer đã verify sha package cả 3.

---

## 1. Đã cài (mới)

| # | Skill | Đường dẫn | Trạng thái |
|---|---|---|---|
| 1 | Comic hype 9:16 (v1.3.0) | `~/.claude/skills/agentvid-motion-comic-hype-9x16` | cài + smoke test OK |
| 2 | Explainer AI cho doanh nghiệp — bản nhạc nền (v1.1.0) | `~/.claude/skills/explainer-ai-for-business-music` | cài + smoke test OK |
| 3 | Option compare Basic 9:16 (v1.1.0, look `crt-signal-hud`) | `~/.claude/skills/agentvid-motion-option-compare-basic-9x16` | cài + smoke test OK |

Môi trường: Node v26 · FFmpeg/ffprobe 9.0.2 · ImageMagick 7.1.2 · `npx hyperframes@0.8.75` (Chrome cache sẵn) · Python `$HOME/.agentvid/py/bin/python3` (numpy/scipy/Pillow) · VieNeu local + faster-whisper align.
**Không có API key** (Gemini/ElevenLabs/Key4u/Soniox) → motion kit dùng VieNeu (VI); comic dùng bộ audio CC0 tự soạn; explainer dùng bed đóng gói; option-compare dùng bed 116 BPM + 3 SFX bundled.

---

## 2. Bàn giao

### 🎬 Video A — Comic hype: "9 KHO NHẠC & SFX MIỄN PHÍ"

- **File giao:** [`comic-hype-free-music-sfx-9x16/out/master-9x16.mp4`](comic-hype-free-music-sfx-9x16/out/master-9x16.mp4) · bản upload: [`out/master-9x16-social.mp4`](comic-hype-free-music-sfx-9x16/out/master-9x16-social.mp4) · poster: [`out/poster.jpg`](comic-hype-free-music-sfx-9x16/out/poster.jpg) · phụ đề: [`out/captions.srt`](comic-hype-free-music-sfx-9x16/out/captions.srt) (29 cue) · QC: [`out/qc-report.txt`](comic-hype-free-music-sfx-9x16/out/qc-report.txt) · README: [`out/README.md`](comic-hype-free-music-sfx-9x16/out/README.md)
- **Spec:** 1080×1920 · 30 fps · **41.500 s** · H.264 yuv420p · AAC 48 kHz stereo 268 kbps
- **Audio:** **−14.2 LUFS** · **true peak −1.3 dBTP** · black frames 0 · nhạc **4.9 dB dưới voice**
- **Nội dung:** cover "9 KHO NHẠC" → stats 9 = 5 + 4 → power #01: 5 kho nhạc → power #02: 4 kho SFX → statement "HẾT MÒ!" **rơi đúng drop beat 44 = 24.00 s** → "GIẤY PHÉP" → outro "LƯU LẠI ĐỂ DÙNG" + Ebook ở bài viết.
- **Voice:** VieNeu `Thanh Bình` 1 take; align match 92–100%/scene; karaoke caption tiếng Việt.
- **sha256:** master `b196bd10bff419031057b9daa49450f29a80680e91c5ae1243120f8bf3637e61` · social `b09a637c15c51f765c47b3351554f094abede8ccb44aa13ab0d77c2f56291c24`
- **Gates:** A pass (16:56) · B pass (16:56) · C pass (17:01) — reviewer `gate-reviewer`, kind subagent, reviewer ≠ author.

### 🎬 Video B — Explainer (music-only): "AI tìm nhạc cho video"

- **File giao:** [`explainer-ai-music-license-9x16/out/master-9x16.mp4`](explainer-ai-music-license-9x16/out/master-9x16.mp4) · poster: [`out/poster.jpg`](explainer-ai-music-license-9x16/out/poster.jpg) · QC: [`out/qc-report.txt`](explainer-ai-music-license-9x16/out/qc-report.txt) · README: [`out/README.md`](explainer-ai-music-license-9x16/out/README.md) · review trail: [`out/explainer-qa.md`](explainer-ai-music-license-9x16/out/explainer-qa.md)
- **Spec:** 1080×1920 · 30 fps · **82.300 s** · 2469 frame · 24.8 MB
- **Audio:** **−16.6 LUFS** (waiver có chủ đích — kit music-only hardcode loudnorm bed I≈−17) · **true peak −1.4 dBTP** · black/silence: none
- **Nội dung:** 7 scene + intro + outro · **7 widget khác nhau** · safeZone TikTok · không voice/caption đúng thiết kế · số liệu là ví dụ + credit "không phải cam kết" · không brand thật/jargon.
- **sha256:** `4bcf044d56c4184443e98b2ab2bd625d02022ae185f436cbb4a57ec9bedde280`
- **Gates:** A pass (16:45) · B pass (16:45) · C pass (16:49) — `require --purpose sale` OK.

### 🎬 Video C — Option compare: "Pixabay, Mixkit, YT Audio hay Freesound?"

![Poster Video C](option-compare-music-sources-9x16/out/poster.jpg)

- **File giao:** [`option-compare-music-sources-9x16/out/master-9x16.mp4`](option-compare-music-sources-9x16/out/master-9x16.mp4) · bản upload: [`out/master-9x16-social.mp4`](option-compare-music-sources-9x16/out/master-9x16-social.mp4) · poster: [`out/poster.jpg`](option-compare-music-sources-9x16/out/poster.jpg) · phụ đề: [`out/captions.srt`](option-compare-music-sources-9x16/out/captions.srt) (36 cue) · QC: [`out/qc-report.txt`](option-compare-music-sources-9x16/out/qc-report.txt) · README: [`out/README.md`](option-compare-music-sources-9x16/out/README.md)
- **Spec:** 1080×1920 · 30/1 fps · **50.200 s** (1506 frame) · H.264 yuv420p 1.435 Mbps · AAC 48 kHz stereo 260 kbps · 10.7 MB
- **Audio:** **−14.1 LUFS** · **true peak −2.3 dBTP** · blackdetect d=0.2 none (d=0.1 có đúng 1 interval 0–0.1 s = fade-in theme, dưới ngưỡng) · mix busy 28–46 s **4.8 dB dưới voice**
- **Nội dung:** 9 scene (bỏ teaser) — stack 4 lựa chọn + stamp "DỄ CHỌN NHẦM" → **PIXABAY** (mint) → **MIXKIT** (blue) → **YT AUDIO** (magenta) → **FREESOUND** (tangerine) → pick (hàng 4 "?") → focus "CÒN FREESOUND? CHỈ KHI CẦN SFX LẺ" → rule "Miễn phí không có nghĩa là dùng được mọi nơi. / Đọc giấy phép từng bài trước khi xuất." → outro AgentVid.
- **Voice:** VieNeu `Hải Đăng` 1 take; align 89–100%/scene (mọi scene ≥85); caption 36 cue khớp 148/148 từ; bed 116 BPM bundled (verify-arrangement lag 0.0 ms).
- **sha256:** master `28f24e8c034b30e2f28ad7eeb8a712600341b64632c0606bd96fd88559af156b` · social `6684f82a9c05a9605b30e8d3c23ee1e7b5abfc0be916f031808dd9c67bf9dc03`
- **Gates:** A pass (17:20) · B pass (17:20) · C pass (17:24) — reviewer `gate-reviewer`, kind subagent, `require --purpose sale` OK.

### 🎵 Audio CC0 dùng cho video A

[`agentvid-kits-2026-10/audio-cc0/`](agentvid-kits-2026-10/audio-cc0/README.md) — tự soạn 100% numpy/scipy, CC0 1.0:
- `music/bgm-raw.mp3`: 65.4545 s · 110.0 BPM · beat0 = 0.000 s · drop bar 17 = beat 64 = **34.909 s** · −16.4 LUFS · TP −6.1 dBFS
- `sfx/` 9 file (scratch/punch/boom/page/glitch/swing/shimmer/pop/stamp) đúng id kit, peak ≤ −7.1 dBFS
- `make-music.py` deterministic (render 2 lần cùng sha), tái tạo được toàn bộ.

---

## 3. Review độc lập (không tự duyệt)

| Project | Gate A | Gate B | Gate C | Bằng chứng chính |
|---|---|---|---|---|
| comic | PASS | PASS | PASS | receipt sha khớp; 1080×1920 30/1 41.5 s; −14.2 LUFS / TP −1.3; black 0; frame MP4 khớp B; caption 7 mốc khớp voice; audio corr 0.9984 |
| explainer | PASS | PASS | PASS | receipt sha khớp; 1080×1920 30/1 82.3 s; −16.6 LUFS (waiver) / TP −1.4; black 0; frame khớp B; không caption/voice; safe zone pixel pass |
| option-compare | PASS | PASS | PASS | receipt sha khớp; 1080×1920 30/1 50.2 s; −14.1 LUFS / TP −2.3; black 0 (d=0.2); frame khớp B (MAD 2.1–2.6); caption 36 cue khớp 148/148; audio corr 0.9980 |

Reviewer tự chạy lại script (không tin report builder), mở contact sheet + frame full-size, mở lại nguồn license. Stamp có `--reviewer-kind subagent`; `review-gate.py status` cuối cùng: **cả 3 project A/B/C pass**. Package cả 3 đã được reviewer đối chiếu sha với artifact stamp C (byte-identical, không re-encode).

License đã kiểm lại từ nguồn chính thức (22/10/2026): 9 nguồn của video A đều "miễn phí" nhưng **không phải "9/9 dùng thương mại tự do"**; video C so sánh 4 nguồn với điều kiện riêng của từng nguồn (Pixabay: no-credit/commercial, cấm bán lại track; Mixkit: license riêng từng item; YouTube Audio Library: phạm vi YouTube + một số track cần credit; Freesound: mỗi file CC0/CC-BY/CC-BY-NC, NC không thương mại). Video A + C đều chốt caveat "đọc giấy phép từng bài trước khi xuất".

---

## 4. Hồ sơ hỗ trợ

- [`BRIEF.md`](agentvid-kits-2026-10/BRIEF.md) — brief 2 kit đầu + quy trình/gate.
- [`BRIEF-option-compare.md`](agentvid-kits-2026-10/BRIEF-option-compare.md) — brief riêng video C.
- [`FACTS-free-music-sfx.md`](agentvid-kits-2026-10/FACTS-free-music-sfx.md) — 9 nguồn + license (video A/B).
- [`FACTS-option-compare-music-sources.md`](agentvid-kits-2026-10/FACTS-option-compare-music-sources.md) — 4 nguồn + license + nguồn/ngày đọc (video C).
- [`ANNOUNCEMENT-DRAFT.md`](agentvid-kits-2026-10/ANNOUNCEMENT-DRAFT.md) — bài giới thiệu 3 gói + caption cho 3 video.
- [`learnings.md`](agentvid-kits-2026-10/learnings.md) — bài học vận hành 3 kit.
- [`lead-qc.sh`](agentvid-kits-2026-10/lead-qc.sh) — QC lại độc lập cả 3 video (probe, LUFS/TP, black, extract frame + contact sheet, gate status).
- Ảnh QC của Lead: [`qc/comic/contact-sheet.jpg`](agentvid-kits-2026-10/qc/comic/contact-sheet.jpg) · [`qc/explainer/contact-sheet.jpg`](agentvid-kits-2026-10/qc/explainer/contact-sheet.jpg) · [`qc/option-compare/contact-sheet.jpg`](agentvid-kits-2026-10/qc/option-compare/contact-sheet.jpg)

---

## 5. Ghi chú / deviation đã quyết

1. **Explainer −16.6 LUFS** thay vì −14±1: waiver có chủ đích (kit music-only hardcode loudnorm bed I≈−17; ép lên −14 sẽ đẩy TP tới ngưỡng clip). Đã ghi rõ trong QC/README; nền tảng tự normalize khi đăng.
2. **Comic master 33.6 Mbps / 167 MB** — bản upload là `master-9x16-social.mp4` (6.05 Mbps / 32.8 MB). Video C master 10.7 MB / social 8.1 MB, video B 24.8 MB — dùng bản social/ phù hợp để đăng.
3. **Comic cần ElevenLabs/multix cho SFX+music mặc định** → đã thay bằng bộ audio CC0; `cues.json` chỉ dùng id có file. **Option-compare không cần**: bed 116 BPM + SFX bundled, `data/sfx.json` rỗng.
4. **Patch chỉ trong project copy** (skill gốc không sửa): `review-ui.py` pin `hyperframes@0.8.75` (comic + option-compare); `recognise-words.mjs` bỏ initial_prompt cho take dài (comic + option-compare); explainer chạy gate script từ SKILL DIR vì template không có `scripts/`.
5. **Known của kit option-compare** (đã ghi notes, không phải defect): contrast 1.69:1 trên sliver inactive FREESOUND + 80 `content_overlap` info tại t=0 (intro glitch flash); 2 frame 85% chụp lúc chip 3 reveal (xác nhận bằng snapshot 93%).
6. **Rule lines video C dài 45/38 ký tự** vượt advisory 34 của kit vì giữ nguyên văn facts — reviewer kiểm frame: wrap 3+2 dòng trong stage, không clip, accent đúng option 4 → chấp nhận.
7. **Comic HUD NO. + dấu KIỂM TRA!** đè dòng cuối là thiết kế template (`data-layout-allow-overlap`), reviewer xác nhận đọc rõ.

---

## 6. Đề xuất bước tiếp

1. **Tích hợp 3 kit vào SoKinL AI studio**: comic + option-compare gần như cùng pipeline farm/tech (thêm kit registry + wizard + router); explainer là pipeline khác (sync-narration + review-gate render, không voice) nên cần step riêng — nói em làm nếu anh muốn.
2. **Đăng bộ 3 video** theo [`ANNOUNCEMENT-DRAFT.md`](agentvid-kits-2026-10/ANNOUNCEMENT-DRAFT.md) (bài giới thiệu 3 gói + caption riêng từng video; Ebook/link điền theo bài gốc).
3. Nếu chạy **quảng cáo trả phí** cho video B: thay bed mặc định bằng track có license (skill dặn trong LICENSE.txt).
4. Khi có nhu cầu video mới: chỉ cần nói chủ đề — 3 kit + quy trình gate đã sẵn, trung bình 10–15 phút/video ngắn (đã kiểm chứng với video C).

---

## 7. Skill đã lưu (2026-10-23)

**Kit có sẵn video không? Không.** 3 zip kit chỉ có `template/ + scripts/ + references/` (không có file MP4/renders). Các video được dựng trong phiên: nội dung/facts/script/storyboard/voice/audio/patch/gate/QC/đóng gói do agent làm, kit chỉ cung cấp engine + template + gate scripts.

- **Skill:** `~/.claude/skills/ds-agentvid-video/` (22 file, ~56 KB) — quy trình 10 bước cho 5 kit, gate A/B/C + reviewer độc lập, patch recipes (review-ui pin, ASR, watermark, stale snapshot…), CC0 music generator, `lead-qc.sh`, `install-kit.sh`, templates brief/facts/builder/reviewer.
- **Backup zip:** [`ds-agentvid-video-skill.zip`](../ds-agentvid-video-skill.zip) — giải nén vào `~/.claude/skills/` là dùng được.
- **Hồ sơ chi tiết:** [`SKILL-SAVED.md`](SKILL-SAVED.md) (skill chứa gì, cách dùng, bằng chứng "kit không có video sẵn").

---

## 8. Bổ sung 2026-10-23 — Video D (theo yêu cầu chủ dự án)

**Chủ đề:** "CapCut, Premiere, After Effects hay AI agent?" — dùng lại kit option-compare, dựng tiếp video D.

- **File:** [`option-compare-editors-9x16/out/master-9x16.mp4`](option-compare-editors-9x16/out/master-9x16.mp4) · social: [`out/master-9x16-social.mp4`](option-compare-editors-9x16/out/master-9x16-social.mp4) · poster: [`out/poster.jpg`](option-compare-editors-9x16/out/poster.jpg) · phụ đề 37 cue: [`out/captions.srt`](option-compare-editors-9x16/out/captions.srt) · QC: [`out/qc-report.txt`](option-compare-editors-9x16/out/qc-report.txt)
- **Spec:** 1080×1920 · 30 fps · **50.200 s** (1506 frame) · H.264 yuv420p · AAC 48k stereo 262 kbps · 10.62 MB
- **Audio:** **−14.1 LUFS** · **TP −2.3 dBTP** · mix busy 27–46 s **5.3 dB** dưới voice · bed 116 BPM bundled.
- **Nội dung:** stack "4 CÁCH" + "DỄ CHỌN NHẦM" → CAPCUT (smartphone) → PREMIERE (laptop) → AFTER FX (sliders) → AI AGENT (bot, "chỉ khi...") → pick (hàng 4 "?") → focus "CHỈ KHI CẦN HÀNG LOẠT" → rule 3 dòng → outro.
- **Voice:** VieNeu `Hải Đăng` 1 take, **align 100% cả 9 scene** (tên tiếng Anh dày khớp nhờ prompt từng scene).
- **Facts:** [`FACTS-option-compare-editors.md`](FACTS-option-compare-editors.md) — nguồn official đọc 23/10/2026 (capcut.com/pricing + capcut.com; adobe.com Premiere, After Effects, Premiere-vs-AE, Creative Cloud plans; tài liệu skill AgentVid + demo receipts). Không giá trên hình, không logo, không "miễn phí hoàn toàn", không "thay thế editor".
- **Gates:** A pass 09:27:43 · B pass 09:27:43 · C pass 09:32:29 — reviewer `gate-reviewer` (subagent); `require --purpose sale` OK; master sha `102ddae7…10682c` đã được reviewer đối chiếu với artifact stamp C.
- **Ghi chú:** phiên bị ngắt 1 lần sau render; đã resume, reviewer stamp C + builder đóng gói lại đầy đủ. Poster chụp 4.55 s (sau khi stack shuffle màu settle) để 4 label đúng màu option.
