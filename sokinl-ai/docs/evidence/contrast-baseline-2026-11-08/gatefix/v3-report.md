# KIT-STYLE-CONTRAST: tương phản chữ/nền sau khi áp Style

- Sinh lúc: 2026-11-08T17:44:11.536Z · Style: tối `midnight-launch`, sáng `mono-changelog` · Lệnh: `node tools/kit-style-contrast.mjs --both-styles --write`
- Ngưỡng: chữ lớn **3**, chữ thường **4.5** (WCAG AA, chặt hơn mức độ sáng trung bình của cổng pixel)
- Đo bằng `hyperframes validate --json` (audit WCAG của hyperframes, headless Chrome), không tự viết engine.

## 1. Tổng kết

| Kết luận | Số kit | Nghĩa |
|---|---|---|
| PASS | 66 | Không phần tử nào dưới ngưỡng ở cả hai lần đo |
| STYLE-BROKEN | 18 | Gốc đạt, sau Style hỏng — lỗi do Style, phải sửa |
| ALREADY-BROKEN | 5 | Gốc đã dưới ngưỡng — lỗi sẵn của kit, không tính là đạt |
| NO-DATA | 0 | Không đo được phần tử tương phản nào — không tính là đạt |
| UNMEASURED | 7 | Đo bị mù: số phần tử tụt sau Style — không tính là đạt |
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
| dau-lac-nguyen-chat-duoc-khep | midnight-launch | `div.jl-title` | 5.46 |
| kit-kinetic-type | midnight-launch | `div.kt-ghost` | 6.25 |
| nha-toi-ban-dua-luoi-hoang | midnight-launch | `span` | 4.16 |
| tech-brief-wifi7-9x16 | midnight-launch | `small` | 6.61 |
| nha-toi-ban-dua-luoi-hoang | mono-changelog | `span` | 4.16 |

## 5. Kit đo bị mù sau khi áp Style (UNMEASURED)

Số phần tử đo được tụt dưới 80% so với lúc chưa áp Style. Thường vì kit dùng `color-mix()`:
Chrome serialize thành `color(srgb ...)` và hyperframes bỏ qua, nên `contrastFailures = 0` ở đây là giả.
Sửa bằng `rgb(var(--<prefix>-ink-rgb) / a)` (style CSS đã cấp `--ink-rgb`/`--paper-rgb`).

