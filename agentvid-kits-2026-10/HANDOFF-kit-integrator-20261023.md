# HANDOFF — kit-integrator — kit #6 `agentvid-motion-product-promo-9x16`

- **Ngày:** 2026-10-23 ~13:25 (Asia/Saigon)
- **Task:** `task-1` — Cài + white-label kit #6 product-promo vào skill tier
- **Trạng thái:** ✅ DONE (có 1 fail test mang tính môi trường, xem §4 — không giấu)
- **Kit đã cài:** `~/.claude/skills/agentvid-motion-product-promo-9x16/` (149 file, khớp bản stage)
- **Smoke project:** `agentvid-kits-2026-10/staging/smoke-product-promo-9x16/`
- **Không render video, không ffmpeg; không đụng 5 kit cũ / `sokinl-ai/**` / `~/.claude/skills/sokinl-*`.**

## 1. Lệnh đã chạy

```bash
# 0) Kiểm tra đích chưa tồn tại (điều kiện bắt buộc) — OK, chưa có kit product-promo
ls -d ~/.claude/skills/*product-promo*        # → không có

# 1) Verify zip nguồn
shasum -a 256 ~/Downloads/agentvid-motion-product-promo-9x16.zip
# 48a822f93c43dd795419b2d1f6afdf30120ae4d9b609a5e661a753b9ff5ec539  (khớp staging/product-promo-9x16.sha256)

# 2) Cài bằng script chuẩn
bash ~/.claude/skills/sokinl-video/scripts/install-kit.sh ~/Downloads/agentvid-motion-product-promo-9x16.zip
# ✓ installed: /Users/luongthanhvanlong/.claude/skills/agentvid-motion-product-promo-9x16

# 3) White-label (copy 3 PNG + brand.default.json + theme.json.brand + text patch)
cp sokinl-brand/assets/logo-{dark-bg,light-bg,mark}.png → <kit>/template/assets/brand/   # cùng tên
# node inline (cùng logic sokinl-brand/apply-to-kits.mjs, adapt cho kit này):
#   brand.default.json: {...ID, colors: colors gốc kit}; theme.json.brand: name/hudLabel/signature/url
#   thay "AgentVid"→"SoKinL AI", "AGENTVID"→"SOKINL AI", "Agent Vid."→"SoKinL AI."
#   file: template/index.html, template/data/*.example*.json, SKILL.md (theme.json do JSON edit)

# 4) Validate
cd <kit> && node --test scripts/tests/                 # exact command — xem §4 (Node v26/v24 không nhận arg thư mục)
cd <kit> && node --test                                # tương đương: tự discover 107 test
cd <kit> && node --test scripts/tests/*.test.mjs       # tương đương: explicit files
cd <kit> && PATH=/tmp/pp-test-bin:$PATH node --test scripts/tests/*.test.mjs  # +python shim (Pillow) → 0 fail

# 5) Smoke scaffold
cd <workspace> && node ~/.claude/skills/agentvid-motion-product-promo-9x16/scripts/new-project.mjs \
  agentvid-kits-2026-10/staging/smoke-product-promo-9x16 --language=vi --style=pastel-band
# → "project ready: ..." ; "style pastel-band, language vi, music only (no voice), brand "SoKinL AI""
```

## 2. Bằng chứng cài đặt

| Hạng mục | Kết quả |
|---|---|
| `SKILL.md` tồn tại | ✅ `~/.claude/skills/agentvid-motion-product-promo-9x16/SKILL.md` |
| Số file | ✅ 149 (bằng bản stage `agentvid-kits-2026-10/staging/agentvid-motion-product-promo-9x16`, `find -type f \| wc -l` = 149) |
| Trước white-label | `diff -rq` installed vs staging = IDENTICAL |
| Sau white-label | đúng 8 file khác bản gốc: `SKILL.md`, `brand.default.json`, `theme.json`, `template/data/script.example.en.json`, `template/data/script.example.vi.json`, 3 PNG `template/assets/brand/logo-*` |
| PNG brand | 3 file copy từ `sokinl-brand/assets/`, cùng tên, alpha 0–255 (trong suốt), kích thước 1200×307/1200×307/449×384 |

**md5 logo (kit = sokinl-brand = scaffold project):**

```
logo-dark-bg.png   c2393f92a95d5a15ea8ff21d7283965b   (kit, brand, smoke project — 3 nơi trùng)
logo-light-bg.png  450fc1a4b96a658f9d16128ff0b4f5ed
logo-mark.png      9a83f1e041e1fd60ab15204a8b7f517a
```

