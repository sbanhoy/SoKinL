# HANDOFF — kit-reviewer — kiểm định ĐỘC LẬP cài đặt kit #6 `agentvid-motion-product-promo-9x16`

- **Ngày:** 2026-10-23 ~13:35 (Asia/Saigon) · **Task:** `task-4` · **Reviewer:** `kit-reviewer` (subagent, review ≠ author)
- **Tác giả được review:** `kit-integrator` (task-1) — báo cáo đối chiếu: `agentvid-kits-2026-10/HANDOFF-kit-integrator-20261023.md`
- **VERDICT: PASS** cho mục 1–3 (acceptance của task-4). Test: 1 fail **tái hiện y hệt trên bản stage gốc + hết fail khi có `python`+Pillow** ⇒ lỗi môi trường, không phải defect kit. Không phát hiện defect nào cần author fix.
- **Môi trường đo:** `node /opt/homebrew/bin/node v26.0.0`; `python` = MISSING; `python3` = /opt/homebrew/bin/python3 3.14.7 **không có Pillow**; Python bundled DSH = 3.12.14 + Pillow 12.3.0.
- **Nguyên tắc:** không sửa kit/không sửa skill khác/không render; chỉ ghi report này + `staging/reviewer-smoke-product-promo-9x16/**` (do smoke tạo).

## 0. Kết luận từng mục

| # | Mục kiểm định | Verdict | Bằng chứng (mục) |
|---|---|---|---|
| 1 | Tồn tại + cây file khớp bản stage | **PASS** | §1: 149 = 149 file, danh sách file giống hệt; `diff -rq` = đúng 8 file khác (toàn bộ là white-label) |
| 2 | White-label SoKinL AI + giữ colors gốc | **PASS** | §2: brand/theme/3 PNG md5/dims; grep video-visible 0 hit |
| 3 | Không đụng 5 kit cũ / `sokinl-*` / `sokinl-ai/**` | **PASS** | §3: mtime chứng minh; 4 file `sokinl-video/*` đổi do **task-2 (skill-author)**, không phải task-1 |
| 4 | Validate/test bản CÀI + baseline stage | **PASS (có 1 fail môi trường, tái hiện được)** | §4: cả 2 bản 107 test → 101 pass/1 fail/5 skip; shim python → 102/0/5 cả 2 bản |
| 5 | Smoke scaffold project mới | **PASS** | §5: brand "SoKinL AI" + `music only (no voice)` + brand.json đúng |
| 6 | Đối chiếu báo cáo author | **PASS, lệch nhỏ không material** | §6: bảng claim↔thực đo; author ghi "13 file scripts/**" đúng nếu grep case-sensitive |

## 1. Tồn tại + cây file (PASS)

```bash
cd ~/.claude/skills/agentvid-motion-product-promo-9x16 && find . -type f | sort | wc -l   # → 149
cd <stage> && find . -type f | sort | wc -l                                                  # → 149
diff /tmp/stage-files.txt /tmp/installed-files.txt                                           # → rỗng (FILE LISTS IDENTICAL)
diff -rq <stage> ~/.claude/skills/agentvid-motion-product-promo-9x16                        # → đúng 8 file differ
```

- Bản cài có đủ: `SKILL.md`, `scripts/`, `template/`, `references/`, `licenses/`, `aspect.json`, `theme.json`, `brand.default.json` (19 dir, 149 file).
- 8 file khác bản gốc — **đúng bằng danh sách author khai**: `SKILL.md`, `brand.default.json`, `theme.json`, `template/data/script.example.en.json`, `template/data/script.example.vi.json`, 3 PNG `template/assets/brand/logo-{dark-bg,light-bg,mark}.png`.
- 141 file còn lại giống hệt bản stage ⇒ không phát sinh sửa ngoài ý muốn.

## 2. White-label (PASS)

`cat brand.default.json` (bản cài):

