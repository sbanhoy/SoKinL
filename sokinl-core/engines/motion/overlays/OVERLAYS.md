# Lớp phủ bố cục Engine Motion v2 — Đợt 2B (c17, 14/11/2026)

Lớp phủ = file đã sửa đặt đúng đường dẫn trong project (`<kit>/<đường dẫn>`), studio chép đè lên project
mới tạo. Không sửa template kit (`~/.claude/skills/**`), không sửa project mẫu. Số đo lấy từ
`node tools/core/overlay-geometry.mjs <project> --json` (Chrome thật, viewport 1080×1920, tua
`window.__timelines.main` — GSAP paused timeline như renderer HyperFrames), trên bản sao project + lớp phủ.
Project mẫu ghi ở `SAMPLES.json`.

Vòng 2 (task `c17-overlays2`, Claude soi ảnh vòng 1) sửa đúng 3 lỗi: ô nổ comic bị cắt mép + nửa dưới panel
trống; tech chữ không to + khung 0,5 s trống; option-compare gần như không đổi. Công cụ tự soi:
`tools/core/overlay-compare.sh <kit>` (ảnh trước/sau, hàng trên gốc, hàng dưới đã phủ) + `tools/llm/look.mjs`
(hỏi model đọc ảnh qua `tools/llm/gateway.mjs`, caller `look`). Ảnh so sánh ở `/tmp/overlay-compare/<kit>.jpg`.

`overlay-geometry.mjs` vòng 2 trả thêm `fontSize` computed (px) cho từng phần tử và nhận role tuỳ chọn
(`logo`, `panel`) ngoài `content/caption/title`.

Vòng 3 (task `c17-overlays3`) — sửa hai lỗi vòng 2 bỏ lọt: option-compare **đè thanh HUD** (`#hud` ở
y372–416) và tech **xuống dòng lẻ 1 chữ**. Công cụ đo thêm: role `hud` trong `roles.json` (khai đúng phần tử
thanh đầu/chân, không khai lớp nền `inset:0`) và với mỗi phần tử CHỮ hai trường `lines` (số dòng, đếm bằng
`Range.getClientRects()` gộp theo top) + `lastLineWords` (số từ dòng cuối). Phần tử khung chỉ chứa phần tử con
(vd `.tb-it`) trả `lines: null`; chữ trong khối con (`small`, `div` — khối riêng) không tính vào dòng của
phần tử cha. Bộ kiểm `check-overlays3.mjs` dùng đúng hai trường này.

## tech (`kits/tech-brief-wifi7-9x16`)

| File | Trước | Sau |
|---|---|---|
| `tb-base.css` | board y320–1375 (1055), has-foot 320–1205, foot-zone 1205–1375 | board y320–1424 (1104), has-hdr 430–1424, foot-zone 1264–1424 |
| `tb-base.css` | caption `top:1410`, đáy 1486 | `top:1432`, cao 96 (đáy 1528) — nằm trong dải 1420–1560 |
| `tb-base.css` | `.tb-it` không đặt cỡ chữ (16 px) | `font-size:19px` (nền cỡ chữ của khối) |
| `tb-scenes.css` | title 104, row lbl/val 48/42, padding 46, row không cao | title 104, lbl/val 52/46, `.tb-row` padding 34/24 + `min-height:170`, step 60, chip 44, bar lbl/num 64/86, track 170, child b/sub 54/44, stat-label 60 |
| `scenes/tb-dom.js` | mọi item vào theo từ được đọc (cảnh 0,5 s trống) | item CẢNH ĐẦU vào ≤ 0,3 s (`ctx.start === 0`), các cảnh sau giữ nhịp lời |
| `scenes/tb-scene-tree-stack.js` | childH 590 cố định, cây tràn foot-zone | childH theo băng (630 / 474 khi có header+foot), card có `height` thật, không tràn foot-zone |

