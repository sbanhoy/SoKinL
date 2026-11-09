# Sửa cổng contrast sau audit REJECT (task-5) — 2026-11-08

Người sửa: `gate-measure`. Phạm vi ghi: `tools/kit-style-contrast.mjs`, `tools/kit-style-contrast.test.mjs`,
`tmp/**`, `sokinl-ai/docs/evidence/contrast-baseline-2026-11-08/**`. KHÔNG sửa `kits/**`,
`sokinl-ai/QC.md`, `sokinl-ai/app/**`, `sokinl-ai/data/**`, `tmp/qc-1000/**`.

## 1. Kết luận ngắn

Audit REJECT đúng: lớp đo chữ bản trước ghép nền SAI THỨ TỰ SƠN (short-circuit ở tổ tiên đục, ghép
phẳng ancestor+sibling), tạo được PASS giả (repro: cổng 16.67 / thật 1.09) và FAIL giả. Bản này sửa
đúng thứ tự sơn, thêm PIXEL PLATE để đo được nền gradient/ảnh/texture pseudo-element (ảnh chụp đã ẩn
phần vẽ chữ), và siết chặn PASS khi độ phủ mẫu thấp. **Không nới ngưỡng WCAG 4.5 / 3.0.**

## 2. Đã sửa gì

1. **Ghép nền theo thứ tự sơn thật**: `probeSurfaces` lấy `document.elementsFromPoint()` tại 1–2 điểm
   trong hộp chữ (trả TRƯỚC→SAU), Node ghép BACK-TO-FRONT tới canvas. Không còn short-circuit
   `chainOpaque`; lớp ĐỤC gần chữ chặn các lớp xa hơn (đúng vật lý, không phải "bỏ qua sibling").
   Lớp `pointer-events:none` (vẫn vẽ nhưng `elementsFromPoint` không thấy) được bật `pointer-events:auto`
   trước khi đo để vào đúng chỗ trong thứ tự sơn.
2. **Cache opacity xoá mỗi frame**: `#fade`/`#flash` đổi opacity theo timeline; cache cũ khiến lớp
   opacity 0 bị đọc thành 1 và báo "overlay phủ trên chữ" sai.
3. **Lớp phủ trên chữ**: lớp bán trong suốt được ghép vào CẢ màu chữ và màu nền; lớp phủ kín
   (`coverage >= 0,98`) ⇒ `skipped` (chữ không hiện thì không chấm). Lớp phủ gradient/ảnh phía trên
   được xử lý bằng ảnh A của pixel plate (lấy MÀU CHỮ THẬT đã hiện); chỉ khi không chụp được ảnh A
   mới UNMEASURED kèm lý do.
4. **PIXEL PLATE**: mẫu nào computed style không ghép được nền (gradient/ảnh/texture `::before`/`::after`)
   thì chụp ảnh hộp chữ 2 lần — A (bình thường) và B (đã ẩn `color`, `-webkit-text-fill-color`,
   `text-shadow`, `-webkit-text-stroke` của CHÍNH phần tử chữ, giữ nguyên mọi nền). Pixel B = nền thật;
   pixel A khác B = màu chữ thật đã hiện (kể cả khi có lớp phủ). Gom CỤM MÀU (mỗi cụm ≥2% diện tích,
   ảnh thật thì nới bucket rồi lấy cụm lớn nhất phủ ≥2%), chấm TỪNG cụm và lấy **ratio XẤU NHẤT**
   (không lấy trung bình). Ảnh chỉ trong RAM, không ghi ra đĩa.
5. **Chặn PASS theo độ phủ**: `unmeasured/samples > 5%` ⇒ verdict `UNMEASURED` (hạ từ 20% vì pixel
   plate đã đo được nền khó). Dòng PASS phải là "đã đo và đạt", không phải "đo được một nửa".
6. **Danh tính phần tử**: `textKey` = `selector#chỉSốDOM|text` (hết gộp nhiều scene cùng selector);
   mỗi entry có `at`, `bgPixel`, `fgPixel`, `pixelClusters`, `bgSource` để audit đối chiếu.
7. **Ghi báo cáo NGUYÊN TỬ**: `writeFileAtomic` ghi `.tmp-<pid>` rồi `rename` (JSON đang được chat khác đọc).
8. **Báo cáo gọn lại**: bằng chứng khối (`surface`) từng kèm `blocks`/`texts` thô làm JSON phình **506 MB**
   (104 dòng × ~0,9 MB) — nay chỉ giữ phần tóm tắt ⇒ **1,5 MB**, an toàn cho đĩa và người đọc.

## 3. Test

`node --test tools/kit-style-contrast.test.mjs` → **93 test, 92 pass, 0 fail** (1 skip `KSC_SLOW`).
Test mới khoá đúng các lỗi audit: repro sibling tối (FAIL 1.09, bg 18/18/20), repro chữ sáng trên nền
tối thật (PASS ~6.5), gradient giữa tổ tiên đục và chữ (UNMEASURED khi không có pixel; đo được khi có
pixel plate), media bị lớp đục che, overlay bán trong suốt/opacity 0, `pointer-events:none`, nền không
đồng nhất giữa 2 điểm, `textKey` theo chỉ số DOM, chặn PASS 5%, decode PNG + gom cụm màu, và ca
pseudo-element/texture + ảnh full-bleed phải ra SỐ ĐO (không UNMEASURED).

## 4. Spot-check 6 ca audit (đường đo mới)

Phương pháp pixel: ẩn ĐÚNG phần vẽ chữ (color, text-fill, text-shadow, stroke) rồi chụp đúng hộp chữ
(vì chỉ ẩn `color` như audit sẽ đọc phải **bóng cyan của chính chữ** — đây là lý do các "nền cyan" trong
audit không phải nền thật).

