# CAPABILITY REPORT — video templates (2026-10-23)

## TL;DR

| Cách đếm | Số lượng |
|---|---|
| **Loại video sản xuất được ngay** | **7 loại** (5 kit + 2 custom format) |
| **Template codebase** | **6** (5 kit HyperFrames + 1 custom Remotion dùng chung) |
| **Template/look/format chọn được** | **10** (8 look của 5 kit + 2 format custom) |
| Đường ad-hoc ngoài template | 1 (`ds-tao-video` — Remotion/FFmpeg, không tính là template chuẩn hoá) |

Tất cả đều **9:16 – 1080×1920**, tiếng Việt mặc định (trừ explainer music-only), brand SoKinL AI.

## Bảng chi tiết

| # | Loại video | Template codebase | Look/format | Thời lượng | Voice | Engine / gate |
|---|---|---|---|---|---|---|
| 1 | **Farm market** — bán nông sản từ ảnh/clip người bán | 1 | **3 look**: kraft, gift, fresh | 25–45s | VieNeu VI | HyperFrames · gate A/B/C |
| 2 | **Tech brief** — tin/khái niệm công nghệ trên bảng vẽ dần | 1 | **2 look**: night-teal (tin), grid-whiteboard (data/code) | 60–240s | VieNeu VI | HyperFrames · gate A/B/C |
| 3 | **Comic hype** — ra mắt/sale/hype theo comic | 1 | **1 look** comic-book | 20–60s | VieNeu VI | HyperFrames · gate A/B/C |
| 4 | **Option compare (Basic)** — chọn 1 trong 3–4 lựa chọn dễ lẫn | 1 | **1 look**: CRT signal HUD | 40–56s | VieNeu VI | HyperFrames · gate A/B/C |
| 5 | **Explainer AI for business** — giải thích AI agent cho chủ doanh nghiệp | 1 | **1 style** pencil-sketch robot (music-only) | 60–90s | Không voice | HyperFrames · gate A/B/C |
| 6 | **Face-off** — so sánh 2 bên theo 3 tiêu chí | **1 (dùng chung)** | **1 layout** Broadcast Paper 03B | 35–45s | VieNeu `Hải Đăng` | Remotion 4 · QC 10/10 + reviewer |
| 7 | **Myth vs Fact** — bẻ 2 hiểu lầm có nguồn | **1 (dùng chung)** | **1 layout** Broadcast Paper 03B | 20–30s | VieNeu `Hải Đăng` | Remotion 4 · QC 10/10 + reviewer |

**Cộng:** 6 template codebase · 10 template/look/format · 7 loại video.

## Chi tiết từng nhóm

### 5 kit (HyperFrames) — 5 codebase, 8 look
- `sokinl-video` router + 5 playbook `sokinl-kit-*`.
- Farm market: 3 look nhưng **cùng 1 storyboard + data shape** → nhân bản bằng `--style`.
- Tech brief: 2 look dùng **cùng scene types**, khác CSS look.
- Comic hype: 1 look; biến thiên bằng script/số liệu.
- Option compare Basic: 1 look; **Pro edition +4 look chưa cài**.
- Explainer: 1 style; **voice edition chưa cài**.

### 2 custom format (Remotion 4) — 1 codebase, 2 format
- Skill `sokinl-custom-formats`: `template/` data-driven, `data/video.json` quyết định Face-off hay Myth vs Fact.
- Face-off: cố định 3 tiêu chí; Myth vs Fact: cố định 2 cặp.
- QC/loudnorm/SRT/poster tự động; review ≠ author.

## Chưa tính vào con số (chưa production-ready)

- **Option compare Pro**: +4 look (card-table, terminal-amber, titanium-select, industrial-panel) — chưa cài.
- **Explainer voice edition**: có narrator + karaoke — chưa cài.
- **Aspect khác 9:16**: không có template hoàn chỉnh (comic có file `aspects/square-1x1.json` nhưng chưa nằm trong quy trình test/gate → không tính).
- **Ad-hoc**: `ds-tao-video` (20 repo tham chiếu) làm được nhiều kiểu video nhưng không phải template chuẩn hoá, không có schema/QC cố định.
- **Skill khác**: `manim-video`, `ui-demo`, `video-editing`, `google-flow-scripting`, `fal-ai-media` là capability riêng, không thuộc dây chuyền kit/template SoKinL.

## Ý nghĩa cho sản xuất

- **7 loại** đủ phủ các nhu cầu chính: bán hàng, tin tức/giải thích, hype, chọn phương án, explainer AI, so sánh 2 bên, đính chính.
- **6 codebase** là chi phí bảo trì thật; **10 look/format** là lựa chọn cho người xem — không cần nhân codebase theo look.
- Muốn tăng độ đa dạng: thêm **look/format** (rẻ, dùng data/CSS) trước khi thêm codebase mới (đắt).
- Giới hạn cần nhớ: template chỉ giải phóng phần format/render/QC; **chất lượng nội dung vẫn phụ thuộc brief + insight + review** (xem `sokinl-custom-formats/references/content-playbook.md`).

## Đường dẫn

- Router 5 kit: `~/.claude/skills/sokinl-video/SKILL.md` + `~/.claude/skills/sokinl-kit-*/SKILL.md`.
- 5 kit gốc: `~/.claude/skills/agentvid-motion-*` + `explainer-ai-for-business-music`.
- Custom formats: `~/.claude/skills/sokinl-custom-formats/` · zip `sokinl-custom-formats-skillpack.zip`.
- Video mẫu custom: `custom-faceoff-proof-10s/out/{faceoff,mythfact}/master-9x16.mp4`.


## 8. Cập nhật A equivalent (2026-10-23 14:05)

- **Option Pro-equivalent:** 5 look (crt-signal-hud + card-table + terminal-amber + titanium-select + industrial-panel); 4 demo 5s 1080×1920 pass; cài `~/.claude/skills/agentvid-motion-option-compare-pro-9x16/` (experimental, không có source Pro official).
- **Explainer Voice-equivalent:** narrator VieNeu + karaoke captions; demo 10s 1080×1920 pass; cài `~/.claude/skills/explainer-ai-for-business-voice/` (experimental).
- **Tổng look hiện tại: 14** = farm 3 + tech 2 + comic 1 + option 5 + explainer 1 + custom 2.
- Chưa wire router/studio; 2 skill mới dùng độc lập.