| Kit | Style | Phần tử gốc | Phần tử sau Style |
|---|---|---|---|
| so-sanh-suc-manh-giua-gemini | midnight-launch | 16 | 16 |
| gemini-4-agron-vs-claude-fable | mono-changelog | 30 | 30 |
| kit-paper-collage | mono-changelog | 46 | 46 |
| nha-toi-ban-dau-dau-phong | mono-changelog | 46 | 46 |
| nha-toi-ban-mat-ong-rung | mono-changelog | 29 | 29 |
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
| capcut-premiere-hay-ai-editor-cho-2 | midnight-launch | 121/126 | 0 | 3 | 96% | - |
| chom-chom-long-khanh-45k-kg | midnight-launch | 45/51 | 0 | 1 | 88% | - |
| chom-chom-vuon-quang-ngai-chi | midnight-launch | 29/35 | 1 | 0 | 83% | div.no.rv · 1.29 (cần 3) |
| con-toi-noi-i-m-agree | midnight-launch | 66/93 | 9 | 0 | 71% | div.title-text · 1.01 (cần 3) |
| dau-lac-nguyen-chat-duoc-khep | midnight-launch | 69/74 | 1 | 0 | 93% | span · 2.46 (cần 3) |
| day-la-minh-nhot-1-dop | midnight-launch | 49/53 | 1 | 0 | 92% | div.no.rv · 1.29 (cần 3) |
| demo-farm-market-v2-chanh-mat-ong | midnight-launch | 82/91 | 8 | 3 | 90% | span · 1.00 (cần 3) |
| explainer-ai-music-license-9x16 | midnight-launch | 84/125 | 49 | 2 | 67% | div.ba-arrow · 1.00 (cần 3) |
| gemini-4-agron-vs-claude-fable | midnight-launch | 94/115 | 0 | 5 | 82% | - |
| kit-beat-motion | midnight-launch | 10/10 | 4 | 0 | 100% | div.bm-text · 2.76 (cần 3) |
| kit-documentary | midnight-launch | 125/129 | 3 | 0 | 97% | div · 2.03 (cần 3) |
| kit-kids-story | midnight-launch | 92/117 | 0 | 1 | 79% | - |
| kit-kinetic-type | midnight-launch | 16/16 | 6 | 0 | 100% | span.kt-line · 1.03 (cần 3) |
| kit-paper-collage | midnight-launch | 108/109 | 0 | 1 | 99% | - |
| kit-woodcut-film | midnight-launch | 72/408 | 0 | 1 | 18% | - |
| nha-toi-ban-dau-dau-phong | midnight-launch | 68/79 | 0 | 1 | 86% | - |
| nha-toi-ban-dua-luoi-hoang | midnight-launch | 45/50 | 1 | 0 | 90% | span · 2.94 (cần 3) |
| nha-toi-ban-mat-ong-rung | midnight-launch | 57/62 | 2 | 4 | 92% ⛔ | div.jl-top · 2.23 (cần 3) |
| option-compare-editors-9x16 | midnight-launch | 115/120 | 0 | 4 | 96% | - |
| so-sanh-suc-manh-giua-gemini | midnight-launch | 40/56 | 0 | 5 | 71% ⛔ | - |
| tech-brief-wifi7-9x16 | midnight-launch | 97/160 | 1 | 5 | 61% | div.tb-box.tb-pill.t-mint · 1.20 (cần 3) |
| video-videoagent-kit-9x16 | midnight-launch | 105/178 | 0 | 6 | 59% | - |
| vua-xoai-nha-toi-moi-hai | midnight-launch | 42/48 | 0 | 1 | 88% | - |
| xin-gioi-thieu-voi-moi-nguoi-6 | midnight-launch | 50/58 | 0 | 1 | 86% | - |
| capcut-premiere-hay-ai-editor-cho-2 | mono-changelog | 121/126 | 0 | 3 | 96% | - |
| chom-chom-long-khanh-45k-kg | mono-changelog | 45/51 | 0 | 1 | 88% | - |
| con-toi-noi-i-m-agree | mono-changelog | 66/93 | 3 | 0 | 71% | span.sc-tag.bad · 1.08 (cần 3) |
| demo-farm-market-v2-chanh-mat-ong | mono-changelog | 82/91 | 0 | 3 | 90% | - |
| explainer-ai-music-license-9x16 | mono-changelog | 84/125 | 5 | 2 | 67% | div.ba-arrow · 1.00 (cần 3) |
| gemini-4-agron-vs-claude-fable | mono-changelog | 94/115 | 0 | 8 | 82% ⛔ | - |
| kit-app-teardown | mono-changelog | 54/54 | 9 | 2 | 100% | div.at-outro-tag · 1.82 (cần 3) |
| kit-documentary | mono-changelog | 125/129 | 7 | 0 | 97% | div · 2.02 (cần 3) |
| kit-english-listening | mono-changelog | 54/54 | 2 | 0 | 100% | div.vi · 1.04 (cần 3) |
| kit-kids-story | mono-changelog | 92/117 | 0 | 1 | 79% | - |
| kit-kinetic-type | mono-changelog | 16/16 | 8 | 0 | 100% | div.kt-ghost · 1.00 (cần 3) |
| kit-paper-collage | mono-changelog | 108/109 | 0 | 7 | 99% ⛔ | - |
| kit-travel-spot | mono-changelog | 98/98 | 20 | 0 | 100% | div.scene-credit · 1.10 (cần 4.5) |
| kit-woodcut-film | mono-changelog | 72/408 | 1 | 1 | 18% | span.cw · 2.10 (cần 3) |
| nha-toi-ban-dau-dau-phong | mono-changelog | 68/79 | 0 | 5 | 86% ⛔ | - |
| nha-toi-ban-dua-luoi-hoang | mono-changelog | 45/50 | 1 | 0 | 90% | span · 2.94 (cần 3) |
| nha-toi-ban-kho-muc-duc | mono-changelog | 51/52 | 0 | 1 | 98% | - |
| nha-toi-ban-mat-ong-rung | mono-changelog | 57/62 | 0 | 5 | 92% ⛔ | - |
| option-compare-editors-9x16 | mono-changelog | 115/120 | 1 | 5 | 96% | div.oc-alert.rgb · 2.92 (cần 3) |
| so-sanh-suc-manh-giua-gemini | mono-changelog | 40/56 | 0 | 11 | 71% ⛔ | - |
| tech-brief-wifi7-9x16 | mono-changelog | 97/160 | 1 | 21 | 61% ⛔ | small · 1.65 (cần 3) |
| video-videoagent-kit-9x16 | mono-changelog | 105/178 | 0 | 17 | 59% ⛔ | - |
| vua-xoai-nha-toi-moi-hai | mono-changelog | 42/48 | 0 | 1 | 88% | - |
| xin-gioi-thieu-voi-moi-nguoi-6 | mono-changelog | 50/58 | 0 | 1 | 86% | - |

