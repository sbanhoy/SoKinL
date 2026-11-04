# Task: Kit #12 app-teardown — thiết bị/sản phẩm tech bung máy, 9:16

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=75
risk=normal
approved_by=anh
approved_at=2026-11-01T13:10+07:00
resource=normal
depends_on=kit10-kinetic-type
subagents=allow
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/**
write_scope=/Users/luongthanhvanlong/.claude/skills/sokinl-kit-app-teardown/**
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/SKILL.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/aspect.json
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/theme.json
qc=python3 -c "import json;a=json.load(open('/Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/aspect.json'));assert (a['width'],a['height'])==(1080,1920),a"
qc=python3 -c "import json;b=json.load(open('/Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/brand.default.json'));assert b['name']=='SoKinL AI' and b['slug']=='sokinl-ai',b"
qc=! grep -qi agentvid /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/brand.default.json
qc=python3 -c "import json;t=json.load(open('/Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/theme.json'));assert len(t['styles'])>=3,t['styles'].keys()"
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/scripts/cutout-packshot.mjs
qc=node --check /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/scripts/cutout-packshot.mjs
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/references/cards/*.md 2>/dev/null | wc -l | tr -d ' ')" -ge 6
qc=grep -qi shotcraft /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/licenses/NOTICE.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/sokinl-kit-app-teardown/SKILL.md
qc=grep -q "kitId: app-teardown" /Users/luongthanhvanlong/.claude/skills/sokinl-kit-app-teardown/SKILL.md
qc=grep -q "engine: agentvid-motion-app-teardown-9x16" /Users/luongthanhvanlong/.claude/skills/sokinl-kit-app-teardown/SKILL.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/out/proof-15s.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/out/proof-15s.mp4 | grep -q '^1080,1920,30/1$'
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/out/proof-15s.mp4 | awk '{exit !($1>=13 && $1<=32)}'
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/out/qa/*.jpg 2>/dev/null | wc -l | tr -d ' ')" -ge 6
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-app-teardown-9x16/data/product.example.json
qc=! grep -q "app-teardown" /Users/luongthanhvanlong/.claude/skills/sokinl-video/SKILL.md
-->

## Mục tiêu

Dựng **kit #12 `app-teardown`**: video 9:16 · 20–30 s · music-only — một **sản phẩm vật lý/thiết bị** được đưa lên "bàn mổ": bung lớp (exploded view), macro quét chi tiết, HUD đo thông số, rồi đóng gói bằng logo. Khác `product-promo` (bán 1–6 sản phẩm theo look book), kit này bán **cảm giác kỹ thuật – cao cấp** của MỘT thiết bị, tận dụng ảnh packshot đã cắt nền.

## Input

- **Source library (read-only):** `writings/rd-repos/video-shotcraft-2026-11/`
  - card camera: `space-camera-moves` (exploded-view + drone-dive, **CSS 3D thuần, không three.js**), `basic-3d-scene`, `overhead-camera-moves`, `crash-zoom-punch`, `tension-camera-moves`, `depth-layer-moves`
  - card effects: `fui-hud-moves`, `spotlight-sweep-moves`, `icon-performance-moves`, `slam-entrance-moves`, `scan-bracket-sweep`, `glow-flyline-moves`
  - card ui-entrance: `cloner-depth-echo`, `bezier-source-converge-merge`, `value-stagger-gradient`
  - card typography: `lead-word-zoom-assemble`; outro: `grain-dissolve` + 1 outro khác
  - `references/aesthetic-rules.md` — **đọc luật R4**: hiệu ứng toàn màn hình ≤3 lần/phim, không giật theo từng beat
- **Pipeline ảnh sản phẩm có sẵn:** `~/.claude/skills/agentvid-motion-product-promo-9x16/scripts/extract-products.mjs`, `build-promo.mjs`, `qa-promo-video.mjs`, `review-product.mjs` (đọc để hiểu contract `data/product.json`, không sửa kit đó).
- **Kit mẫu hạ tầng:** `agentvid-motion-tech-brief-9x16/scripts/` (arrange-music, render-and-verify, snapshot-scenes, make-cover).

## Việc phải làm

1. **Khung engine** `~/.claude/skills/agentvid-motion-app-teardown-9x16/` đủ 7 mục; `aspect.json` = `portrait-9x16-universal`.
2. **`theme.json` 3 style**:
   - `lab-steel` — nền than thép, ánh lạnh, grid kỹ thuật (chuẩn "bàn mổ")
   - `studio-warm` — nền kem ấm, bóng mềm, sang trọng kiểu Apple-warm
   - `neon-teardown` — nền đen, viền cyan/magenta, HUD rõ (hợp gaming/gear)
3. **`scripts/cutout-packshot.mjs`**: nhận PNG/JPG sản phẩm → tách nền (dùng `rembg` nếu có, fallback `ffmpeg` chroma/`sharp` flood-fill theo 4 góc) → xuất `public/packshot/<id>.png` trong suốt + `data/packshot.json` (`id, source, cutoutMethod, hasAlpha`). **Không** gọi API trả tiền.
4. **Vendor 8–10 card**, viết lại 9:16: `space-camera-moves`, `basic-3d-scene`, `overhead-camera-moves`, `crash-zoom-punch`, `fui-hud-moves`, `scan-bracket-sweep`, `spotlight-sweep-moves`, `slam-entrance-moves`, `cloner-depth-echo`, `grain-dissolve`. Mỗi card → `references/cards/<ten>.md` (mục đích · frame timing · số lớp/thiết bị phù hợp · bẫy 9:16).
5. **5 scene** `template/src/scenes/`: `01-hero-macro` (sản phẩm từ bóng tối, macro tới cạnh máy) · `02-exploded` (bung 3–5 lớp theo trục Z, hold ≥0.8 s) · `03-hud-specs` (3–4 thông số, mỗi số 1 nhịp) · `04-detail-cut` (2 macro cut nhanh trên chi tiết: cổng, nút, vật liệu) · `05-outro-logo` (đóng gói + signature hold ≥1 s).
6. **Data contract**: `data/product.json` = `{ "name", "category", "price?", "specs": [{"label","value"}], "layers": [{"id","label"}], "packshot": "packshot/<id>.png", "style": "lab-steel" }` + `data/product.example.json` mẫu hư cấu.
7. **Âm thanh**: bed CC0 qua `arrange-music.mjs`; SFX "hit" cho slam-entrance + whoosh cho camera (mức −12…−18 dB so với SFX đỉnh); tuyệt đối không map mỗi kick → rung toàn画面 (luật R4).
8. **Playbook** `~/.claude/skills/sokinl-kit-app-teardown/SKILL.md`: frontmatter (`kitId: app-teardown`, `engine: ...`, `output: "1080x1920 @30fps · 20–30 s · music only"`), mục: khi nào dùng (thiết bị/gear/đồ công nghệ có ≥3 chi tiết đáng khoe) · **khi nào KHÔNG dùng** (đồ ăn, mỹ phẩm, hàng 1 ảnh duy nhất) · ảnh đầu vào tối thiểu · chọn style · build · gate A/B/C · render + đóng gói.
9. **Proof**: render 15 s từ `data/product.example.json` (sản phẩm hư cấu) → `out/proof-15s.mp4` + ≥6 ảnh `out/qa/`.

## Acceptance (đo được)

- [ ] Engine 7 mục; `npx remotion studio` chạy không lỗi TS.
- [ ] `cutout-packshot.mjs` chạy được trên 1 ảnh mẫu → PNG có alpha (`hasAlpha: true`), ghi phương pháp vào manifest.
- [ ] 3 style; ≥6 card trong `references/cards/` có nguồn shotcraft + ghi chú 9:16.
- [ ] `licenses/NOTICE.md`: card/template (Apache-2.0, Vincentwei1021/video-shotcraft), font, bed CC0, công cụ tách nền.
- [ ] `out/proof-15s.mp4` 1080×1920 @30fps, dài 13–32 s, không frame đen đầu/cuối.
- [ ] ≥6 ảnh QA soi được: hero / exploded / hud / detail / outro.
- [ ] **Luật R4 tự kiểm**: ghi vào RESULT số lần hiệu ứng toàn màn hình (scale toàn画面/rung/闪帧) đã dùng — phải ≤3.
- [ ] Playbook có `kitId: app-teardown` + `engine:`.
- [ ] **Không** ghi `app-teardown` vào `~/.claude/skills/sokinl-video/SKILL.md` (qc chặn).
- [ ] Không ghi ngoài 2 `write_scope`; không sửa kit product-promo.
- [ ] `RESULT.md` ≤ 40 dòng.

## Ràng buộc

- Brand SoKinL AI; 9:16 · 1080×1920 · 30 fps; tiếng Việt đúng dấu.
- **Không sửa** `sokinl-video/`, `sokinl-ai/`, `agentvid-kits-2026-10/`, 9 kit cũ.
- Ảnh sản phẩm: chỉ dùng ảnh có quyền; sản phẩm mẫu phải là hư cấu/placeholder, không dùng logo hãng thật trong proof.
- Không bịa thông số kỹ thuật: `specs` lấy từ `data/product.json` do người dùng điền; proof dùng số hư cấu có nhãn "demo".
- Không dùng three.js/@remotion/three trừ khi CSS 3D không đủ (card gốc là CSS perspective) — nếu buộc dùng thì ghi lý do.
- 75 phút tối đa; fail 2 lần ở cùng một bước → dừng, ghi RESULT.

## Gợi ý kỹ thuật (worker được tự do hơn)

- `space-camera-moves` card gốc ghi rõ: 轴测 = `perspective 2400` + `rotateX(54°)` + `rotateZ(−34°)`; chỉ nghiêng 18°/−12° thì đọc thành "浮起" chứ không phải bung máy — giữ đúng thông số đó rồi scale cho 9:16.
- Exploded view cần **hold** sau khi bung (≥0.8 s) theo luật R1/R3 — đừng bung rồi cắt ngay.
- Tách nền: ưu tiên `rembg` nếu đã có trong máy (`which rembg`); không có thì flood-fill 4 góc + matte nhẹ bằng ffmpeg `colorkey`/`alphaextract`.
- HUD card dùng chữ mono; font mono có sẵn trong `licenses/fonts/` của tech-brief.
- Baseline: `remotion 4.0.484` + `react 19.2.7`; nếu hạ React 18 thì ghi rõ trong SKILL.md.

## Báo cáo cần có

- Tóm tắt; card đã vendor; kết quả tách nền (phương pháp + chất lượng); số lần hiệu ứng toàn màn hình; đề xuất giá bán/loại khách; việc tiếp theo (golive riêng).
