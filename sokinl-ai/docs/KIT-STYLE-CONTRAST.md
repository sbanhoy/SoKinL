# KIT-STYLE-CONTRAST: tương phản chữ/nền sau khi áp Style

- Sinh lúc: 2026-12-12T14:34:26.931Z · Style: tối `midnight-launch`, sáng `mono-changelog` · Lệnh: `node tools/kit-style-contrast.mjs --both-styles --jobs 3`
- Ngưỡng: chữ lớn **3**, chữ thường **4.5** (WCAG AA, chặt hơn mức độ sáng trung bình của cổng pixel)
- Đo bằng `hyperframes validate --json` (audit WCAG của hyperframes, headless Chrome), không tự viết engine.

## 1. Tổng kết

| Kết luận | Số kit | Nghĩa |
|---|---|---|
| PASS | 66 | Không phần tử nào dưới ngưỡng ở cả hai lần đo |
| STYLE-BROKEN | 0 | Gốc đạt, sau Style hỏng — lỗi do Style, phải sửa |
| ALREADY-BROKEN | 27 | Gốc đã dưới ngưỡng — lỗi sẵn của kit, không tính là đạt |
| NO-DATA | 0 | Không đo được phần tử tương phản nào — không tính là đạt |
| UNMEASURED | 4 | Đo bị mù: số phần tử tụt sau Style — không tính là đạt |
| VANISHED | 1 | Đo mù cấp phần tử: có phần tử ở lần gốc biến mất sau Style — không tính là đạt |
| SURFACE-STUCK | 0 | Nền sau Style đã tối nhưng khối (>=2000px², hai chiều >=16px) vẫn nền gần trắng (>=235/255) — lỗi do Style, phải sửa |
| NO-TEXT | 10 | Không có phần tử CHỮ để đo (kit không dựng chữ bằng DOM/CSS) — tách khỏi mẫu số |
| **Tổng** | **108** | mẫu số đạt/không đạt: **98** |

NO-TEXT ra khỏi mẫu số nên mẫu số đạt/không đạt là **98**, không phải 108. Chạy `--include-legacy` để tính cả nhóm này vào mẫu số.

## 3. Kit vốn đã dưới ngưỡng (ALREADY-BROKEN)

| Kit | Style | Selector | Ratio |
|---|---|---|---|
| comic-hype-free-music-sfx-9x16 | midnight-launch | `span.w.rv` | 4.33 |
| dau-lac-nguyen-chat-duoc-khep | midnight-launch | `div.jl-title` | 3.91 |
| demo-farm-market-v2-chanh-mat-ong | midnight-launch | `span.cw` | 3.91 |
| kit-documentary | midnight-launch | `#doc-brand` | 6.95 |
| kit-english-listening | midnight-launch | `div.scene-note` | 1.02 |
| kit-kids-story | midnight-launch | `div.tb-box.tb-src` | 1.09 |
| kit-myth-busting | midnight-launch | `div.scene-note` | 1.00 |
| kit-paper-collage | midnight-launch | `span.cw` | 3.64 |
| kit-product-launch | midnight-launch | `div.scene-note` | 1.02 |
| nha-toi-ban-dua-luoi-hoang | midnight-launch | `span.cw` | 3.91 |
| nha-toi-ban-mat-ong-rung | midnight-launch | `span.cw` | 3.91 |
| sample-comic-hesman | midnight-launch | `span` | 5.27 |
| video-videoagent-kit-9x16 | midnight-launch | `span.cw` | 8.69 |
| chom-chom-long-khanh-45k-kg | mono-changelog | `div.jl-title` | 3.83 |
| comic-hype-free-music-sfx-9x16 | mono-changelog | `div.stamp.ok` | 3.47 |
| demo-farm-market-v2-chanh-mat-ong | mono-changelog | `span.cw` | 3.83 |
| kit-documentary | mono-changelog | `div.lab` | 3.25 |
| kit-english-listening | mono-changelog | `div.scene-note` | 1.02 |
| kit-kids-story | mono-changelog | `div.tb-box.tb-src` | 1.09 |
| kit-myth-busting | mono-changelog | `div.scene-note` | 1.00 |
| kit-paper-collage | mono-changelog | `span.cw` | 5.17 |
| kit-product-launch | mono-changelog | `div.scene-note` | 1.02 |
| nha-toi-ban-dua-luoi-hoang | mono-changelog | `span.cw` | 3.83 |
| nha-toi-ban-mat-ong-rung | mono-changelog | `span.cw` | 3.83 |
| sample-comic-hesman | mono-changelog | `div.strip` | 3.56 |
| video-videoagent-kit-9x16 | mono-changelog | `span.note` | 3.84 |
| xin-gioi-thieu-voi-moi-nguoi-6 | mono-changelog | `div.jl-title` | 3.83 |