Số đo (10 khung giữa cảnh): đáy nội dung ≥ y1400 **0/10 → 10/10** (1424); đỉnh nội dung 320/430 (≤440);
caption top 1432–1439; cỡ chữ trung vị **36 → 44 px (1,222×)**; khung 0,5 s: 0 phần tử → 9 phần tử, tiêu đề
"Wi-Fi 7 nhanh gấp 2,4 lần Wi-Fi 6?" top 325.

Look (ảnh 5 khung, hàng dưới = đã phủ): *"Khung đầu hàng dưới có tiêu đề lớn… đọc được (không bị trống).
Nội dung hàng dưới phóng to rõ rệt, lấp đầy không gian tốt hơn hẳn. Không có chữ/khối nào bị cắt mép, không
đè nhau, không che phụ đề."*

## option-compare (`kits/option-compare-editors-9x16`)

| File | Trước | Sau |
|---|---|---|
| `styles/layout-crt.css` | `.oc-cols` 450–1375 (925) | 330–1424 (1094), gap 16 |
| `styles/layout-crt.css` | `.oc-card` 740–1350 (610) | 620–1360 (740) |
| `styles/layout-crt.css` | `.oc-rows` 560–1358, row 174 + gap 34 | 430–1422, row 218 + gap 40 |
| `styles/layout-crt.css` | `.oc-rule` 650–1350 (700) | 340–1424 (1084) |
| `styles/layout-crt.css` | counter/title bắt đầu y470/462 | y350 (đúng "nội dung bắt đầu ~y452" của Claude) |
| `styles/layout-crt.css` | chữ: chip 33, ans 34, q 76, pill 62, rule 62, kicker 52 | chip 40, ans 40, q 88, pill 72, rule 72, kicker 60, title 64, count 96 |
| `theme.css` | `.cap` bottom 360 → top 1480 | giữ nguyên (đã trong dải 1420–1560) |

Số đo (9 khung giữa cảnh): đáy nội dung ≥ y1400 **1/9 → 8/9** (1422–1439; khung outro không có phần tử
nội dung); đỉnh nội dung 330–350 (≤440); caption top 1480; cỡ chữ trung vị **33 → 40 px (1,212×)**.
Khung 0,5 s đọc được "1 CÁCH" + nhãn "CAPCUT".

Look: *"Thẻ/cột cao hơn, chữ to hơn, lấp khoảng trống phía dưới tốt hơn (khung 3–5); không thấy chữ/khối bị
cắt mép hoặc đè lên phụ đề."* Khung 1–2 (cảnh stack) vẫn còn khoảng trống giữa counter và cụm nhãn — đúng
thiết kế thả nhãn từng từ của cảnh hook, không phải vùng nội dung bị bỏ trống.

## Vòng 3 — số đo sau khi sửa

### tech

| File | Trước (vòng 2) | Sau (vòng 3) |
|---|---|---|
| `tb-scenes.css` | `.tb-row` padding 34/34/24, gap 24 | padding 26/28/20, gap 20; `.lbl` `flex:1 1 auto` + `min-width:0`, `.val` trần 420 px |
| `tb-scenes.css` | `.tb-stack-top` gap 22, tag 54 px → tag "chọn thiết bị" xuống 2 dòng, dòng cuối 1 chữ "bị" | gap 14, tag 50 px + `text-wrap: balance` → 1 dòng, 3 từ |
| `tb-scenes.css` | `.tb-step .card b` là inline → `text-wrap` không có tác dụng, "Cục phát Wi-Fi 7" xuống dòng lẻ "7" | `display:block` + balance → "Cục phát" / "Wi-Fi 7" |
| `tb-scenes.css` | `.tb-row .lbl`, `.tb-child b/.sub`, `.tb-note`, `.tb-cell`, `.tb-stat-*` không cân dòng | thêm `text-wrap: balance` cho 12 lớp chữ (Chrome HyperFrames hỗ trợ) |
| `tb-base.css` | `.tb-hdr` top 318 → khối chữ `small` ("802.11be") đáy y441, chồng lên `.tb-pill` của cảnh tree (đỉnh 430, 11 px) | `.tb-hdr` top 300, `small` margin-top 6→2 → đáy y419, cách nội dung 11 px |
| `roles.json` | content thiếu `.tb-hdr`, `.tb-hdr small`, `.tb-stack-top .tag`, `.tb-stat-verdict`, `.tb-stat-num`, `.tb-src`, `.tb-quote p/b`, `.tb-term .ln`, `.tb-step .note`, `.tb-leaf b/.sub`, `.tb-chead .chip`, `.tb-winner`, `.tb-seg-txt/.seg-lbl` | khai đủ 16 selector đó; thêm `hud: ["#wordmark"]` (nhãn thương hiệu cố định ở đỉnh) |

