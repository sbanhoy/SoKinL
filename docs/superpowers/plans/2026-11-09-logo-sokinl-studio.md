# Logo SoKinL Studio vào web + brand-sync kit — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thay logo mới vào toàn bộ web studio (header 3 trang, icon PWA, ảnh chia sẻ) và dựng cơ chế một lệnh sync logo + danh tính mới cho mọi kit, không render video nào.

**Architecture:** Một nguồn asset duy nhất `sokinl-brand/assets/` sinh bằng ImageMagick từ ảnh gốc 1536×1024. Web trỏ vào bản copy trong `sokinl-ai/web/`. Kit nhận asset qua script `sokinl-brand/brand-sync.sh` tự quét danh sách kit, copy PNG và cập nhật phần danh tính trong `brand.default.json` (giữ `colors`).

**Tech Stack:** ImageMagick 7 (`magick`), bash, Node 22 (script sync), HTML/CSS tĩnh, service worker.

**Spec:** `docs/superpowers/specs/2026-11-09-logo-sokinl-studio-design.md`

## Global Constraints

- Không render video, không ghi vào bất kỳ `out/` của project nào.
- Không đổi `colors` trong `brand.default.json` của kit, không đổi palette web.
- Không thêm slot logo cho 6 kit thiếu slot: house-review, map, app-teardown, kinetic-type, saas-demo, property.
- Không sửa `licenses/`, `LICENSE.txt`, `skill_name`, `AGENTVID_HOME`, `~/.agentvid`.
- Màu phải lấy đúng từ ảnh gốc: navy `#001F85`, slate `#385275`, tagline `#0044CF`, cam `#FEA812`.
- Chữ trên logo: `SoKinL` (navy, đậm) + `Studio` (slate, nhạt hơn) + tagline `Create · Automate · Inspire`.
- Danh tính mới: `name`/`signature` = `SoKinL Studio`, `hudLabel` = `SOKINL STUDIO`, `tagline` = `Create · Automate · Inspire`, `url` = `studio.kimminso.com`.
- Mọi file ảnh web phải có `?v=<8 ký tự hash>` trong HTML/manifest để phá cache.

## Review Focus

- **Ảnh wordmark khai thiếu `width`/`height`:** header nhảy layout khi ảnh tải. Test ở Task 2 kiểm `img.complete && naturalWidth>0` và chiều cao header không đổi trước/sau khi tải (đo bằng cách chặn ảnh).
- **Logo trên nền tối:** bản inverse sai viền anti-alias hoặc mất chấm cam. Task 1 kiểm pixel cam còn đúng `#FEA812` và viền sạch ở 100%.
- **PWA cài sẵn vẫn icon cũ:** đổi `?v=` mà không bump `sw.js` thì icon nằm trong cache cũ. Task 3 bump cache và kiểm header response của icon mới.
- **Kit bị ghi hỏng `brand.default.json`:** script merge sai làm mất `colors` hoặc `signatureAt`. Task 4 kiểm JSON parse + `colors` giữ nguyên từng kit.
- **Kit thiếu slot bị script tạo file rác:** Task 4 phải in báo cáo, không tạo `template/assets/brand/` ở kit không có slot.

---

### Task 1: Bộ asset logo từ ảnh gốc

**Files:**
- Create: `sokinl-brand/make-logo-assets.sh`
- Create: `sokinl-brand/assets/source/logo-sokinl-studio.png` (copy ảnh gốc)
- Create: `sokinl-brand/assets/logo-wordmark.png`, `logo-wordmark-inverse.png`, `logo-light-bg.png`, `logo-dark-bg.png`, `logo-mark.png`, `watermark.png`, `og-image.png`
- Create: `sokinl-ai/web/logo-wordmark.png` (+ `@2x`), `sokinl-ai/web/og-image.png`

**Interfaces:**
- Produces: file ảnh đúng tên trên; Task 2 dùng `logo-wordmark.png` + `logo-wordmark@2x.png`; Task 3 dùng `logo-mark.png`/`og-image.png`; Task 4 dùng `logo-light-bg.png`, `logo-dark-bg.png`, `logo-mark.png`, `watermark.png`.

- [x] **Step 1: Viết `make-logo-assets.sh`**

Cắt từ ảnh gốc theo band đã đo: mark `x90..610, y229..698` (bỏ bóng đổ ở `y732..764`), wordmark `x625..1470, y292..483`, studio `x625..1470, y509..618`, tagline `x625..1470, y664..712`. Script phải: tách nền trắng bằng `-fuzz 6% -transparent white -trim`, ghép wordmark ngang (SoKinL + Studio cùng baseline, Studio scale 0.58, gap 0.14×cap), xuất `logo-wordmark.png` cao 96px và `@2x` cao 192px, bản inverse đổi navy→`#F2F6FF` slate→`#A9BCD4` tagline→`#8FB6FF` giữ nguyên pixel cam, `logo-light-bg.png`/`logo-dark-bg.png` khung 1200×307 (giữ đúng hợp đồng cũ của kit), `logo-mark.png` 384×384, `watermark.png` 192×192 trắng thuần, `og-image.png` 1200×630 nền `#F7F7F4` dùng lockup dọc đầy đủ.