## 4. Phần tử đo được ở lần gốc nhưng BIẾN MẤT sau Style (VANISHED)

So DANH TÍNH phần tử (`selector` + `text`) giữa hai lần đo. Phần tử có ở lần gốc mà không còn
ở lần Style nghĩa là nó bị `hyperframes validate` bỏ qua sau khi Style áp màu — thường vì
`color-mix()` bị Chrome serialize thành `color(srgb …)`. Tổng số phần tử có thể chỉ tụt vài %,
dưới ngưỡng 20% của UNMEASURED, nên nhóm này bắt đúng ca cổng báo PASS giả.
Cờ `--allow-vanish` tắt nhóm này (quay lại hành vi trước 08/11/2026).

| Kit | Style | Phần tử gốc | Phần tử sau Style | Selector | Chữ |
|---|---|---|---|---|---|
| dau-lac-nguyen-chat-duoc-khep | mono-changelog | 20 | 19 | `div.jl-top` | NHÀ VƯỜN |

## 5. Kit đo bị mù sau khi áp Style (UNMEASURED)

Số phần tử đo được tụt dưới 80% so với lúc chưa áp Style. Thường vì kit dùng `color-mix()`:
Chrome serialize thành `color(srgb ...)` và hyperframes bỏ qua, nên `contrastFailures = 0` ở đây là giả.
Sửa bằng `rgb(var(--<prefix>-ink-rgb) / a)` (style CSS đã cấp `--ink-rgb`/`--paper-rgb`).

| Kit | Style | Phần tử gốc | Phần tử sau Style |
|---|---|---|---|
| nha-toi-ban-dau-dau-phong | midnight-launch | 46 | 46 |
| so-sanh-suc-manh-giua-gemini | midnight-launch | 16 | 16 |
| nha-toi-ban-dau-dau-phong | mono-changelog | 46 | 46 |
| so-sanh-suc-manh-giua-gemini | mono-changelog | 16 | 16 |

## 6b. Kit không có phần tử chữ để đo (NO-TEXT)

Validate chạy được nhưng không trả phần tử chữ nào (`counts.entriesBaseline = 0`):
kit không dựng chữ bằng DOM/CSS nên không có gì để chấm tương phản.
Nhóm này KHÔNG tính là đạt và cũng KHÔNG phải kit tương phản kém; mặc định nó ra khỏi mẫu số.

| Kit | Style | Phần tử chữ đo được |
|---|---|---|
| con-noi-i-very-like | midnight-launch | 0 |
| explainer-ai-music-license-9x16 | midnight-launch | 0 |
| gioi-thieu-toi-la-kien-truc | midnight-launch | 0 |
| hay-giai-thich-du-an-doanh | midnight-launch | 0 |
| moi-ve-5-mau-ao-he | midnight-launch | 0 |
| con-noi-i-very-like | mono-changelog | 0 |
| explainer-ai-music-license-9x16 | mono-changelog | 0 |
| gioi-thieu-toi-la-kien-truc | mono-changelog | 0 |
| hay-giai-thich-du-an-doanh | mono-changelog | 0 |
| moi-ve-5-mau-ao-he | mono-changelog | 0 |

## 6c. Màu chữ đo bằng getComputedStyle