| # | kit/style · selector | cổng (mới) | nền cổng | pixel nền thật | kết luận |
|---|---|---|---|---|---|
| 1 | chom-chom-vuon-quang-ngai-chi/dark · `div.no.rv` | **1.29 FAIL** | rgb(255,210,63) | rgb(255,210,63) | khớp tuyệt đối |
| 2 | comic-hype…/light · `span.w.rv` | **1.00 FAIL** | pixel-plate rgb(102,228,255) | cùng ca (frame 4.718s, chữ vàng `rgb(255,206,28)` trên nền tranh cyan) | đo bằng pixel thật; audit đo ca này ra "nền 231" là do đọc phải bóng chữ |
| 3 | kit-english-listening/light · `div.vi` | **1.04 FAIL** | rgb(236,236,236) | rgb(236,236,236) | khớp tuyệt đối |
| 4 | tech-brief-wifi7-9x16/light · `em` | skipped (chữ bị `#fade` phủ kín ở mốc đo) | — | rgb(0,0,0) = `#fade` | không phải PASS: chữ không hiện thì không chấm |
| 5 | con-toi-noi-i-m-agree-moi/light · `#wordmark` | skipped (bị `#fade` phủ kín) | — | rgb(0,0,0) = `#fade` | như ca 4 |
| 6 | kit-kinetic-type/dark · `div.kt-ghost` | **1.20 FAIL** (pixel plate) | rgb(21,32,42) | rgb(18,28,36) | đo được từ pixel, không còn UNMEASURED |
| 2b | (đối chiếu cùng ca 2, frame khác) | 1.23–1.39 FAIL | pixel-plate | rgb(250,232,242) | texture `::before` dots-pink lọt vào cụm nền ⇒ vẫn FAIL |

`gatefix/spotcheck-6-cases-final.json` + `.log` (chạy trên code cuối, sau freeze + guard);
bản chụp trước đó ở `gatefix/spotcheck-6-cases-after-fix.json`.

Repro HTML của audit (`#glow` gradient tối trên `#stage-bg` sáng): cổng **không còn PASS 16.67** —
trả UNMEASURED vì cả chuỗi là gradient/ảnh; khi có pixel plate thì đo bằng pixel thật (bg 18,18,20 →
ratio 1.09). Bằng chứng: `gatefix/audit-bug-repro-after-fix.txt`.

## 5. Số quét đầy đủ (code cuối, một lần)

Lần quét: `node tools/kit-style-contrast.mjs --both-styles --write` · sinh lúc `2026-11-08T14:12:48.193Z` · 104 dòng kit×style.

| Kết luận | Số dòng |
|---|---|
| PASS | 45 |
| STYLE-BROKEN | 29 |
| ALREADY-BROKEN | 16 |
| UNMEASURED | 6 |
| NO-DATA | 0 |
| NO-TEXT | 8 |
| VANISHED | 0 |
| SURFACE-STUCK | 0 |
| **Tổng** | **104** (mẫu số đạt/không đạt: 96) |

Lớp đo chữ: **6758** mẫu đo được · **201** mẫu chưa đo được (2.89%) · **348** vi phạm thật · **9** dòng bị chặn PASS vì phủ mẫu < 95%.

Lý do còn UNMEASURED (mẫu đại diện, tối đa 20/kit):

| Lý do | Số mẫu |
|---|---|
| chưa kết luận: phần tử đang mờ (opacity …) | 99 |
| có lớp ảnh/video phía trên chữ | 50 |
| có lớp gradient phía trên chữ | 36 |
| màu chữ và nền trùng nhau trong ảnh chụp (không tách được để kết luận) | 14 |

UNMEASURED theo dòng (kèm lý do + độ phủ):

| Kit | Style | Lý do | Đo được |
|---|---|---|---|
| kit-paper-collage | midnight-launch | độ phủ phép đo chữ chỉ 95/109 mẫu (13% chưa đo được > 5%) — không được coi là đạt | 95/109 |
| kit-travel-spot | midnight-launch | độ phủ phép đo chữ chỉ 83/98 mẫu (15% chưa đo được > 5%) — không được coi là đạt | 83/98 |
| gemini-4-agron-vs-claude-fable | mono-changelog | độ phủ phép đo chữ chỉ 99/115 mẫu (7% chưa đo được > 5%) — không được coi là đạt | 99/115 |
| kit-paper-collage | mono-changelog | độ phủ phép đo chữ chỉ 95/109 mẫu (18% chưa đo được > 5%) — không được coi là đạt | 95/109 |
| so-sanh-suc-manh-giua-gemini | mono-changelog | độ phủ phép đo chữ chỉ 45/56 mẫu (18% chưa đo được > 5%) — không được coi là đạt | 45/56 |
| video-videoagent-kit-9x16 | mono-changelog | độ phủ phép đo chữ chỉ 108/178 mẫu (8% chưa đo được > 5%) — không được coi là đạt | 108/178 |

Vi phạm nặng nhất mỗi dòng (ratio < ngưỡng, nền dùng để tính là NỀN THẬT đã đo):

