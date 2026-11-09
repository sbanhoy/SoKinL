# Audit v3 cổng contrast (bản vá 7 lỗi) — 2026-11-09

Người audit: `gate-audit` (task-11). Không sửa `tools/kit-style-contrast.mjs`, không sửa `kits/**`.
Đối tượng: báo cáo `generatedAt 2026-11-08T17:44:11Z` (code mtime 23:35), tác giả công bố trong
`../REPORT-GATE-FIX-V3.md`. Bằng chứng của tôi: thư mục `audit-v3/` cạnh file này (log + script).

## 0. KẾT LUẬN: **REJECT** (chưa dùng được làm căn cứ nghiệm thu)

Bản vá sửa đúng 5 lỗi audit v2 + 2 lỗi caption: **12/12 ca repro cũ giờ khớp pixel thật** (kể cả
4 ca từng sai), lint/test/aggregate đều đúng. Nhưng bản vá đẻ ra 2 lỗi PASS GIẢ mới (đã repro) và
một cụm **15 vi phạm false-positive** ở `kit-travel-spot/light` (≈10% của 144). Trước khi dùng 144
làm số nghiệm thu, phải xử 2 việc: (1) sửa 2 cơ chế fake-PASS mới, (2) xác minh/triage cụm
travel-spot. Dùng tạm thì 144 vẫn **dùng được làm danh sách xếp hàng sửa kit**, không dùng làm
con số đóng dấu "đạt/không đạt" cuối cùng.

## 1. SỐ TÁC GIẢ — kiểm lại (ĐÚNG)

| Hạng mục | Tác giả | Tôi đếm từ JSON |
|---|---|---|
| Dòng quét | 104 | 104 |
| PASS / STYLE / ALREADY / UNMEASURED / NO-TEXT | 66 / 18 / 5 / 7 / 8 | 66 / 18 / 5 / 7 / 8 |
| Mẫu đo được / chưa đo | 6.806 / 139 (2,0%) | 6.806 / 139 (6945 mẫu, 2,00%) |
| Vi phạm | 144 | 122 introduced + 22 preexisting = 144 |
| `pixelPlateUsed` | 4.204 (61,7%) | 4.204 / 6.806 = 61,8% |
| Dòng bị chặn PASS vì phủ <95% | 9 | 9 (coverageMiss > 5%) |

Đối chiếu v2 → v3 (tôi tự diff 2 JSON, không tin file diff của tác giả):
`348 (v2) = 121 giữ + 227 mất`; `144 (v3) = 121 giữ + 23 mới`. Không có trùng khoá trong từng danh
sách; 121 ca giữ nguyên. Con số "92 giữ / 221 mất" trong brief không khớp dữ liệu JSON (chênh 29/6).
Kiểm 1 ca "mất": `nha-toi-ban-dau-dau-phong/dark span.cw "ăn"` (v2 = 1,02) — tôi đo lại kit hiện tại
**6,38 PASS** ⇒ biến mất là do kit đã sửa, không phải bỏ sót. Không kiểm được toàn bộ 227; coi như
chưa xác nhận hết.

Lint + test (chạy lại): `--lint` → `lint: 0/52` literal, **BLIND-TEXT 0/52** (5/5 kit khai báo đã có
mẫu đo, đối chiếu đúng báo cáo `17:44:11Z`). `node --test tools/kit-style-contrast.test.mjs` →
**99 test, 98 pass, 0 fail, 1 skip**.

## 2. 12 CA REPRO CỦA TÔI — đã khớp (tốt)

Chạy lại bằng `measureTextEvidence` (đúng đường của cổng) + pixel độc lập của tôi
(`audit-v3/repro-12-cases-v3.log`):

| Ca (lỗi cũ) | v2 | v3 | Tôi đo độc lập |
|---|---|---|---|
| 10 dải màu (PASS giả 3,08) | 3,08 PASS | **1,22 FAIL** | 1,22 (rgb(224,224,224)@10%) |
| pseudo texture (PASS giả 17,68) | 17,68 PASS | **1,00 FAIL** (src computed+pixel) | 1,00 |
| cha+`<em>` khác màu (FAIL giả 1,29) | 1,29 FAIL | **14,21 PASS** | (đúng: chữ cha trên nền tối) |
| cha+`<b>` cùng màu | UNMEASURED | **13,69 / 14,38 đo được** | (đúng) |
| overlay gradient trên chữ | UNMEASURED | **1,06 FAIL** | 1,06 |
| gradient/ảnh/canvas/vệt sáng | 3,08…/UNMEASURED | 1,00–1,12 FAIL | 1,00–1,12 |