```json
{ "name": "SoKinL AI", "slug": "sokinl-ai", "signature": "SoKinL AI", "signatureAt": 1,
  "tagline": "Làm video từ những gì bạn có.", "hudLabel": "SOKINL AI", "outroLine": "",
  "url": "editor.kimminso.com", "logo": "assets/brand/logo-dark-bg.png",
  "logoOnLight": "assets/brand/logo-light-bg.png", "logoMark": "assets/brand/logo-mark.png",
  "colors": { "primary": "#ff7a1a", "secondary": "#ffc21a", "accent": "#ff4d2e" } }
```

- `colors` **trùng 100%** bản gốc stage (`#ff7a1a/#ffc21a/#ff4d2e`) ⇒ giữ màu kit, đúng yêu cầu. Identity y hệt kit comic-hype đã white-label (`diff brand.default.json` = rỗng).
- `theme.json.brand` = `{name: SoKinL AI, slug: product-promo, signature: SoKinL AI, hudLabel: SOKINL AI, outroLine: "", url: editor.kimminso.com}`; colors không tồn tại trong `theme.json` (cả bản gốc), colors nằm ở `brand.default.json` — không phải thiếu. `theme.json` chỉ khác bản gốc đúng object `brand` (diff toàn file không có khác biệt nào khác).
  - Ghi chú không-blocking: `theme.brand.slug` giữ `"product-promo"` (author đã disclose §2); brand lúc render lấy từ `brand.json` nên không ảnh hưởng video.
- 3 PNG:

| File | md5 bản cài | md5 `sokinl-brand/assets/` | md5 bản stage gốc | dims |
|---|---|---|---|---|
| logo-dark-bg.png | c2393f92a95d5a15ea8ff21d7283965b | c2393f92a95d5a15ea8ff21d7283965b ✅ | d15d1bae… (AgentVid gốc) | 1200×307 |
| logo-light-bg.png | 450fc1a4b96a658f9d16128ff0b4f5ed | 450fc1a4b96a658f9d16128ff0b4f5ed ✅ | 3d7fbcb0… | 1200×307 |
| logo-mark.png | 9a83f1e041e1fd60ab15204a8b7f517a | 9a83f1e041e1fd60ab15204a8b7f517a ✅ | 5c298cf7… | 449×384 |

`hasAlpha: yes` cả logo; khớp claim author.

**grep `AgentVid|AGENTVID|Agent Vid` (loại `licenses/**`) — case-sensitive: 35 hit / 13 file, TOÀN BỘ nằm trong `scripts/**`** (comment code, env `AGENTVID_HOME`/`AGENTVID_KEYS_FILE`, User-Agent `AgentVid-extract-products`, test fixture `"Meet AgentVid."`) — khớp đúng bảng 13 file của author §3. Các file này không được render.

- **Template (thứ hiển thị lên video): case-sensitive 0 hit.** `template/index.html` 0; `template/compositions/*` 0; `template/scenes/*` 0.
- Grep rộng hơn (case-insensitive, `agentvid` lowercase) còn 3 dòng trong `template/`: `template/runtime/motion-runtime.js:1` (comment `every agentvid-motion composition`) + `template/data/script.example.{vi,en}.json:3` (`"source": "agentvid-v3/README.md"` — metadata provenance, KHÔNG render: grep `source` trong `template/scenes|compositions|runtime` chỉ thấy comment `<img>` source; scenes dùng `lines[].text/title/outro`, không đọc `script.source`). Kết luận: **không có wordmark/fact nào của AgentVid lọt lên hình**.
- `references/pipeline.md`, `references/setup-and-brand.md`: có chữ `agentvid` trong tài liệu kỹ thuật (không render) — ngoài phạm vi cần sửa.

## 3. Tầng đóng băng (PASS)