| Kit | Style | Kết luận | Ratio | Ngưỡng | Selector | Chữ | fg | bg (thật) | nguồn nền | at |
|---|---|---|---|---|---|---|---|---|---|---|
| capcut-premiere-hay-ai-editor-cho-2 | midnight-launch | ALREADY-BROKEN | 1.50 | 3 | `div.oc-chip.rgb.fill` | DÁN VÀO CÂU HỎI | rgb(242, 242, 243) | rgb(63, 224, 176) | paint-stack | 5.071 |
| chom-chom-long-khanh-45k-kg | midnight-launch | STYLE-BROKEN | 1.02 | 3 | `span.cw` | sâu | rgb(255, 91, 58) | rgb(184, 137, 59) | pixel-plate | 1.374 |
| chom-chom-vuon-quang-ngai-chi | midnight-launch | STYLE-BROKEN | 1.10 | 3 | `span.w.rv` | chôm | rgb(255, 255, 255) | rgb(243, 244, 245) | pixel-plate | 0.878 |
| comic-hype-free-music-sfx-9x16 | midnight-launch | ALREADY-BROKEN | 1.00 | 3 | `span.w.rv` | KHO | rgb(255, 210, 31) | rgb(254, 210, 36) | pixel-plate | 9.892 |
| con-toi-noi-i-m-agree | midnight-launch | STYLE-BROKEN | 1.01 | 3 | `div.title-text` | Lỗi 1: agree | rgb(242, 242, 243) | rgb(255, 244, 198) | pixel-plate | 8.494 |
| day-la-minh-nhot-1-dop | midnight-launch | STYLE-BROKEN | 1.29 | 3 | `div.no.rv` | 01/1 | rgb(242, 242, 243) | rgb(255, 210, 63) | paint-stack | 4.955 |
| demo-farm-market-v2-chanh-mat-ong | midnight-launch | STYLE-BROKEN | 1.00 | 3 | `span` | Sánh mịn · ngọt dịu | rgb(242, 242, 243) | rgb(251, 241, 229) | pixel-plate | 14.06 |
| demo-nha-vuon-chanh-mat-ong | midnight-launch | ALREADY-BROKEN | 2.85 | 3 | `span.w.rv.em` | khô ran? | rgb(255, 201, 74) | rgb(139, 119, 66) | pixel-plate | 1.875 |
| explainer-ai-music-license-9x16 | midnight-launch | STYLE-BROKEN | 1.00 | 3 | `div.ba-arrow` | → | rgb(255, 91, 58) | rgb(255, 91, 58) | paint-stack | 22.584 |
| kit-app-teardown | midnight-launch | ALREADY-BROKEN | 1.04 | 3 | `div.at-cat` | Mô-đun xử lý AI flagship | rgb(247, 247, 248) | rgb(242, 242, 243) | pixel-plate | 1.25 |
| kit-beat-motion | midnight-launch | STYLE-BROKEN | 2.76 | 3 | `div.bm-text` | LÀM VIDEO | rgb(242, 242, 243) | rgb(255, 91, 58) | pixel-plate | 4.286 |
| kit-documentary | midnight-launch | ALREADY-BROKEN | 2.02 | 3 | `div` | TÀU | rgb(255, 253, 247) | rgb(183, 180, 180) | pixel-plate | 11.805 |
| kit-hiring | midnight-launch | ALREADY-BROKEN | 1.58 | 3 | `div.highlight` | Một tin nhắn là đủ, khôn | rgb(255, 91, 58) | rgb(51, 126, 99) | pixel-plate | 17.143 |
| kit-kids-story | midnight-launch | STYLE-BROKEN | 1.10 | 3 | `div.kids-caption-pill` | Tìm Thấy Củ Cải | rgb(242, 242, 243) | rgb(237, 231, 218) | pixel-plate | 19.506 |
| kit-kinetic-type | midnight-launch | ALREADY-BROKEN | 1.03 | 3 | `span.kt-line` | hỏng đúng lúc | rgb(13, 36, 35) | rgb(55, 14, 39) | pixel-plate | 6.25 |
| kit-mascot-3d | midnight-launch | STYLE-BROKEN | 1.84 | 3 | `span.pill` | Làm video từ những gì bạ | rgb(90, 53, 32) | rgb(12, 11, 11) | pixel-plate | 4 |
| nha-toi-ban-dau-dau-phong | midnight-launch | STYLE-BROKEN | 1.02 | 3 | `span.cw` | ăn | rgb(255, 91, 58) | rgb(184, 137, 59) | pixel-plate | 0.579 |
| nha-toi-ban-dua-luoi-hoang | midnight-launch | ALREADY-BROKEN | 2.94 | 3 | `span` | CHỌN LỌC | rgb(192, 57, 43) | rgb(35, 34, 24) | pixel-plate | 5.163 |
| nha-toi-ban-kho-muc-duc | midnight-launch | STYLE-BROKEN | 1.00 | 3 | `span.cw` | nhé. | rgb(250, 94, 62) | rgb(183, 138, 63) | pixel-plate | 11.387 |
| nha-toi-ban-mat-ong-rung | midnight-launch | STYLE-BROKEN | 2.20 | 3 | `div.jl-top` | MẬT ONG RỪNG CHUẨN | rgb(242, 242, 243) | rgb(165, 165, 165) | pixel-plate | 3.301 |
| option-compare-editors-9x16 | midnight-launch | ALREADY-BROKEN | 1.50 | 3 | `div.oc-chip.rgb.fill` | ĐIỆN THOẠI | rgb(242, 242, 243) | rgb(63, 224, 176) | paint-stack | 6.875 |
| tech-brief-wifi7-9x16 | midnight-launch | ALREADY-BROKEN | 1.19 | 3 | `div.tb-box.tb-pill.t-mint` | Wi-Fi 7 | rgb(19, 23, 27) | rgb(23, 42, 37) | pixel-plate | 15.721 |
| video-ban-kho-muc-duc-loi | midnight-launch | STYLE-BROKEN | 1.02 | 3 | `span.cw` | mỏng | rgb(255, 91, 58) | rgb(184, 137, 59) | pixel-plate | 0.694 |
| xin-gioi-thieu-voi-moi-nguoi-6 | midnight-launch | STYLE-BROKEN | 1.02 | 3 | `span.cw` | đựng | rgb(255, 91, 58) | rgb(184, 137, 59) | pixel-plate | 2.664 |
| chom-chom-long-khanh-45k-kg | mono-changelog | STYLE-BROKEN | 1.73 | 3 | `span.cw` | sâu | rgb(192, 57, 43) | rgb(184, 137, 59) | pixel-plate | 1.374 |
| chom-chom-vuon-quang-ngai-chi | mono-changelog | ALREADY-BROKEN | 1.10 | 3 | `span.w.rv` | chôm | rgb(255, 255, 255) | rgb(243, 244, 245) | pixel-plate | 0.878 |
| comic-hype-free-music-sfx-9x16 | mono-changelog | ALREADY-BROKEN | 1.00 | 3 | `span.w.rv` | KHO | rgb(255, 210, 31) | rgb(254, 210, 36) | pixel-plate | 9.892 |
| con-toi-noi-i-m-agree | mono-changelog | STYLE-BROKEN | 1.08 | 3 | `span.sc-tag.bad` | SAI | rgb(192, 57, 43) | rgb(199, 62, 62) | paint-stack | 8.494 |
| dau-lac-nguyen-chat-duoc-khep | mono-changelog | ALREADY-BROKEN | 1.24 | 3 | `span.w.rv` | lạc | rgb(255, 250, 240) | rgb(227, 226, 225) | pixel-plate | 1.5 |
| day-la-minh-nhot-1-dop | mono-changelog | ALREADY-BROKEN | 1.61 | 3 | `span.w.rv` | Đây | rgb(255, 255, 255) | rgb(208, 203, 200) | pixel-plate | 0.75 |
| demo-nha-vuon-chanh-mat-ong | mono-changelog | ALREADY-BROKEN | 2.86 | 3 | `span.w.rv.em` | khô ran? | rgb(255, 201, 74) | rgb(138, 119, 66) | pixel-plate | 1.875 |
| explainer-ai-music-license-9x16 | mono-changelog | STYLE-BROKEN | 1.00 | 3 | `div.ba-arrow` | → | rgb(192, 57, 43) | rgb(192, 57, 43) | paint-stack | 22.584 |
| kit-animated-lecture | mono-changelog | STYLE-BROKEN | 1.46 | 3 | `span.cw` | Và | rgb(243, 201, 160) | rgb(249, 249, 249) | pixel-plate | 11.883 |
| kit-app-teardown | mono-changelog | STYLE-BROKEN | 2.31 | 4.5 | `div.at-credit` | nhạc: SoKinL AI synth be | rgb(105, 105, 105) | rgb(168, 168, 168) | pixel-plate | 13.5 |
| kit-documentary | mono-changelog | STYLE-BROKEN | 2.02 | 3 | `div` | TÀU | rgb(255, 253, 247) | rgb(183, 180, 180) | pixel-plate | 11.805 |
| kit-english-listening | mono-changelog | STYLE-BROKEN | 1.04 | 3 | `div.vi` | Sáng thứ bảy nào Linh cũ | rgb(220, 233, 245) | rgb(236, 236, 236) | paint-stack | 11.571 |
| kit-kinetic-type | mono-changelog | STYLE-BROKEN | 1.00 | 3 | `div.kt-ghost` | MUA RẺ | rgb(92, 100, 106) | rgb(91, 100, 107) | pixel-plate | static |
| kit-travel-spot | mono-changelog | STYLE-BROKEN | 1.10 | 4.5 | `div.scene-credit` | Ảnh: VN.NguyenDucDuy · C | rgb(228, 228, 228) | rgb(238, 238, 238) | pixel-plate | 8.596 |
| nha-toi-ban-dau-dau-phong | mono-changelog | STYLE-BROKEN | 1.73 | 3 | `span.cw` | ăn | rgb(192, 57, 43) | rgb(184, 137, 59) | pixel-plate | 0.579 |
| nha-toi-ban-dua-luoi-hoang | mono-changelog | ALREADY-BROKEN | 2.94 | 3 | `span` | CHỌN LỌC | rgb(192, 57, 43) | rgb(35, 34, 24) | pixel-plate | 5.163 |
| nha-toi-ban-kho-muc-duc | mono-changelog | STYLE-BROKEN | 1.70 | 3 | `span.cw` | nhé. | rgb(184, 55, 41) | rgb(176, 131, 57) | pixel-plate | 11.387 |
| option-compare-editors-9x16 | mono-changelog | STYLE-BROKEN | 2.93 | 3 | `div.oc-alert.rgb` | DỄ CHỌN NHẦM | rgb(255, 62, 81) | rgb(250, 231, 233) | paint-stack | 4.028 |
| tech-brief-wifi7-9x16 | mono-changelog | STYLE-BROKEN | 1.73 | 3 | `small` | 802.11be | rgb(103, 103, 103) | rgb(130, 146, 141) | pixel-plate | static |
| video-ban-kho-muc-duc-loi | mono-changelog | STYLE-BROKEN | 1.73 | 3 | `span.cw` | mỏng | rgb(192, 57, 43) | rgb(184, 137, 59) | pixel-plate | 0.694 |
| xin-gioi-thieu-voi-moi-nguoi-6 | mono-changelog | STYLE-BROKEN | 1.73 | 3 | `span.cw` | đựng | rgb(192, 57, 43) | rgb(184, 137, 59) | pixel-plate | 2.664 |

