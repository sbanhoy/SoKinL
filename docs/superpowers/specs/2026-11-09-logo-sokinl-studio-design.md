# Đưa logo SoKinL Studio vào studio (web) + cơ chế brand tự động cho kit

Ngày: 2026-11-09 · Anh Long duyệt scopes: A (web) + sync kit không render

## Ý định và lý do

Logo mới (wordmark "SoKinL" + chấm cam, chữ "Studio", tagline "Create • Automate • Inspire", kèm mark S gradient xanh-purple) cần thay bộ nhận diện cũ đang dùng: header web là chữ text 18px, icon PWA là mark mint, video dùng wordmark mint "SoKinL AI".

Mục tiêu: người dùng mở `studio.kimminso.com` thấy đúng logo mới ở header và icon; video render **từ giờ về sau** tự có logo mới mà không phải sửa tay từng kit.

Video đã render: không đụng. Render cũ nằm trong các thư mục `out/`, chỉ template và `brand.default.json` thay đổi.

## Hiện trạng đã khảo sát

- Server chạy local `127.0.0.1:4317`, Cloudflare tunnel `studio.kimminso.com`. Sửa file web là lên ngay, không build.
- Header 3 trang: `studio-3d-live.html` (trang chính), `index.html`, `studio-v2.html`. Nền kem `#f7f7f4`, không có dark theme, mỗi kiểu video đổi da sáng. Pill "Dựng video miễn phí · Web & MCP" nằm cạnh wordmark.
- Icon: `icon.svg` (không được tham chiếu), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, apple-touch trỏ về `icon-192.png?v=hash`, `manifest.json` khai 3 icon có `?v=hash`, `sw.js` cache `sokinl-shell-v10`.
- Kit: 18 kit trong `~/.claude/skills/agentvid-*`. 11 kit có `template/assets/brand/` (3 PNG: `logo-light-bg.png`, `logo-dark-bg.png`, `logo-mark.png`), 6 kit không có slot, 1 kit (`big-canvas-mindmap`) có watermark.
- Text brand trên video đi qua `template/runtime/brand-signature.js` với hook `[data-brand="name|signature|tagline|hudLabel|url"]` và `img[data-brand-logo]`, dữ liệu từ `brand.default.json`. Chỉ 2 chỗ hardcode "SoKinL AI" (`tech-brief/template/scenes/tb-main.js`, `tech-type/template/scenes/tb-main.js`).
- `sokinl-brand/` là nguồn nhận diện duy nhất, có `make-assets.sh` (ImageMagick, font Be Vietnam Pro 800) và `apply-to-kits.sh` (đang chỉ áp 5 kit, có backup).
- Ảnh gốc anh gửi: PNG 1536×1024, nền trắng, không có file vector.

## Quyết định (anh chốt 2026-11-09)

1. Header: wordmark ngang thay chữ text, giữ nguyên pill tagline. Mark chỉ dùng cho icon/avatar, không nhét vào header.
2. Brand video đổi thành "SoKinL Studio" + tagline "Create · Automate · Inspire" cho khớp logo.
3. 6 kit thiếu slot: bỏ qua đợt này, sync 11 kit có slot trước.

## Cách làm

### 1. Bộ asset, một nguồn duy nhất

Thư mục `sokinl-brand/assets/` sinh lại từ ảnh gốc, giữ tên file cũ để kit không phải sửa đường dẫn:

| File | Kích thước | Dùng cho |
|---|---|---|
| `logo-wordmark.png` | cao 2x cho retina, nền trong suốt, màu gốc | header web (nền sáng) |
| `logo-wordmark-inverse.png` | như trên, chữ trắng + chấm cam giữ nguyên | video nền tối |
| `logo-light-bg.png` | 1200×307 | kit nền sáng (giữ đúng tỉ lệ cũ) |
| `logo-dark-bg.png` | 1200×307, bản inverse | kit nền tối |
| `logo-mark.png` | 384×384, nền trong suốt | avatar, icon |
| `watermark.png` | 192×192 | explainer, big-canvas |
| `og-image.png` | 1200×630 | chia sẻ link |
| `source/` | PNG gốc + script sinh | tái lập được |

Quy ước màu: giữ đúng màu trong ảnh gốc (navy, cam, gradient mark). Brand colors của từng kit (`brand.default.json → colors`) **không đổi**, đúng luật đã ghi trong `sokinl-brand/README.md`.

