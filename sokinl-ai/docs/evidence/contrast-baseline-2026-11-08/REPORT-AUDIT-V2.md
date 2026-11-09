# Audit v2 cổng contrast (pixel plate) — 2026-11-08 21:5x

Người audit: `gate-audit` (task-7). Không sửa `tools/kit-style-contrast.mjs`, không sửa `kits/**`.
Đối tượng: báo cáo `generatedAt 2026-11-08T14:16:24.376Z` (`--both-styles --write`), code mtime 21:16,
tác giả công bố trong `../REPORT-GATE-FIX.md`. Bằng chứng của tôi: thư mục `audit-v2/` cạnh file này.

## 0. KẾT LUẬN: **REJECT**

Số tổng của tác giả **khớp và không đếm trùng** (đã kiểm độc lập), nhưng PIXEL PLATE sinh được
**PASS giả** ở 2 cơ chế (đã repro) và **FAIL giả / UNMEASURED giả** ở 3 cơ chế:
- `backgroundClustersFromPixels` cắt còn **8 cụm** trước khi chọn worst (dòng 853, 862) ⇒ cụm xấu
  ≥2% bị bỏ ⇒ **PASS giả**: repro cổng **3.08 PASS** trong khi ratio thật **1.22 FAIL**.
- Nền do **pseudo-element** (`::before/::after` texture) không được đo khi paint-stack đã resolve
  (plate chỉ chạy khi `resolveTextColor` fail — dòng 1777) ⇒ **PASS giả**: repro cổng **17.68 PASS**
  trong khi thật **1.00 FAIL**; pattern này có thật trong kits (`#paper::after grain.png`,
  `.cover::before dots-pink.png`, `.panel::before dots`).
- Plate B chỉ ẩn chữ của CHÍNH phần tử (dòng 1462) ⇒ chữ của con/phần tử khác lọt vào cụm nền:
  **FAIL giả** (repro 1.29 với "nền" đúng bằng màu chữ của `<em>` con) và **UNMEASURED giả**
  (repro `sameColor` khi chữ con cùng màu).
- Guard `sameColor` (dòng 664-669) biến ca **ratio thật 1.00** thành UNMEASURED (repro: chữ trùng
  màu dải nền 20,5%) ⇒ giấu vi phạm nặng nhất.
- Lớp phủ gradient/ảnh phía TRÊN chữ (dòng 580/584) trả UNMEASURED dù đo được bằng cặp ảnh A/B
  (repro: 18,6% pixel đổi, worst 1.06) ⇒ mất phủ, đẩy kit sang UNMEASURED.

## 1. SỐ TÁC GIẢ — kiểm lại (ĐÚNG, không đếm trùng)

| Hạng mục | Tác giả | Tôi đếm lại từ JSON |
|---|---|---|
| Dòng kit | 104 | 104 |
| PASS / STYLE-BROKEN / ALREADY-BROKEN / UNMEASURED / NO-TEXT | 45 / 29 / 16 / 6 / 8 | 45 / 29 / 16 / 6 / 8 |
| Mẫu đo được | 6.758 | 6.758 |
| Mẫu chưa đo được | 201 (2,89%) | 201 / (6758+201) = 2,89% |
| Vi phạm | 348 | 275 introduced + 73 preexisting = 348 |

Kiểm trùng lặp (câu hỏi chính của task):
- Mỗi dòng kit: `len(text.introduced) == counts.textIntroduced`, `len(text.preexisting) == counts.textPreexisting`
  cho **cả 104 dòng**, 0 lệch. Không có khoá trùng trong từng danh sách.
- Toàn báo cáo: 348 vi phạm ⇔ **348 khoá duy nhất** `(kit|style|index)`; 661 dòng trong các list chỉ vì
  `text.styled.violations` chứa lại cả introduced/preexisting (thiết kế, không phải đếm đôi).
- `span.cw`: **147 vi phạm / 11 dòng (6 kit)**, tất cả index khác nhau. Đo lại độc lập 1 ca
  (`chom-chom-long-khanh-45k-kg` "sâu"): cổng 1.02, tôi đo 1.02, cụm nền `rgb(10,10,11)@93,7%` +
  `rgb(184,137,59)@6,3%`, 0% pixel trong ảnh B trùng màu chữ ⇒ **không phải ảo do đếm trùng**.
- `span.w.rv`: 74 vi phạm/10 dòng, index duy nhất; đo lại `comic-hype` "9": cổng 1.39 nhưng đo bằng
  plate của tôi worst **1.02** (`rgb(251,197,225)@3,1%`) ⇒ cổng **nói nhẹ đi**, vẫn FAIL.