6 kit từng BLIND-TEXT:

| Kit | Style | Kết luận | Mẫu đo | Vi phạm | Chưa đo được |
|---|---|---|---|---|---|
| chom-chom-vuon-quang-ngai-chi | midnight-launch | STYLE-BROKEN | 29/35 | 7 | 1 |
| day-la-minh-nhot-1-dop | midnight-launch | STYLE-BROKEN | 49/53 | 2 | 1 |
| gemini-4-agron-vs-claude-fable | midnight-launch | PASS | 99/115 | 0 | 2 |
| gioi-thieu-toi-la-kien-truc | midnight-launch | NO-TEXT | 0/0 | 0 | 0 |
| nha-toi-ban-mat-ong-rung | midnight-launch | STYLE-BROKEN | 57/62 | 2 | 2 |
| so-sanh-suc-manh-giua-gemini | midnight-launch | PASS | 45/56 | 0 | 0 |
| chom-chom-vuon-quang-ngai-chi | mono-changelog | ALREADY-BROKEN | 29/35 | 4 | 1 |
| day-la-minh-nhot-1-dop | mono-changelog | ALREADY-BROKEN | 49/53 | 1 | 1 |
| gemini-4-agron-vs-claude-fable | mono-changelog | UNMEASURED | 99/115 | 0 | 8 |
| gioi-thieu-toi-la-kien-truc | mono-changelog | NO-TEXT | 0/0 | 0 | 0 |
| nha-toi-ban-mat-ong-rung | mono-changelog | PASS | 57/62 | 0 | 3 |
| so-sanh-suc-manh-giua-gemini | mono-changelog | UNMEASURED | 45/56 | 0 | 10 |



