# KIT-STYLE-CONTRAST: tương phản chữ/nền sau khi áp Style

- Sinh lúc: 2026-11-08T14:12:48.193Z · Style: tối `midnight-launch`, sáng `mono-changelog` · Lệnh: `node tools/kit-style-contrast.mjs --both-styles --write`
- Ngưỡng: chữ lớn **3**, chữ thường **4.5** (WCAG AA, chặt hơn mức độ sáng trung bình của cổng pixel)
- Đo bằng `hyperframes validate --json` (audit WCAG của hyperframes, headless Chrome), không tự viết engine.

## 1. Tổng kết

| Kết luận | Số kit | Nghĩa |
|---|---|---|
| PASS | 45 | Không phần tử nào dưới ngưỡng ở cả hai lần đo |
| STYLE-BROKEN | 29 | Gốc đạt, sau Style hỏng — lỗi do Style, phải sửa |
| ALREADY-BROKEN | 16 | Gốc đã dưới ngưỡng — lỗi sẵn của kit, không tính là đạt |
| NO-DATA | 0 | Không đo được phần tử tương phản nào — không tính là đạt |
| UNMEASURED | 6 | Đo bị mù: số phần tử tụt sau Style — không tính là đạt |
| VANISHED | 0 | Đo mù cấp phần tử: có phần tử ở lần gốc biến mất sau Style — không tính là đạt |
| SURFACE-STUCK | 0 | Nền sau Style đã tối nhưng khối (>=2000px², hai chiều >=16px) vẫn nền gần trắng (>=235/255) — lỗi do Style, phải sửa |
| NO-TEXT | 8 | Không có phần tử CHỮ để đo (kit không dựng chữ bằng DOM/CSS) — tách khỏi mẫu số |
| **Tổng** | **104** | mẫu số đạt/không đạt: **96** |

NO-TEXT ra khỏi mẫu số nên mẫu số đạt/không đạt là **96**, không phải 104. Chạy `--include-legacy` để tính cả nhóm này vào mẫu số.

## 2. Kit bị Style làm mất tương phản (STYLE-BROKEN)

| Kit | Style | Selector | Chữ | Ratio | Màu chữ | Màu nền |
|---|---|---|---|---|---|---|

## 3. Kit vốn đã dưới ngưỡng (ALREADY-BROKEN)

| Kit | Style | Selector | Ratio |
|---|---|---|---|
| capcut-premiere-hay-ai-editor-cho-2 | midnight-launch | `span.oc-vname` | 4.10 |
| comic-hype-free-music-sfx-9x16 | midnight-launch | `span.w.rv` | 4.87 |
| demo-nha-vuon-chanh-mat-ong | midnight-launch | `span` | 4.24 |
| kit-app-teardown | midnight-launch | `div.at-outro-badge` | 6.71 |
| kit-documentary | midnight-launch | `#doc-brand` | 6.95 |
| kit-hiring | midnight-launch | `div.scene-title` | 5.45 |
| kit-kinetic-type | midnight-launch | `div.kt-ghost` | 6.25 |
| nha-toi-ban-dua-luoi-hoang | midnight-launch | `span` | 4.16 |
| option-compare-editors-9x16 | midnight-launch | `span.cw` | 5.65 |
| tech-brief-wifi7-9x16 | midnight-launch | `small` | 6.61 |
| chom-chom-vuon-quang-ngai-chi | mono-changelog | `div.jl-title` | 4.40 |
| comic-hype-free-music-sfx-9x16 | mono-changelog | `div.stamp.ok` | 3.47 |
| dau-lac-nguyen-chat-duoc-khep | mono-changelog | `div.jl-title` | 4.40 |
| day-la-minh-nhot-1-dop | mono-changelog | `div.jl-title` | 4.40 |
| demo-nha-vuon-chanh-mat-ong | mono-changelog | `span.cw` | 4.40 |
| nha-toi-ban-dua-luoi-hoang | mono-changelog | `span` | 4.16 |

## 5. Kit đo bị mù sau khi áp Style (UNMEASURED)

Số phần tử đo được tụt dưới 80% so với lúc chưa áp Style. Thường vì kit dùng `color-mix()`:
Chrome serialize thành `color(srgb ...)` và hyperframes bỏ qua, nên `contrastFailures = 0` ở đây là giả.
Sửa bằng `rgb(var(--<prefix>-ink-rgb) / a)` (style CSS đã cấp `--ink-rgb`/`--paper-rgb`).

