# Task: Kit #11 saas-demo — demo/quảng cáo web-app thật, 9:16 + 16:9

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=90
risk=normal
approved_by=anh
approved_at=2026-11-01T13:10+07:00
resource=normal
depends_on=kit12-app-teardown
subagents=allow
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/**
write_scope=/Users/luongthanhvanlong/.claude/skills/sokinl-kit-saas-demo/**
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/SKILL.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/aspect.json
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/aspect-wide.json
qc=python3 -c "import json;a=json.load(open('/Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/aspect.json'));w=json.load(open('/Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/aspect-wide.json'));assert (a['width'],a['height'])==(1080,1920) and (w['width'],w['height'])==(1920,1080),(a,w)"
qc=python3 -c "import json;b=json.load(open('/Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/brand.default.json'));assert b['name']=='SoKinL AI' and b['slug']=='sokinl-ai',b"
qc=! grep -qi agentvid /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/brand.default.json
qc=python3 -c "import json;t=json.load(open('/Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/theme.json'));assert len(t['styles'])>=3,t['styles'].keys()"
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/scripts/capture-pages.mjs
qc=node --check /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/scripts/capture-pages.mjs
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/data/captures.plan.example.json
qc=python3 -c "import json;d=json.load(open('/Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/data/captures.json'));assert d['items'] and all(i.get('url') and i.get('permission') in ('owner','public-demo','licensed') for i in d['items']),d"
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/public/captures/*.png 2>/dev/null | wc -l | tr -d ' ')" -ge 3
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/references/cards/*.md 2>/dev/null | wc -l | tr -d ' ')" -ge 6
qc=grep -qi shotcraft /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/licenses/NOTICE.md
qc=grep -qi "capture" /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/licenses/NOTICE.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/sokinl-kit-saas-demo/SKILL.md
qc=grep -q "kitId: saas-demo" /Users/luongthanhvanlong/.claude/skills/sokinl-kit-saas-demo/SKILL.md
qc=grep -q "engine: agentvid-motion-saas-demo-9x16" /Users/luongthanhvanlong/.claude/skills/sokinl-kit-saas-demo/SKILL.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/out/proof-9x16.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/out/proof-9x16.mp4 | grep -q '^1080,1920,30/1$'
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/out/proof-16x9.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/out/proof-16x9.mp4 | grep -q '^1920,1080,30/1$'
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-saas-demo-9x16/out/qa/*.jpg 2>/dev/null | wc -l | tr -d ' ')" -ge 6
qc=! grep -q "saas-demo" /Users/luongthanhvanlong/.claude/skills/sokinl-video/SKILL.md
-->

## Mục tiêu

Dựng **kit #11 `saas-demo`**: biến **trang web/app thật** (khách hoặc của mình) thành video 20–40 s — chụp trang → dựng cảnh động bằng code → xuất **9:16** (TikTok/Reels) và **16:9** (landing/YouTube) từ cùng một data. Đây là kit duy nhất trong hệ thống phục vụ được khách SaaS/indie/app launch, và là kit hưởng lợi trực tiếp nhất từ Ink Press của shotcraft.

## Input

- **Source library (read-only):** `writings/rd-repos/video-shotcraft-2026-11/`
  - `template/` (Ink Press, 16 tsx / 2.886 dòng) + `template/TEMPLATE.md` + `template/THEMES.md`
  - `references/pipeline.md` (8 phase — dùng làm khung playbook), `references/aesthetic-rules.md`, `references/final-review.md`
  - card: `references/shots/ui-entrance/*` (21), `camera/*` (10), `effects/*` (15), `transition/*` (15); demo code ở `demos/`
- **Playwright**: cần `npm i -D playwright` trong `template/` (browser đã có sẵn trong `~/Library/Caches/ms-playwright/chromium-1248`).
- **Kit mẫu:** `~/.claude/skills/agentvid-motion-tech-brief-9x16/` (scripts, brand, licenses/fonts).

## Việc phải làm

1. **Khung engine** `~/.claude/skills/agentvid-motion-saas-demo-9x16/` đủ 7 mục. Hai aspect: `aspect.json` = `portrait-9x16-universal` (copy tech-brief), `aspect-wide.json` = 1920×1080 safe box riêng cho YouTube/landing.
2. **`theme.json` 3 style**:
   - `ink-press` — adapt thẳng Ink Press: giấy ngà, mực đậm, khung báo chí (gần bản gốc nhất)
   - `studio-dark` — nền than, viền neon mảnh, bóng đổ sâu (demo SaaS hiện đại)
   - `signal-light` — nền sáng, accent cam SoKinL, card trắng nổi (an toàn cho khách doanh nghiệp)
3. **Pipeline capture** — `scripts/capture-pages.mjs`:
   - input `data/captures.plan.json`: `[{ "id": "hero", "url": "...", "viewport": "9x16|16x9|desktop", "scrollY": 0, "waitFor": ".hero", "mask": [".cookie-banner"] }]`
   - output `public/captures/<id>.png` + **`data/captures.json`** (manifest bắt buộc: `id, url, capturedAt, permission: owner|public-demo|licensed, note`)
   - chặn cứng: URL `localhost`/`file://` cho fixture; với URL ngoài phải có `--allow-remote` và `permission != owner` thì từ chối chạy.
   - `data/captures.plan.example.json` để người dùng hiểu format.
4. **Vendor 8–10 card**, mỗi card viết lại 9:16 **và** có biến thể wide: `product-card-progressive-assemble`, `card-stack`, `deck-deal-flyin`, `list-reveal`, `radial-wave`, `graze-face-tour`, `cursor-flyover`, `depth-layer-moves`, `spotlight-sweep-moves`, `glow-flyline-moves`. Mỗi card → `references/cards/<ten>.md` (mục đích · timing frame · dị bản 9:16 vs 16:9 · bẫy).
5. **5 scene** `template/src/scenes/`: `01-hook` (hero page + tên + tagline) · `02-page-tour` (graze-face/depth-layer trên capture thật) · `03-feature-assemble` (3 feature card dựng dần, mỗi card 1 capture) · `04-proof` (1 số liệu/quote, được phép để trống nếu khách không cung cấp — **không bịa**) · `05-cta-outro` (signature hold ≥1 s).
6. **Voice tuỳ chọn, không mặc định**: nếu `data/product.json` có `"voice": true` thì copy `generate-voiceover.mjs` + `align-voiceover.mjs` + `setup-vieneu.py` từ tech-brief, dùng VieNeu **Hải Đăng**; mặc định `voice: false` → music-only.
7. **Playbook** `~/.claude/skills/sokinl-kit-saas-demo/SKILL.md`: frontmatter (`kitId: saas-demo`, `engine: ...`, `output: "1080x1920 hoặc 1920x1080 @30fps · 20–40 s"`), rồi: khi nào dùng/không dùng · chuẩn bị (quyền chụp trang) · chọn style · capture · build · gate A/B/C · render 2 tỉ lệ · đóng gói.
8. **Proof**: 1 fixture HTML tự viết (`template/public/fixture/index.html`, sản phẩm hư cấu "Nếp Studio") → capture 3 ảnh → render `out/proof-9x16.mp4` (12 s) + `out/proof-16x9.mp4` (8 s) + ≥6 ảnh `out/qa/`.

## Acceptance (đo được)

- [ ] Engine 7 mục, 2 aspect, `npx remotion studio` chạy không lỗi TS.
- [ ] `capture-pages.mjs` chạy được trên fixture local → ≥3 png + `data/captures.json` đúng schema (có `permission`).
- [ ] Script **từ chối** chạy khi `permission: public-demo` mà thiếu `--allow-remote` (tự viết test nhỏ, ghi kết quả vào RESULT).
- [ ] 3 style trong `theme.json`; ≥6 card trong `references/cards/` ghi nguồn shotcraft + khác biệt 9:16/16:9.
- [ ] `licenses/NOTICE.md`: Ink Press + card (Apache-2.0, Vincentwei1021/video-shotcraft), font, bed; thêm mục **"capture policy"** (chỉ trang có quyền, che PII, không capture sau login).
- [ ] `out/proof-9x16.mp4` 1080×1920 @30fps và `out/proof-16x9.mp4` 1920×1080 @30fps, không frame đen đầu/cuối.
- [ ] ≥6 ảnh QA soi được: hook / tour / feature / proof / outro cho cả 2 tỉ lệ.
- [ ] Playbook có `kitId: saas-demo` + `engine:`.
- [ ] **Không** ghi `saas-demo` vào `~/.claude/skills/sokinl-video/SKILL.md` (qc chặn).
- [ ] Không ghi ngoài 2 `write_scope`.
- [ ] `RESULT.md` ≤ 40 dòng.

## Ràng buộc

- Brand SoKinL AI; tiếng Việt đúng dấu; 30 fps.
- **Không sửa** `sokinl-video/`, `sokinl-ai/`, `agentvid-kits-2026-10/`, 9 kit cũ.
- **Không capture** trang không phải của mình/không được phép; không capture dữ liệu cá nhân, token, dashboard nội bộ. Nghi ngờ → dừng và ghi vào RESULT.
- Không bịa số liệu/khách hàng. Fixture dùng sản phẩm hư cấu, ghi rõ "demo".
- Font phải có license kèm; ảnh capture không đóng gói vào repo nếu chưa có quyền (để `public/captures/` local).
- 90 phút tối đa; `npm install` fail 2 lần → dừng ghi lỗi.

## Gợi ý kỹ thuật (worker được tự do hơn)

- Đọc `template/TEMPLATE.md` trước: nó mô tả đúng quy trình "thay trang thật vào Ink Press" — đừng tự phát minh lại.
- `page-waterfall-wall` + `list-reveal` rất hợp scene feature; `cursor-flyover` là card ăn tiền cho demo flow.
- 16:9 không phải "zoom out từ 9:16": dùng `aspect-wide.json`, scene đọc `useVideoConfig()` để chọn layout, không hardcode số.
- Playwright: `page.setViewportSize`, `page.screenshot({clip})`, `mask` qua `page.addStyleTag` để che cookie banner/PII.
- Baseline: `remotion 4.0.484` + `react 19.2.7` (theo Ink Press). Nếu hạ tầng buộc React 18 thì ghi rõ.

## Báo cáo cần có

- Tóm tắt; danh sách card; kết quả test "từ chối capture"; nghi vấn pháp lý nếu có; đề xuất mức dùng (bán được cho loại khách nào); việc tiếp theo (golive riêng).