**brand.default.json** — identity y hệt 4 kit motion đã white-label trước đó (chỉ `colors` khác — giữ gốc kit `#ff7a1a/#ffc21a/#ff4d2e`):

```json
{ "name": "SoKinL AI", "slug": "sokinl-ai", "signature": "SoKinL AI", "signatureAt": 1,
  "tagline": "Làm video từ những gì bạn có.", "hudLabel": "SOKINL AI", "outroLine": "",
  "url": "editor.kimminso.com", "logo": "assets/brand/logo-dark-bg.png",
  "logoOnLight": "assets/brand/logo-light-bg.png", "logoMark": "assets/brand/logo-mark.png",
  "colors": { "primary": "#ff7a1a", "secondary": "#ffc21a", "accent": "#ff4d2e" } }
```

**theme.json.brand** (colors/styles/fonts/review giữ nguyên):

```json
{ "name": "SoKinL AI", "slug": "product-promo", "signature": "SoKinL AI",
  "hudLabel": "SOKINL AI", "outroLine": "", "url": "editor.kimminso.com" }
```

> `slug` trong theme để nguyên `product-promo` vì task chỉ yêu cầu đổi `name/hudLabel/signature/url`; brand thực tế lúc render lấy từ `brand.json` (new-project copy `brand.default.json` → `brand.json`), theme chỉ là metadata dự án.

## 3. Kiểm grep AgentVid

**File hiển thị lên video (bộ lọc như `apply-to-kits.mjs`: `brand.default.json`, `theme.json`, `SKILL.md`, toàn bộ `template/**/*.{json,html,css,js}`): 0 hit** — sạch `AgentVid` / `AGENTVID`.

- `template/index.html`: 0 chỗ (file này không có wordmark fallback — không cần patch).
- `template/data/script.example.en.json` + `.vi.json`: đã patch 3 chỗ/file (title, line cover, outro) → SoKinL AI.
- `SKILL.md`: 2 chỗ (description + `metadata.author`) → 0 hit case-sensitive.
- `theme.json`: 0 hit (chỉ còn `skill_name: "agentvid-motion-product-promo-9x16"` — định danh kỹ thuật, giữ).
- `licenses/**`: 0 hit (thuần license font OFL).

**Còn 13 file trong `scripts/**` có chữ `AgentVid`/`AGENTVID`** — tất cả là comment/identifier kỹ thuật/test fixture, không hiện lên video, **cố ý giữ** (đúng lệnh "KHÔNG sửa identifier kỹ thuật, comment code thuần kỹ thuật"):

| File | Loại | Lý do giữ |
|---|---|---|
| `scripts/extract-products.mjs` | HTTP User-Agent string `... AgentVid-extract-products` | header gửi website khi scrape, không lên video; đổi sẽ lệch hành vi mạng |
| `scripts/new-project.mjs` | comment dòng 81 | comment kỹ thuật |
| `scripts/lib/{load-api-keys,match-script-words,project-io,resolve-project-voice,vieneu-env}.mjs` | comment + env `AGENTVID_HOME`/`~/.agentvid` | định danh kỹ thuật, dùng chung explainer skills |
| `scripts/{setup-vieneu,transcribe-words-local,generate-illustration}.py` | comment + env `AGENTVID_HOME`, `AGENTVID_KEYS_FILE` | định danh kỹ thuật |
| `scripts/tests/{match-and-captions,pronounce,voice-take-split}.test.mjs` | test fixture (`"Meet AgentVid."`, `say: "Agent Vid."`) | test cố tình kiểm tra match chữ ghép/tách của brand name; đổi fixture = đổi ngữ nghĩa test |

## 4. Test result (trung thực)

Môi trường: `node` trên PATH = **v26.0.0** (Homebrew); Node bundled DSH = v24.21.0.

1. **Lệnh đúng như acceptance `node --test scripts/tests/` FAIL ở tầng tooling (không chạy được test nào):**
   `Error: Cannot find module '.../scripts/tests'` — Node v26.0.0 **và** v24.21.0 trên máy này không nhận đối số là thư mục; lỗi lặp lại y hệt với kit cũ `agentvid-motion-farm-market-9x16` ⇒ lỗi môi trường/phiên bản Node, không phải kit.
2. **Tương đương, chạy được — `cd <kit> && node --test scripts/tests/*.test.mjs` (hoặc `node --test`):**
   **107 tests: 101 pass, 1 fail, 5 skipped** (duration ~0.35 s)
