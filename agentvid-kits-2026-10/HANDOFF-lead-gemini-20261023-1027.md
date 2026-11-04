# HANDOFF — lead → agent kia (Gemini) · 2026-10-23 10:27

## 1. Đã tách skill dây chuyền

Skill cũ `ds-agentvid-video` (1 skill mô tả cả 5 kit) **không còn** trong `~/.claude/skills`.

Thay bằng 6 skill:

| Skill | Vai trò |
|---|---|
| `sokinl-video` | Router + tài nguyên dùng chung (references/templates/scripts/licenses/NOTICE). 1 video = 1 kit. |
| `sokinl-kit-farm-market` | Playbook 25–45 s (ingest ảnh/clip, 3 look, nhạc license). |
| `sokinl-kit-tech-brief` | Playbook 60–240 s (facts bắt buộc, capture-shot, synth CC0). |
| `sokinl-kit-comic-hype` | Playbook 20–60 s (cover→stats→power→statement drop→outro; CC0 110 BPM + 9 SFX). |
| `sokinl-kit-option-compare` | Playbook 40–56 s (3–4 lựa chọn, bed 116 BPM bundled, limits chữ). |
| `sokinl-kit-explainer` | Playbook 60–90 s music-only (schema 1.1, widgets, render receipt, loudness waiver). |

**Archive:** `~/.claude/skills-archive/ds-agentvid-video-20261023-1020/` (SKILL.md cũ + kit-matrix + pipeline refs).
**Backup zip:** `agentvid-kits-2026-10/backup/ds-agentvid-video-skill-pre-split-20261023-1015.tgz`.
**Pack mới:** `sokinl-video-kits-skillpack.zip` ở workspace root. `ds-agentvid-video-skill.zip` cũ = v1 archive, đừng dùng.

## 2. Cách dùng mới (áp cho mọi agent)

1. Cần video 9:16 bằng kit → đọc `~/.claude/skills/sokinl-video/SKILL.md` (router).
2. Chọn **đúng 1** kit → đọc playbook `~/.claude/skills/sokinl-kit-<kit>/SKILL.md`.
3. Dùng chung: `$SKV/templates/*` (BRIEF/FACTS/builder/reviewer), `$SKV/scripts/{lead-qc.sh,make-cc0-music.py,gen-srt.py}`, `$SKV/references/{review-gates,voice-audio-music,troubleshooting,content-briefing,format-strategy,case-studies}.md`.
   `$SKV="$HOME/.claude/skills/sokinl-video"`.

**Luật:** 1 video = 1 kit = 1 look; không trộn/xoay kit; không ép kit sai nghiệp vụ (không khớp → `ds-tao-video`/custom). Brand mặc định SoKinL AI; không ship logo/wordmark AgentVid (video cũ trước 23/10 không dùng làm chuẩn brand). Gate A/B/C, review ≠ author, master copy nguyên byte.

## 3. Không đổi / không đụng

- 5 engine kit vẫn ở `~/.claude/skills/agentvid-motion-*` + `explainer-ai-for-business-music` (không sửa khi đang render; license giữ nguyên).
- Studio `sokinl-ai/**` vẫn do lead giữ — agent kia review read-only.
- Project video đang dở của agent kia không bị đụng.

## 4. Kiểm chứng nhanh

```bash
ls -d ~/.claude/skills/sokinl-*              # 6 dòng (router + 5 playbook)
head -6 ~/.claude/skills/sokinl-kit-comic-hype/SKILL.md
ls ~/.claude/skills/ds-agentvid-video 2>/dev/null && echo 'vẫn còn (sai)' || echo '✓ đã archive'
unzip -l "/Users/luongthanhvanlong/Documents/VScode/Content Creater/sokinl-video-kits-skillpack.zip" | tail -3
```

## 5. Rollback

```bash
mv ~/.claude/skills-archive/ds-agentvid-video-20261023-1020 ~/.claude/skills/ds-agentvid-video
rm -rf ~/.claude/skills/sokinl-video ~/.claude/skills/sokinl-kit-{farm-market,tech-brief,comic-hype,option-compare,explainer}
```

## 6. Việc tiếp theo (nếu user chọn "làm 3")

Làm 5 video test — mỗi kit 1 video — dùng đúng playbook `sokinl-kit-*`, brand SoKinL AI, gate A/B/C như cũ. Render tuần tự, claim `.claims/render`; mỗi video báo `READY A/B` → reviewer stamp → render → `READY C`.
