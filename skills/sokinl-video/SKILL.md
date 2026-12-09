---
name: sokinl-video
description: "Router dây chuyền video SoKinL AI: 10 kit độc lập — farm-market, tech-brief, comic-hype, option-compare, explainer, product-promo, profile-intro (16:9), english-learning, big-canvas-mindmap (90–180s), life-problem (40–70s). Dùng khi cần chọn kit, dựng video, chạy gate A/B/C, render + đóng gói bàn giao. Engine 2 = Hypit/SVML tuỳ chọn (dựng nhanh, karaoke word-level, 0đ) — xem references/hypit-engine.md. Luật cứng: 1 video = ĐÚNG 1 kit; đọc playbook của kit đó (sokinl-kit-*, 2 kit mới đọc thẳng SKILL.md của kit), không trộn kit. Không dùng cho video ngoài 10 look này (dùng ds-tao-video + Remotion)."
metadata:
  version: 2.3.0
  created: 2026-10-23
  updated: 2026-10-31
  brandDefault: "SoKinL AI"
  tags: video, 9x16, 16x9, tiktok, reels, shorts, router, gates, sokinl
---

# SoKinL Video — router 10 kit, 1 video = 1 kit

Skill này **chỉ route + giữ tài nguyên dùng chung**. Quy trình chi tiết nằm trong **6 playbook riêng** (6 kit cũ); **2 kit mới (2026-10-26) chưa tách playbook — đọc thẳng SKILL.md của kit** (đường dẫn ở bảng mục 1), phần còn lại của router vẫn áp dụng.

## 0. Cách dùng (3 bước)

1. Chọn đúng kit theo bảng mục 1 + intent mục 2.
2. Đọc **playbook của kit**: `~/.claude/skills/sokinl-kit-<kit>/SKILL.md` — riêng `profile-intro` và `english-learning` đọc `SKILL.md` trong thư mục kit.
3. Dùng chung asset trong skill này (mục 4) khi playbook trỏ tới.

**Không đọc/áp cả 10 kit cho một video.** Một video chỉ có một playbook.

## 1. 10 kit → playbook

| Kit | Playbook | Engine (kit gốc, path) | Dài | Voice | Audio |
|---|---|---|---|---|---|
| Farm market | `sokinl-kit-farm-market` | `~/.claude/skills/agentvid-motion-farm-market-9x16` | 25–45 s | VieNeu VI (Ngọc Huyền) | nhạc có license |
| Tech brief | `sokinl-kit-tech-brief` | `~/.claude/skills/agentvid-motion-tech-brief-9x16` | 60–240 s | VieNeu VI (Hải Đăng) | synth bed CC0 |
| Comic hype | `sokinl-kit-comic-hype` | `~/.claude/skills/agentvid-motion-comic-hype-9x16` | 20–60 s | VieNeu VI (Thanh Bình) | CC0 110 BPM + 9 SFX |
| Option compare | `sokinl-kit-option-compare` | `~/.claude/skills/agentvid-motion-option-compare-basic-9x16` | 40–56 s | VieNeu VI (Hải Đăng) | bed 116 BPM bundled |
| Explainer AI | `sokinl-kit-explainer` | `~/.claude/skills/explainer-ai-for-business-music` | 60–90 s | **không voice** | bed bundled |
| Product promo | `sokinl-kit-product-promo` | `~/.claude/skills/agentvid-motion-product-promo-9x16` | 15–25 s | **không voice** | bed bundled music-only |
| Profile intro (16:9) | *chưa tách — đọc `SKILL.md` của kit* | `~/.claude/skills/agentvid-motion-profile-intro-16x9` | 30–45 s (+15 s teaser dọc) | **không voice** | bed bundled music-only |
| English learning (9:16) | *chưa tách — đọc `SKILL.md` của kit* | `~/.claude/skills/explainer-english-learning-voice` | 60–90 s | **không voice** | bed bundled music-only |
| Big canvas mind map | `sokinl-kit-big-canvas` | `~/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16` | 90–180 s | VieNeu VI (Hải Đăng) | lo-fi bed xếp theo beat grid |
| Life problem (giải thích vấn đề cuộc sống) | `sokinl-kit-life-problem` | `~/.claude/skills/sokinl-kit-life-problem` | 40–70 s | VieNeu VI (Thiện Minh) | không nhạc mặc định |

## 2. Intent → kit (không xoay kit)