## 7. Hạn chế còn lại (đã biết, không giấu)

- Frame lấy mẫu là các mốc TẤT ĐỊNH (giữa scene/caption + mốc đều), không phải mọi frame: chữ chỉ hiện
  ở khoảnh khắc ngắn giữa các mốc có thể lọt. Vì vậy mỗi dòng còn `samples/measured/skipped`.
- Màu nền pixel lấy từ ảnh chụp ⟹ nhạy với màn hình/DPR của Chrome headless (đã cố định viewport
  1080×1920, DPR 1).
- Pixel plate chụp hộp chữ nên chữ khác chồng lên hộp có thể lọt vào cụm nền (hướng an toàn: có thể
  làm ratio xấu hơn, không tạo PASS giả).
- `mix-blend-mode` khác `normal` ở lớp nền: computed style không tự tính được; nếu pixel plate cũng
  không chạy được thì UNMEASURED (ghi lý do).
- Ca `skipped` (chữ bị lớp `#fade`/overlay phủ kín ở mọi mốc đo) KHÔNG phải PASS và cũng không phải
  lỗi: đó là chữ người xem không thấy ở các mốc đã chọn. Số `skipped` được đếm riêng trong báo cáo.
- Pixel plate chụp hộp chữ nên nếu có chữ KHÁC chồng lên hộp, màu của chữ khác có thể lọt vào cụm
  nền/chữ; hướng an toàn (có thể làm ratio xấu hơn, không tạo PASS giả).

## 8. Tái lập

```bash
node --test tools/kit-style-contrast.test.mjs
node tools/kit-style-contrast.mjs --lint
MAPVIDEO_CHROME_NO_SANDBOX=1 node sokinl-ai/docs/evidence/contrast-baseline-2026-11-08/audit-bug-repro.mjs
MAPVIDEO_CHROME_NO_SANDBOX=1 node tools/kit-style-contrast.mjs --both-styles --write   # ~1 giờ
```

## 9. TRIAGE trước khi sửa kit (thêm 21:20 08/11 đợt gate-fix)

Căn cứ: báo cáo quét cuối + phân tích tĩnh tầng Style (chỉ ĐỌC `sokinl-ai/app/**`).
Lưu ý số học: `summary.textViolations` = 348 nhưng mỗi kit chỉ lưu tối đa 20 vi phạm,
nên phân tích chi tiết đúng theo 313 mục (số theo class là SÀN, không phải trần).

### 9.1 Ba nhóm tách bạch (anh Long quyết)

| Nhóm | Số vi phạm | Cách xử lý đề xuất |
|---|---|---|
| **A. Lỗi thật phải sửa** (chữ trên ảnh thiếu scrim; cặp token lệch trên nền đặc) | 266 | 28 dòng thuộc nhóm chữ-trên-ảnh (a) + 16 dòng thuộc nhóm cặp token (b) + 2 dòng token muted; xem 9.4–9.5 |
| **B. Trang trí cố ý** (ghost/quote-mark/arrow/1 ký tự/watermark) | 6 | ghi ngoại lệ KIT-STYLE-EXCEPTIONS.md: kit · selector · lý do "chữ trang trí, không mang thông tin" |
| **C. Đo chưa chắc** (nền chụp nhiều texture/ảnh động, cụm màu phân tán) | 41 | KHÔNG sửa kit; cần người xem ảnh frame để xác nhận (hoặc đo lại bằng mắt) |

Danh sách ngoại lệ B đề xuất (kit · selector · lý do):

| Kit | Selector | Lý do |
|---|---|---|
| explainer-ai-music-license-9x16 | `div.ba-arrow` | chữ ghost/trang trí (text "→"), không mang thông tin cần đọc |
| kit-kinetic-type | `div.kt-ghost` | chữ ghost/trang trí (text "MUA RẺ"), không mang thông tin cần đọc |
| kit-kinetic-type | `div.kt-quote-mark` | chữ ghost/trang trí (text "“"), không mang thông tin cần đọc |

- Tổng vi phạm chữ theo báo cáo: **348**; chi tiết có lưu: **313** (báo cáo lưu tối đa 20 vi phạm/kit).
- 104 dòng kit×style, 52 kit khác nhau.

### 9.2 Phân bố nguyên nhân (trên 313 chi tiết)

| Nguyên nhân | Số vi phạm | Dòng kit×style |
|---|---|---|
| Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) | 196 | 28 |
| Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) | 64 | 16 |
| Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) | 41 | 15 |
| Token chữ 'muted/mờ' của kit không được Style tái sinh (b2 — sửa được ở tầng Style) | 6 | 2 |
| Chữ trang trí/ghost cố ý mờ (c) | 6 | 4 |

### 9.3 Vi phạm gộp theo selector/class (top 25)

