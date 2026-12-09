# Case studies — 4 video đã dựng bằng quy trình này (2026-10-22/23)

> **Brand:** các video A–D render trước 23/10/2026 nên còn brand AgentVid. Từ 23/10/2026, brand mặc định của 5 kit là **SoKinL AI** (`brand.default.json` + watermark). Các video này chỉ dùng làm chuẩn kỹ thuật (spec/số đo/quy trình), **không** dùng làm chuẩn brand.

Đây là chuẩn chất lượng tham chiếu: 4 video thật (3 video làm khi nhận kit mới + 1 video làm theo yêu cầu chủ dự án), đều **pass gate A/B/C độc lập** và đóng gói đầy đủ. Project nằm trong workspace `~/Documents/Vscode/Content Creater/`.

> **Video D (2026-10-23):** `option-compare-editors-9x16/` — "CapCut, Premiere, After Effects hay AI agent?" · 50.200 s · 1080×1920 30fps · −14.1 LUFS / TP −2.3 dBTP · mix 5.3 dB · 37 caption cue · gates A/B/C pass (09:27/09:27/09:32) · master sha `102ddae7…10682c`. Dùng cùng kit option-compare; facts từ capcut.com/pricing + adobe.com (Premiere, After Effects, Premiere-vs-AE, plans) đọc 23/10/2026; không giá trên hình/không logo/không "miễn phí hoàn toàn"/không "thay thế editor". Bài học: poster phải chụp sau khi stack shuffle màu settle (~4.5 s).

## Tổng quan

| | Video A — Comic hype | Video B — Explainer | Video C — Option compare |
|---|---|---|---|
| Project | `comic-hype-free-music-sfx-9x16/` | `explainer-ai-music-license-9x16/` | `option-compare-music-sources-9x16/` |
| Kit | `agentvid-motion-comic-hype-9x16` | `explainer-ai-for-business-music` | `agentvid-motion-option-compare-basic-9x16` |
| Chủ đề | 9 kho nhạc & SFX miễn phí | AI agent thay bạn tìm nhạc + kiểm license | Pixabay/Mixkit/YT Audio/Freesound — chọn kho nào |
| Thời lượng | 41.500 s | 82.300 s | 50.200 s |
| Spec | 1080×1920 30fps H.264/AAC 48k stereo | như trái | như trái |
| Loudness | −14.2 LUFS, TP −1.3 dBTP | −16.6 LUFS (waiver), TP −1.4 dBTP | −14.1 LUFS, TP −2.3 dBTP |
| Mix | nhạc 4.9 dB dưới voice | music-only | nhạc 4.8 dB dưới voice |
| Voice | VieNeu Thanh Bình | không voice | VieNeu Hải Đăng |
| Caption | 29 cue karaoke | không caption | 36 cue karaoke |
| sha master | `b196bd10…37e61` | `4bcf044d…de280` | `28f24e8c…af156b` |
| Gates | A/B/C pass (16:56/16:56/17:01) | A/B/C pass (16:45/16:45/16:49) | A/B/C pass (17:20/17:20/17:24) |

Reviewer độc lập: `gate-reviewer` (subagent), author đúng builder, mọi stamp có `--reviewer-kind subagent`; package được reviewer đối chiếu sha lần 2.

## Video A — điểm đáng học

- Nội dung: cover "9 KHO NHẠC" → stats 9 = 5 + 4 → 2 power list → statement "HẾT MÒ!" đúng drop beat 44 = 24.00 s → scene kiểm giấy phép → outro Ebook.
- **Không có API key** → tự soạn audio CC0 110 BPM (65.45 s) + 9 SFX; `music-arrangement` dùng grid danh nghĩa 110.0/0.0; verify-arrangement lag ≤0.3 ms.
- ASR hallucination take 36 s → patch `recognise-words.mjs` (take không prompt) + align local; match 92–100%.
- Gate B stale snapshots → `rm -rf snapshots` + `review-ui --capture` + pin `hyperframes@0.8.75`.
- Master 33.6 Mbps/167 MB quá nặng — **bản upload là `-social` 6.05 Mbps/32.8 MB**.

## Video B — điểm đáng học

- Template dài 88.6 s (>85) → viết script mới 82.3 s pass `validate-script --target 70-85`.
- Watermark bằng Pillow (magick thiếu font) → `check` pass.
- Project không có `scripts/` → chạy gate script từ SKILL DIR + `--project`.
- HyperFrames 0.8.185 ghi snapshot vào `.hyperframes/artifacts/` → pre-capture `-o snapshots` trước gate B.
- Loudness −16.6 → Lead duyệt waiver có ghi chú thay vì phá băng A/B (quyết định trước sync).

## Video C — điểm đáng học

- Kit bundled audio: **không** chạy `generate-sfx-and-music`, `data/sfx.json=[]`, bed 116 BPM + 3 SFX.
- Align 80–83% do "nhé"→"nhau" và acronym CC-BY/CC-BY-NC → viết lại lời bằng tiếng Việt, giữ acronym trên chip hình, patch ASR → 89–100%.
- Take đầu 49.1 s → video ~53 s; rút lời → 50.17 s (≤52).
- Gate B 85% bắt chip 3 đang reveal → snapshot độc lập 93% xác nhận; ghi notes.
- Rule lines 45/38 ký tự > advisory 34 → reviewer kiểm frame (wrap 3+2 dòng, không clip) chấp nhận.
- Music loudness/pace: `musicDb −2` → busy 4.8 dB dưới voice.

## Thời gian tham chiếu (máy M4, Chrome cache sẵn)

- Video C: scaffold + data + voice + align ~5 phút; timeline/mix/snapshot ~4 phút; gate A/B ~2 phút; render 50 s video ~2 phút; gate C + đóng gói ~3 phút → **~15–20 phút/video** khi kit đã cài.
- Video A phức tạp hơn (audio CC0 từ đầu, 9 SFX, voice dài) ~30–40 phút.
- Video B ~15–20 phút (template + validate/sync/render).

## Tài liệu đi kèm trong workspace

- `agentvid-kits-2026-10/REPORT.md` — báo cáo đầy đủ 3 video.
- `agentvid-kits-2026-10/BRIEF.md` + `BRIEF-option-compare.md` — brief mẫu.
- `agentvid-kits-2026-10/FACTS-free-music-sfx.md` + `FACTS-option-compare-music-sources.md` — facts/license mẫu.
- `agentvid-kits-2026-10/ANNOUNCEMENT-DRAFT.md` — caption/bài đăng mẫu.
- `agentvid-kits-2026-10/learnings.md` — bài học vận hành.