| Intent nội dung | Kit |
|---|---|
| Giải thích 1 tin/khái niệm công nghệ trên bảng vẽ dần | `tech-brief` |
| Chọn 1 trong 3–4 lựa chọn **cùng một trục**, dễ lẫn | `option-compare` |
| Ra mắt/sale tính năng, sản phẩm, bộ tài nguyên (hype) | `comic-hype` |
| Bán sản phẩm **vật lý** từ ảnh/clip người bán | `farm-market` |
| Quảng cáo **1–6 sản phẩm vật lý của một shop** (music-only, ảnh/giá từ listing) | `product-promo` |
| Bán giải pháp AI/tự động hoá: quy trình tay → agent | `explainer` |
| Video giới thiệu **một người** từ website của họ: founder/speaker/consultant/creator, showreel cá nhân (music-only, 16:9) | `profile-intro` |
| Dạy tiếng Anh: 2–3 lỗi người Việt hay mắc → câu đúng + IPA + quiz | `english-learning` |
| Giải thích **cơ chế** một vấn đề đời sống (hạ tầng, quy hoạch, phí, giấy tờ) bằng bản đồ + số đo | `life-problem` |
| So sánh 2 bên nhiều tiêu chí (A vs B) | **không có kit** → custom format hoặc `ds-tao-video` |
| Myth vs Fact, tutorial UI, story/vlog, listicle top N | **không có kit** → `ds-tao-video` / `ui-demo` / custom |

Quy tắc: **topic → intent → kit**. Không có kit khớp → custom format hoặc không làm; **không ép chủ đề vào kit sai nghiệp vụ** và **không xoay 10 kit cho cùng một chủ đề** (chi tiết: `references/format-strategy.md`).

## 2b. Engine 2 — Hypit (SVML, tuỳ chọn)

Mỗi kit có **2 engine**: engine gốc (HyperFrames/Remotion của kit) và **Hypit** (SVML + component HTML/CSS,
render local 0đ). Chọn theo bảng dưới; **1 video vẫn = 1 kit = 1 look**, engine không phải kit mới.

| Chọn Hypit khi | Giữ engine gốc khi |
|---|---|
| Cần chạy lại nhiều biến thể từ cùng bố cục | Cần transition/morph/3D, hiệu ứng nặng |
| Cần karaoke word-level khớp audio có sẵn | Kit đã ổn định và master phải khớp nguyên byte |
| Nhiều card/số liệu/sơ đồ lặp (tech-brief, option-compare, big-canvas) | Timeline quá dài/nhiều lớp (big-canvas > 3 phút) |

Đọc `references/hypit-engine.md` (môi trường, 5 bước, 7 bẫy, số đo đối chứng) + `hypit-lab/lib/README.md`.
Bằng chứng 31/10: video tech-brief 86s dựng lại bằng Hypit đạt 7/10 (vision) vs 6/10 bản master;
QC kỹ thuật pass 100% (LUFS −14,2 · TP −1,7 · ink 56/56 · brand 87,5%), rasterize 28,1 fps.
**qc.mjs của Hypit chỉ là lớp đo kỹ thuật — không thay gate A/B/C.**

## 3. Luật cứng (áp cho mọi video)

1. **1 video = 1 kit = 1 look.** Không trộn scene/css/audio của kit khác.
2. **Brand mặc định SoKinL AI** (name/signature/HUD/logo trong `brand.default.json` của kit đã white-label). Không ship logo/wordmark AgentVid; video cũ trước 23/10/2026 không dùng làm chuẩn brand. Đổi brand khách bằng `--brand=path/brand.json`.
3. **Sự thật trước**: `data/facts.md` (hoặc facts theo playbook) có nguồn + ngày cho mọi số/tên/claim trên hình và trong voice. Không bịa số, testimonial, giá, giải thưởng.
4. **License rõ ràng** cho nhạc/ảnh/font; ghi `MUSIC-LICENSE.md`/READM; không dùng AI service không rõ quyền.
5. **Review ≠ author**: gate A (nội dung) → B (UI frames) → render → C (MP4). Không render khi A/B chưa pass; master copy **nguyên byte** sang `out/`.
6. Spec: 1080×1920, 30 fps, tiếng Việt đúng dấu; caption 2–5 từ/cụm (trừ `explainer`, `product-promo`, `profile-intro`, `english-learning`: music-only, không voice, không caption). **`profile-intro` là 16:9 1920×1080** — chỉ xuất thêm teaser dọc 15 s khi có `--aspect=portrait-9x16`.
7. Chạy render dạng background job + poll; không để timeout cắt ngang.