Lớp đo này đọc `color`/`-webkit-text-fill-color`/`fill` ĐÃ TÍNH của từng phần tử tự hiển thị chữ, rồi ghép nền theo ĐÚNG THỨ TỰ SƠN bằng `document.elementsFromPoint()` tại 1–2 điểm trong vùng chữ (back-to-front tới canvas; gặp gradient/ảnh/media/overlay phủ trên chữ/`pointer-events:none` có vẽ ⇒ UNMEASURED, không đoán) và tính WCAG (chữ thường 4.5, chữ lớn 3.0 với >=24px hoặc >=18.66px+weight>=700). Vi phạm ở đây được cộng vào kết luận của kit (mới sau Style ⇒ STYLE-BROKEN, có từ gốc ⇒ ALREADY-BROKEN); dòng có phủ mẫu < 80% bị chặn PASS thành UNMEASURED.

| Kit | Style | Mẫu đo | Vi phạm | Chưa đo được | Phủ | Vi phạm nặng nhất |
|---|---|---|---|---|---|---|
| capcut-premiere-hay-ai-editor-cho-2 | midnight-launch | 121/126 | 0 | 3 | 96% | - |
| comic-hype-free-music-sfx-9x16 | midnight-launch | 103/107 | 9 | 0 | 96% | i · 1.01 (cần 3) |
| dau-lac-nguyen-chat-duoc-khep | midnight-launch | 69/74 | 1 | 0 | 93% | span · 2.46 (cần 3) |
| demo-farm-market-v2-chanh-mat-ong | midnight-launch | 85/91 | 3 | 0 | 93% | span · 1.02 (cần 3) |
| explainer-ai-music-license-9x16 | midnight-launch | 85/125 | 0 | 2 | 68% | - |
| gemini-4-agron-vs-claude-fable | midnight-launch | 94/115 | 0 | 2 | 82% | - |
| kit-documentary | midnight-launch | 125/129 | 2 | 0 | 97% | div · 1.01 (cần 3) |
| kit-english-listening | midnight-launch | 54/54 | 3 | 0 | 100% | div.vi · 1.47 (cần 3) |
| kit-kids-story | midnight-launch | 92/117 | 0 | 1 | 79% | - |
| kit-myth-busting | midnight-launch | 91/91 | 3 | 0 | 100% | div.scene-note · 1.79 (cần 3) |
| kit-paper-collage | midnight-launch | 109/109 | 1 | 6 | 100% ⛔ | div.pc-stamp · 1.12 (cần 3) |
| kit-product-launch | midnight-launch | 60/60 | 3 | 0 | 100% | div.scene-note · 1.93 (cần 3) |
| kit-system-decode | midnight-launch | 131/131 | 0 | 2 | 100% | - |
| nha-toi-ban-dau-dau-phong | midnight-launch | 68/79 | 0 | 4 | 86% ⛔ | - |
| nha-toi-ban-dua-luoi-hoang | midnight-launch | 45/50 | 1 | 0 | 90% | span · 2.94 (cần 3) |
| nha-toi-ban-kho-muc-duc | midnight-launch | 51/52 | 0 | 1 | 98% | - |
| nha-toi-ban-mat-ong-rung | midnight-launch | 59/62 | 2 | 0 | 95% | span · 2.42 (cần 3) |
| option-compare-editors-9x16 | midnight-launch | 115/120 | 0 | 5 | 96% | - |
| sample-comic-hesman | midnight-launch | 98/158 | 3 | 0 | 62% | div.cover-version.tag.rv · 1.00 (cần 3) |
| so-sanh-suc-manh-giua-gemini | midnight-launch | 40/56 | 0 | 3 | 71% ⛔ | - |
| tech-brief-wifi7-9x16 | midnight-launch | 95/160 | 0 | 4 | 59% | - |
| video-videoagent-kit-9x16 | midnight-launch | 98/178 | 2 | 32 | 55% ⛔ | div.tb-box.tb-card.tb-cell · 2.21 (cần 3) |
| capcut-premiere-hay-ai-editor-cho-2 | mono-changelog | 121/126 | 0 | 3 | 96% | - |
| chom-chom-long-khanh-45k-kg | mono-changelog | 46/51 | 1 | 0 | 90% | span · 1.16 (cần 3) |
| comic-hype-free-music-sfx-9x16 | mono-changelog | 103/107 | 14 | 0 | 96% | i · 1.01 (cần 3) |
| demo-farm-market-v2-chanh-mat-ong | mono-changelog | 85/91 | 3 | 0 | 93% | span · 1.02 (cần 3) |
| explainer-ai-music-license-9x16 | mono-changelog | 85/125 | 0 | 2 | 68% | - |
| fixture-tech-sparse-9x16 | mono-changelog | 84/123 | 0 | 2 | 68% | - |
| gemini-4-agron-vs-claude-fable | mono-changelog | 94/115 | 0 | 3 | 82% | - |
| kit-app-teardown | mono-changelog | 54/54 | 0 | 1 | 100% | - |
| kit-documentary | mono-changelog | 125/129 | 2 | 0 | 97% | div · 1.01 (cần 3) |
| kit-english-listening | mono-changelog | 54/54 | 3 | 0 | 100% | div.scene-note · 1.01 (cần 3) |
| kit-kids-story | mono-changelog | 92/117 | 0 | 1 | 79% | - |
| kit-myth-busting | mono-changelog | 91/91 | 3 | 0 | 100% | div.scene-note · 1.01 (cần 3) |
| kit-paper-collage | mono-changelog | 109/109 | 1 | 6 | 100% ⛔ | div.pc-stamp · 1.02 (cần 3) |
| kit-product-launch | mono-changelog | 60/60 | 3 | 0 | 100% | div.scene-note · 1.01 (cần 3) |
| kit-system-decode | mono-changelog | 131/131 | 0 | 2 | 100% | - |
| nha-toi-ban-dau-dau-phong | mono-changelog | 68/79 | 0 | 4 | 86% ⛔ | - |
| nha-toi-ban-dua-luoi-hoang | mono-changelog | 45/50 | 1 | 0 | 90% | span · 2.94 (cần 3) |
| nha-toi-ban-kho-muc-duc | mono-changelog | 51/52 | 0 | 1 | 98% | - |
| nha-toi-ban-mat-ong-rung | mono-changelog | 59/62 | 2 | 1 | 95% | span · 1.02 (cần 3) |
| option-compare-editors-9x16 | mono-changelog | 115/120 | 0 | 5 | 96% | - |
| sample-comic-hesman | mono-changelog | 98/158 | 3 | 0 | 62% | div.cover-sub.kick.rv · 1.00 (cần 3) |
| so-sanh-suc-manh-giua-gemini | mono-changelog | 40/56 | 0 | 5 | 71% ⛔ | - |
| tech-brief-wifi7-9x16 | mono-changelog | 95/160 | 0 | 4 | 59% | - |
| video-videoagent-kit-9x16 | mono-changelog | 98/178 | 2 | 36 | 55% ⛔ | div.tb-box.tb-card.tb-cell · 1.38 (cần 3) |
| xin-gioi-thieu-voi-moi-nguoi-6 | mono-changelog | 51/58 | 1 | 0 | 88% | span · 1.16 (cần 3) |

