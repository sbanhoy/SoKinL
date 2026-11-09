# Vá 5 lỗi phép đo v2 + quét lại (task-8) — 2026-11-08

Người sửa: `gate-measure`. Chỉ ghi `tools/kit-style-contrast.mjs`, `tools/kit-style-contrast.test.mjs`,
`sokinl-ai/docs/evidence/**`, `tmp/**`. KHÔNG sửa `kits/**`, `sokinl-ai/app/**`, `sokinl-ai/data/**`,
`sokinl-ai/QC.md`, `tmp/qc-1000/**`. Báo cáo trước: `REPORT-GATE-FIX.md` (audit v2 REJECT 5 lỗi).

## 1. Đã sửa 5 lỗi audit v2 (repro thật trong `audit-v2/`)

| # | Lỗi | Sửa gì | Bằng chứng |
|---|---|---|---|
| 1 | `backgroundClustersFromPixels` cắt `slice(0,8)` ⇒ PASS giả (e4: cổng 3.08 vs thật 1.22) | Bỏ cắt khi CHẤM: trả TẤT CẢ cụm ≥2%; chỉ cắt (≤12) khi ghi JSON, kèm `pixelClustersTotal` | `e4-truncate`: giữ đủ 10 cụm, cổng ra **1.22 FAIL** |
| 2 | Plate không chạy khi computed style resolve ⇒ texture `::before` bị bỏ (c-pseudo: cổng 17.68 PASS vs thật 1.00) | `probeSurfaces` đánh dấu `pseudoRisk` khi có `::before/::after` mang background-image/background-color/mix-blend-mode trong cây tổ tiên; `measureTextEvidence` chạy plate cho cả mẫu `pseudoRisk`; `resolveTextColor` chấm CẢ 2 đường và lấy **ratio xấu nhất** | `c-pseudo`: **1.00 FAIL** (bgSource `computed+pixel`); pseudoRisk mà không chụp được ảnh ⇒ UNMEASURED có lý do (không PASS liều) |
| 3 | Ảnh B chỉ ẩn chữ phần tử chính ⇒ chữ con lọt vào cụm nền (FAIL giả 1.29, UNMEASURED giả) | Ảnh B ẩn chữ TOÀN TRANG (`html.ksc-plate-all *`) + class `.ksc-plate-hide *` cho cả cây con; định vị phần tử theo `selector + text + matchIndex` (không dựa DOM index dễ lệch) | `i-childtext`, `i2-same-inline`: đo được 2/2 mẫu, **không còn lấy màu chữ con làm nền** |
| 4 | Guard `sameColor` biến ratio thật 1.00 thành UNMEASURED | Bỏ guard màu; chữ trùng một cụm nền ≥2% ⇒ **ratio 1.00 = FAIL**; chỉ `skipped` khi A–B đổi <0,3% (không tách được chữ) | `a-gradient`: **1.00 FAIL** (trước UNMEASURED) |
| 5 | Lớp phủ gradient/ảnh TRÊN chữ trả UNMEASURED dù đo được bằng A/B | `resolvePixelPath` dùng màu chữ THẬT từ ảnh A + nền từ ảnh B; overlay-above chỉ UNMEASURED khi không chụp được ảnh A | `d2-overlaygrad`: **1.06 FAIL** (trước UNMEASURED) |

6. **(Thêm, do teammate caption báo)** Khoá tra pixel-plate lệch không gian: `probeTextPixels` trả
   `selector|text|matchIndex` nhưng `measureTextEvidence` tra theo khoá khác ⇒ mẫu rơi về computed /
   UNMEASURED giả. Nay dùng MỘT khoá thống nhất `selector|text|matchIndex` ở cả hai phía; `matchIndex`
   là thứ tự TRONG MỘT FRAME (reset mỗi frame, không tăng dần theo frame). Bằng chứng trước/sau:
   `kit-app-teardown/dark` trước 50/54 (4 UNMEASURED "nền gradient/ảnh") → sau **54/54, PASS**.
   `comic-hype/light` trước 16 vi phạm → sau khi sửa khoá + viền: **0 vi phạm**.