| Selector | Vi phạm | Số kit | Ratio xấu nhất | Nền dùng | Dark/Light | Nguyên nhân chính |
|---|---|---|---|---|---|---|
| `span.cw` | 146 | 6 | 1.00 | pixel-plate | 63/83 | text-on-media |
| `span.w.rv` | 34 | 5 | 1.00 | pixel-plate/paint-stack | 11/23 | uncertain |
| `span` | 25 | 7 | 1.00 | pixel-plate | 16/9 | text-on-media |
| `div.dt-hour` | 11 | 1 | 2.56 | paint-stack | 11/0 | kit-literal-on-solid |
| `div.title-text` | 8 | 2 | 1.01 | pixel-plate | 8/0 | text-on-media |
| `div.oc-chip.rgb.fill` | 6 | 2 | 1.50 | paint-stack | 6/0 | kit-literal-on-solid |
| `span.kt-line` | 5 | 1 | 1.03 | pixel-plate | 3/2 | uncertain |
| `div.scene-credit` | 5 | 1 | 1.10 | pixel-plate | 0/5 | muted-token |
| `b` | 5 | 1 | 3.36 | pixel-plate | 0/5 | text-on-media |
| `span.sc-tag.bad` | 4 | 1 | 1.08 | paint-stack | 2/2 | kit-literal-on-solid |
| `div.ba-item` | 4 | 1 | 2.02 | paint-stack | 4/0 | kit-literal-on-solid |
| `div` | 4 | 1 | 2.02 | pixel-plate | 2/2 | uncertain |
| `span.credit-line` | 4 | 1 | 2.42 | pixel-plate | 0/4 | text-on-media |
| `div.pt-per` | 3 | 3 | 2.14 | paint-stack | 3/0 | kit-literal-on-solid |
| `div.ba-arrow` | 2 | 1 | 1.00 | paint-stack | 1/1 | decor |
| `div.kt-ghost` | 2 | 1 | 1.00 | pixel-plate | 1/1 | decor |
| `div.note-label` | 2 | 1 | 1.01 | pixel-plate | 1/1 | uncertain |
| `div.kt-quote-mark` | 2 | 1 | 1.03 | pixel-plate | 1/1 | decor |
| `div.at-cat` | 2 | 1 | 1.04 | pixel-plate | 1/1 | text-on-media |
| `div.vi` | 2 | 1 | 1.04 | paint-stack | 0/2 | kit-literal-on-solid |
| `span.sc-tag.ok` | 2 | 1 | 1.08 | paint-stack | 1/1 | kit-literal-on-solid |
| `div.note-label.accent` | 2 | 1 | 1.08 | pixel-plate | 1/1 | uncertain |
| `div.kids-caption-pill` | 2 | 1 | 1.10 | pixel-plate | 2/0 | text-on-media |
| `div.no.rv` | 2 | 2 | 1.29 | paint-stack | 2/0 | kit-literal-on-solid |
| `div.jl-top` | 2 | 2 | 2.20 | pixel-plate | 2/0 | text-on-media |

### 9.4 Tầng Style: chỗ sửa + ước lượng

| Hạng mục | Số liệu |
|---|---|
| Sửa được ở tầng Style (token 'muted' tái sinh từ ink) | 6 vi phạm trên 2 dòng |
| Bắt buộc sửa từng kit | 307 vi phạm |

Đề xuất tầng Style (chỉ ĐỌC, không sửa):

- Tệp: `sokinl-ai/app/tools/kit-style-inject.mjs`
- Hàm: `ensureStyleSheet()` (khối `:root` sinh token) — dòng 136–161; và `ROLE_NAMES` dòng 33–38 + `roleOf()` dòng 103–107 (chỉ nhận 4 vai trò paper/ink/accent/surface).
- Nội dung đề xuất: sinh thêm token chữ phái sinh từ cặp palette, ví dụ `--fg-muted: color-mix(in srgb, var(--ink) 62%, var(--paper));`, `--fg-subtle: … 78% …`; và mở rộng `ROLE_NAMES.ink` để nhận thêm tên phổ biến `muted`, `mute`, `sub`, `dim`, `caption`, `cap-wait`, `on-tone-secondary` (hiện KHÔNG nhận nên 3 kit `tech-brief`/`con-toi`/`comic-hype` giữ nguyên màu chữ của theme tối khi Style sáng).
- Tệp dữ liệu palette: `sokinl-ai/app/tools/framejam-catalog-bundle.json` dòng 1299 (`midnight-launch`: text `#f2f2f3`, muted `#8b8b93`) và dòng 1388 (`mono-changelog`: text `#0a0a0a`, muted `#737373`).

### 9.5 Kit phải sửa riêng (sau khi trừ tầng Style), mỗi kit 1–3 dòng nặng nhất