Phần tử CHƯA đo được (UNMEASURED của lớp đo chữ, KHÔNG phải đạt):

- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "01" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "02" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "03" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `explainer-ai-music-license-9x16` · `div.title-text` "Hiểu nôm na" — chưa kết luận: phần tử đang mờ (opacity 0.297)
- `explainer-ai-music-license-9x16` · `div.badge` "6/7" — chưa kết luận: phần tử đang mờ (opacity 0.297)
- `gemini-4-agron-vs-claude-fable` · `b` "Bước 1" — chưa kết luận: phần tử đang mờ (opacity 0.35)
- `gemini-4-agron-vs-claude-fable` · `b` "Bước 3" — chưa kết luận: phần tử đang mờ (opacity 0.161)
- `kit-kids-story` · `div.kids-safety-note` "Nội dung hướng trẻ em · Chúc các bé ngủ thật ngoan!" — không xác định được phần tử chữ trong thứ tự sơn
- `kit-paper-collage` · `div.pc-num` "01" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-paper-collage` · `div.pc-num` "02" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-paper-collage` · `div.pc-num` "03" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-paper-collage` · `div.pc-num` "04" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-paper-collage` · `div.pc-num` "05" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-system-decode` · `div.label` "GIAO CHẶNG CUỐI" — chưa kết luận: phần tử đang mờ (opacity 0.14)
- `kit-system-decode` · `div.sub` "đi từng điểm" — chưa kết luận: phần tử đang mờ (opacity 0.14)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "đồng" — chưa kết luận: phần tử đang mờ (opacity 0.766)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "đình" — chưa kết luận: phần tử đang mờ (opacity 0.338)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "sạch." — chưa kết luận: phần tử đang mờ (opacity 0.338)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "chất" — chưa kết luận: phần tử đang mờ (opacity 0.373)
- `nha-toi-ban-kho-muc-duc` · `span.cw` "ngoách," — chưa kết luận: phần tử đang mờ (opacity 0.205)
- `option-compare-editors-9x16` · `div.oc-index` "01" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-index` "02" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-chip.rgb` "THUÊ BAO ADOBE" — chưa kết luận: phần tử đang mờ (opacity 0.2)
- `option-compare-editors-9x16` · `div.oc-index` "03" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-index` "04" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `so-sanh-suc-manh-giua-gemini` · `b` "Bước 2" — chưa kết luận: phần tử đang mờ (opacity 0.39)
- `so-sanh-suc-manh-giua-gemini` · `span.seg-txt` "Một ví dụ dễ thấy." — chưa kết luận: phần tử đang mờ (opacity 0.243)
- `so-sanh-suc-manh-giua-gemini` · `div.tb-box.tb-question` "Bạn đã thử chưa?" — chưa kết luận: phần tử đang mờ (opacity 0.324)
- `tech-brief-wifi7-9x16` · `span.lbl` "Wi-Fi 6" — chưa kết luận: phần tử đang mờ (opacity 0.3)
- `tech-brief-wifi7-9x16` · `span.lbl` "Wi-Fi 7" — chưa kết luận: phần tử đang mờ (opacity 0.3)
- `tech-brief-wifi7-9x16` · `span.num` "0,0 Gbps" — chưa kết luận: phần tử đang mờ (opacity 0.3)
- `tech-brief-wifi7-9x16` · `span.num` "0 Gbps" — chưa kết luận: phần tử đang mờ (opacity 0.3)
- `video-videoagent-kit-9x16` · `div.tb-box.tb-card.tb-cell` "Mẫu có sẵn" — chữ có box-shadow: inset (vẽ trong hộp chữ) nhưng không chụp được pixel để kiểm
- `video-videoagent-kit-9x16` · `div.tb-box.tb-card.tb-cell` "Tự ráp thủ công" — chữ có box-shadow: inset (vẽ trong hộp chữ) nhưng không chụp được pixel để kiểm
- `video-videoagent-kit-9x16` · `div.tb-box.tb-card.tb-cell` "Chỉnh tay từng tí" — chữ có box-shadow: inset (vẽ trong hộp chữ) nhưng không chụp được pixel để kiểm
- `video-videoagent-kit-9x16` · `b` "Kỳ vọng" — chưa kết luận: phần tử đang mờ (opacity 0.3)
- `video-videoagent-kit-9x16` · `span.chip` "Tự động hoá" — chưa kết luận: phần tử đang mờ (opacity 0.3)
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "01" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "02" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "03" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `explainer-ai-music-license-9x16` · `div.title-text` "Hiểu nôm na" — chưa kết luận: phần tử đang mờ (opacity 0.297)
- `explainer-ai-music-license-9x16` · `div.badge` "6/7" — chưa kết luận: phần tử đang mờ (opacity 0.297)
- `fixture-tech-sparse-9x16` · `div.tb-box.tb-title` "Wi-Fi 7 vs Wi-Fi 6" — chưa kết luận: phần tử đang mờ (opacity 0.525)
- `fixture-tech-sparse-9x16` · `div.tb-box.tb-sub` "Router mới, tốc độ cũ" — chưa kết luận: phần tử đang mờ (opacity 0.784)
- `gemini-4-agron-vs-claude-fable` · `b` "Bước 1" — chưa kết luận: phần tử đang mờ (opacity 0.35)
- `gemini-4-agron-vs-claude-fable` · `b` "Bước 3" — chưa kết luận: phần tử đang mờ (opacity 0.161)
- `gemini-4-agron-vs-claude-fable` · `span.seg-txt` "bài kiểm tra thực chiến" — chưa kết luận: phần tử đang mờ (opacity 0.939)
- `kit-app-teardown` · `div.at-cut-title` "Vật liệu" — chưa kết luận: phần tử đang mờ (opacity 0.806)
- `kit-kids-story` · `div.kids-safety-note` "Nội dung hướng trẻ em · Chúc các bé ngủ thật ngoan!" — không xác định được phần tử chữ trong thứ tự sơn
- `kit-paper-collage` · `div.pc-num` "01" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-paper-collage` · `div.pc-num` "02" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-paper-collage` · `div.pc-num` "03" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-paper-collage` · `div.pc-num` "04" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-paper-collage` · `div.pc-num` "05" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-system-decode` · `div.label` "GIAO CHẶNG CUỐI" — chưa kết luận: phần tử đang mờ (opacity 0.14)
- `kit-system-decode` · `div.sub` "đi từng điểm" — chưa kết luận: phần tử đang mờ (opacity 0.14)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "đồng" — chưa kết luận: phần tử đang mờ (opacity 0.766)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "đình" — chưa kết luận: phần tử đang mờ (opacity 0.338)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "sạch." — chưa kết luận: phần tử đang mờ (opacity 0.338)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "chất" — chưa kết luận: phần tử đang mờ (opacity 0.373)
- `nha-toi-ban-kho-muc-duc` · `span.cw` "ngoách," — chưa kết luận: phần tử đang mờ (opacity 0.205)
- `nha-toi-ban-mat-ong-rung` · `span.cw` "quánh," — chưa kết luận: phần tử đang mờ (opacity 0.319)
- `option-compare-editors-9x16` · `div.oc-index` "01" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-index` "02" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-chip.rgb` "THUÊ BAO ADOBE" — chưa kết luận: phần tử đang mờ (opacity 0.2)
- `option-compare-editors-9x16` · `div.oc-index` "03" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-index` "04" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `so-sanh-suc-manh-giua-gemini` · `b` "Bước 2" — chưa kết luận: phần tử đang mờ (opacity 0.39)
- `so-sanh-suc-manh-giua-gemini` · `span.seg-txt` "Một ví dụ dễ thấy." — chưa kết luận: phần tử đang mờ (opacity 0.243)
- `so-sanh-suc-manh-giua-gemini` · `div.tb-box.tb-question` "Bạn đã thử chưa?" — chưa kết luận: phần tử đang mờ (opacity 0.324)
- `so-sanh-suc-manh-giua-gemini` · `span.seg-txt` "Tóm lại trong một câu." — chưa kết luận: phần tử đang mờ (opacity 0.023)
- `so-sanh-suc-manh-giua-gemini` · `div#wordmark` "AgentVid" — chưa kết luận: phần tử đang mờ (opacity 0.822)
- `tech-brief-wifi7-9x16` · `span.lbl` "Wi-Fi 6" — chưa kết luận: phần tử đang mờ (opacity 0.3)
- `tech-brief-wifi7-9x16` · `span.lbl` "Wi-Fi 7" — chưa kết luận: phần tử đang mờ (opacity 0.3)
- `tech-brief-wifi7-9x16` · `span.num` "0,0 Gbps" — chưa kết luận: phần tử đang mờ (opacity 0.3)
- `tech-brief-wifi7-9x16` · `span.num` "0 Gbps" — chưa kết luận: phần tử đang mờ (opacity 0.3)
- `video-videoagent-kit-9x16` · `b` "Cách cũ" — chưa kết luận: phần tử đang mờ (opacity 0.081)
- `video-videoagent-kit-9x16` · `span.chip` "Template kéo thả" — chưa kết luận: phần tử đang mờ (opacity 0.081)
- `video-videoagent-kit-9x16` · `div.tb-box.tb-card.tb-cell` "Mẫu có sẵn" — chữ có box-shadow: inset (vẽ trong hộp chữ) nhưng không chụp được pixel để kiểm
- `video-videoagent-kit-9x16` · `div.tb-box.tb-card.tb-cell` "Tự ráp thủ công" — chữ có box-shadow: inset (vẽ trong hộp chữ) nhưng không chụp được pixel để kiểm
- `video-videoagent-kit-9x16` · `div.tb-box.tb-card.tb-cell` "Chỉnh tay từng tí" — chữ có box-shadow: inset (vẽ trong hộp chữ) nhưng không chụp được pixel để kiểm