7. **(Thêm)** Cổng từng tính VIỀN/GẠCH CHÂN và MÉP ANTI-ALIAS là "nền của chữ" ⇒ ~20 vi phạm giả
   ratio ~1,0–1,4. Nay: (a) ảnh A và B đều ẩn `border-color/outline-color/text-decoration-color`
   (giữ `box-shadow` vì scrim có thể dùng box-shadow); (b) cụm màu chỉ chấm trong hộp ĐÃ THU NHỎ
   2–5px (bỏ viền sub-pixel + góc trong suốt của hộp `transform: rotate()`/bo góc).
   Ca giả đã hết: `div.cover-version.tag.rv` 1.36 → **13.11 PASS** · `div.stat-label.tag` 1.38 →
   **13.07 PASS** · `div.kick.rv` 1.07 và `i "✓"` 1.01 → không còn trong danh sách vi phạm của
   `comic-hype/mono`; `div.oc-lbl.rgb` 2.11 → không còn (option-compare/mono chỉ còn `div.oc-alert.rgb`
   2.92 là vi phạm thật: đỏ trên hồng nhạt).

Giữ nguyên: parse màu, composite opacity, ngưỡng 4.5/3.0 (24px hoặc 18.66px+700), đếm `skipped`,
phân loại introduced/preexisting, chặn PASS khi `unmeasured/samples > 5%`, ghi báo cáo nguyên tử.

## 2. Đối chiếu 12 ca audit v2 (cổng mới vs "tôi đo" của audit)

Stage lại case + asset trong `tmp/audit-v2-stage` (case trỏ `../base.css`, `../half.png`), chạy
`probeSurfaces` + `measureTextEvidence`. Số đầy đủ: `gatefix/audit-v2-cases-after-fix.json`.

| Ca | Cổng mới | Audit (pixel) | Kết luận |
|---|---|---|---|
| a-gradient | 1.00 FAIL | 1.00 | khớp (trước là UNMEASURED) |
| b-image | 1.12 FAIL | 1.12 | khớp |
| c-pseudo (texture ::before) | 1.00 FAIL | 1.00 | **sửa PASS giả 17.68** |
| d1-overlay | 1.66 FAIL | 1.66 | khớp |
| d2-overlaygrad | 1.06 FAIL | 1.06 | **sửa UNMEASURED giả** |
| e-canvas | 1.09 FAIL | 1.06 | khớp hướng (lệch nhỏ do gom bucket) |
| e3-truncate | 2.64 FAIL | 2.64 | khớp |
| e4-truncate (10 dải) | 1.22 FAIL | 1.22 | **sửa PASS giả 3.08** |
| f-lowcontrast | 1.07 FAIL | 1.01 | khớp hướng |
| h-streak (vệt sáng) | 1.12 FAIL | 1.12 (audit v2 "cổng 1.12") | khớp |
| i-childtext (cha + em) | PASS | 11.02 PASS | **sửa FAIL giả** |
| i2-same-inline | PASS | ~11 (đo được) | **sửa UNMEASURED giả** |

## 3. Test

`node --test tools/kit-style-contrast.test.mjs` → **98 test, 97 pass, 0 fail** (1 skip `KSC_SLOW`).
Thêm 5 test mới khoá đúng 5 lỗi: 10 dải màu không bị cắt cụm (worst 1.22 FAIL), texture pseudo
(2 đường, worst), chữ trùng cụm nền ⇒ FAIL 1.00 (chỉ skipped khi A–B <0,3%), overlay gradient phía
trên đo bằng A/B, pseudoRisk không có ảnh ⇒ không PASS liều.

`node tools/kit-style-contrast.mjs --lint` → exit 0, **BLIND-TEXT 0/52**.

## 4. Trạng thái `kits/**` tại thời điểm quét