| Kit | Style | Dòng nặng nhất | Ratio | Nền | Nguyên nhân |
|---|---|---|---|---|---|
| explainer-ai-music-license-9x16 | midnight-launch | `div.ba-arrow` "→" | 1.00 | rgb(255, 91, 58) (paint-stack) | Chữ trang trí/ghost cố ý mờ (c) |
|  |  | `div.title-text` "Thời gian trôi" | 1.06 | rgb(249, 234, 212) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
|  |  | `div.title-text` "Trước và sau" | 1.06 | rgb(249, 234, 212) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
| nha-toi-ban-dau-dau-phong | midnight-launch | `span.cw` "ăn" | 1.02 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "toàn" | 1.02 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "hóa" | 1.02 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| kit-animated-lecture | mono-changelog | `span.cw` "Và" | 1.46 | rgb(249, 249, 249) (pixel-plate) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
|  |  | `span.cw` "để" | 1.46 | rgb(249, 249, 249) (pixel-plate) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
|  |  | `span.cw` "Bạn" | 1.47 | rgb(250, 250, 250) (pixel-plate) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
| nha-toi-ban-dau-dau-phong | mono-changelog | `span.cw` "ăn" | 1.73 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "toàn" | 1.73 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "hóa" | 1.73 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| video-ban-kho-muc-duc-loi | midnight-launch | `span.cw` "mỏng" | 1.02 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "teo" | 1.02 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "Đức" | 1.02 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| nha-toi-ban-kho-muc-duc | midnight-launch | `span.cw` "nhé." | 1.00 | rgb(183, 138, 63) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "dai" | 1.02 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "như" | 1.02 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| nha-toi-ban-kho-muc-duc | mono-changelog | `span.cw` "nhé." | 1.70 | rgb(176, 131, 57) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "dai" | 1.73 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "như" | 1.73 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| video-ban-kho-muc-duc-loi | mono-changelog | `span.cw` "mỏng" | 1.73 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "teo" | 1.73 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "Đức" | 1.73 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| chom-chom-long-khanh-45k-kg | midnight-launch | `span.cw` "sâu" | 1.02 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "dính." | 1.02 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "chôm" | 1.02 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| xin-gioi-thieu-voi-moi-nguoi-6 | midnight-launch | `span.cw` "đựng" | 1.02 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "hay" | 1.02 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "là" | 1.02 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| chom-chom-long-khanh-45k-kg | mono-changelog | `span.cw` "sâu" | 1.73 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "dính." | 1.73 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "chôm" | 1.73 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| con-toi-noi-i-m-agree | midnight-launch | `div.title-text` "Lỗi 1: agree" | 1.01 | rgb(255, 244, 198) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `div.title-text` "Đọc cho chuẩn" | 1.01 | rgb(255, 244, 198) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `div.title-text` "Lỗi 2: discuss" | 1.01 | rgb(255, 244, 198) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| xin-gioi-thieu-voi-moi-nguoi-6 | mono-changelog | `span.cw` "đựng" | 1.73 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "hay" | 1.73 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.cw` "là" | 1.73 | rgb(184, 137, 59) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| comic-hype-free-music-sfx-9x16 | mono-changelog | `span.w.rv` "KHO" | 1.00 | rgb(254, 210, 36) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
|  |  | `span.w.rv` "NGUỒN" | 1.01 | rgb(119, 231, 255) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
|  |  | `span.w.rv` "NHẠC" | 1.04 | rgb(255, 215, 57) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
| kit-app-teardown | mono-changelog | `div.at-credit` "nhạc: SoKinL A" | 2.31 | rgb(168, 168, 168) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
|  |  | `div.at-cat` "Mô-đun xử lý A" | 2.88 | rgb(185, 185, 185) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
|  |  | `div.lab` "Tản nhiệt" | 2.88 | rgb(185, 185, 185) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
| demo-farm-market-v2-chanh-mat-ong | midnight-launch | `span` "Sánh mịn · ngọ" | 1.00 | rgb(251, 241, 229) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span` "Thơm hoa rừng" | 1.01 | rgb(253, 242, 228) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span` "Tép mọng · chu" | 1.03 | rgb(252, 245, 228) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| chom-chom-vuon-quang-ngai-chi | midnight-launch | `span.w.rv` "chôm" | 1.10 | rgb(243, 244, 245) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
|  |  | `span.w.rv` "Chôm" | 1.22 | rgb(233, 233, 229) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
|  |  | `div.no.rv` "01/1" | 1.29 | rgb(255, 210, 63) (paint-stack) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
| dau-lac-nguyen-chat-duoc-khep | mono-changelog | `span.w.rv` "lạc" | 1.24 | rgb(227, 226, 225) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.w.rv` "nguyên" | 1.24 | rgb(227, 226, 225) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.w.rv` "Dầu" | 1.33 | rgb(225, 218, 217) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| kit-documentary | mono-changelog | `div` "TÀU" | 2.02 | rgb(183, 180, 180) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
|  |  | `div#doc-brand` "SoKinL AI" | 2.06 | rgb(156, 156, 156) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `span.credit-line` "Ảnh: calflier0" | 2.42 | rgb(139, 139, 139) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| comic-hype-free-music-sfx-9x16 | midnight-launch | `span.w.rv` "KHO" | 1.00 | rgb(254, 210, 36) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
|  |  | `span.w.rv` "NGUỒN" | 1.01 | rgb(119, 231, 255) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
|  |  | `span.w.rv` "NHẠC" | 1.04 | rgb(255, 215, 57) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
| kit-kinetic-type | midnight-launch | `span.kt-line` "hỏng đúng lúc" | 1.03 | rgb(55, 14, 39) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `div.kt-sign` "SoKinL AI" | 1.09 | rgb(18, 25, 32) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `div.kt-quote-mark` "“" | 1.12 | rgb(11, 86, 75) (pixel-plate) | Chữ trang trí/ghost cố ý mờ (c) |
| kit-kinetic-type | mono-changelog | `div.kt-ghost` "MUA RẺ" | 1.00 | rgb(91, 100, 107) (pixel-plate) | Chữ trang trí/ghost cố ý mờ (c) |
|  |  | `div.kt-quote-mark` "“" | 1.03 | rgb(123, 132, 138) (pixel-plate) | Chữ trang trí/ghost cố ý mờ (c) |
|  |  | `div.kt-credit` "nhạc: SoKinL A" | 1.19 | rgb(120, 120, 120) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| explainer-ai-music-license-9x16 | mono-changelog | `div.ba-arrow` "→" | 1.00 | rgb(192, 57, 43) (paint-stack) | Chữ trang trí/ghost cố ý mờ (c) |
|  |  | `div.note-label` "Trước đây" | 1.01 | rgb(192, 57, 43) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `div.note-label.accent` "Có agent" | 1.08 | rgb(198, 77, 65) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| kit-beat-motion | midnight-launch | `div.bm-text` "LÀM VIDEO" | 2.76 | rgb(255, 91, 58) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `div.bm-text.short` "TỪ THỨ BẠN CÓ" | 2.76 | rgb(255, 91, 58) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `div.bm-text.small` "MỘT ĐIỆN THOẠI" | 2.76 | rgb(255, 91, 58) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| chom-chom-vuon-quang-ngai-chi | mono-changelog | `span.w.rv` "chôm" | 1.10 | rgb(243, 244, 245) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
|  |  | `span.w.rv` "Chôm" | 1.22 | rgb(233, 233, 229) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
|  |  | `span.w.rv` "Quảng" | 1.50 | rgb(215, 211, 199) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
| capcut-premiere-hay-ai-editor-cho-2 | midnight-launch | `div.oc-chip.rgb.fill` "DÁN VÀO CÂU HỎ" | 1.50 | rgb(63, 224, 176) (paint-stack) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
|  |  | `div.oc-chip.rgb.fill` "HỌC TỪ VÍ DỤ" | 2.40 | rgb(244, 92, 255) (paint-stack) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
|  |  | `div.oc-chip.rgb.fill` "TÌM ĐOẠN LIÊN " | 2.86 | rgb(77, 141, 255) (paint-stack) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
| kit-kids-story | midnight-launch | `div.kids-caption-pill` "Tìm Thấy Củ Cả" | 1.10 | rgb(237, 231, 218) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `div.kids-caption-pill` "Mùa Đông Lạnh " | 1.11 | rgb(236, 230, 218) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `div.kids-safety-note` "Nội dung hướng" | 1.23 | rgb(200, 230, 201) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| option-compare-editors-9x16 | midnight-launch | `div.oc-chip.rgb.fill` "ĐIỆN THOẠI" | 1.50 | rgb(63, 224, 176) (paint-stack) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
|  |  | `div.oc-chip.rgb.fill` "CHUYỂN ĐỘNG, V" | 2.40 | rgb(244, 92, 255) (paint-stack) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
|  |  | `div.oc-chip.rgb.fill` "TIMELINE MẠNH" | 2.86 | rgb(77, 141, 255) (paint-stack) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
| con-toi-noi-i-m-agree | mono-changelog | `span.sc-tag.bad` "SAI" | 1.08 | rgb(199, 62, 62) (paint-stack) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
|  |  | `span.sc-tag.bad` "SAI" | 1.08 | rgb(199, 62, 62) (paint-stack) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
|  |  | `span.sc-tag.ok` "ĐÚNG" | 1.08 | rgb(47, 125, 79) (paint-stack) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
| day-la-minh-nhot-1-dop | midnight-launch | `div.no.rv` "01/1" | 1.29 | rgb(255, 210, 63) (paint-stack) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
|  |  | `span.w.rv` "Đây" | 1.61 | rgb(208, 203, 200) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| kit-documentary | midnight-launch | `div` "TÀU" | 2.02 | rgb(183, 180, 180) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
|  |  | `div` "CẦU" | 2.93 | rgb(150, 149, 150) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
| nha-toi-ban-mat-ong-rung | midnight-launch | `div.jl-top` "MẬT ONG RỪNG C" | 2.20 | rgb(165, 165, 165) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
|  |  | `div.jl-title` "Đặc quánh, khô" | 2.68 | rgb(149, 149, 149) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
| kit-english-listening | mono-changelog | `div.vi` "Sáng thứ bảy n" | 1.04 | rgb(236, 236, 236) (paint-stack) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
|  |  | `div.vi` "Cô mua cà chua" | 1.04 | rgb(236, 236, 236) (paint-stack) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
| demo-nha-vuon-chanh-mat-ong | midnight-launch | `span.w.rv.em` "khô ran?" | 2.85 | rgb(139, 119, 66) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
| kit-app-teardown | midnight-launch | `div.at-cat` "Mô-đun xử lý A" | 1.04 | rgb(242, 242, 243) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| kit-hiring | midnight-launch | `div.highlight` "Một tin nhắn l" | 1.58 | rgb(51, 126, 99) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| kit-mascot-3d | midnight-launch | `span.pill` "Làm video từ n" | 1.84 | rgb(12, 11, 11) (pixel-plate) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
| nha-toi-ban-dua-luoi-hoang | midnight-launch | `span` "CHỌN LỌC" | 2.94 | rgb(35, 34, 24) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| tech-brief-wifi7-9x16 | midnight-launch | `div.tb-box.tb-pill.t-mint` "Wi-Fi 7" | 1.19 | rgb(23, 42, 37) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| day-la-minh-nhot-1-dop | mono-changelog | `span.w.rv` "Đây" | 1.61 | rgb(208, 203, 200) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| demo-nha-vuon-chanh-mat-ong | mono-changelog | `span.w.rv.em` "khô ran?" | 2.86 | rgb(138, 119, 66) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |
| nha-toi-ban-dua-luoi-hoang | mono-changelog | `span` "CHỌN LỌC" | 2.94 | rgb(35, 34, 24) (pixel-plate) | Chữ nằm trên ảnh/gradient/texture, THIẾU scrim/plate (a) |
| option-compare-editors-9x16 | mono-changelog | `div.oc-alert.rgb` "DỄ CHỌN NHẦM" | 2.93 | rgb(250, 231, 233) (paint-stack) | Cặp token chữ–nền lệch trên nền đặc: kit dùng literal/on-tone cố định (b) |
| tech-brief-wifi7-9x16 | mono-changelog | `small` "802.11be" | 1.73 | rgb(130, 146, 141) (pixel-plate) | Đo chưa chắc: nền chụp nhiều texture/ảnh động (d) |

### 9.6 Lưu ý khi dùng bảng 9.3

- `span.cw` (146 vi phạm / 6 kit) và `span.w.rv` (34 / 5 kit) là CÙNG MỘT mẫu caption word-reveal dùng chung trong họ kit farm/comic: sửa một lần ở CSS caption của họ kit là dứt phần lớn, không phải vá 45 dòng.
- `div.oc-chip.rgb.fill` (6 / 2 kit), `div.pt-per` (3 / 3 kit): chữ dùng token `--ink` của Style trong khi nền chip/tag là literal (`--tone`/`--yellow` cố định) ⇒ sửa kit: dùng `--on-tone` (đã có sẵn trong kit) hoặc `color-mix` bảo đảm tương phản với nền literal.
- `div.dt-hour` (11 / 1 kit, dark): cặp token chữ–nền trong cùng một kit lệch, không liên quan Style.
- Nếu sửa tầng Style theo 9.4: ước lượng dứt ~6/313 chi tiết (≈2%), tức KHÔNG phải đòn bẩy chính; đòn bẩy chính là mẫu caption dùng chung (180/313 ≈ 58%) và cặp token on-tone của chip/tag.