- **5 kit cũ:** `agentvid-motion-{farm-market,tech-brief,comic-hype,option-compare-basic}-9x16` + `explainer-ai-for-business-music` — tất cả còn nguyên; `SKILL.md` mtime **Oct 23 09:50**, dir mtime Oct 22/09:50 (không ghi trong cửa sổ cài 13:24–13:26).
- **`~/.claude/skills/sokinl-*`:** đủ 8 dir (7 cũ + `sokinl-kit-product-promo` mới). 4 file bị đổi mtime 13:25–13:26 (`sokinl-video/SKILL.md`, `NOTICE.md`, `references/format-strategy.md`, `sokinl-kit-product-promo/SKILL.md`) — **khớp đúng danh sách file trong `HANDOFF-skill-author-20261023.md` (= task-2, completed)**, không phải do kit-integrator: `install-kit.sh` chỉ `cp -R` zip → `DEST`, không ghi file nào khác. ⇒ không vi phạm đóng băng của task-1.
- **`sokinl-ai/**`:** file mtime mới nhất `2026-10-23 11:28:20` (`LIVE-URLS.txt`, `GO-LIVE.md`) — không có file nào đổi sau 13:23 ⇒ không bị đụng.
- **Không render:** `find . -maxdepth 3 \( -name '*.mp4' -o -name '*.webm' \) -newermt "2026-10-23 13:23"` → rỗng.
- Không có file nào ngoài kit mới/phạm vi task bị ghi trong cửa sổ cài (đã quét `~/.claude/skills -newermt 13:23` loại kit mới: chỉ 4 file sokinl của task-2).

## 4. Validate/test (PASS về kit; 1 fail = môi trường)

1. **Lệnh nguyên văn `node --test scripts/tests/`** → `Error: Cannot find module '.../scripts/tests'` — **lặp lại y hệt trên kit cũ `agentvid-motion-farm-market-9x16`** ⇒ lỗi tooling Node v26 (nhận arg thư mục), **không phải defect kit**.
2. **`cd <kit> && node --test`** (tự discover 107 test):
   - Bản CÀI: `tests 107 / pass 101 / fail 1 / skipped 5` (357 ms)
   - Bản STAGE gốc: `tests 107 / pass 101 / fail 1 / skipped 5` (329 ms) → **baseline 2 bên giống nhau**.
   - Fail duy nhất giống nhau 2 bên: `extract-products: one page -> draft json, facts, downloaded image and logo` (`scripts/tests/extract-products-run.test.mjs:21`), `TypeError: Cannot read properties of undefined (reading 'length')` tại dòng 23 — do `make()` = `spawnSync("python")` trả undefined vì máy **không có binary `python`**; `python3` 3.14.7 không có Pillow.
   - **Chứng minh độc lập là lỗi môi trường:** tạo shim `/tmp/reviewer-pp-bin/python` → Python bundled DSH (3.12.14, Pillow 12.3.0), chạy lại: bản CÀI `102 pass / 0 fail / 5 skip`; bản STAGE `102 pass / 0 fail / 5 skip` ⇒ không defect.
3. **5 skip hợp lệ (TAP):** 1 test DOM thật `# SKIP Set CHROME_PATH and GSAP_PATH...` + 4 test `# SKIP repo-only: needs kits/motion-kit/themes` — đúng như author báo.
4. Test `test_*.py` không nằm trong `node --test` — không tính, không ảnh hưởng.

## 5. Smoke scaffold độc lập (PASS)

```bash
cd "/Users/.../Content Creater"
node ~/.claude/skills/agentvid-motion-product-promo-9x16/scripts/new-project.mjs \
  agentvid-kits-2026-10/staging/reviewer-smoke-product-promo-9x16 --language=vi --style=pastel-band
# → project ready: .../reviewer-smoke-product-promo-9x16
#   style pastel-band, language vi, music only (no voice), brand "SoKinL AI"
```