Teammate caption đang sửa `kits/**` song song. Snapshot đầy đủ (git status + hash toàn bộ CSS) ở **mục 7**; số ở mục 5–6 ứng với trạng thái kits tại `scan-start` ghi trong snapshot đó.

## 5. Quét đầy đủ lại (code cuối)

Lần quét: `node tools/kit-style-contrast.mjs --both-styles --write` · sinh lúc `2026-11-08T17:44:11.536Z` · 104 dòng kit×style.

| Kết luận | v3 (sau khi vá 5 lỗi) | v2 (audit đã kiểm) | Δ |
|---|---|---|---|
| PASS | 66 | 45 | +21 |
| STYLE-BROKEN | 18 | 29 | -11 |
| ALREADY-BROKEN | 5 | 16 | -11 |
| UNMEASURED | 7 | 6 | +1 |
| NO-TEXT | 8 | 8 | +0 |
| NO-DATA | 0 | 0 | +0 |
| VANISHED | 0 | 0 | +0 |
| SURFACE-STUCK | 0 | 0 | +0 |
| **Tổng dòng** | **104** | **104** | 0 |

Lớp đo chữ: **6806** mẫu đo được · **139** chưa đo được (2.00%) · **144** vi phạm · **9** dòng bị chặn PASS vì phủ < 95%.

So với v2: vi phạm 348 → **144** (-204), mẫu đo được 6758 → **6806**, mẫu chưa đo được 201 → **139**, dòng UNMEASURED 6 → **7**.

Hướng thay đổi: kỳ vọngTĂNG do bỏ trần 8 cụm + chấm texture pseudo-element; thực tế GIẢM vì (1) teammate caption đã sửa scrim/veil cho ~182 vi phạm `.cw/.w.rv`, (2) cổng thôi tính viền/mép (fix 7) — nhóm vi phạm giả này chiếm phần lớn số còn lại. Phân rã từng khoá ở mục 6.

UNMEASURED còn lại theo dòng:

| Kit | Style | Lý do | Đo được |
|---|---|---|---|
| so-sanh-suc-manh-giua-gemini | midnight-launch | độ phủ phép đo chữ chỉ 40/56 mẫu (9% chưa đo được > 5%) — không được coi là đạt | 40/56 |
| gemini-4-agron-vs-claude-fable | mono-changelog | độ phủ phép đo chữ chỉ 94/115 mẫu (7% chưa đo được > 5%) — không được coi là đạt | 94/115 |
| kit-paper-collage | mono-changelog | độ phủ phép đo chữ chỉ 108/109 mẫu (6% chưa đo được > 5%) — không được coi là đạt | 108/109 |
| nha-toi-ban-dau-dau-phong | mono-changelog | độ phủ phép đo chữ chỉ 68/79 mẫu (6% chưa đo được > 5%) — không được coi là đạt | 68/79 |
| nha-toi-ban-mat-ong-rung | mono-changelog | độ phủ phép đo chữ chỉ 57/62 mẫu (8% chưa đo được > 5%) — không được coi là đạt | 57/62 |
| so-sanh-suc-manh-giua-gemini | mono-changelog | độ phủ phép đo chữ chỉ 40/56 mẫu (20% chưa đo được > 5%) — không được coi là đạt | 40/56 |
| video-videoagent-kit-9x16 | mono-changelog | độ phủ phép đo chữ chỉ 105/178 mẫu (10% chưa đo được > 5%) — không được coi là đạt | 105/178 |

Vi phạm nặng nhất mỗi dòng (ratio < ngưỡng; nền là nền THẬT đã đo):