| Kit | Style | Phần tử gốc | Phần tử sau Style |
|---|---|---|---|
| kit-paper-collage | midnight-launch | 46 | 46 |
| kit-travel-spot | midnight-launch | 44 | 44 |
| gemini-4-agron-vs-claude-fable | mono-changelog | 30 | 30 |
| kit-paper-collage | mono-changelog | 46 | 46 |
| so-sanh-suc-manh-giua-gemini | mono-changelog | 16 | 16 |
| video-videoagent-kit-9x16 | mono-changelog | 53 | 53 |

## 6b. Kit không có phần tử chữ để đo (NO-TEXT)

Validate chạy được nhưng không trả phần tử chữ nào (`counts.entriesBaseline = 0`):
kit không dựng chữ bằng DOM/CSS nên không có gì để chấm tương phản.
Nhóm này KHÔNG tính là đạt và cũng KHÔNG phải kit tương phản kém; mặc định nó ra khỏi mẫu số.

| Kit | Style | Phần tử chữ đo được |
|---|---|---|
| con-noi-i-very-like | midnight-launch | 0 |
| gioi-thieu-toi-la-kien-truc | midnight-launch | 0 |
| hay-giai-thich-du-an-doanh | midnight-launch | 0 |
| moi-ve-5-mau-ao-he | midnight-launch | 0 |
| con-noi-i-very-like | mono-changelog | 0 |
| gioi-thieu-toi-la-kien-truc | mono-changelog | 0 |
| hay-giai-thich-du-an-doanh | mono-changelog | 0 |
| moi-ve-5-mau-ao-he | mono-changelog | 0 |

## 6c. Màu chữ đo bằng getComputedStyle

Lớp đo này đọc `color`/`-webkit-text-fill-color`/`fill` ĐÃ TÍNH của từng phần tử tự hiển thị chữ, rồi ghép nền theo ĐÚNG THỨ TỰ SƠN bằng `document.elementsFromPoint()` tại 1–2 điểm trong vùng chữ (back-to-front tới canvas; gặp gradient/ảnh/media/overlay phủ trên chữ/`pointer-events:none` có vẽ ⇒ UNMEASURED, không đoán) và tính WCAG (chữ thường 4.5, chữ lớn 3.0 với >=24px hoặc >=18.66px+weight>=700). Vi phạm ở đây được cộng vào kết luận của kit (mới sau Style ⇒ STYLE-BROKEN, có từ gốc ⇒ ALREADY-BROKEN); dòng có phủ mẫu < 80% bị chặn PASS thành UNMEASURED.