Nguyên nhân: plate B giờ ẩn chữ TOÀN TRANG (`html.ksc-plate-all *`, dòng 1522/1640) nên hết nhiễm
chữ con; cụm chấm trong mask hộp; `backgroundClustersFromPixels` không còn cắt 8 cụm trước khi lấy
worst; pseudo-element được đưa vào đường plate (`pseudoRisk`).

## 3. LỖ MỚI do bản vá — 2 ca PASS GIẢ (repro)

| Ca tự dựng | Cổng v3 | Pixel thật của tôi | Lỗi |
|---|---|---|---|
| **j2-insetshadow**: chữ trắng trên `box-shadow: inset ... #fff` trong hộp nền `#111` | **18,88 PASS** (`paint-stack`, bg #111) | **1,00** (44% diện tích trắng do inset shadow) | `box-shadow` bị loại khỏi đường đo (chỉ `--lint` loại trừ, dòng 2212-2213) và không kích hoạt plate ⇒ bỏ qua toàn bộ lớp sáng sau chữ |
| **j3-matchindex**: 2 `<span class="t">SAME</span>` cùng selector+text, cái thứ nhất rộng 1,5px nằm trên nền tối, cái thứ hai chữ trắng trên nền trắng | **17,68 PASS** (bg rgb(10,10,10)) | **1,00** (chữ trắng trên nền trắng của phần tử thứ hai) | collector bỏ phần tử `rect.width < 2` nhưng plate lookup chỉ lọc display/visibility (dòng 1556-1572) ⇒ `matchIndex` lệch 1, plate đo NHẦM phần tử |

**j1-edgeband** (chữ sát mép + vệt sáng 2px): cổng 18,88 PASS. Tôi đo ink bbox = hàng 2..15, inset
v3 cắt hàng 0..1 và 16..17 ⇒ **ca này KHÔNG chứng minh được fake PASS** (vệt sáng bị cắt nhưng glyph
không chạm vệt). Rủi ro lý thuyết còn lại khi ink tràn ra mép (italic overhang, margin âm, line-height
rất chặt) — chưa có ca thật; đề nghị mask theo bbox ink thay vì inset cứng.

## 4. CỤM FALSE-POSITIVE ở `kit-travel-spot` (nghiêm trọng cho con số 144)

`kit-travel-spot/mono-changelog`: 20 vi phạm, 15 trong đó là **mới** so v2 (`div.scene-title`,
`div.scene-eyebrow`, `div.scene-note`, `div.scene-credit`…), tất cả ratio 1,10–1,18, **fgPixel đồng
loạt `rgb(227,228,228)` trên bgPixel `rgb(245,245,245)`** — tức cổng cho là chữ gần trắng trên giấy
gần trắng.

Đo độc lập của tôi trên đúng kit/style/frame đó (`audit-v3/travelspot-fg-mismatch.log`):
- Computed `-webkit-text-fill-color` của `div.scene-title` = **rgb(192,57,43)** (đỏ).
- Ảnh A–B: 59,7% pixel đổi; **màu mode của chữ = rgb(192,59,45)@18,6%** (đỏ), mean 201,146,139.
- Nền đúng = `rgb(245,245,245)` ⇒ **ratio thật 4,99 = PASS**, không phải 1,17 FAIL.
- Chạy lại với `animation-play-state:paused` (giống plate của cổng) vẫn ra đỏ, ratio 4,99.

⇒ Cổng đã ghép **một lớp phủ/fade (hoặc frame chuyển cảnh) vào màu chữ** và báo chữ bị "bạc trắng".
Với 15/144 ≈ **10%** số vi phạm, đây là lý do chính tôi không thể APPROVE cho nghiệm thu. Tác giả cần
xác định frame/lớp phủ gây ra (`#fade`/overlay chuyển cảnh) và loại nó khỏi phép ghép màu chữ (hoặc
chỉ chấm frame không có overlay động).

## 5. 23 VI PHẠM MỚI — kiểm mẫu độc lập (2 thật, 1 sai)

- `kit-travel-spot` eyebrow "NINH BÌNH · 2 NGÀY 1 ĐÊM": cổng 1,17 — tôi đo **1,25** (rgb(88,92,90)@2,1%)
  ⇒ **THẬT**.
- `kit-documentary/dark div "TÀU"` @11,805s: cổng 2,03 — tôi đo **2,27** (rgb(173,170,171)@4,4%)
  ⇒ **THẬT**.
- `kit-travel-spot` title "4 ĐIỂM DỪNG VỪA SỨC": cổng 1,17 — tôi đo **4,99 PASS** ⇒ **SAI** (mục 4).
- `kit-kinetic-type` 2 mục mới: chỉ 1 ca kiểm gián tiếp, cả 2 nằm trong nhóm ratio 1,0–1,2 giống v2;
  không đủ bằng chứng kết luận — cần triage tay.

## 6. ƯỚC LƯỢNG ĐỘ TIN của con số 144 (để dùng giao việc sửa kit)

- **Cấu trúc đếm**: tin được (đã kiểm 104 dòng, không trùng, 121 giữ + 23 mới + 227 mất khớp JSON).
- **Độ chính xác từng ca**: 
  - 2 ca lỗi mới của tôi (j2/j3) là cấu trúc hiếm trong kits thật (inset box-shadow dày; 2 phần tử
    cùng selector+text mà một cái <2px) ⇒ chưa biết có ca thật, nhưng khi xảy ra là PASS GIẢ.
  - 15 ca travel-spot (10%) nghi false-positive hàng loạt.
  - 2/3 ca mới kiểm độc lập là thật; 1 ca sai.
- **Ước lượng**: **80–90% của 144 là vi phạm thật**; khoảng **10–20%** cần xác minh tay. Dùng
  144 như danh sách ưu tiên sửa kit thì được; **không** dùng làm con số nghiệm thu "144 lỗi đã đóng".
  Cách dùng an toàn: chấm điểm theo kit sau khi trừ các ca có `fgPixel` lệch mạnh so với computed
  `color`/`-webkit-text-fill-color` (dấu hiệu bị ghép lớp phủ).

## 7. PHẢI SỬA (cho tác giả; tôi không sửa code)

1. **Không ghép fade/overlay chuyển cảnh vào màu chữ**: khi layer phía trên là fade/overlay động
   (`#fade`, overlay scene) thì bỏ frame đó hoặc dùng màu chữ CORE (mode của pixel A) thay vì màu đã
   pha; xác minh lại `kit-travel-spot/light` (kỳ vọng 15 ca đó biến mất hoặc ratio ≈5).
2. **`box-shadow`**: đưa `box-shadow` của phần tử chữ vào đường quan sát (kích hoạt plate hoặc coi là
   unknownOverlay) — repro j2 đang PASS giả 18,88 với nền thật trắng 1,00.
3. **`matchIndex`**: plate lookup phải dùng CÙNG bộ lọc với collector (thêm `rect.width>=2`,
   `rect.height>=2`, in-viewport) để index khớp; repro j3 đang đo nhầm phần tử (PASS giả 17,68).
4. **Mask inset 2–5px**: mask theo bbox ink (A–B diff) thay vì inset cứng, để không cắt vùng chữ khi
   ink tràn mép; ghi rõ `inset` trong entry để audit.
5. (nhỏ) Ghi `bgPixel`/`fgPixel` vào mọi entry `pixel-plate`; thêm cờ `fgCompositedByOverlay` để
   người dùng số biết ca nào dễ sai.

## 8. TÁI LẬP

```bash
MAPVIDEO_CHROME_NO_SANDBOX=1 node sokinl-ai/docs/evidence/contrast-baseline-2026-11-08/audit-v3/plate-audit.mjs    # 12 ca cũ
MAPVIDEO_CHROME_NO_SANDBOX=1 node .../audit-v3/newrisks.mjs          # 3 lỗ mới + pixel thật
MAPVIDEO_CHROME_NO_SANDBOX=1 node .../audit-v3/j-ratios.mjs          # ratio cổng cho j1/j2/j3
MAPVIDEO_CHROME_NO_SANDBOX=1 node .../audit-v3/verify-entries.mjs    # 2 ca mới + 1 ca đã mất
MAPVIDEO_CHROME_NO_SANDBOX=1 node .../audit-v3/ab-mean.mjs           # travel-spot fg 227 vs đỏ 192
node tools/kit-style-contrast.mjs --lint && node --test tools/kit-style-contrast.test.mjs
```