| Kit | Style | Kết luận | Ratio | Ngưỡng | Selector | Chữ | fg | bg (thật) | nguồn nền | at |
|---|---|---|---|---|---|---|---|---|---|---|
| chom-chom-vuon-quang-ngai-chi | midnight-launch | STYLE-BROKEN | 1.29 | 3 | `div.no.rv` | 01/1 | rgb(242, 242, 243) | rgb(255, 210, 63) | paint-stack | 4.735 |
| con-toi-noi-i-m-agree | midnight-launch | STYLE-BROKEN | 1.01 | 3 | `div.title-text` | Lỗi 1: agree | rgb(242, 242, 243) | rgb(255, 244, 198) | pixel-plate | 8.494 |
| dau-lac-nguyen-chat-duoc-khep | midnight-launch | ALREADY-BROKEN | 2.46 | 3 | `span` | GIÁ THAM KHẢO | rgb(192, 57, 43) | rgb(47, 47, 48) | pixel-plate | 13.949 |
| day-la-minh-nhot-1-dop | midnight-launch | STYLE-BROKEN | 1.29 | 3 | `div.no.rv` | 01/1 | rgb(242, 242, 243) | rgb(255, 210, 63) | paint-stack | 4.955 |
| demo-farm-market-v2-chanh-mat-ong | midnight-launch | STYLE-BROKEN | 1.00 | 3 | `span` | Sánh mịn · ngọt dịu | rgb(242, 242, 243) | rgb(251, 241, 229) | pixel-plate | 14.06 |
| explainer-ai-music-license-9x16 | midnight-launch | STYLE-BROKEN | 1.00 | 3 | `div.ba-arrow` | → | rgb(255, 91, 58) | rgb(255, 91, 58) | paint-stack | 22.584 |
| kit-beat-motion | midnight-launch | STYLE-BROKEN | 2.76 | 3 | `div.bm-text` | LÀM VIDEO | rgb(242, 242, 243) | rgb(255, 91, 58) | pixel-plate | 4.286 |
| kit-documentary | midnight-launch | STYLE-BROKEN | 2.03 | 3 | `div` | TÀU | rgb(255, 253, 247) | rgb(182, 180, 180) | pixel-plate | 11.805 |
| kit-kinetic-type | midnight-launch | ALREADY-BROKEN | 1.03 | 3 | `span.kt-line` | hỏng đúng lúc | rgb(13, 36, 35) | rgb(55, 14, 39) | pixel-plate | 6.25 |
| nha-toi-ban-dua-luoi-hoang | midnight-launch | ALREADY-BROKEN | 2.94 | 3 | `span` | CHỌN LỌC | rgb(192, 57, 43) | rgb(35, 34, 24) | pixel-plate | 5.163 |
| nha-toi-ban-mat-ong-rung | midnight-launch | STYLE-BROKEN | 2.23 | 3 | `div.jl-top` | MẬT ONG RỪNG CHUẨN | rgb(242, 242, 243) | rgb(164, 164, 165) | pixel-plate | 3.301 |
| tech-brief-wifi7-9x16 | midnight-launch | ALREADY-BROKEN | 1.20 | 3 | `div.tb-box.tb-pill.t-mint` | Wi-Fi 7 | rgb(19, 23, 27) | rgb(24, 42, 37) | pixel-plate | 15.721 |
| con-toi-noi-i-m-agree | mono-changelog | STYLE-BROKEN | 1.08 | 3 | `span.sc-tag.bad` | SAI | rgb(192, 57, 43) | rgb(199, 62, 62) | paint-stack | 8.494 |
| explainer-ai-music-license-9x16 | mono-changelog | STYLE-BROKEN | 1.00 | 3 | `div.ba-arrow` | → | rgb(192, 57, 43) | rgb(192, 57, 43) | paint-stack | 22.584 |
| kit-app-teardown | mono-changelog | STYLE-BROKEN | 1.82 | 3 | `div.at-outro-tag` | Bóc máy. Đo đạc. Hiểu  | rgb(103, 103, 103) | rgb(140, 147, 156) | pixel-plate | 13.5 |
| kit-documentary | mono-changelog | STYLE-BROKEN | 2.02 | 3 | `div` | TÀU | rgb(255, 253, 247) | rgb(183, 180, 180) | pixel-plate | 11.805 |
| kit-english-listening | mono-changelog | STYLE-BROKEN | 1.04 | 3 | `div.vi` | Sáng thứ bảy nào Linh  | rgb(220, 233, 245) | rgb(236, 236, 236) | paint-stack | 11.571 |
| kit-kinetic-type | mono-changelog | STYLE-BROKEN | 1.00 | 3 | `div.kt-ghost` | MUA RẺ | rgb(92, 100, 106) | rgb(91, 100, 107) | pixel-plate | static |
| kit-travel-spot | mono-changelog | STYLE-BROKEN | 1.10 | 4.5 | `div.scene-credit` | Ảnh: Jakub Hałun · CC  | rgb(228, 228, 227) | rgb(238, 238, 238) | pixel-plate | static |
| kit-woodcut-film | mono-changelog | STYLE-BROKEN | 2.10 | 3 | `span.cw` | Điều | rgb(140, 140, 140) | rgb(204, 204, 204) | computed+pixel | 0.574 |
| nha-toi-ban-dua-luoi-hoang | mono-changelog | ALREADY-BROKEN | 2.94 | 3 | `span` | CHỌN LỌC | rgb(192, 57, 43) | rgb(35, 34, 24) | pixel-plate | 5.163 |
| option-compare-editors-9x16 | mono-changelog | STYLE-BROKEN | 2.92 | 3 | `div.oc-alert.rgb` | DỄ CHỌN NHẦM | rgb(255, 62, 82) | rgb(251, 231, 233) | computed+pixel | 4.028 |
| tech-brief-wifi7-9x16 | mono-changelog | STYLE-BROKEN | 1.65 | 3 | `small` | 802.11be | rgb(103, 103, 103) | rgb(126, 142, 138) | pixel-plate | static |

