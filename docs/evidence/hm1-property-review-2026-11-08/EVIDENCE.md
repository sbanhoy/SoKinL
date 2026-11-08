# HM#1 — property + review đã đọc palette FrameJam Style (task-8)

Ảnh chứng minh: **`EVIDENCE.png`** (mở kèm `EVIDENCE.html`). Số đo bên dưới lấy từ chính các ảnh đó.

## 1. Chỗ sửa

| Tệp | Việc |
|---|---|
| `tools/map-video/style-palette.mjs` **(mới)** | Đọc palette từ `framejam-style.css` / `theme.json` entry `framejam-*`; sinh token vai trò cho 2 engine. Có CLI soi palette. |
| `tools/map-video/build.mjs` | Thêm bước 0 (resolve palette), cờ `--style`, ghi `work/framejam-style.css`, nhúng sau `<style>` của template |
| `tools/map-video/template.html` | Hex cứng → `var(--token, <hex gốc>)`; JS đọc token bằng `getComputedStyle` cho MapLibre |
| `tools/map-video/render-frames.mjs` | `MAPVIDEO_CHROME_NO_SANDBOX=1` thêm `--no-sandbox --disable-crashpad` (Chrome chết trong sandbox của máy) |
| `tools/house-review/build.mjs` | Như trên nhưng engine `house` (import resolver từ `../map-video/style-palette.mjs`) |
| `tools/house-review/template.html` | Hex cứng → `var(--token, <hex gốc>)`; thêm vai trò `--on-dark` cho chữ trên scene tối; `NEON` đọc từ token |
| `tools/*/README.md` | Mục "Palette FrameJam Style" + dòng `--style` trong bảng cờ |

Không đụng `kits/`, `sokinl-ai/**`, `~/.claude/skills/**`. Không cài dependency, không git add/commit.

## 2. Cách chứng minh (đo, không nói)

- Bản mẫu "trước khi sửa" = **bản sao nguyên trạng engine** ở `tmp/hm1-property-review/engine-baseline/`
  (chỉ vá thêm 2 cờ Chrome, không đổi nội dung trang).
- Mỗi engine render **1 frame/1 lần** (`--from N --to N+1 --out tmp/… --no-encode`), 2 chế độ:
  mặc định và có Style tối `midnight-launch` (`paper #0a0a0b · ink #f2f2f3 · accent #ff5b3a`).
- So pixel bằng `compare.mjs` (ffmpeg decode PNG → rgb24, đếm pixel lệch > 2/255, PSNR) và
  `accent-shift.mjs` (đếm pixel đổi phe xanh-lá ↔ cam/đỏ ở vùng màu nhấn).
- Lưu ý đo: **lần render đầu của Chrome khác các lần sau** (khởi động nguội). Mọi so sánh "mặc định
  trước/sau" dùng **lần render ấm** (lần 2 trở đi); bản thân baseline ấm đã được render 2 lần và trùng byte.

## 3. Số đo

| Ca | Frame | Mặc định vs baseline (trước khi sửa) | Mặc định vs Style midnight-launch |
|---|---|---|---|
| map-video · property-vanquan | f300 (t=10,0s) | **IDENTICAL**, 0 px khác, sha `2d338b5a…` cả hai | 25.532 px khác (**2,77%**), maxDiff 164, PSNR **28,77 dB**; 7.898/7.909 px màu nhấn đổi phe xanh-lá → cam (**99,9%**) |
| map-video · property-vanquan | f780 (t=26,0s) | **IDENTICAL**, 0 px, sha `9348f455…` cả hai | 36.964 px khác (**4,01%**), maxDiff 164, PSNR **29,61 dB** |
| house-review · sunview-go-dua | f630 (t=21,0s, scene số liệu nền sáng) | **IDENTICAL**, 0 px, sha `010819bb…` cả hai | 921.600 px khác (**100%**), maxDiff 233, PSNR **1,11 dB** (nền sáng → nền tối) |
| house-review · sunview-go-dua | f60 (t=2,0s, scene hook nền tối) | — | 919.924 px khác (**99,82%**), PSNR 29,26 dB |
| house-review · sunview-go-dua | f300 (t=10,0s, scene bản đồ tối) | — | 91.701 px khác (**9,95%**), maxDiff 164, PSNR 25,70 dB |