Bản inverse dựng bằng ImageMagick: tách nền trắng, mask vùng cam giữ nguyên, phần còn lại đổi sang trắng. Không cần vector, nhưng phải soát viền anti-alias ở 100%.

### 2. Web (scope A)

- `studio-3d-live.html`, `index.html`, `studio-v2.html`: wordmark đổi thành `<img>` với `alt`, `width`/`height` khai sẵn (chống nhảy layout), `decoding="async"`, `srcset` 1x/2x, `?v=<hash>`.
- CSS: `.wordmark img { height: 26px; width: auto }`, mobile 22px, không animate logo khi tải (tôn trọng `prefers-reduced-motion`), ảnh lỗi thì `alt` hiện chữ.
- `manifest.json`: 3 icon mới + hash mới, `apple-touch-icon` 180×180 riêng.
- Thêm `og:image`, `twitter:card` vào 3 trang, `og-image.png` 1200×630.
- `sw.js`: bump `sokinl-shell-v11` để máy đang cài PWA nhận icon mới.

### 3. Kit: một lệnh sync, không sửa tay

Nâng `sokinl-brand/apply-to-kits.sh` thành `sokinl-brand/brand-sync.sh`:

- Tự quét kit: đọc danh sách `skillName` trong `sokinl-ai/app/kits.mjs` + glob `~/.claude/skills/agentvid-*`, không hardcode 5 kit.
- Kit có `template/assets/brand/`: copy 3 PNG (đúng kích thước), có watermark thì copy watermark, cập nhật `brand.default.json` phần danh tính (`name`, `signature`, `tagline`, `hudLabel`, `url`), **giữ nguyên `colors`**.
- Patch 2 chỗ hardcode "SoKinL AI" trong template scenes.
- Kit không có slot: in báo cáo "thiếu slot", không tự tạo.
- `--check` chỉ báo, không ghi; mặc định backup `.tgz` trước khi ghi; in bảng kit nào đã sync, kit nào thiếu slot.
- Không render. Không đụng `licenses/`, `LICENSE.txt`, `skill_name`.

Muốn đổi logo sau này: thay ảnh gốc, chạy `bash sokinl-brand/brand-sync.sh` là xong.

### 4. Kit10 trong workspace

`sokinl-ai/kits/kit10-study-roadmap` hardcode `assets/brand/logo-light-bg.png` trong `engine.js`: thay file PNG + sửa alt text. Không đổi cấu trúc scene.

## Không làm (non-goals)

- Không render lại video nào, không đụng `out/` của project cũ.
- Không đổi palette màu của kit hay của web.
- Không thêm slot logo cho 6 kit thiếu.
- Không đụng `~/.claude/skills` ngoài 3 PNG + `brand.default.json` + 2 dòng hardcode.
- Không thiết kế lại header, chỉ thay logo.

## Nghiệm thu

1. Mở `http://127.0.0.1:4317/` bằng Chrome thật (`tools/browse.mjs`), screenshot header ở 1440px và 390px: logo hiện nét, không nhảy layout, không chớp, pill còn nguyên.
2. `curl -I` từng icon mới trả 200, `manifest.json` hợp lệ JSON, `sharp`/`identify` xác nhận đúng kích thước.
3. Mở 3 trang, kiểm `og:image` tồn tại và đúng 1200×630.
4. `bash tools/impeccable-agent.sh check sokinl-ai/web` không FAIL.
5. `node tools/power-gate.mjs --check sokinl-ai` chạy được.
6. `bash sokinl-brand/brand-sync.sh --check` in đúng 11 kit sync, 7 kit thiếu slot (6 kit + kit không slot khác nếu có).
7. Mở 1 kit template sau sync bằng browser (không render), xem logo + chữ signature đổi đúng, `brand.default.json` colors không đổi (diff chỉ phần danh tính).

## Rủi ro

- Ảnh gốc là raster: ở header retina logo có thể hơi mềm so với SVG. Chấp nhận, nếu sau này anh có SVG thì thay file là xong.
- Kit chưa render sau sync nên lỗi layout (logo quá to/nhỏ trong scene) chỉ lộ khi render video đầu tiên. Đó là lý do acceptance số 7 kiểm template bằng browser trước.
- Ghi vào `~/.claude/skills` nằm ngoài workspace, cần quyền; đã có lệnh anh "vô chỉnh toàn bộ kit".