3. **Fail duy nhất:** `extract-products: one page -> draft json, facts, downloaded image and logo` (`scripts/tests/extract-products-run.test.mjs:21`)
   - Nguyên nhân: fixture tạo bằng `python` (cần Pillow) → máy **không có binary `python`** (chỉ `python3`, và python3 hệ thống không có Pillow) ⇒ `spawnSync("python")` ENOENT.
   - **Fail có sẵn từ trước, không do white-label:** chạy y hệt trên bản stage nguyên gốc (`staging/agentvid-motion-product-promo-9x16`) cũng 101/1/5 với cùng lỗi.
   - **Chứng minh đây là fail môi trường:** shim `/tmp/pp-test-bin/python` → Python bundled DSH (3.12, Pillow 12.3.0), chạy lại full suite: **107 tests: 102 pass, 0 fail, 5 skipped**.
4. **5 skipped (hợp lệ, do built-skill thiếu repo-only asset):** 1 test DOM thật cần `CHROME_PATH`+`GSAP_PATH`; 4 test `repo-only: needs kits/motion-kit/themes`.
5. Python test files (`test_*.py` trong `scripts/tests/`) không nằm trong lệnh `node --test` — không chạy, không tính pass/fail.

## 5. Smoke scaffold (PASS)

```
project ready: /Users/.../agentvid-kits-2026-10/staging/smoke-product-promo-9x16
  style pastel-band, language vi, music only (no voice), brand "SoKinL AI"
```

- `brand.json`: `name = "SoKinL AI"`, slug `sokinl-ai`, signature/hudLabel/url đúng brand, colors gốc kit. ✅
- In đúng **"music only (no voice)"**. ✅
- Có `scenes/` (`promo-kit.js`, `promo-wall.js`), `compositions/` (3 html), `runtime/`, `assets/audio/music/library.json` (+ 3 raw mp3), `assets/brand/` 3 logo SoKinL, `data/product.json` + `data/theme.json`. ✅
- Lưu ý convention: kit dùng `cpSync(kit/template → project root)` nên project scaffold **không có thư mục con tên `template`**; nội dung `template/` được trải phẳng ra root — giống hệt 5 kit cũ (đã kiểm `new-project.mjs` cả 5 kit đều `cpSync(join(skill, "template"), target)` dòng 112). Kit vẫn có `template/` đầy đủ.

## 6. Tầng đóng băng (không đụng)

- 5 kit cũ: `SKILL.md` mtime vẫn `Oct 23 09:50`, thư mục mtime `Oct 22` — không ghi.
- `sokinl-ai/**`: file mtime mới nhất `Oct 23 11:28–11:29` — không ghi.
- Không render, không ffmpeg, không sửa `~/.claude/skills/sokinl-video/**`, không sửa `sokinl-brand/**`.
- Router `~/.claude/skills/sokinl-video/SKILL.md` **đã có sẵn** product-promo (6 kit, playbook `sokinl-kit-product-promo` đã tồn tại) — không cần tôi sửa.
- Chỉ ghi trong write scope: kit mới, `agentvid-kits-2026-10/staging/smoke-product-promo-9x16/**` (do smoke tạo), file handoff này.

## 7. Rủi ro / việc còn lại

1. **Chưa render video** (ngoài scope task này) — cần demo của Gemini 4 + QC để xác nhận logo/wordmark/font hiển thị đúng trên frame thật. Test + smoke chỉ chứng minh cấu trúc/brand data.
2. **Máy thiếu `python` + Pillow trên PATH** — `extract-products.mjs` (bước extract listing) cần; render/QA pipeline cũng cần Python + numpy/scipy. Đề xuất Lead cho cài `python3` + Pillow (hoặc symlink `python`→bundled Python) trước khi chạy demo thật. Đây là dependency môi trường, không phải lỗi kit.
3. **Lệnh `node --test scripts/tests/` không chạy trên Node v24/v26 của máy** (arg thư mục); dùng `cd <kit> && node --test` thay thế. Nếu muốn chuẩn hoá, cân nhắc thêm wrapper/test-runner trong playbook.
4. Cố ý giữ kỹ thuật (không phải lỗi): `skill_name`/`name: agentvid-motion-product-promo-9x16`, env `AGENTVID_HOME`/`~/.agentvid`, cross-ref `agentvid-motion-keynote-launch-16x9` trong description, `"source": "agentvid-v3/README.md"` trong script example, 13 file scripts/** ở §3.
5. **Rollback nếu cần:** `rm -rf ~/.claude/skills/agentvid-motion-product-promo-9x16` rồi cài lại từ zip (zip còn tại `~/Downloads/`, sha256 đã ghi ở §1). Không xoá gì khác.