- `brand.json` (project): name/slug/signature/tagline/hudLabel/url = SoKinL AI; colors `#ff7a1a/#ffc21a/#ff4d2e`; logo paths → `assets/brand/logo-*.png` (3 file md5 = sokinl-brand, kiểm ở §2).
- `data/theme.json.brand` = SoKinL AI; project có `scenes/`, `compositions/`, `runtime/`, `data/`, `assets/brand/`, `assets/audio/music/library.json`.
- Convention scaffold: **không có thư mục con `template/`** (nội dung template trải phẳng ra root) — giống hệt 5 kit cũ: `new-project.mjs:112 cpSync(join(skill,'template'), target)` ở cả kit cũ lẫn kit mới ⇒ không phải bất thường.
- Grep `AgentVid` trong project: chỉ trong `runtime/motion-runtime.js` (comment), `scripts/**` (env/comment), `data/script.example.*` (`source` metadata) — **không có text nào render lên video**; `brand.json`/`data/theme.json` sạch.
- Project smoke giữ lại tại `agentvid-kits-2026-10/staging/reviewer-smoke-product-promo-9x16/` làm bằng chứng (ngoài write scope khác).

## 6. Đối chiếu báo cáo author — chênh lệch

| Claim author | Tự đo | Kết luận |
|---|---|---|
| 149 file, khớp stage | 149 = 149, danh sách file identical | ✅ khớp |
| Sau white-label 8 file khác gốc | `diff -rq` = đúng 8 file, đúng danh sách | ✅ khớp |
| md5 3 PNG = sokinl-brand | md5 = 3/3, dims 1200×307/1200×307/449×384, alpha yes | ✅ khớp |
| brand identity = 4 kit motion trước | diff brand.default.json vs comic-hype = rỗng | ✅ khớp |
| Video-visible 0 hit AgentVid/AGENTVID | case-sensitive template/ = 0; 3 hit lowercase còn lại là comment/metadata không render | ✅ khớp (author ghi "13 file scripts/**" đúng ở case-sensitive: 35 hit/13 file) |
| 107 test: 101 pass/1 fail/5 skip | bản cài 101/1/5; **stage 101/1/5 y hệt**; shim python → 102/0/5 cả 2 | ✅ khớp |
| Fail do thiếu python+Pillow | `python` MISSING, python3 3.14.7 no Pillow; shim → 0 fail | ✅ khớp |
| 5 skip = 1 DOM + 4 repo-only | TAP đúng | ✅ khớp |
| Smoke in "music only (no voice)" + brand SoKinL AI | chạy lại độc lập: đúng | ✅ khớp |
| 5 kit cũ SKILL.md mtime Oct 23 09:50 | đúng 5 kit, mtime 09:50, dir Oct 22 | ✅ khớp |
| sokinl-ai mtime mới nhất 11:28–11:29 | max 11:28:20 | ✅ khớp |
| "Không sửa `~/.claude/skills/sokinl-video/**`" | 4 file đổi 13:25–26 **bởi task-2 skill-author** (handoff liệt kê đúng 4 file), installer chỉ ghi DEST | ✅ khớp với phần task-1; đã nêu rõ nguồn |
| zip sha256 `48a822f9…` | `shasum -a 256 ~/Downloads/agentvid-motion-product-promo-9x16.zip` = `48a822f9…` khớp staged sha | ✅ khớp |

**Chênh lệch duy nhất:** author không liệt kê 3 dòng `agentvid` lowercase trong `template/` (§2 dòng `source`, comment `motion-runtime.js`) và các hit lowercase trong `references/`, `theme.json skill_name` — tất cả là metadata/comment **không lên video**; không phải defect, chỉ là mức chi tiết của report.

## 7. Defect cần author fix

**Không có defect blocking.** Kiến nghị ngoài kit (môi trường, cho Lead):
1. Cài `python` (hoặc symlink `python`→Python bundled DSH có Pillow) trước khi chạy demo thật — `extract-products.mjs` cần cho bước extract listing; test suite cũng cần cho xanh 100%.
2. `theme.json.brand.slug = "product-promo"` giữ nguyên — chấp nhận được (author đã disclose; render dùng `brand.json`). Nếu muốn đồng nhất identity tuyệt đối mới đổi, **không bắt buộc**.
3. Kit dùng `node --test scripts/tests/` không chạy trên Node v26/24 (arg thư mục) — lỗi tooling toàn máy (kit cũ cũng vậy); playbook/router nên ghi dùng `cd <kit> && node --test`.