- [x] **Step 2: Chạy script, kiểm kích thước**

Run: `bash sokinl-brand/make-logo-assets.sh && magick identify sokinl-brand/assets/*.png sokinl-ai/web/logo-wordmark*.png sokinl-ai/web/og-image.png`
Expected: mark 384×384, watermark 192×192, light/dark 1200×307, og 1200×630, wordmark cao 96/192.

- [x] **Step 3: Kiểm pixel cam trên bản inverse**

Run: `magick sokinl-brand/assets/logo-wordmark-inverse.png -format "%[pixel:p{...}]" info:` tại toạ độ chấm cam (lấy từ bbox dot) Expected: `#FEA812`.

- [x] **Step 4: Soi bằng mắt**

Mở `sokinl-brand/assets/logo-wordmark.png` và bản inverse bằng `read_image`, xác nhận: không viền trắng, chấm cam còn, chữ "Studio" nhỏ hơn "SoKinL", nền trong suốt.

---

### Task 2: Header 3 trang dùng wordmark ảnh

**Files:**
- Modify: `sokinl-ai/web/studio-3d-live.html:23-29` (khối `.wordmark`), `sokinl-ai/web/index.html:13`, `sokinl-ai/web/studio-v2.html:341`
- Modify: `sokinl-ai/web/studio-3d-live.css:94-95`, `sokinl-ai/web/simple.css:116`, `sokinl-ai/web/studio-v2.html:59`

**Interfaces:**
- Consumes: `logo-wordmark.png`, `logo-wordmark@2x.png` từ Task 1.
- Produces: markup chuẩn `<img class="wordmark-img" src="/logo-wordmark.png?v=<hash>" srcset="... 2x" alt="SoKinL Studio" width="110" height="26" decoding="async" fetchpriority="high">`.

- [x] **Step 1: Sửa markup 3 trang**

`studio-3d-live.html`: thay nội dung `.wordmark` thành `<a class="wordmark" href="/"><img ...></a>` giữ nguyên `em.tag-3d` phía sau. `index.html` và `studio-v2.html`: thay text `SoKinL <span>studio</span>` bằng ảnh, bọc `<a href="/">` nếu chưa có. Giữ `alt` đúng chữ để ảnh lỗi vẫn đọc được.

- [x] **Step 2: CSS**

`.wordmark{display:flex;align-items:center;gap:10px;text-decoration:none}` và `.wordmark img{height:26px;width:auto;display:block}`. Mobile (`max-width:760px`): `height:22px`. Không thêm transition/entrance cho logo. Không đụng rule `span` cũ nếu còn chỗ khác dùng.

- [x] **Step 3: Kiểm bằng Chrome thật**

Run: `node tools/browse.mjs http://127.0.0.1:4317/ tmp/eyes/logo-desktop.png --wait 3000` và `node tools/browse.mjs http://127.0.0.1:4317/ tmp/eyes/logo-mobile.png --wait 3000 --js "document.documentElement.style.setProperty('--w','390px')"`
Expected: logo nét, pill cạnh phải còn, header cao không đổi so với ảnh trước (`tmp/eyes/studio-before.png`).

- [x] **Step 4: Kiểm layout shift**

Run: `node tools/browse.mjs http://127.0.0.1:4317/ tmp/eyes/logo-cls.png --js "(()=>{const i=document.querySelector('.wordmark img');return i?{complete:i.complete,nw:i.naturalWidth,h:i.getBoundingClientRect().height}:null})()"`
Expected: `complete true`, `nw>0`, `h` trong khoảng 24..28.

---

### Task 3: Icon PWA, favicon, OG, service worker

**Files:**
- Create: `sokinl-ai/web/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-180.png`, `favicon.ico`
- Modify: `sokinl-ai/web/manifest.json`, `sokinl-ai/web/sw.js:5`, `sokinl-ai/web/studio-3d-live.html:1-20`, `index.html`, `studio-v2.html`

**Interfaces:**
- Consumes: `logo-mark.png`, `og-image.png` từ Task 1.
- Produces: manifest icons trỏ 3 file PNG với hash mới, apple-touch 180, favicon 32, `og:image` + `twitter:card` ở 3 trang.

- [x] **Step 1: Sinh icon**

Từ `logo-mark.png`: 192 và 512 trên nền trắng bo góc 22% có padding 12%; maskable 512 với safe zone 80%; apple-touch 180 nền `#F7F7F4`; favicon.ico 32.

- [x] **Step 2: Sửa manifest + head**

`manifest.json`: 3 icon mới kèm `?v=<hash>`, thêm `apple-touch-180.png` ở HTML. Thêm `<link rel="icon" type="image/png" sizes="32x32" href="/favicon.ico?v=<hash>">`, `og:image` 1200×630 + `og:image:width/height`, `twitter:card summary_large_image` cho 3 trang.

