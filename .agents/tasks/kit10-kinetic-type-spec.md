# Task: Kit #10 kinetic-type — chữ động 9:16 từ thư viện shot card shotcraft

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=normal
approved_by=anh
approved_at=2026-11-01T13:10+07:00
resource=normal
depends_on=
subagents=allow
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/**
write_scope=/Users/luongthanhvanlong/.claude/skills/sokinl-kit-kinetic-type/**
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/SKILL.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/aspect.json
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/brand.default.json
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/theme.json
qc=python3 -c "import json;a=json.load(open('/Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/aspect.json'));assert a['width']==1080 and a['height']==1920 and a['captions']['maxWords']==5,a"
qc=python3 -c "import json;b=json.load(open('/Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/brand.default.json'));assert b['name']=='SoKinL AI' and b['slug']=='sokinl-ai',b"
qc=! grep -qi agentvid /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/brand.default.json
qc=python3 -c "import json;t=json.load(open('/Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/theme.json'));assert len(t['styles'])>=3,t['styles'].keys()"
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/references/cards/*.md 2>/dev/null | wc -l | tr -d ' ')" -ge 6
qc=grep -qi shotcraft /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/licenses/NOTICE.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/sokinl-kit-kinetic-type/SKILL.md
qc=grep -q "kitId: kinetic-type" /Users/luongthanhvanlong/.claude/skills/sokinl-kit-kinetic-type/SKILL.md
qc=grep -q "engine: agentvid-motion-kinetic-type-9x16" /Users/luongthanhvanlong/.claude/skills/sokinl-kit-kinetic-type/SKILL.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/proof-10s.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/proof-10s.mp4 | grep -q '^1080,1920,30/1$'
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/proof-10s.mp4 | awk '{exit !($1>=9 && $1<=26)}'
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/qa/*.jpg 2>/dev/null | wc -l | tr -d ' ')" -ge 5
qc=! grep -q "kinetic-type" /Users/luongthanhvanlong/.claude/skills/sokinl-video/SKILL.md
-->

## Mục tiêu

Dựng **kit #10 `kinetic-type`**: video 9:16 · 12–25 s · **music-only, không voice** — chữ là nhân vật chính (một câu quote / một insight / 3–4 con số), động tác lấy từ 22 card typography + 8 rhythm của shotcraft. Đây là kit rẻ nhất để chứng minh dây chuyền "shotcraft → engine SoKinL", nên phải **render ra proof thật**, không chỉ viết code.

## Input

- **Source library (read-only, KHÔNG sửa):** `writings/rd-repos/video-shotcraft-2026-11/`
  - `references/shots/typography/*.md` (22 card), `references/shots/rhythm/*.md` (8 card), `references/shots/effects/*.md` (chọn 2)
  - demo code: `demos/<category>/<card>/*.tsx`
  - `references/aesthetic-rules.md` (27 luật), `references/music-beat-sync.md`
  - `references/shots/ATTRIBUTION.md` (bắt buộc đọc trước khi copy)
- **Kit mẫu để copy khuôn:** `~/.claude/skills/agentvid-motion-tech-brief-9x16/` (aspect.json, brand.default.json, theme.json, SKILL.md, scripts/)
- **Script copy nguyên (đã chạy thật):** `scripts/new-project.mjs`, `arrange-music.mjs`, `snapshot-scenes.mjs`, `render-and-verify.mjs`, `make-cover.mjs`, `fit-beat-grid.py`

## Việc phải làm

1. **Khởi tạo khung engine** `~/.claude/skills/agentvid-motion-kinetic-type-9x16/` đúng 7 mục: `SKILL.md`, `aspect.json`, `brand.default.json`, `theme.json`, `licenses/`, `references/`, `scripts/`, `template/`. Copy `aspect.json` từ tech-brief (giữ `portrait-9x16-universal`), viết lại `brand.default.json` = SoKinL AI (không chữ "agentvid"), `theme.json` với **3 style**:
   - `ink-editorial` — giấy ngà, mực đen, gạch chân marker (card `paper-title-card`, `marker-underline-title`)
   - `neon-signal` — nền tối, chữ phát sáng, glitch nhẹ (card `glitch-cycle`, `gradient-word-sweep`, `scanline-*`)
   - `kinetic-brutal` — chữ khối lớn, bung theo cụm từ (card `flying-words`, `word-relay-geometry`, `type-assembly-moves`)
2. **Vendor 8–10 card**: chọn theo 3 style trên, copy demo `.tsx` đã đọc hiểu vào `template/cards/`, **viết lại cho 9:16 và brand tokens** (không bê nguyên size 1920×1080), kèm `references/cards/<ten-card>.md` (mỗi file: mục đích, timing frame, easing, cái bẫy — chép lại phần cốt lõi từ card gốc bằng tiếng Việt, ghi nguồn).
3. **Dựng 5 scene template** trong `template/src/scenes/`: `01-hook-word` (1 từ khoá bung ra) · `02-quote-assemble` (câu 8–14 từ dựng dần, từ khoá highlight) · `03-number-slam` (1–3 con số) · `04-payoff` (câu chốt) · `05-outro` (signature SoKinL AI, hold ≥1 s — luật R1).
4. **Data contract**: `template/data/script.json` = `{ "style": "ink-editorial", "lines": [{ "text": "...", "emphasis": ["từ"] }], "numbers": [...], "music": "..." }`. Scene đọc từ JSON, không hardcode.
5. **Âm thanh**: dùng `arrange-music.mjs` + bed bundled (CC0) xếp theo beat grid; chọn 4–6 SFX "hit" gắn đúng frame word-slam, mức nhạc −12…−18 dB so với SFX đỉnh.
6. **Viết playbook** `~/.claude/skills/sokinl-kit-kinetic-type/SKILL.md`: frontmatter `name`, `description` (tiếng Việt, nêu rõ khi nào dùng), `metadata: {version: 0.1.0, kitId: kinetic-type, engine: ..., output: "1080x1920 @30fps · 12–25 s · music only"}`, rồi các mục: input tối thiểu (1 câu chốt + 3 ý), chọn style, build, gate A/B/C, render + đóng gói `out/`.
7. **Render proof**: build 1 video mẫu 10 s (dùng chính câu mẫu trong `data/script.json`) → `out/proof-10s.mp4` 1080×1920 30 fps + 5 ảnh QA `out/qa/*.jpg` (lấy từ `snapshot-scenes.mjs`).

## Acceptance (đo được)

- [ ] Engine đủ 7 mục + `template/` chạy được `remotion studio` (không lỗi TS).
- [ ] 3 style trong `theme.json`, mỗi style ≥2 card tương ứng.
- [ ] ≥6 card trong `references/cards/`, mỗi card ghi nguồn shotcraft + điểm khác bản gốc (9:16 / brand).
- [ ] `licenses/NOTICE.md` ghi: template + card học từ `Vincentwei1021/video-shotcraft` (Apache-2.0), font + bed CC0, ngày.
- [ ] `out/proof-10s.mp4` đúng 1080×1920 @30fps, dài 9–26 s, **không frame đen nào ở đầu/cuối** (tự kiểm bằng `ffmpeg blackdetect`).
- [ ] 5 ảnh `out/qa/*.jpg` soi được: hook / quote / number / payoff / outro.
- [ ] Playbook có frontmatter đúng `kitId` + `engine`.
- [ ] **Không** ghi `kinetic-type` vào `~/.claude/skills/sokinl-video/SKILL.md` (router để task golive sau — qc đã chặn).
- [ ] Không ghi file ngoài 2 `write_scope`.
- [ ] `RESULT.md` ≤ 40 dòng: file đã ghi, lệnh render, kết quả QC, rủi ro.

## Ràng buộc

- Brand: SoKinL AI · 9:16 · 1080×1920 · 30 fps · tiếng Việt đúng dấu.
- **Không** sửa `sokinl-video/`, `sokinl-ai/`, `agentvid-kits-2026-10/`, hay 9 kit cũ. Task này chỉ tạo thư mục mới.
- Không bật `create_goal`, không spawn team; render bằng script, không qua LLM.
- Font trong `licenses/fonts/` phải có giấy phép kèm theo (dùng lại font SoKinL đã có trong tech-brief).
- Nội dung mẫu không bịa số liệu; câu quote ghi rõ là mẫu.
- Thời gian tối đa 60 phút; nếu `npm install` fail 2 lần → dừng, ghi lỗi vào `RESULT.md`.

## Gợi ý kỹ thuật (worker được tự do hơn)

- Ink Press `template/src/themes/` có sẵn cách token hoá màu/font — đọc trước khi tự viết theme.
- `space-camera-moves` và các card camera **không dùng three.js** (CSS perspective), nên kit này không cần `@remotion/three`.
- Baseline stack: `remotion 4.0.484` + `react 19.2.7` (theo template shotcraft). Nếu vướng React 19, hạ về `4.0.242` + `react 18.3.1` như các kit cũ và **ghi rõ trong SKILL.md**.
- Card `flying-words` và `word-relay-geometry` dùng stagger theo index — khi lên 9:16 phải tính lại số từ/dòng (max 5 từ, 30 ký tự theo aspect.json).

## Báo cáo cần có

- Tóm tắt 5 dòng; danh sách card đã vendor (tên gốc → tên mới); style nào mạnh nhất khi soi proof; lỗi gặp + cách xử lý; việc tiếp theo (golive task riêng).