Số đo (10 khung giữa cảnh): đáy nội dung **10/10 khung = y1424**; đỉnh nội dung 320/430; caption top
1432–1439; cỡ chữ trung vị giữ **44 px** như vòng 2 (≥ 1,15× gốc); dòng cuối chỉ còn 1 chữ: **6 khung lỗi
→ 0**; chồng lấn với HUD: **0 px²** (wordmark y108–156, nội dung bắt đầu y318).

### option-compare

| File | Trước (vòng 2) | Sau (vòng 3) |
|---|---|---|
| `styles/layout-crt.css` | `.oc-cols` y330–1424, `.oc-rule` y340–1424, `.oc-title/.oc-count` y350, `.oc-rows` y430, `.oc-card` y620–1360, `.oc-kicker` y1376 | dời cả vùng nội dung xuống **y440** (đáy HUD 416 + 24): `.oc-cols` y440–1424 (984), `.oc-rule` y440–1424, `.oc-title/.oc-count` y440, `.oc-rows` y530–1414 (row 218→200, gap 40→28), `.oc-card` y560–1320 (760), `.oc-kicker` y1340–1403 |
| `styles/layout-crt.css` | `.oc-qmark` 200 px tại (80,380) — chữ "KHÔNG CÓ CÔNG CỤ…" đè dấu ngoặc | 150 px tại (58,440) + `.oc-rule div` `padding-left:120px` → chữ bắt đầu x200, không đè dấu ngoặc |
| `styles/layout-crt.css` | `.oc-chip`, `.oc-ans`, `.oc-bul div` không cân dòng ("CHUYỂN ĐỘNG, VFX" → dòng cuối "VFX") | thêm `text-wrap: balance` |
| `roles.json` | không có role HUD | thêm `hud: ["#hud", "#hud .hud-name", "#hud .hud-rec"]` |

22/12/2026: `.oc-wordmark`, `.oc-url`, `.oc-ep` bỏ toạ độ cứng, xếp chồng trong tấm nền cảnh kết của kit (tên thương hiệu hai dòng từng
đè lên địa chỉ). Hai bản CSS phải khớp nhau ở ba lớp này: `node --test tools/core/option-compare-canh-ket.test.mjs`.

Số đo (9 khung giữa cảnh): đỉnh nội dung **440** ở mọi khung (≤ 440); đáy nội dung ≥ y1400 **8/9** (outro
không có phần tử nội dung), giá trị 1403–1432; caption top 1480; chồng lấn HUD **0 px²** (trước: "1 CÁCH",
số thẻ 01–04 và chữ REC chồng nhau); dòng cuối 1 chữ: **1 → 0**.

## comic (`kits/comic-hype-free-music-sfx-9x16`)