## 7. Hạn chế của phép đo

- `validate` chỉ đo ở các mốc thời gian nó tự chọn, không phải mọi frame. Caption chỉ xuất hiện ngoài các mốc đó có thể lọt. Đây là lý do báo cáo ghi từng phần tử kèm `time`, không tuyên bố phủ 100% frame.
- Caption "chưa đọc tới" được thiết kế mờ có chủ ý. Nếu ratio nằm trong khoảng 3.0–4.5, cổng ghi cảnh báo riêng (`captionWarnings`) chứ không tính là hỏng: 3.0 là ngưỡng WCAG cho chữ lớn, và caption là chữ lớn.
- Kit phủ toàn khung bằng ảnh/video hoặc renderer không dựng DOM chữ sẽ ra `NO-TEXT` (không có phần tử chữ) hoặc `NO-DATA` (validate lỗi). Không được đọc là "đã đạt".
- Màu chữ khai bằng `color-mix()`/`color()`/`lab()`/`oklch()`/`hwb()` mà `hyperframes validate` bỏ qua (Chrome serialize `color(srgb …)`) được cổng đo LẠI bằng `getComputedStyle(el).color` + tự tính WCAG. Nền được ghép theo đúng thứ tự sơn (`elementsFromPoint`), nên lớp gradient/ảnh nằm giữa tổ tiên đục và chữ KHÔNG còn bị bỏ qua (bug audit 2026-11-08). Phần tử có nền gradient/ảnh/media, có overlay phủ trên chữ, hoặc đang mờ dở (opacity < 0,95) xếp vào UNMEASURED — không tính là đạt; dòng có phủ mẫu < 80% bị chặn PASS.
- Nhóm VANISHED so `selector` + `text`. Vì `validate` tự chọn mốc thời gian, một phần tử CHỈ xuất hiện ngoài các mốc đó có thể bị báo "biến mất" oan. Cờ `--allow-vanish` để tắt khi nghi báo động giả; mặc định BẬT vì bỏ lọt ca đo mù nguy hiểm hơn.
- Nhóm SURFACE-STUCK cần Chrome thật (puppeteer-core có sẵn trong môi trường hyperframes). Nếu không mở được Chrome, nhóm này KHÔNG đo được và ghi lỗi vào `errors`: không được đọc là "đã đạt". Phần tử ẩn bằng `display:none`/diện tích 0 ở thời điểm đo sẽ lọt (báo động giả thấp, bỏ sót cao hơn).

## 8. Lệnh tái lập

```bash
node tools/kit-style-contrast.mjs --only kit-woodcut-film --both-styles
node tools/kit-style-contrast.mjs --both-styles --jobs 3
node tools/kit-style-contrast.mjs --lint
node tools/kit-style-contrast.mjs --both-styles --include-legacy   # tính cả nhóm NO-TEXT vào mẫu số
node tools/kit-style-contrast.mjs --both-styles --allow-vanish    # tắt nhóm VANISHED (đo mù cấp phần tử)
node tools/kit-style-contrast.mjs --surface-report --no-contrast-report  # chỉ quét + ghi KIT-SURFACE-STUCK.json
node tools/kit-style-contrast.mjs --only kit-hiring --allow-surface-stuck # tắt nhóm SURFACE-STUCK cho 1 kit
```