Phần tử CHƯA đo được (UNMEASURED của lớp đo chữ, KHÔNG phải đạt):

- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "01" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "02" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "03" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `chom-chom-long-khanh-45k-kg` · `span` "CHỌN LỌC" — có lớp gradient phía trên chữ
- `demo-farm-market-v2-chanh-mat-ong` · `span` "Cách dùng" — có lớp gradient phía trên chữ
- `demo-farm-market-v2-chanh-mat-ong` · `span` "Bảo quản" — có lớp gradient phía trên chữ
- `demo-farm-market-v2-chanh-mat-ong` · `span` "NHÀ VƯỜN LÀM TAY" — có lớp gradient phía trên chữ
- `explainer-ai-music-license-9x16` · `div.title-text` "Hiểu nôm na" — có lớp gradient phía trên chữ
- `explainer-ai-music-license-9x16` · `div.badge` "6/7" — chưa kết luận: phần tử đang mờ (opacity 0.297)
- `gemini-4-agron-vs-claude-fable` · `span.cw` "Hai" — không xác định được phần tử chữ trong thứ tự sơn
- `gemini-4-agron-vs-claude-fable` · `span.cw` "AI." — không xác định được phần tử chữ trong thứ tự sơn
- `gemini-4-agron-vs-claude-fable` · `span.cw` "Một" — không xác định được phần tử chữ trong thứ tự sơn
- `gemini-4-agron-vs-claude-fable` · `span.cw` "nhiệm" — không xác định được phần tử chữ trong thứ tự sơn
- `gemini-4-agron-vs-claude-fable` · `span.cw` "vụ." — không xác định được phần tử chữ trong thứ tự sơn
- `kit-kids-story` · `div.kids-safety-note` "Nội dung hướng trẻ em · Chúc các bé ngủ thật ngoan!" — không xác định được phần tử chữ trong thứ tự sơn
- `kit-paper-collage` · `div#nr-brand` "SoKinL AI" — có lớp ảnh/video phía trên chữ
- `kit-woodcut-film` · `span.cw` "qua." — chưa kết luận: phần tử đang mờ (opacity 0.544)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "nguyên" — chưa kết luận: phần tử đang mờ (opacity 0.373)
- `nha-toi-ban-mat-ong-rung` · `span` "Chất lượng" — có lớp gradient phía trên chữ
- `nha-toi-ban-mat-ong-rung` · `span` "Cách dùng" — có lớp gradient phía trên chữ
- `nha-toi-ban-mat-ong-rung` · `span.cw` "đặc" — chưa kết luận: phần tử đang mờ (opacity 0.319)
- `nha-toi-ban-mat-ong-rung` · `span.cw` "quánh," — chưa kết luận: phần tử đang mờ (opacity 0.319)
- `option-compare-editors-9x16` · `div.oc-index` "01" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-index` "02" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-index` "03" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `option-compare-editors-9x16` · `div.oc-index` "04" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `so-sanh-suc-manh-giua-gemini` · `span.cw` "So" — không xác định được phần tử chữ trong thứ tự sơn
- `so-sanh-suc-manh-giua-gemini` · `span.cw` "sánh" — không xác định được phần tử chữ trong thứ tự sơn
- `so-sanh-suc-manh-giua-gemini` · `span.cw` "sức" — không xác định được phần tử chữ trong thứ tự sơn
- `so-sanh-suc-manh-giua-gemini` · `span.cw` "mạnh" — không xác định được phần tử chữ trong thứ tự sơn
- `so-sanh-suc-manh-giua-gemini` · `span.cw` "giữa" — không xác định được phần tử chữ trong thứ tự sơn
- `tech-brief-wifi7-9x16` · `div.tb-hdr.t-mint` "Khác nhau ở đâu?" — không xác định được phần tử chữ trong thứ tự sơn
- `tech-brief-wifi7-9x16` · `div.tb-hdr.t-amber` "Muốn thấy khác biệt" — không xác định được phần tử chữ trong thứ tự sơn
- `tech-brief-wifi7-9x16` · `span.cw` "nhanh" — không xác định được phần tử chữ trong thứ tự sơn
- `tech-brief-wifi7-9x16` · `span.cw` "gấp" — không xác định được phần tử chữ trong thứ tự sơn
- `tech-brief-wifi7-9x16` · `span.cw` "2,4" — không xác định được phần tử chữ trong thứ tự sơn
- `video-videoagent-kit-9x16` · `div.tb-hdr.t-mint` "Công cụ hiện tại" — không xác định được phần tử chữ trong thứ tự sơn
- `video-videoagent-kit-9x16` · `div.tb-hdr.t-mint` "Cơ chế vận hành" — không xác định được phần tử chữ trong thứ tự sơn
- `video-videoagent-kit-9x16` · `div.tb-hdr.t-mint` "Bài học rút ra" — không xác định được phần tử chữ trong thứ tự sơn
- `video-videoagent-kit-9x16` · `span.cw` "câu" — không xác định được phần tử chữ trong thứ tự sơn
- `video-videoagent-kit-9x16` · `span.cw` "lệnh" — không xác định được phần tử chữ trong thứ tự sơn
- `vua-xoai-nha-toi-moi-hai` · `span` "CHỌN LỌC" — có lớp gradient phía trên chữ
- `xin-gioi-thieu-voi-moi-nguoi-6` · `span` "LÀM TAY" — có lớp gradient phía trên chữ
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "01" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "02" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `capcut-premiere-hay-ai-editor-cho-2` · `div.oc-index` "03" — chưa kết luận: phần tử đang mờ (opacity 0.16)
- `chom-chom-long-khanh-45k-kg` · `span` "CHỌN LỌC" — có lớp gradient phía trên chữ
- `demo-farm-market-v2-chanh-mat-ong` · `span` "Cách dùng" — có lớp gradient phía trên chữ
- `demo-farm-market-v2-chanh-mat-ong` · `span` "Bảo quản" — có lớp gradient phía trên chữ
- `demo-farm-market-v2-chanh-mat-ong` · `span` "NHÀ VƯỜN LÀM TAY" — có lớp gradient phía trên chữ
- `explainer-ai-music-license-9x16` · `div.title-text` "Hiểu nôm na" — có lớp gradient phía trên chữ
- `explainer-ai-music-license-9x16` · `div.badge` "6/7" — chưa kết luận: phần tử đang mờ (opacity 0.297)
- `gemini-4-agron-vs-claude-fable` · `b` "Bước 1" — chưa kết luận: phần tử đang mờ (opacity 0.35)
- `gemini-4-agron-vs-claude-fable` · `b` "Bước 3" — chưa kết luận: phần tử đang mờ (opacity 0.161)
- `gemini-4-agron-vs-claude-fable` · `span.seg-txt` "bài kiểm tra thực chiến" — chưa kết luận: phần tử đang mờ (opacity 0.939)
- `gemini-4-agron-vs-claude-fable` · `span.cw` "Hai" — không xác định được phần tử chữ trong thứ tự sơn
- `gemini-4-agron-vs-claude-fable` · `span.cw` "AI." — không xác định được phần tử chữ trong thứ tự sơn
- `kit-app-teardown` · `div.at-cut-title` "Vật liệu" — chưa kết luận: phần tử đang mờ (opacity 0.806)
- `kit-app-teardown` · `div.at-cut-desc` "Nhôm anodized hàng không" — chưa kết luận: phần tử đang mờ (opacity 0.806)
- `kit-kids-story` · `div.kids-safety-note` "Nội dung hướng trẻ em · Chúc các bé ngủ thật ngoan!" — không xác định được phần tử chữ trong thứ tự sơn
- `kit-paper-collage` · `div#nr-brand` "SoKinL AI" — có lớp ảnh/video phía trên chữ
- `kit-paper-collage` · `div.pc-num` "01" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-paper-collage` · `div.pc-num` "02" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-paper-collage` · `div.pc-num` "03" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-paper-collage` · `div.pc-num` "04" — chưa kết luận: phần tử đang mờ (opacity 0.12)
- `kit-woodcut-film` · `span.cw` "qua." — chưa kết luận: phần tử đang mờ (opacity 0.544)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "đồng" — chưa kết luận: phần tử đang mờ (opacity 0.766)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "đình" — chưa kết luận: phần tử đang mờ (opacity 0.338)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "sạch." — chưa kết luận: phần tử đang mờ (opacity 0.338)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "nguyên" — chưa kết luận: phần tử đang mờ (opacity 0.373)
- `nha-toi-ban-dau-dau-phong` · `span.cw` "chất" — chưa kết luận: phần tử đang mờ (opacity 0.373)
- `nha-toi-ban-kho-muc-duc` · `span.cw` "ngoách," — chưa kết luận: phần tử đang mờ (opacity 0.205)
- `nha-toi-ban-mat-ong-rung` · `span` "Chất lượng" — có lớp gradient phía trên chữ
- `nha-toi-ban-mat-ong-rung` · `span` "Cách dùng" — có lớp gradient phía trên chữ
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
- `vua-xoai-nha-toi-moi-hai` · `span` "CHỌN LỌC" — có lớp gradient phía trên chữ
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