| File | Trước | Sau |
|---|---|---|
| `scenes.css` | `.cover-burst` 330×190 tại (470,55) nhưng SVG vẫn 760×520 (thuộc tính) → bị `overflow:hidden` cắt mép phải | 300×172 tại (500,44), `svg { width:100%; height:100% }` → ô nổ nằm gọn |
| `scenes.css` | logo 180 px | logo 170 px, vẫn trong ô nổ |
| `scenes.css` | title `top:260`, 132 px | `top:290`, 140 px, rộng 640 (2 dòng), vẫn trong y350–950 |
| `scenes.css` | `.cover-sub` 40 px, sát đáy panel (bottom 34) | hộp phụ đề 56 px, `bottom:190`, chữ căn giữa — lấp nửa dưới panel |
| `scenes.css` | `cover-version` góc phải trên (đè ô nổ) | góc trái dưới, không đè |
| `scenes/comic-scenes.js` | phụ đề vào `+1,4 s` | vào `+0,18 s` (khung 0,5 s đã thấy) |
| `roles.json` | chỉ content/caption/title | thêm `logo` (`.cover-burst`, `.cover-logo`) và `panel` (`.cover`) |

Số đo khung 0,5 s: panel `[77,319,963,1361]`, logo `[586,372,890,552]` và `[648,380,819,428]` — **nằm gọn
trong panel**; tiêu đề top **586–602 → 615–632** (dải 350–950), cỡ 132 → 140 px; nửa dưới panel có hộp
"SFX cho video ngắn!" (56 px).

Look: ảnh ghép 5 khung ở 360 px/khung trả lời ô nổ "bị cắt mép phải"; cắt 2× đúng vùng đó
(`/tmp/ovcomic/cover-crop.jpg`) thì model trả lời **"không bị cắt, ô nổ nằm giữa phía trên, còn khoảng trắng
và viền panel bên phải"**, khớp số đo bbox. Bộ kiểm chính thức (`check-overlays2`, ảnh 360 px/khung) cũng
trả lời **KHÔNG**. Nửa dưới panel: *"đã có hộp chữ vàng SFX CHO VIDEO NGẮN! lấp vào khoảng trống"*; tiêu đề
*"không bị ô nổ/logo che"*.

## Ghi chú

- `roles.json` mỗi kit khai selector đo + `match` để `overlay-geometry.mjs` tự nhận project mà không cần cờ.
  Selector chọn phần tử mang nội dung thật (`.tb-it`, `.oc-col/.oc-card/.oc-row`, `.panel/.stat`), không chọn
  khung nền phủ toàn màn hay `body`; vòng 2 thêm lá chữ để `fontSize` đo đúng cỡ chữ thật.
- Ngoài sandbox DSH, `npx hyperframes@0.8.75` cần ghi cache npm; phiên này chạy với
  `npm_config_cache=/tmp/npmcache`. Trên máy Claude (không sandbox) không cần biến đó.
- Comic còn một chỗ đè có sẵn từ trước, không do lớp phủ: cảnh `music` đặt `--cap-bottom` cao hơn nên caption
  (top 1321) chồng lên panel (đáy 1382). Không sửa vì ngoài phạm vi "tiêu đề/hook" của task; ghi lại để xử lý sau.

## Vòng 4 (task `c21-layout`, 15/11/2026) — bảng tech MỎNG

Bảng mỏng = ≤ 2 mục chính và không có chân (chips/note/source). `tb-dom.js` đặt class `.tb-few` lên
scene lúc dựng, theo bảng đếm mục của từng loại cảnh (`SPARSE_ITEMS`). `.tb-board.tb-few` gom nội dung
vào giữa băng + bù header 130 px để tâm khối ~y862; từng loại cảnh phóng to trong `tb-scenes.css`.
Bảng đầy đặn (mẫu `kits/tech-brief-wifi7-9x16`: 4 row, 3 dòng compare, 4 bước flow, chips + note) không
có `.tb-few` nên giữ nguyên vòng 2–3; bộ kiểm phần B vẫn PASS.