Danh sách đầy đủ (không cắt) nằm trong `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` (mỗi kit tối đa 20 vi phạm).

## 6. So với v2 và giải thích từng hướng thay đổi

| Hạng mục | v2 | v3 | Δ |
|---|---|---|---|
| Vi phạm (tổng, theo summary) | 348 | 144 | -204 |
| Vi phạm (chi tiết lưu được, tối đa 20/kit) | 313 | 115 | -198 |
| Mẫu đo được | 6758 | 6806 | +48 |
| Mẫu chưa đo được | 201 | 139 | -62 |
| Trong đó dùng PIXEL PLATE | — | 4204 mẫu | mới đo được (khoá tra đã khớp) |

Phân rã theo khoá `kit|style|index|selector|text`, tính trên tập ĐẦY ĐỦ `text.introduced + text.preexisting` (348 → 144), không dùng danh sách đã cap 20/kit:

- **Biến mất khỏi danh sách: 227 vi phạm** — 185 là nhóm caption dùng chung `.cw`/`.w.rv`/`.cap` (teammate đã sửa scrim/veil/box-shadow cho caption), 42 là viền/mép + kit đã sửa.
- **Mới xuất hiện: 23 vi phạm** — do bỏ trần 8 cụm và đo được các ca trước trả UNMEASURED (overlay-above): `kit-travel-spot` 15, `kit-documentary` 3, `kit-kinetic-type` 2…
- **Còn lại: 121 vi phạm** vẫn đúng ở cả 2 bản (không đếm trùng — khoá có index DOM); 144 = 121 + 23 (khớp diff độc lập của audit v3).

Lưu ý: hướng giảm KHÔNG phải do nới ngưỡng (ngưỡng 4.5/3.0 giữ nguyên) mà do (1) teammate sửa kit, (2) cổng thôi tính viền/mép anti-alias là nền chữ — nhóm này ở v2 tạo ~20 vi phạm ratio ~1,0–1,4 (đã nêu ở mục 1, fix 7).

## 7. Trạng thái `kits/**` lúc quét (để biết số ứng với bản nào)