## 2. PIXEL PLATE — ca tự dựng (đo độc lập bằng Chrome + đọc PNG của tôi)

Case + HTML trong `audit-v2/cases/`, số trong `audit-v2/plate-audit-report.json`.

| Ca | Cổng | Tôi đo (worst cụm ≥2% + min tuyệt đối) | Kết luận |
|---|---|---|---|
| b-image: chữ trắng trên ảnh nửa trắng/đen | 1.12 (bg trắng 49,8%) | 1.12 (trắng 49,8%) | ĐÚNG, lấy cụm xấu |
| d1-overlay: chữ đen dưới lớp phủ đen 0.8 | 1.66 (bg 51,51,51) | 1.66 | ĐÚNG, ghép overlay |
| a-gradient: chữ #f2f2f2 trên dải #f2f2f2 (20,5%) | **UNMEASURED** ("màu chữ và nền trùng nhau") | **1.00** (đúng ra FAIL) | guard sameColor giấu FAIL nặng nhất |
| **c-pseudo: chữ trắng trên texture ::before 50/50** | **17.68 PASS** (paint-stack bg #0a0a0a) | **1.00** (trắng 49,9%) | **PASS GIẢ** |
| **e4-truncate: 10 dải màu ≥2% mỗi dải 10%** | **3.08 PASS** (bg rgb(112,112,112)) | **1.22** (`rgb(224,224,224)@10%`, bị cắt) | **PASS GIẢ** |
| d2-overlaygrad: chữ đen dưới overlay gradient | **UNMEASURED** ("lớp gradient phía trên") | đo được: A–B 18,6% pixel, worst **1.06** | đo được mà bị bỏ |
| i-childtext: cha + `<em>` con khác màu | **1.29 FAIL** (bg = đúng màu chữ con `rgb(255,210,63)`) | chữ cha nằm trên gradient tối (~15) | **FAIL GIẢ** do nhiễm chữ con |
| i2-same-inline: cha + `<b>` con CÙNG màu | **UNMEASURED** ("trùng nhau") | như trên | nhiễm chữ khác ⇒ UNMEASURED giả |

Nguyên nhân (dòng code):
- **Cắt cụm**: `backgroundClustersFromPixels` dòng 853 `if (kept.length) return kept.slice(0, 8);`
  và dòng 862 `return top.slice(0, 8);` — chọn worst chỉ trên 8 cụm theo share, cụm xấu thứ 9+ bị bỏ.
  Trong `e4`, 10 cụm đều 10% (sort hoà), 2 cụm sáng nhất bị cắt ⇒ cổng PASS 3.08 trong khi worst 1.22.
- **Pseudo-element**: plate chỉ được gọi khi `resolveTextColor(rep)` fail (dòng 1777
  `if (r.ok || r.skipped) continue;`). Khi paint-stack resolve được từ tổ tiên (tro/paper), texture
  `::before/::after` KHÔNG nằm trong `elementsFromPoint` ⇒ chưa bao giờ được đo.
  Trong kits: `kits/*/theme.css` `#paper::after{background-image:url(grain.png);opacity:.35}` (≥12 kit),
  `kits/comic-hype-free-music-sfx-9x16/scenes.css` `.cover::before{dots-pink.png;opacity:.35}`.
- **Nhiễm chữ khác**: dòng 1462 `el.classList.add("ksc-plate-hide")` chỉ gắn cho CHÍNH phần tử;
  chữ của con (hoặc phần tử chồng lên hộp) vẫn vẽ trong ảnh B ⇒ thành "cụm nền". Hướng sai có thể là
  FAIL giả (thêm việc sửa kit oan) hoặc UNMEASURED giả. Tác giả có ghi trong §7 là "hướng an toàn",
  nhưng i2 cho thấy nó còn làm **mất kết luận** (UNMEASURED).
- **sameColor** dòng 664-669: chỉ so màu, không so "có tách được chữ hay không"; khi chữ trùng đúng
  một cụm nền ≥2% thì đó là ratio 1.00 = FAIL, không phải "không kết luận".
- **Overlay phía trên** dòng 580/584: trả `ok:false` ngay, không thử plate dù cặp ảnh A/B đo được
  (d2: 18,6% pixel đổi, worst 1.06). Đây là lý do 2 trong 6 dòng UNMEASURED
  (`kit-paper-collage` 14 mẫu "lớp ảnh/video phía trên", `kit-travel-spot` 15 mẫu "gradient phía trên").

Độ phủ ảnh hưởng: 291/348 vi phạm dùng `bgSource=pixel-plate`; **39 vi phạm có `pixelClusters>=8`**
(tức đã chạm trần 8 cụm) và hiện đều là FAIL (an toàn nhờ may mắn). Mọi dòng PASS có nền gradient/ảnh
đều nằm trong vùng rủi ro của lỗi cắt cụm.

## 3. UNMEASURED 6 dòng (kiểm 2 "đang mờ" + 2 "lớp ảnh/video phía trên")

- `gemini-4-agron-vs-claude-fable/light` (8 mẫu) và `so-sanh-suc-manh-giua-gemini/light` (10 mẫu):
  lý do "chưa kết luận: phần tử đang mờ" (opacity 0,16–0,45) — **đúng là mờ**, không phải bỏ oan.
  Nhưng đây là 2 dòng UNMEASURED vì độ phủ, nên kit bị chặn khỏi PASS dù có thể chờ frame đục hơn.
- `kit-paper-collage` (14 mẫu "có lớp ảnh/video phía trên chữ") và `kit-travel-spot`
  (15 mẫu "có lớp gradient phía trên chữ"): **đo được bằng plate A/B nhưng code trả UNMEASURED ngay**
  (dòng 580/584; đã repro d2). Kết luận: 2 ca này là "đo được mà bị bỏ" (hướng an toàn, nhưng làm sai
  nhãn UNMEASURED và che mất số liệu).
- `video-videoagent-kit-9x16/light`: 3 mẫu "màu chữ và nền trùng nhau trong ảnh chụp" — cùng cơ chế
  guard `sameColor`; trong đó có thể có ca trùng màu THẬT (đáng ra FAIL), không phân biệt được.

## 4. `--lint` và test (xác nhận lời tác giả)

```
node tools/kit-style-contrast.mjs --lint   # exit 0
lint: 0/52 kit còn màu literal trùng palette gốc
màu chữ khai bằng color-mix()/color()/lab()/oklch()/hwb(): 5/52 kit — đo bằng getComputedStyle
BLIND-TEXT: 0/52 kit không có đường đo màu chữ (5/5 kit khai báo đã có mẫu chữ đo được)

node --test tools/kit-style-contrast.test.mjs
ℹ tests 94 · pass 93 · fail 0 · skipped 1
```

## 5. PHẢI SỬA GÌ (cho tác giả, không sửa hộ)

1. Bỏ cắt 8 cụm khi chọn worst: xét TẤT CẢ cụm `share >= minShare` (dòng 853/862 chỉ được cắt khi ghi
   JSON). Cân nhắc hạ `minShare` cho worst xuống 1% và ghi thêm "worstAllPixels" để audit.
2. Chạy plate cả khi paint-stack resolve được, nếu trong/giữa vùng chữ có pseudo-element
   `::before/::after` mang `background-image` (hoặc `mix-blend-mode` ≠ normal); lấy worst giữa 2 đường.
3. Plate B: ẩn phần vẽ chữ của **cả cây con** (`.ksc-plate-hide, .ksc-plate-hide *`) và/hoặc chỉ chấm
   cụm trên vùng glyph; tránh lấy hộp chứa chữ không thuộc phần tử.
4. `sameColor`: nếu màu chữ trùng một cụm nền ≥2% ⇒ **ratio 1.00 = FAIL**; chỉ UNMEASURED khi
   A–B đổi <0,3% (không tách được text khỏi nền).
5. Overlay phía trên: đo bằng cặp ảnh A/B (so màu pixel chữ A với pixel nền B) thay vì trả
   UNMEASURED; nếu không làm được thì phải tính là mất phủ và ghi rõ, đừng đẩy kit sang UNMEASURED
   mà không có lý do "không đo được".

## 6. TÁI LẬP

```bash
MAPVIDEO_CHROME_NO_SANDBOX=1 node tmp/audit-v2/plate-audit.mjs          # 12 ca tự dựng, so cổng vs pixel
MAPVIDEO_CHROME_NO_SANDBOX=1 node tmp/audit-v2/span-case.mjs           # đo lại span.cw / span.w.rv
MAPVIDEO_CHROME_NO_SANDBOX=1 node tmp/audit-v2/childtext-truth.mjs     # nhiễm chữ con
node tools/kit-style-contrast.mjs --lint
node --test tools/kit-style-contrast.test.mjs
```