## 4. Tài nguyên dùng chung

- **Gate protocol**: `references/review-gates.md` (A/B/C, stamp, stale, receipt).
- **Voice/nhạc/mix/license**: `references/voice-audio-music.md`.
- **Lỗi hay gặp (chung)**: `references/troubleshooting.md`.
- **Briefing/facts/hook-CTA bank**: `references/content-briefing.md`.
- **Case studies + số đo chuẩn**: `references/case-studies.md`.
- **Format strategy (khi nào không dùng kit)**: `references/format-strategy.md`.
- **Engine 2 — Hypit (SVML)**: `references/hypit-engine.md` (môi trường, quy trình, bẫy, số đo).
- **Template**: `templates/BRIEF-video.md`, `templates/FACTS.md`, `templates/builder-task.md`, `templates/reviewer-task.md`.
- **Script**: `scripts/lead-qc.sh` (QC độc lập nhiều video), `scripts/make-cc0-music.py` (nhạc 110 BPM + 9 SFX CC0), `scripts/install-kit.sh` (chỉ dùng khi nhận kit mới).
- **License CC0**: `licenses/CC0-audio.md`.

## 5. Quy trình tối thiểu (mỗi video; playbook chi tiết hoá)

1. `brief.md` (1 trang) + `shotlist.md`.
2. `facts.md` — trace mọi claim.
3. `script.json` → `storyboard.json` → `cues.json` (theo schema kit). Riêng `product-promo` (music-only): thay bằng `data/product.json` + `build-promo`; `profile-intro`: `data/profile.json` + ảnh; `english-learning`: data bài học theo schema kit.
4. Voice VieNeu **1 take** + align (trừ `explainer`, `product-promo`, `profile-intro`, `english-learning` — music-only, không voice).
5. Nhạc + timeline + mix (4–6 dB dưới voice ở busy section; kit music-only dùng bed bundled, không mix voice).
6. Snapshot → tự soi contact sheet.
7. Gate A report → reviewer stamp; Gate B frames → reviewer stamp.
8. Render bằng script có receipt → gate C stamp.
9. Đóng gói `out/` + README + QC report; ghi 1–3 bài học.

## 5b. Examples

**1. Người dùng nói "làm video về quán ăn"**

- **User:** "làm video bán đồ ăn vặt cho quán em"
- **Action:** Chọn kit `farm-market` (1 kit duy nhất), đọc playbook của kit đó, rồi dựng.
- **Guidance:** Luật cứng là 1 video = đúng 1 kit. Quán ăn bán sản phẩm là `farm-market`;
  không trộn với `product-promo` dù nghe cũng giống.
- **out:** "Dùng kit farm-market. Cần 3-5 ảnh thật của món và một clip ngắn."

**2. Người dùng đòi trộn hai kit**

- **User:** "làm nửa video kiểu so sánh, nửa kiểu giới thiệu sản phẩm"
- **Action:** Từ chối trộn. Đề xuất chọn một kit và làm hai video riêng nếu cần cả hai.
- **Guidance:** Trộn kit là anti-pattern số một của router này: mỗi kit có playbook, gate
  QC và nhịp riêng, trộn thì không gate nào chạy đúng.
- **out:** "Không trộn được. Anh muốn video so sánh trước hay giới thiệu trước?"

## 6. Anti-patterns## 6. Anti-patterns

- Trộn look/audio của nhiều kit trong 1 video; xoay kit cho series cùng chủ đề.
- Render trước khi gate A/B pass; tự stamp gate.
- Sửa input sau stamp B rồi vẫn dùng stamp cũ.
- Bịa số/claim; nói "miễn phí" thành "thương mại tự do".
- Voice từng scene hoặc chạy voice song song (giọng lệch).
- Re-encode/trim master sau gate C.

Chi tiết license & nguồn gốc engine kit: [`NOTICE.md`](NOTICE.md).

## Custom formats (ngoài 8 kit)

Nếu chủ đề là **so sánh 2 bên theo tiêu chí** hoặc **bẻ hiểu lầm** — không dùng 8 kit. Dùng skill `sokinl-custom-formats`:
- `formats/faceoff` — Face-off 35–45s
- `formats/mythfact` — Myth vs Fact 20–30s
- Template Remotion data-driven + content playbook insight-first + QC pipeline.