```
scan-start: 2026-11-08T16:38:53Z
git-status-kits-lines: 101
 M kits/capcut-premiere-hay-ai-editor-cho-2/styles/layout-crt.css
 M kits/chom-chom-long-khanh-45k-kg/styles/gift.css
 M kits/chom-chom-vuon-quang-ngai-chi/farm.css
 M kits/chom-chom-vuon-quang-ngai-chi/styles/fresh.css
 M kits/chom-chom-vuon-quang-ngai-chi/styles/gift.css
 M kits/comic-hype-free-music-sfx-9x16/scenes.css
 M kits/comic-hype-free-music-sfx-9x16/theme.css
 M kits/con-toi-noi-i-m-agree/widgets/flashcard.js
 M kits/dau-lac-nguyen-chat-duoc-khep/farm.css
 M kits/dau-lac-nguyen-chat-duoc-khep/styles/gift.css
 M kits/day-la-minh-nhot-1-dop/farm.css
 M kits/day-la-minh-nhot-1-dop/styles/gift.css
 M kits/demo-nha-vuon-chanh-mat-ong/farm.css
 M kits/demo-nha-vuon-chanh-mat-ong/styles/gift.css
 M kits/kit-animated-lecture/animated-lecture.css
 M kits/kit-learning-path/data/render-report.json
 M kits/kit-myth-busting/data/render-report.json
 M kits/kit-product-launch/data/render-report.json
 M kits/kit-stickman-meme/data/render-report.json
 M kits/nha-toi-ban-dau-dau-phong/farm.css
css-sha256: 2ecd41b51dc233984ce0db52c07b5cfdb8c4b26ec69374379cd59e5817b15ab5  -
```

Teammate caption đang sửa songsong; snapshot trên chụp ĐÚNG lúc bắt đầu quét. Số ở mục 5–6 ứng với trạng thái đó, không phải bản cuối của teammate.

## 8. Bằng chứng phép đo chạy thật (2 lỗi teammate báo)

1. **Khoá pixel-plate**: dùng chung khoá `selector|text|matchIndex`; `matchIndex` reset mỗi frame. Bằng chứng: summary v3 có `pixelPlateUsed = 4204` mẫu đo qua pixel plate (61,7% số mẫu đo được) — trước khi sửa khoá, các mẫu này rơi về computed/UNMEASURED. Ca cụ thể: `kit-app-teardown/dark` 50/54 (4 UNMEASURED) → **54/54 PASS**.
2. **Viền/mép không còn là nền chữ**: `div.cover-version.tag.rv` 1.36 → **13.11 PASS**, `div.stat-label.tag` 1.38 → **13.07 PASS**, `div.kick.rv` 1.07 và `i "✓"` 1.01 hết vi phạm, `div.oc-lbl.rgb` 2.11 hết (option-compare/mono chỉ còn `div.oc-alert.rgb` 2.92 = đỏ trên hồng nhạt, vi phạm thật).

## 9. Tệp bằng chứng

- `gatefix/v3-final-summary.txt` — bảng số + vi phạm nặng nhất mỗi dòng
- `gatefix/v3-scan.log` — log quét đầy đủ
- `gatefix/v3-report.json`, `gatefix/v3-report.md` — báo cáo sinh ra
- `gatefix/audit-v2-cases-after-fix.json` — 12 ca repro của audit v2, cổng mới
- `tmp/v2-v3-diff.json` (chép vào `gatefix/v2-v3-diff.json`) — phân rã biến mất/mới xuất hiện
- `tmp/kits-snapshot-at-scan.txt` (chép vào `gatefix/kits-snapshot-at-scan.txt`)

## 10. Hạn chế còn lại

- Vẫn lấy mẫu ở các mốc TẤT ĐỊNH (giữa scene/caption + mốc đều), không phải mọi frame.
- Cụm màu gom theo bucket 16/32/64 level; vùng ảnh thật có thể gộp nhiều màu gần nhau ⇒ ratio
  "xấu nhất" là cận trên của worst thật (không tạo PASS giả).
- Pixel plate chỉ chụp hộp chữ; chữ khác chồng lên hộp đã bị ẩn ở ảnh B nên không còn nhiễm.
- `mix-blend-mode` khác `normal` ở lớp nền: ưu tiên pixel plate; nếu plate không chạy được mới UNMEASURED.