- [x] **Step 3: Bump cache**

`sw.js`: `const CACHE = "sokinl-shell-v11"`.

- [x] **Step 4: Kiểm HTTP + JSON**

Run: `for f in icon-192.png icon-512.png icon-maskable-512.png apple-touch-180.png favicon.ico logo-wordmark.png og-image.png; do curl -s -o /dev/null -w "$f %{http_code}\n" http://127.0.0.1:4317/$f; done; node -e "JSON.parse(require('fs').readFileSync('sokinl-ai/web/manifest.json'))&&console.log('manifest ok')"`
Expected: tất cả 200, `manifest ok`.

---

### Task 4: `brand-sync.sh` — một lệnh sync mọi kit

**Files:**
- Create: `sokinl-brand/brand-sync.sh` (thay vai `apply-to-kits.sh`, giữ file cũ)
- Modify: `sokinl-ai/kits/kit10-study-roadmap/engine/assets/brand/*.png`, `sokinl-ai/kits/kit10-study-roadmap/engine/brand.json`, `sokinl-ai/kits/kit10-study-roadmap/engine/engine.js:94`
- Modify (ngoài workspace, cần quyền): `~/.claude/skills/agentvid-*/template/assets/brand/*.png`, `~/.claude/skills/agentvid-*/brand.default.json`, 2 file `template/scenes/tb-main.js`

**Interfaces:**
- Consumes: `logo-light-bg.png`, `logo-dark-bg.png`, `logo-mark.png`, `watermark.png` từ Task 1.
- Produces: lệnh `bash sokinl-brand/brand-sync.sh` (ghi, có backup) và `--check` (chỉ báo); in bảng `SYNC <kit>` / `THIẾU SLOT <kit>`.

- [x] **Step 1: Viết script**

Nguồn kit: `sokinl-ai/app/kits.mjs` (`skillName`) + glob `~/.claude/skills/agentvid-*`, khử trùng lặp. Với mỗi kit: nếu có `template/assets/brand/` → copy 3 PNG (đúng tên), có `watermark*.png` thì copy, cập nhật `brand.default.json` chỉ 5 khoá danh tính, giữ nguyên phần còn lại; `sed` thay hardcode `SoKinL AI` → `SoKinL Studio` trong `template/scenes/*.js`. Nếu không có slot → in `THIẾU SLOT`, không tạo file. `--check` không ghi. Mặc định tạo backup `.tgz` trong `agentvid-kits-2026-10/backup/`.

- [x] **Step 2: Dry run**

Run: `bash sokinl-brand/brand-sync.sh --check`
Expected: 11 dòng `SYNC`, 7 dòng `THIẾU SLOT` (6 kit thiếu + `explainer-ai-for-business-music` nếu không có slot).

- [x] **Step 3: Chạy thật**

Run: `bash sokinl-brand/brand-sync.sh`
Expected: in đường dẫn backup, số kit đã sync, không lỗi JSON.

- [x] **Step 4: Kiểm JSON + colors không đổi**

Run: `for f in ~/.claude/skills/agentvid-*/brand.default.json; do node -e "const d=require('$f');console.log('$f'.split('/').slice(-2)[0], d.signature, JSON.stringify(d.colors))"; done`
Expected: `signature` = `SoKinL Studio`; `colors` giống bản backup từng kit.

- [x] **Step 5: Kit10 trong workspace**

Copy 3 PNG mới vào `sokinl-ai/kits/kit10-study-roadmap/engine/assets/brand/`, sửa `engine.js:94` alt thành `SoKinL Studio`, `brand.json` danh tính mới, giữ `colors`.

---

### Task 5: Nghiệm thu + tài liệu

**Files:**
- Modify: `sokinl-brand/README.md`, `sokinl-brand/apply-to-kits.sh` (ghi chú trỏ sang script mới)
- Create: `tmp/eyes/logo-*.png` (ảnh nghiệm thu)

- [x] **Step 1: Chạy gate**

Run: `bash tools/impeccable-agent.sh check sokinl-ai/web`; `node tools/power-gate.mjs --check sokinl-ai`
Expected: impeccable không FAIL; power-gate chạy hết, ghi output.

- [x] **Step 2: Chụp 3 trang × 2 cỡ**

Run: `node tools/browse.mjs` cho `/`, `/studio-3d-live.html`, `/studio-v2.html` ở 1440 và 390, lưu `tmp/eyes/logo-<trang>-<cỡ>.png`. Soi bằng `read_image`.

- [x] **Step 3: Cập nhật README**

`sokinl-brand/README.md`: bảng file mới, cách chạy `brand-sync.sh`, ghi rõ "đổi logo = thay ảnh gốc + chạy 1 lệnh".

- [x] **Step 4: Báo cáo**

Ghi rõ trong báo cáo: web đổi ngay; video mới có logo; video mẫu + project cũ giữ logo cũ; 6 kit thiếu slot chưa có logo.
