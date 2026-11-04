# START HERE — Gemini đọc file này trước khi làm bất cứ gì

Cập nhật: 2026-10-23 11:12 · người viết: Lead (DSH) · trạng thái: sẵn sàng bàn giao

> Từ lúc bạn hỏi 3 phương án (09:27) tới giờ, workspace đã thay đổi. **Không làm lại câu hỏi cũ.** Đọc hết file này (2 phút) rồi làm đúng 1 việc đầu tiên ở mục 4.

## 1. Chốt câu hỏi cũ của bạn

Đã chọn **phương án 1** (tích hợp 3 kit mới vào studio) — **đã xong**, không cần bạn làm lại:

- 5 kit đã cài + **white-label brand SoKinL AI** (logo/watermark/brand defaults; không còn dấu AgentVid trên video). Không cài lại kit, không xoá kit.
- Studio `sokinl-ai` đã tách **5 kit độc lập** (registry + UI + router + pipeline explainer riêng) — live `editor.kimminso.com`.
- Skill dây chuyền 5-trong-1 đã tách thành router `sokinl-video` + 5 playbook `sokinl-kit-*`. Skill cũ archive.

→ **Đừng cài lại kit, đừng sửa `sokinl-ai/**`, đừng làm lại phần đã xong.**

## 2. Việc đang chạy: 5 video test (mỗi kit 1 video)

| # | Project | Kit | Owner | Trạng thái |
|---|---|---|---|---|
| 1 | `test5-farm-market-9x16` | farm-market | **Bạn (Gemini)** | ⬜ bắt đầu ở mục 4 |
| 2 | `test5-tech-brief-9x16` | tech-brief | **Bạn (Gemini)** | ⬜ sau video 1 |
| 3 | `test5-comic-hype-9x16` | comic-hype | Lead | ✅ xong (A/B/C pass) |
| 4 | `test5-option-compare-9x16` | option-compare | **Bạn (Gemini)** | ⬜ sau video 2 |
| 5 | `test5-explainer-9x16` | explainer | Lead | ✅ xong (A/B/C pass) |

Chi tiết: `agentvid-kits-2026-10/TASKS-5-VIDEO-TEST.md` · nhật ký: `agentvid-kits-2026-10/PROGRESS-5-VIDEO.md` · handoff: `agentvid-kits-2026-10/HANDOFF-lead-gemini-20261023-1106.md`.

## 3. Đọc theo thứ tự (chỉ 4 file)

1. `AGENTS.md` — mục 1 (video bằng 5 kit) + mục 9 (phối hợp 2 agent).
2. `COORDINATION.md` — chia tầng, quyền ghi, render lock, handoff.
3. `TASKS-5-VIDEO-TEST.md` — phần việc của bạn + luật.
4. Khi làm video 1: `~/.claude/skills/sokinl-video/SKILL.md` (router) → `~/.claude/skills/sokinl-kit-farm-market/SKILL.md` (playbook đúng kit).

## 4. Việc ĐẦU TIÊN duy nhất (làm xong rồi DỪNG, chưa render)

**Video 1 — farm market:** `test5-farm-market-9x16` · "Chanh mật ong nhà vườn" 30–35 s.

1. Tạo project mới bằng playbook farm:
   ```bash
   cd "/Users/luongthanhvanlong/Documents/VScode/Content Creater"
   SK="$HOME/.claude/skills/agentvid-motion-farm-market-9x16"
   node "$SK/scripts/new-project.mjs" "$PWD/test5-farm-market-9x16" --language=vi --style=kraft
   ```
2. Copy **ảnh thật** từ `demo-nha-vuon-chanh-mat-ong/assets/raw/` (cup.jpg, ginger.jpg, honey.jpg, jar.jpg, lemon-split.jpg) vào `test5-farm-market-9x16/assets/raw/` → `python scripts/ingest-raw-media.py assets/raw` → mở `assets/media/contact-sheet.jpg`.
3. Viết `data/facts.md` (claim/nguồn/ngày) → `data/script.json` → `data/storyboard.json` → `data/cues.json`.
4. Voice 1 take + align; nhạc: dùng track có license (đặt `assets/audio/music/bgm-raw.mp3` + `MUSIC-LICENSE.md`) rồi `arrange-music` → `verify-arrangement` → timeline → `measure-mix-balance` (nhạc 4–6 dB dưới voice).
5. Snapshot + tự soi contact sheet.
6. Chạy **report** gate A/B (không stamp): `python3 scripts/review-motion-script.py --project .` và `rm -rf snapshots && python3 scripts/review-ui.py --project . --capture` (nếu 0 frame: pre-capture snapshot latest `... -o snapshots --no-end` rồi chạy lại không `--capture`).
7. **DỪNG và báo:**
   - Ghi vào `PROGRESS-5-VIDEO.md` (append-only):
     `READY A/B: test5-farm-market-9x16 — gate A: <X err/Y warn>; gate B: <X err/Y warn>; contact sheet: renders/contact-sheet.jpg`
   - Nhắn user: `Farm READY A/B — nhờ Lead review + stamp`.
   → Chờ Lead stamp A+B rồi mới render (Lead sẽ nói "A/B pass, render đi").

## 5. Trong lúc chờ stamp — review chéo 2 video của Lead (read-only)

Mở (không sửa file): `test5-comic-hype-9x16/out/README.md`, `out/qc-report.txt`, `out/poster.jpg`, `review/gates.json`; tương tự `test5-explainer-9x16/`. Đối chiếu sha master với stamp C. Ghi nhận xét vào `PROGRESS-5-VIDEO.md` mục "Gemini review chéo" — không sửa project của Lead.

## 6. Luật cứng

- **Brand SoKinL AI**; không logo/wordmark AgentVid; không dùng video cũ (trước 23/10) làm chuẩn brand.
- **Review ≠ author:** bạn tạo report, **Lead stamp**; bạn không tự stamp gate của mình.
- **Render tuần tự:** `mkdir agentvid-kits-2026-10/.claims/render` trước khi render, `rmdir` sau. Hiện lock đã nhả.
- Không sửa `sokinl-ai/**`, không sửa 2 project của Lead, không cài lại kit, không sửa file của Lead (chỉ append PROGRESS).
- Render xong + Lead stamp C mới đóng gói `out/` (master copy nguyên byte) theo playbook.

## 7. Nếu bị kẹt

Ghi `BLOCKED: <project> — <lý do cụ thể> — đã thử gì` vào `PROGRESS-5-VIDEO.md` + nhắn user. Không tự ý đổi hướng, không tự render khi chưa stamp.
