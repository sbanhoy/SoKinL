# Task: Kit #10b "kinetic-type trên nền tech-brief" — kế thừa hệ thị giác, cắm motion card shotcraft

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=normal
approved_by=anh
approved_at=2026-11-01T14:20+07:00
resource=normal
depends_on=kit10-kinetic-type-v03
subagents=allow
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/**
write_scope=/Users/luongthanhvanlong/.claude/skills/sokinl-kit-kinetic-type/SKILL.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/SKILL.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/aspect.json
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/brand.default.json
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/theme.json
qc=python3 -c "import json;a=json.load(open('/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/aspect.json'));assert (a['width'],a['height'])==(1080,1920),a"
qc=python3 -c "import json;b=json.load(open('/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/brand.default.json'));assert b['name']=='SoKinL AI' and b['slug']=='sokinl-ai',b"
qc=! grep -qi agentvid /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/brand.default.json
qc=diff -r /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/template/runtime /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/template/runtime
qc=test "$(cd /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16 && find . -type f -not -path '*/node_modules/*' -not -path './out/*' -print0 | sort -z | xargs -0 shasum | shasum | cut -d' ' -f1)" = "171095be6a93755c20813e73ecd9a2dd1ba8665a"
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/references/cards/*.md 2>/dev/null | wc -l | tr -d ' ')" -ge 6
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/proof-10s.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/proof-10s.mp4 | grep -q '^1080,1920,30/1$'
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/proof-10s.mp4 | awk '{exit !($1>=9 && $1<=14)}'
qc=python3 tools/kit-gate/qc-frames.py --dir /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/qa --min-bbox 0.40 --min-std 30 --safe-top 300 --safe-bottom 1620 --safe-left 60 --safe-right 1020 --min-frames 5
qc=grep -q "engine: agentvid-motion-tech-type-9x16" /Users/luongthanhvanlong/.claude/skills/sokinl-kit-kinetic-type/SKILL.md
qc=grep -q "version: 0.4.0" /Users/luongthanhvanlong/.claude/skills/sokinl-kit-kinetic-type/SKILL.md
qc=! grep -q "kinetic-type" /Users/luongthanhvanlong/.claude/skills/sokinl-video/SKILL.md
-->

## Vì sao có task này (đọc, đừng bỏ)

Ba vòng tự dựng look mới (`kit10` v0.1 → v0.3) kẹt ở **5,5/10**: worker free dựng đúng khung nhưng không viết ra được *gu*. Kết luận đã chốt với anh: **không xây look từ trang trắng nữa — kế thừa hệ thị giác của `agentvid-motion-tech-brief-9x16`** (kit đã trưởng thành, đã ra nhiều video thật), rồi chỉ **cắm motion card của shotcraft** vào.

Catalog kỹ thuật của tech-brief (đọc trước khi làm): `template/runtime/` (motion primitives), `template/scenes/`, `template/styles/`, `template/data/`, `scripts/` (26 script đã chạy thật), `references/pipeline.md`, `references/craft.md`, `references/review-gates.md`.

## Mục tiêu

Tạo engine mới `agentvid-motion-tech-type-9x16` = **bản sao có chủ đích của tech-brief** (giữ nguyên runtime, scripts, aspect, brand, 2 style gốc) **+ 3 scene chữ động + 6 card shotcraft**, sao cho chất lượng sàn = chất lượng tech-brief, không phải gu model. Kit `kinetic-type` chuyển sang engine này (playbook `version: 0.4.0`).

## Việc phải làm

1. **Nhân bản có kiểm soát**: `cp -R ~/.claude/skills/agentvid-motion-tech-brief-9x16 ~/.claude/skills/agentvid-motion-tech-type-9x16` (bỏ `node_modules`, `out` cũ nếu có). **Giữ nguyên `template/runtime/` từng byte** — qc `diff -r` sẽ chứng minh.
2. **Đổi danh tính**: `SKILL.md` (name/description riêng cho chữ động), `theme.json` (`skill_name`, `title`, giữ 2 style `night-teal` + `grid-whiteboard`, thêm **1 style mới `paper-type`** = giấy ngà + mực đậm, cắm từ token sẵn có), giữ nguyên `aspect.json` + `brand.default.json`.
3. **3 scene mới** trong hệ scene của tech-brief (đăng ký đúng chỗ, cùng API, cùng `useCurrentFrame` pattern — **không** dùng `useFrame`):
   - `hook-word` — 1 từ khoá bung ra (card `lead-word-zoom-assemble` + `flying-words`)
   - `quote-assemble` — câu 8–14 từ dựng dần, từ khoá highlight (card `type-assembly-moves`)
   - `number-slam` — 1–3 con số, mỗi số 1 nhịp (card `countdown-arc-scatter`)
4. **6 card shotcraft** port vào `template/motion/`, **viết lại theo token + nhịp của tech-brief** (không copy size 1920×1080, không copy font lạ): `lead-word-zoom-assemble`, `flying-words`, `type-assembly-moves`, `countdown-arc-scatter`, `marker-underline-title`, `word-relay-geometry`. Mỗi card → `references/cards/<ten>.md` (mục đích · frame timing · đã đổi gì so bản gốc · bẫy).
5. **Data contract**: dùng đúng contract `template/data/` mà tech-brief đang dùng; chỉ **thêm** trường `lines[]` cho 3 scene mới, không đổi trường cũ (không phá video tech-brief nếu ai copy ngược).
6. **Render proof 10 s** (music-only, không voice): `out/proof-10s.mp4` 1080×1920 @30fps + 5 ảnh `out/qa/0*.jpg`. Âm thanh dùng `scripts/arrange-music.mjs` + bed CC0 sẵn có.
7. **Playbook** `sokinl-kit-kinetic-type/SKILL.md`: `version: 0.4.0`, `engine: agentvid-motion-tech-type-9x16`, thêm 3 dòng ghi rõ **engine cũ (v0.1–v0.3) hạ xuống "tham chiếu — không dùng để sản xuất"**, và lý do (kế thừa tech-brief để giữ sàn chất lượng).
8. **`out/qa/VISION-REVIEW.md`** ≤25 dòng: 3 frame nào, điểm tự chấm, 3 chỗ còn yếu.

## Acceptance (đo được)

- [ ] `diff -r tech-brief/template/runtime tech-type/template/runtime` → **rỗng**.
- [ ] **tech-brief nguyên vẹn**: checksum toàn thư mục (trừ `node_modules`, `out`) vẫn = `171095be6a93755c20813e73ecd9a2dd1ba8665a`.
- [ ] 6 card + 3 scene mới chạy được; `npx tsc --noEmit` (hoặc `remotion studio` build) không lỗi.
- [ ] Proof 1080×1920 @30fps, 9–14 s, không frame đen đầu/cuối.
- [ ] Gate ảnh pass: bbox ≥40 %, std ≥30, safe box y300–1620 / x60–1020.
- [ ] Playbook `version: 0.4.0` + `engine: agentvid-motion-tech-type-9x16`.
- [ ] **Không** chạm `sokinl-video/SKILL.md`, `sokinl-ai/`, tech-brief, kit product-promo.
- [ ] `RESULT.md` ≤ 40 dòng: cái gì copy nguyên, cái gì viết mới, bảng bbox/std, so sánh cảm giác với 3 scene tech-brief gốc.

## Ràng buộc

- Không `useFrame()`, không three.js trừ khi runtime tech-brief đã có sẵn.
- Không sửa, không "dọn" tech-brief. Chỉ đọc và copy.
- Không thêm dependency mới (dùng đúng `template/package.json` của tech-brief).
- Không đổi aspect/brand chuẩn; 9:16 · 30 fps · tiếng Việt đúng dấu.
- 60 phút; nếu `cp -R` làm hỏng cấu trúc (thiếu runtime) → dừng, ghi lỗi, không tự chế lại runtime.

## Gợi ý kỹ thuật (worker được tự do hơn)

- Copy bằng `rsync -a --exclude node_modules --exclude out` để giữ nguyên quyền/quan hệ file.
- 3 scene mới nên **mô phỏng cấu trúc** một scene tech-brief đang tốt (đọc `template/scenes/` trước, chép pattern hold/enter/exit) — đó chính là "kế thừa".
- Card shotcraft chỉ lấy **nhịp + easing + thứ tự layer**; màu/font/kích thước lấy từ token tech-brief.
- Nếu scene mới cần thêm timing, thêm vào `template/data/` theo đúng kiểu tech-brief đang dùng, đừng tạo hệ thứ hai.

## Báo cáo cần có

- Danh sách file copy nguyên vs viết mới; checksum tech-brief sau khi xong; bảng gate; 3 điểm mạnh/yếu so với kit10 v0.3.