| Kit | Style | Mẫu đo | Vi phạm | Chưa đo được | Phủ | Vi phạm nặng nhất |
|---|---|---|---|---|---|---|
| capcut-premiere-hay-ai-editor-cho-2 | midnight-launch | 121/126 | 3 | 3 | 96% | div.oc-chip.rgb.fill · 1.50 (cần 3) |
| chom-chom-long-khanh-45k-kg | midnight-launch | 45/51 | 11 | 1 | 88% | span.cw · 1.02 (cần 3) |
| chom-chom-vuon-quang-ngai-chi | midnight-launch | 29/35 | 7 | 1 | 83% | span.w.rv · 1.10 (cần 3) |
| comic-hype-free-music-sfx-9x16 | midnight-launch | 103/107 | 6 | 0 | 96% | span.w.rv · 1.00 (cần 3) |
| con-toi-noi-i-m-agree | midnight-launch | 66/93 | 11 | 0 | 71% | div.title-text · 1.01 (cần 3) |
| dau-lac-nguyen-chat-duoc-khep | midnight-launch | 68/74 | 0 | 1 | 92% | - |
| day-la-minh-nhot-1-dop | midnight-launch | 49/53 | 2 | 1 | 92% | div.no.rv · 1.29 (cần 3) |
| demo-farm-market-v2-chanh-mat-ong | midnight-launch | 82/91 | 8 | 1 | 90% | span · 1.00 (cần 3) |
| demo-nha-vuon-chanh-mat-ong | midnight-launch | 82/89 | 1 | 1 | 92% | span.w.rv.em · 2.85 (cần 3) |
| explainer-ai-music-license-9x16 | midnight-launch | 84/125 | 49 | 1 | 67% | div.ba-arrow · 1.00 (cần 3) |
| gemini-4-agron-vs-claude-fable | midnight-launch | 99/115 | 0 | 2 | 86% | - |
| kit-animated-lecture | midnight-launch | 56/415 | 0 | 9 | 13% | - |
| kit-app-teardown | midnight-launch | 54/54 | 1 | 0 | 100% | div.at-cat · 1.04 (cần 3) |
| kit-beat-motion | midnight-launch | 10/10 | 4 | 0 | 100% | div.bm-text · 2.76 (cần 3) |
| kit-documentary | midnight-launch | 125/129 | 2 | 0 | 97% | div · 2.02 (cần 3) |
| kit-hiring | midnight-launch | 102/102 | 1 | 0 | 100% | div.highlight · 1.58 (cần 3) |
| kit-kids-story | midnight-launch | 93/117 | 3 | 1 | 79% | div.kids-caption-pill · 1.10 (cần 3) |
| kit-kinetic-type | midnight-launch | 16/16 | 6 | 0 | 100% | span.kt-line · 1.03 (cần 3) |
| kit-mascot-3d | midnight-launch | 1/3 | 1 | 0 | 33% | span.pill · 1.84 (cần 3) |
| kit-math-formula | midnight-launch | 105/107 | 0 | 2 | 98% | - |
| kit-paper-collage | midnight-launch | 95/109 | 0 | 14 | 87% ⛔ | - |
| kit-travel-spot | midnight-launch | 83/98 | 0 | 15 | 85% ⛔ | - |
| kit-woodcut-film | midnight-launch | 72/408 | 0 | 1 | 18% | - |
| nha-toi-ban-dau-dau-phong | midnight-launch | 68/79 | 21 | 2 | 86% | span.cw · 1.02 (cần 3) |
| nha-toi-ban-dua-luoi-hoang | midnight-launch | 45/50 | 1 | 0 | 90% | span · 2.94 (cần 3) |
| nha-toi-ban-kho-muc-duc | midnight-launch | 51/52 | 16 | 0 | 98% | span.cw · 1.00 (cần 3) |
| nha-toi-ban-mat-ong-rung | midnight-launch | 57/62 | 2 | 2 | 92% | div.jl-top · 2.20 (cần 3) |
| option-compare-editors-9x16 | midnight-launch | 115/120 | 3 | 4 | 96% | div.oc-chip.rgb.fill · 1.50 (cần 3) |
| tech-brief-wifi7-9x16 | midnight-launch | 100/160 | 1 | 7 | 63% | div.tb-box.tb-pill.t-mint · 1.19 (cần 3) |
| video-ban-kho-muc-duc-loi | midnight-launch | 56/63 | 17 | 0 | 89% | span.cw · 1.02 (cần 3) |
| video-videoagent-kit-9x16 | midnight-launch | 108/178 | 0 | 3 | 61% | - |
| xin-gioi-thieu-voi-moi-nguoi-6 | midnight-launch | 50/58 | 11 | 1 | 86% | span.cw · 1.02 (cần 3) |
| capcut-premiere-hay-ai-editor-cho-2 | mono-changelog | 121/126 | 0 | 3 | 96% | - |
| chom-chom-long-khanh-45k-kg | mono-changelog | 45/51 | 11 | 1 | 88% | span.cw · 1.73 (cần 3) |
| chom-chom-vuon-quang-ngai-chi | mono-changelog | 29/35 | 4 | 1 | 83% | span.w.rv · 1.10 (cần 3) |
| comic-hype-free-music-sfx-9x16 | mono-changelog | 103/107 | 9 | 0 | 96% | span.w.rv · 1.00 (cần 3) |
| con-toi-noi-i-m-agree | mono-changelog | 66/93 | 3 | 0 | 71% | span.sc-tag.bad · 1.08 (cần 3) |
| dau-lac-nguyen-chat-duoc-khep | mono-changelog | 68/74 | 7 | 1 | 92% | span.w.rv · 1.24 (cần 3) |
| day-la-minh-nhot-1-dop | mono-changelog | 49/53 | 1 | 1 | 92% | span.w.rv · 1.61 (cần 3) |
| demo-farm-market-v2-chanh-mat-ong | mono-changelog | 82/91 | 0 | 1 | 90% | - |
| demo-nha-vuon-chanh-mat-ong | mono-changelog | 82/89 | 1 | 1 | 92% | span.w.rv.em · 2.86 (cần 3) |
| explainer-ai-music-license-9x16 | mono-changelog | 84/125 | 5 | 1 | 67% | div.ba-arrow · 1.00 (cần 3) |
| gemini-4-agron-vs-claude-fable | mono-changelog | 99/115 | 0 | 8 | 86% ⛔ | - |
| kit-animated-lecture | mono-changelog | 56/415 | 21 | 9 | 13% | span.cw · 1.46 (cần 3) |
| kit-app-teardown | mono-changelog | 54/54 | 9 | 2 | 100% | div.at-credit · 2.31 (cần 4.5) |
| kit-documentary | mono-changelog | 125/129 | 7 | 0 | 97% | div · 2.02 (cần 3) |
| kit-english-listening | mono-changelog | 54/54 | 2 | 0 | 100% | div.vi · 1.04 (cần 3) |
| kit-kinetic-type | mono-changelog | 16/16 | 6 | 0 | 100% | div.kt-ghost · 1.00 (cần 3) |
| kit-math-formula | mono-changelog | 105/107 | 0 | 2 | 98% | - |
| kit-paper-collage | mono-changelog | 95/109 | 0 | 20 | 87% ⛔ | - |
| kit-travel-spot | mono-changelog | 83/98 | 5 | 15 | 85% ⛔ | div.scene-credit · 1.10 (cần 4.5) |
| kit-woodcut-film | mono-changelog | 72/408 | 0 | 1 | 18% | - |
| nha-toi-ban-dau-dau-phong | mono-changelog | 68/79 | 24 | 5 | 86% ⛔ | span.cw · 1.73 (cần 3) |
| nha-toi-ban-dua-luoi-hoang | mono-changelog | 45/50 | 1 | 0 | 90% | span · 2.94 (cần 3) |
| nha-toi-ban-kho-muc-duc | mono-changelog | 51/52 | 16 | 1 | 98% | span.cw · 1.70 (cần 3) |
| nha-toi-ban-mat-ong-rung | mono-changelog | 57/62 | 0 | 3 | 92% | - |
| option-compare-editors-9x16 | mono-changelog | 115/120 | 1 | 5 | 96% | div.oc-alert.rgb · 2.93 (cần 3) |
| so-sanh-suc-manh-giua-gemini | mono-changelog | 45/56 | 0 | 10 | 80% ⛔ | - |
| tech-brief-wifi7-9x16 | mono-changelog | 100/160 | 1 | 22 | 63% ⛔ | small · 1.73 (cần 3) |
| video-ban-kho-muc-duc-loi | mono-changelog | 56/63 | 16 | 0 | 89% | span.cw · 1.73 (cần 3) |
| video-videoagent-kit-9x16 | mono-changelog | 108/178 | 0 | 14 | 61% ⛔ | - |
| xin-gioi-thieu-voi-moi-nguoi-6 | mono-changelog | 50/58 | 10 | 1 | 86% | span.cw · 1.73 (cần 3) |