| Cảnh mỏng (`fixture-tech-sparse-9x16`) | Trước: trống dọc / bbox / tâm / chữ | Sau |
|---|---|---|
| `s02-old` stack 2 dòng | trống 54, y300–792 (492), tâm 546, chữ 46 | trống **280**, y300–1198 (898), tâm **749**, chữ 54 |
| `s04-numbers` bars 2 thanh | trống 444, y300–1424 (1124), tâm 862, chữ 64 | trống **213**, y300–1265 (965), tâm **783**, chữ 70 |
| `s05-compare` compare 1 dòng | trống 663, y300–1424 (1124), tâm 862, chữ 46 | trống **284**, y300–1194 (894), tâm **747**, chữ 54 |
| `s06-proof` stat nhãn + số | trống 822, y320–1424 (1104), tâm 872, chữ 60 | trống **112**, y648–1096 (448), tâm **872**, chữ 70 |
| `s07-limit` flow 2 bước | trống 602, y300–1424 (1124), tâm 862, chữ 60 | trống **296**, y300–1182 (882), tâm **741**, chữ 66 |
| `s09-tips` compare (không header) | trống 715, y320–1424 (1104), tâm 872, chữ 46 | trống **0**, y571–1173 (602), tâm **872**, chữ 54 |

| File | Trước | Sau |
|---|---|---|
| `tb-base.css` | `.tb-col` cao 100% + `space-between`: mục đầu ở đỉnh, mục cuối ở đáy | `.tb-board.tb-few` `justify-content:center`, `.tb-col` `height:auto`; `.has-hdr` `padding-bottom:130px` (tâm ~y862) |
| `tb-scenes.css` | row 170, track 170, cell padding 92/24, step 196 cao/card 560 rộng, stat gap 18/num 200 | `.tb-few`: row 260, track 200, cell padding 170/28 (chữ 54), step 240 + card 880 (chữ 68), stat gap 112 + min-height 560 (num 240) |
| `scenes/tb-dom.js` | `reg()` dựng header → cảnh → foot, không phân biệt số mục | `reg()` thêm `.tb-few` khi `SPARSE_ITEMS[type] <= 2` và `footKeys(spec).length === 0` |

Số đo: 6/6 khung mỏng đạt cả 4 ngưỡng của `check-overlays4` (trống ≤ 300, cao ≥ 440, tâm y640–1100,
chữ ≥ 44); `check-overlays4: PASS (0 loi)`, `check-apply-core: PASS (0 loi)`.

C21-flow3 (15/11): flow 3 bước, không bước nào có `note`, không chân → thêm class `.tb-flow-few` lúc dựng, card 880 px căn giữa (s08 tâm x370 → **538**, dải 460–620); flow có `note` hoặc ≥ 4 bước và mẫu đầy đặn giữ nguyên.

C22-compare-long (15/11): compare ở chế độ mỏng dùng `min-height` thay padding dọc 170 px; cột có ≥ 2 ô (header + ≥ 2 `.tb-it`) hạ chữ 54 → **46 px**, padding ngang 28 → **12 px**, ô 250 px → `s09-tips` khối compare y430–1254 (trước tràn tới y1550, đè tiêu đề), "Phụ thuộc router" 1 dòng (hết lẻ chữ); compare 1 dòng `s05` giữ ô **440 px**, chữ 54, tâm khối 819.

Look (`tools/llm/look.mjs`, lưới 10 khung): *"Không có khung nào bị dồn sát đỉnh hay đáy một cách bất
thường… Không phát hiện hiện tượng chữ bị cắt xén hay đè lên nhau."* Model còn kể tên caption đáy
("Router mới, tốc độ cũ…") là chữ nhỏ và vài khung còn thoáng — caption nằm ngoài phạm vi task và
`check-overlays3` đã đỏ sẵn ở mốc 15/11, ghi lại để vòng sau.

C21-bars (15/11): `.tb-bar .hd` thêm `gap: 28px` (chế độ mỏng `36px`), `.lbl` `flex:0 1 auto; min-width:0; text-wrap:balance`, `.num` `flex:0 0 auto; white-space:nowrap`; số ở chế độ mỏng hạ 96 → 82 px. Nhãn–số: mỏng **76 px** (mẫu `Nhiều nhất` | `1.000 lần`, số 82 px), đầy đặn **239 px** (ngưỡng 20, trước khi sửa mẫu mỏng chỉ 1 px); `check-overlays4` + `check-apply-core` PASS.
