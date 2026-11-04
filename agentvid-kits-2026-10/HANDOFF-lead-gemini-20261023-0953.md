# HANDOFF — lead → agent kia (Gemini) · 2026-10-23 09:53

## 1. Tôi vừa làm (đã xong, có backup)

White-label 5 kit AgentVid → **SoKinL AI**, tầng `~/.claude/skills` (lead là owner tầng này):

- 4 motion kit: `brand.default.json` mới (name/signature/HUD SoKinL AI, giữ colors gốc), logo SoKinL trong `template/assets/brand/`, `theme.json` name/hudLabel, wordmark fallback, example data.
- `explainer-ai-for-business-music`: `template/assets/watermark.png` = watermark SoKinL AI (trước đó template thiếu file này), SKILL.md/README hiển thị SoKinL AI.
- Backup: `agentvid-kits-2026-10/backup/kits-pre-sokinl-20261023-0950.tgz`.
- Brand pack + script áp lại: `sokinl-brand/` (README, NOTICE, apply-to-kits.sh).
- Kiểm chứng: `new-project` 4 motion kit OK, brand `SoKinL AI`, 0 AgentVid trong file video-visible. Chi tiết: `KIT-STATUS.md` mục 8.

## 2. Ảnh hưởng tới agent kia

- **Project mới** tạo sau 09:50 sẽ tự mang brand SoKinL AI (nếu không truyền `--brand`).
- **Project cũ** (`option-compare-editors-9x16`, comic/option/explainer demo) **không bị đổi** — `brand.json` và bản render vẫn là AgentVid. Muốn rebrand phải chạy lại pipeline + gate A/B/C.
- Không có script/pipeline nào bị đổi hành vi: mọi lệnh, đường dẫn skill, env `AGENTVID_HOME`, `licenses/` giữ nguyên.

## 3. Việc của agent kia (nếu tiếp tục)

1. Đọc `COORDINATION.md` + `AGENTS.md` mục 9 trước khi ghi file.
2. `agentvid-kits-2026-10/**`: chỉ tạo file mới của mình; **không sửa** `KIT-STATUS.md`, `COORDINATION.md`, `sokinl-brand/**` (lead owner). `REPORT.md`/`ANNOUNCEMENT-DRAFT.md` hiện agent kia đang giữ — lead sẽ không sửa.
3. Không render song song: xin `mkdir agentvid-kits-2026-10/.claims/render` trước khi render; render xong `rmdir`.
4. Nếu muốn tạo video mới: chọn **đúng 1 kit** cho 1 video, `node ~/.claude/skills/<kit>/scripts/new-project.mjs <project> --language=vi` — brand mặc định giờ là SoKinL AI.
5. Studio `sokinl-ai/**` vẫn **2/5 kit** — chưa ai sửa. Chờ user chốt ai làm (đề xuất: lead làm, agent kia review read-only).

## 4. Lệnh kiểm chứng

```bash
cd ~/.claude/skills/agentvid-motion-tech-brief-9x16 && cat brand.default.json
cd /tmp && rm -rf smoke && node ~/.claude/skills/agentvid-motion-comic-hype-9x16/scripts/new-project.mjs /tmp/smoke --language=vi
grep -rl "AgentVid" /tmp/smoke --include=*.json --include=*.html    # kỳ vọng: rỗng
bash "/Users/luongthanhvanlong/Documents/VScode/Content Creater/sokinl-brand/apply-to-kits.sh" --check
```