Phần tử CHƯA đo được (UNMEASURED của lớp đo chữ, KHÔNG phải đạt):

- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "01" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "02" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "03" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `chom-chom-long-khanh-45k-kg` · `span` "CHỌN LỌC" — có lớp gradient phía trên chữ
- `chom-chom-vuon-quang-ngai-chi` · `span.w.rv` "Ngãi" — chưa kết luận: phần tử đang mờ (opacity 0.677)
- `dau-lac-nguyen-chat-duoc-khep` · `span` "GIÁ THAM KHẢO" — màu chữ và nền trùng nhau trong ảnh chụp (không tách được để kết luận)
- `day-la-minh-nhot-1-dop` · `span.w.rv` "là" — chưa kết luận: phần tử đang mờ (opacity 0.805)
- `demo-farm-market-v2-chanh-mat-ong` · `span` "NHÀ VƯỜN LÀM TAY" — có lớp gradient phía trên chữ
- `demo-nha-vuon-chanh-mat-ong` · `span` "NHÀ VƯỜN LÀM TAY" — màu chữ và nền trùng nhau trong ảnh chụp (không tách được để kết luận)
- `explainer-ai-music-license-9x16` · `div.badge` "6/7" — chưa kết luận: phần tử đang mờ (opacity 0.297)
- `gemini-4-agron-vs-claude-fable` · `span.cw` "Hai" — chưa kết luận: phần tử đang mờ (opacity 0.822)
- `gemini-4-agron-vs-claude-fable` · `span.cw` "AI." — chưa kết luận: phần tử đang mờ (opacity 0.822)
- `kit-animated-lecture` · `div` "BỎ" — có lớp ảnh/video phía trên chữ
- `kit-animated-lecture` · `div` "DỞ" — có lớp ảnh/video phía trên chữ
- `kit-animated-lecture` · `div` "GIỮA" — có lớp ảnh/video phía trên chữ
- `kit-animated-lecture` · `div` "ĐƯỜNG" — có lớp ảnh/video phía trên chữ
- `kit-animated-lecture` · `div` "BA" — có lớp ảnh/video phía trên chữ
- `kit-kids-story` · `div.kids-caption-pill` "Thỏ Trắng Tốt Bụng" — chưa kết luận: phần tử đang mờ (opacity 0.755)
- `kit-math-formula` · `div.value` "≈ 2,718" — có lớp ảnh/video phía trên chữ
- `kit-math-formula` · `div.value` "i² = −1" — có lớp ảnh/video phía trên chữ
- `kit-paper-collage` · `div#nr-brand` "SoKinL AI" — có lớp ảnh/video phía trên chữ
- `kit-paper-collage` · `div.pc-label` "CHAI VÀO THÙNG" — có lớp ảnh/video phía trên chữ
- `kit-paper-collage` · `div.pc-label.pc-credit` "Ảnh: Samgreet1 (CC BY-SA 4.0, Wikimedia Commons)" — có lớp ảnh/video phía trên chữ
- `kit-paper-collage` · `div.pc-label` "THU GOM" — có lớp ảnh/video phía trên chữ
- `kit-paper-collage` · `div.pc-label.pc-credit` "Ảnh: Radulf del Maresme (CC BY-SA 4.0, Wikimedia Commons)" — có lớp ảnh/video phía trên chữ
- `kit-travel-spot` · `div.scene-eyebrow` "NINH BÌNH · 2 NGÀY 1 ĐÊM" — có lớp gradient phía trên chữ
- `kit-travel-spot` · `div.scene-title` "4 ĐIỂM DỪNG VỪA SỨC" — có lớp gradient phía trên chữ
- `kit-travel-spot` · `div.scene-note` "Lịch trình đi được thật" — có lớp gradient phía trên chữ
- `kit-travel-spot` · `div.scene-eyebrow` "ĐỊNH VỊ CHUYẾN ĐI" — có lớp gradient phía trên chữ
- `kit-travel-spot` · `div.scene-title` "SÔNG NƯỚC & DI TÍCH" — có lớp gradient phía trên chữ
- `kit-woodcut-film` · `span.cw` "qua." — chưa kết luận: phần tử đang mờ (opacity 0.544)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "đồng" — chưa kết luận: phần tử đang mờ (opacity 0.766)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "nguyên" — chưa kết luận: phần tử đang mờ (opacity 0.373)
- `nha-toi-ban-mat-ong-rung` · `span.cw` "đặc" — chưa kết luận: phần tử đang mờ (opacity 0.319)
- `nha-toi-ban-mat-ong-rung` · `span.cw` "quánh," — chưa kết luận: phần tử đang mờ (opacity 0.319)
- `option-compare-editors-9x16` · `div.oc-index` "01" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-index` "02" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-index` "03" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-index` "04" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `tech-brief-wifi7-9x16` · `div.tb-hdr.t-mint` "Khác nhau ở đâu?" — màu chữ và nền trùng nhau trong ảnh chụp (không tách được để kết luận)
- `tech-brief-wifi7-9x16` · `div.tb-hdr.t-amber` "Muốn thấy khác biệt" — màu chữ và nền trùng nhau trong ảnh chụp (không tách được để kết luận)
- `tech-brief-wifi7-9x16` · `span.cw` "Wi-Fi" — chưa kết luận: phần tử đang mờ (opacity 0.822)
- `tech-brief-wifi7-9x16` · `span.cw` "7" — chưa kết luận: phần tử đang mờ (opacity 0.822)
- `tech-brief-wifi7-9x16` · `span.cw` "nhanh" — chưa kết luận: phần tử đang mờ (opacity 0.822)
- `video-videoagent-kit-9x16` · `div.tb-hdr.t-mint` "Công cụ hiện tại" — màu chữ và nền trùng nhau trong ảnh chụp (không tách được để kết luận)
- `video-videoagent-kit-9x16` · `div.tb-hdr.t-mint` "Cơ chế vận hành" — màu chữ và nền trùng nhau trong ảnh chụp (không tách được để kết luận)
- `video-videoagent-kit-9x16` · `div.tb-hdr.t-mint` "Bài học rút ra" — màu chữ và nền trùng nhau trong ảnh chụp (không tách được để kết luận)
- `xin-gioi-thieu-voi-moi-nguoi-6` · `span` "LÀM TAY" — có lớp gradient phía trên chữ
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "01" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "02" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "03" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `chom-chom-long-khanh-45k-kg` · `span` "CHỌN LỌC" — có lớp gradient phía trên chữ
- `chom-chom-vuon-quang-ngai-chi` · `span.w.rv` "Ngãi" — chưa kết luận: phần tử đang mờ (opacity 0.677)
- `dau-lac-nguyen-chat-duoc-khep` · `span` "GIÁ THAM KHẢO" — màu chữ và nền trùng nhau trong ảnh chụp (không tách được để kết luận)
- `day-la-minh-nhot-1-dop` · `span.w.rv` "là" — chưa kết luận: phần tử đang mờ (opacity 0.805)
- `demo-farm-market-v2-chanh-mat-ong` · `span` "NHÀ VƯỜN LÀM TAY" — có lớp gradient phía trên chữ
- `demo-nha-vuon-chanh-mat-ong` · `span` "NHÀ VƯỜN LÀM TAY" — màu chữ và nền trùng nhau trong ảnh chụp (không tách được để kết luận)
- `explainer-ai-music-license-9x16` · `div.badge` "6/7" — chưa kết luận: phần tử đang mờ (opacity 0.297)
- `gemini-4-agron-vs-claude-fable` · `b` "Bước 1" — chưa kết luận: phần tử đang mờ (opacity 0.35)
- `gemini-4-agron-vs-claude-fable` · `b` "Bước 3" — chưa kết luận: phần tử đang mờ (opacity 0.161)
- `gemini-4-agron-vs-claude-fable` · `span.seg-txt` "bài kiểm tra thực chiến" — chưa kết luận: phần tử đang mờ (opacity 0.939)
- `gemini-4-agron-vs-claude-fable` · `span.cw` "Hai" — chưa kết luận: phần tử đang mờ (opacity 0.822)
- `gemini-4-agron-vs-claude-fable` · `span.cw` "AI." — chưa kết luận: phần tử đang mờ (opacity 0.822)
- `kit-animated-lecture` · `div` "BỎ" — có lớp ảnh/video phía trên chữ
- `kit-animated-lecture` · `div` "DỞ" — có lớp ảnh/video phía trên chữ
- `kit-animated-lecture` · `div` "GIỮA" — có lớp ảnh/video phía trên chữ
- `kit-animated-lecture` · `div` "ĐƯỜNG" — có lớp ảnh/video phía trên chữ
- `kit-animated-lecture` · `div` "BA" — có lớp ảnh/video phía trên chữ
- `kit-app-teardown` · `div.at-cut-title` "Vật liệu" — chưa kết luận: phần tử đang mờ (opacity 0.806)
- `kit-app-teardown` · `div.at-cut-desc` "Nhôm anodized hàng không" — chưa kết luận: phần tử đang mờ (opacity 0.806)
- `kit-math-formula` · `div.value` "≈ 2,718" — có lớp ảnh/video phía trên chữ
- `kit-math-formula` · `div.value` "i² = −1" — có lớp ảnh/video phía trên chữ
- `kit-paper-collage` · `div#nr-brand` "SoKinL AI" — có lớp ảnh/video phía trên chữ
- `kit-paper-collage` · `div.pc-label` "CHAI VÀO THÙNG" — có lớp ảnh/video phía trên chữ
- `kit-paper-collage` · `div.pc-label.pc-credit` "Ảnh: Samgreet1 (CC BY-SA 4.0, Wikimedia Commons)" — có lớp ảnh/video phía trên chữ
- `kit-paper-collage` · `div.pc-num` "01" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-paper-collage` · `div.pc-label` "THU GOM" — có lớp ảnh/video phía trên chữ
- `kit-travel-spot` · `div.scene-eyebrow` "NINH BÌNH · 2 NGÀY 1 ĐÊM" — có lớp gradient phía trên chữ
- `kit-travel-spot` · `div.scene-title` "4 ĐIỂM DỪNG VỪA SỨC" — có lớp gradient phía trên chữ
- `kit-travel-spot` · `div.scene-note` "Lịch trình đi được thật" — có lớp gradient phía trên chữ
- `kit-travel-spot` · `div.scene-eyebrow` "ĐỊNH VỊ CHUYẾN ĐI" — có lớp gradient phía trên chữ
- `kit-travel-spot` · `div.scene-title` "SÔNG NƯỚC & DI TÍCH" — có lớp gradient phía trên chữ
- `kit-woodcut-film` · `span.cw` "qua." — chưa kết luận: phần tử đang mờ (opacity 0.544)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "đồng" — chưa kết luận: phần tử đang mờ (opacity 0.766)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "đình" — chưa kết luận: phần tử đang mờ (opacity 0.338)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "sạch." — chưa kết luận: phần tử đang mờ (opacity 0.338)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "nguyên" — chưa kết luận: phần tử đang mờ (opacity 0.373)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "chất" — chưa kết luận: phần tử đang mờ (opacity 0.373)
- `nha-toi-ban-kho-muc-duc` · `span.cw` "ngoách," — chưa kết luận: phần tử đang mờ (opacity 0.205)
- `nha-toi-ban-mat-ong-rung` · `span.cw` "đặc" — chưa kết luận: phần tử đang mờ (opacity 0.319)
- `nha-toi-ban-mat-ong-rung` · `span.cw` "quánh," — chưa kết luận: phần tử đang mờ (opacity 0.319)
- `nha-toi-ban-mat-ong-rung` · `span.cw` "chảy." — chưa kết luận: phần tử đang mờ (opacity 0.806)
- `option-compare-editors-9x16` · `div.oc-index` "01" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-index` "02" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-chip.rgb` "THUÊ BAO ADOBE" — chưa kết luận: phần tử đang mờ (opacity 0.2)
- `option-compare-editors-9x16` · `div.oc-index` "03" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-index` "04" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `so-sanh-suc-manh-giua-gemini` · `div.tb-box.tb-sub` "Tóm tắt nhanh" — chưa kết luận: phần tử đang mờ (opacity 0.762)
- `so-sanh-suc-manh-giua-gemini` · `b` "Bước 2" — chưa kết luận: phần tử đang mờ (opacity 0.39)
- `so-sanh-suc-manh-giua-gemini` · `span.seg-txt` "Một ví dụ dễ thấy." — chưa kết luận: phần tử đang mờ (opacity 0.243)
- `so-sanh-suc-manh-giua-gemini` · `div.tb-box.tb-question` "Bạn đã thử chưa?" — chưa kết luận: phần tử đang mờ (opacity 0.324)
- `so-sanh-suc-manh-giua-gemini` · `span.seg-txt` "Tóm lại trong một câu." — chưa kết luận: phần tử đang mờ (opacity 0.023)
- `tech-brief-wifi7-9x16` · `span.lbl` "Kênh tối đa" — chưa kết luận: phần tử đang mờ (opacity 0.4)
- `tech-brief-wifi7-9x16` · `span.val.t-blue` "160 MHz" — chưa kết luận: phần tử đang mờ (opacity 0.4)
- `tech-brief-wifi7-9x16` · `span.lbl` "Điều chế" — chưa kết luận: phần tử đang mờ (opacity 0.4)
- `tech-brief-wifi7-9x16` · `span.val.t-blue` "1024-QAM · 10 bit" — chưa kết luận: phần tử đang mờ (opacity 0.4)
- `tech-brief-wifi7-9x16` · `span.lbl` "Băng tần" — chưa kết luận: phần tử đang mờ (opacity 0.4)
- `video-videoagent-kit-9x16` · `span.lbl` "Lồng nhạc nền" — chưa kết luận: phần tử đang mờ (opacity 0.4)
- `video-videoagent-kit-9x16` · `span.val.t-mute` "khớp nhịp" — chưa kết luận: phần tử đang mờ (opacity 0.4)
- `video-videoagent-kit-9x16` · `b` "Cách cũ" — chưa kết luận: phần tử đang mờ (opacity 0.081)
- `video-videoagent-kit-9x16` · `span.chip` "Template kéo thả" — chưa kết luận: phần tử đang mờ (opacity 0.081)
- `video-videoagent-kit-9x16` · `b` "Kỳ vọng" — chưa kết luận: phần tử đang mờ (opacity 0.3)
- `xin-gioi-thieu-voi-moi-nguoi-6` · `span` "LÀM TAY" — có lớp gradient phía trên chữ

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