Đọc số: phần lớn khung là bản đồ tối không đổi theo Style nên %pixel toàn frame của map-video thấp
(2,8–4,0%); cái đổi là toàn bộ vùng màu nhấn — 7.898/7.909 px màu nhấn đổi phe, tức ~100% vùng accent.

Đã soi thêm 2 ca dễ hỏng (ảnh trong `EVIDENCE.png`):
- **Style tối vào scene nền tối** (house f60): lần đầu chữ hook thành đen-trên-đen vì template dùng
  `var(--paper)` cho chữ trên scene tối. Đã vá bằng vai trò `--on-dark`; xem ảnh 4.2 vs 4.1 trong sheet.
- **Style sáng vào canvas tối** (map-video): hoán paper/ink → chữ vẫn sáng, accent tối nâng sáng.

## 4. Lệnh tái lập

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
export MAPVIDEO_CHROME_NO_SANDBOX=1                     # bắt buộc trong môi trường sandbox này

# baseline (engine trước khi sửa, bản sao trong tmp)
node tmp/hm1-property-review/engine-baseline/map-video/build.mjs \
  --config out/map-video/property-vanquan/project.json \
  --out tmp/hm1-property-review/before-map-run2 --from 300 --to 301 --no-encode

# mặc định (sau khi sửa)
node tools/map-video/build.mjs --config out/map-video/property-vanquan/project.json \
  --out tmp/hm1-property-review/final-map-default-f300 --from 300 --to 301 --no-encode

# có Style tối
node tools/map-video/build.mjs --config out/map-video/property-vanquan/project.json \
  --style tmp/hm1-property-review/style-midnight-launch \
  --out tmp/hm1-property-review/after-map-midnight --from 300 --to 301 --no-encode

# house-review: đổi engine + config
node tools/house-review/build.mjs --config out/house-review/sunview-go-dua/project.json \
  --style tmp/hm1-property-review/style-midnight-launch \
  --out tmp/hm1-property-review/final-house-midnight-f630 --from 630 --to 631 --no-encode

# đo
node tmp/hm1-property-review/compare.mjs  <a.png> <b.png>
node tmp/hm1-property-review/accent-shift.mjs <a.png> <b.png>
node tools/map-video/style-palette.mjs --project out/map-video/property-vanquan --engine map
```

## 5. Cách dùng thật

Project có `framejam-style.css` (hoặc `data/framejam-style.css`, hoặc `theme.json`/`data/theme.json`
với entry `framejam-<styleId>`) là engine tự đọc — không cần cờ gì. `--style <dir|file>` chỉ để
chỉ định ngoài project (test, hoặc Style chưa kịp ghi vào project).

## 6. Rủi ro / giới hạn

- **Basemap không đổi màu theo Style**: `presets/style-dark.js` giữ nền bản đồ tối. Style sáng thì
  phần bản đồ vẫn tối, chỉ chữ/HUD/nhãn/tuyến đổi. Muốn đổi cả basemap phải sinh preset riêng (ngoài scope).
- Style có `paper`/`ink` cùng sáng hoặc cùng tối (Style hỏng) thì suy luận tối/sáng theo độ sáng `paper`;
  kết quả có thể xấu. Engine không tự chặn — cổng tương phản vẫn là `tools/kit-style-contrast.mjs`.
- Vai trò phái sinh (`--muted`, `--rule`, `--ink-soft`…) là **công thức trộn cố định** của em, không lấy
  từ Style (Style chỉ cho paper/ink/accent/surface) — khác Style gốc một chút về sắc độ phụ.
- `MAPVIDEO_CHROME_NO_SANDBOX=1` chỉ đổi cách khởi động Chrome (cần cho máy bị chặn sandbox);
  không đặt thì hành vi giữ nguyên như trước.
- Chưa render cả video để QC liên tục (đúng ràng buộc chỉ 1–2 frame/lần); rủi ro còn lại là ở các frame
  chưa soi (các cảnh chips/price/outro của house-review dùng cùng bộ token `--paper/--ink/--accent`
  nên kỳ vọng đổi màu tương tự scene f630).
