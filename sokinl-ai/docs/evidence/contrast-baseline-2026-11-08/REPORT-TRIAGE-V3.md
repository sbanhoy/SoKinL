# Triage v3 — 144 vi phạm còn lại (task-12)

Nguồn: `gatefix/v3-report.json` (generatedAt `2026-11-08T17:44:11.536Z`, 104 dòng kit×style).
Đây là PHÂN TÍCH, không sửa `kits/**`, không sửa cổng. Số đo ứng với trạng thái `kits/**`
ghi trong `gatefix/kits-snapshot-at-scan.txt` (teammate caption đang sửa song song).

## 1. Tóm tắt số

| Hạng mục | Số |
|---|---|
| Vi phạm (summary) | **144** |
| Chi tiết lưu trong báo cáo (cap 20/kit) | 115 |
| Bị cap khỏi chi tiết | 29 (toàn bộ ở explainer-ai-music-license-9x16/dark: 49 vi phạm, lưu 20) |
| Dòng kit×style có vi phạm | 23 (18 STYLE-BROKEN + 5 ALREADY-BROKEN) |
| Kit khác nhau | 17 |

## 2. Gộp theo selector/class (top 26)

| Selector | Vi phạm | Số kit | Ratio xấu nhất | Nền dùng để tính | Dark/Light | Nhóm chính |
|---|---|---|---|---|---|---|
| `div.dt-hour` | 11 | 1 | 2.56 | paint-stack | 11/0 | b — Cặp token chữ–nền lệch |
| `span` | 8 | 3 | 1.00 | pixel-plate | 7/1 | b — Cặp token chữ–nền lệch |
| `div.title-text` | 8 | 2 | 1.01 | pixel-plate | 8/0 | a — Chữ trên ảnh/video/texture, THIẾU scrim/plate |
| `span.kt-line` | 5 | 1 | 1.03 | pixel-plate | 3/2 | a — Chữ trên ảnh/video/texture, THIẾU scrim/plate |
| `div.scene-credit` | 5 | 1 | 1.10 | pixel-plate | 0/5 | a — Chữ trên ảnh/video/texture, THIẾU scrim/plate |
| `div.scene-eyebrow` | 5 | 1 | 1.12 | pixel-plate | 0/5 | a — Chữ trên ảnh/video/texture, THIẾU scrim/plate |
| `div.scene-title` | 5 | 1 | 1.17 | pixel-plate | 0/5 | a — Chữ trên ảnh/video/texture, THIẾU scrim/plate |
| `div.scene-note` | 5 | 1 | 1.17 | pixel-plate | 0/5 | a — Chữ trên ảnh/video/texture, THIẾU scrim/plate |
| `div` | 5 | 1 | 2.02 | pixel-plate | 3/2 | e — Cổng chưa chắc — ratio sát ngưỡng, nền nhiều cụm thiểu số |
| `b` | 5 | 1 | 3.36 | pixel-plate | 0/5 | a — Chữ trên ảnh/video/texture, THIẾU scrim/plate |
| `span.sc-tag.bad` | 4 | 1 | 1.08 | paint-stack | 2/2 | b — Cặp token chữ–nền lệch |
| `div.ba-item` | 4 | 1 | 2.02 | paint-stack | 4/0 | b — Cặp token chữ–nền lệch |
| `span.credit-line` | 4 | 1 | 2.45 | pixel-plate | 0/4 | a — Chữ trên ảnh/video/texture, THIẾU scrim/plate |
| `div.ba-arrow` | 2 | 1 | 1.00 | paint-stack | 1/1 | d — Trang trí cố ý |
| `div.kt-ghost` | 2 | 1 | 1.00 | pixel-plate | 1/1 | d — Trang trí cố ý |
| `div.note-label` | 2 | 1 | 1.01 | pixel-plate | 1/1 | b — Cặp token chữ–nền lệch |
| `div.vi` | 2 | 1 | 1.04 | paint-stack | 0/2 | b — Cặp token chữ–nền lệch |
| `div.kt-quote-mark` | 2 | 1 | 1.05 | pixel-plate | 1/1 | d — Trang trí cố ý |
| `span.sc-tag.ok` | 2 | 1 | 1.08 | paint-stack | 1/1 | b — Cặp token chữ–nền lệch |
| `div.note-label.accent` | 2 | 1 | 1.08 | pixel-plate | 1/1 | b — Cặp token chữ–nền lệch |
| `div.no.rv` | 2 | 2 | 1.29 | paint-stack | 2/0 | b — Cặp token chữ–nền lệch |
| `div.jl-top` | 2 | 2 | 2.23 | pixel-plate | 2/0 | a — Chữ trên ảnh/video/texture, THIẾU scrim/plate |
| `div.jl-title` | 2 | 2 | 2.68 | pixel-plate | 2/0 | e — Cổng chưa chắc — ratio sát ngưỡng, nền nhiều cụm thiểu số |
| `div.bm-text.short` | 2 | 1 | 2.76 | pixel-plate | 2/0 | e — Cổng chưa chắc — ratio sát ngưỡng, nền nhiều cụm thiểu số |
| `div.ch-who` | 2 | 1 | 2.98 | paint-stack | 0/2 | b — Cặp token chữ–nền lệch |
| `div.kt-sign` | 1 | 1 | 1.09 | pixel-plate | 1/0 | a — Chữ trên ảnh/video/texture, THIẾU scrim/plate |

## 3. Phân nhóm nguyên nhân

| Nhóm | Vi phạm | Dòng kit×style | Nghĩa / hướng sửa |
|---|---|---|---|
| **a** Chữ trên ảnh/video/texture, THIẾU scrim/plate | 53 | 14 | thêm scrim/plate tối dưới chữ (hoặc đổi chữ sang token tương phản với ảnh) trong CSS scenes của kit |
| **b** Cặp token chữ–nền lệch (nền literal/tấm màu cố định) | 41 | 11 | dùng cặp token on-* / đổi màu chữ theo nền literal (hoặc đổi nền literal sang token Style) |
| **c** Token muted/xám chưa tái sinh theo Style | 1 | 1 | dùng token muted phái sinh từ ink (color-mix ink/paper) thay literal muted |
| **d** Trang trí cố ý (ghost/quote/arrow/ký tự) — ghi ngoại lệ | 6 | 4 | ghi ngoại lệ KIT-STYLE-EXCEPTIONS.md (kit · selector · lý do chữ trang trí) |
| **e** Cổng chưa chắc — ratio sát ngưỡng, nền nhiều cụm thiểu số | 14 | 7 | xem frame thật (ffmpeg -ss) trước khi sửa; nếu frame xấu thật thì xử như nhóm tương ứng |

Tổng 115 chi tiết = a 53 + b 41 + c 1 + d 6 + e 14.

### 3b. Mẫu xuyên kit: chữ MUTED (--mute/--muted) đặt trên ảnh / nền sáng

14 vi phạm có màu chữ là xám trung tính (không phải màu nhấn), tập trung 5 kit. Đây không phải 5 lỗi riêng lẻ:
các kit đều khai `--mute: rgb(var(--ink-rgb) / 0.62)` (app-teardown, kinetic) hoặc literal `#6a5536` (travel-spot),
nên khi Style đổi ink/paper, chữ muted rơi vào nền ảnh sáng. Sửa tối thiểu: token muted phái sinh
`color-mix(in srgb, var(--ink) 62%, var(--paper))` (hoặc bọc scrim).

| Kit/style | Selector | Vi phạm |
|---|---|---|
| kit-app-teardown/mono | `b, div.at-cat, div.lab, div.at-outro-tag, div.at-credit` | 9 |
| kit-documentary/mono | `div#doc-brand` | 1 |
| kit-kinetic-type/mono | `div.kt-credit (kt-kicker/kt-number/kt-numlabel là ca biên, xem frame)` | 1 |
| kit-woodcut-film/mono | `span.cw` | 1 |
| tech-brief-wifi7-9x16/mono | `small` | 1 |

Ghi chú: 9/14 ca này đồng thời thuộc nhóm (a) vì chữ muted nằm trên ảnh ⇒ sửa scrim hay sửa token đều cải thiện; ưu tiên sửa token trước (1 dòng CSS/kit), rồi kiểm lại.

## 4. Bề mặt sửa tối thiểu

**2 sửa ở nơi khai chung dứt được 20 + 54 = 74/144 (51.4%)**:

| # | Sửa gì | Tệp | Dứt được | Ghi chú |
|---|---|---|---|---|
| 1 | Chữ trên ảnh của **explainer-ai-music-license-9x16**: scrim/plate + cặp token chữ–nền cho widget (`.title-text`, `.dt-hour`, `.ba-item`, `.note-label`, `.ch-who`, `.ba-arrow`) | `kits/explainer-ai-music-license-9x16/palette.css`, `theme.css`, CSS trong `widgets/*.js` | **54** (37,5%) | 49 dark + 5 light; báo cáo chỉ lưu 20 vi phạm dark ⇒ chạy `--only` khi sửa để lấy đủ |
| 2 | Scrim cho chữ scene của **kit-travel-spot** (`.scene-title/-eyebrow/-note/-credit`) vì chữ `--paper/--accent` nằm trực tiếp trên ảnh sáng | `kits/kit-travel-spot/travel.css` (1 tệp) | **20** (13,9%) | 20/20 rơi đúng 4 selector này |
| 3 | (ĐỀ XUẤT — cần Lead duyệt vì đụng tầng Style) tái sinh token muted dùng chung: thêm `--mute/--muted: color-mix(in srgb, var(--ink) 62%, var(--paper))` + alias trong `framejam-style.css` | `sokinl-ai/app/tools/kit-style-inject.mjs` (chỉ ĐỌC, chưa sửa) | **14** (9,7%) | 5 kit đang khai token muted theo ink/literal; nếu không duyệt thì sửa từng kit (mục 5) |

Nếu duyệt cả 3 sửa chung: **88/144 (61.1%)** dứt ở tầng chung.

Còn lại **56/144 vi phạm bắt buộc sửa theo từng kit** (bảng mục 5; con số này KHÔNG trừ trùng: vài ca muted nằm trong explainer/travel đã tính ở hàng 1–2 nên coi là cận trên).

## 5. Từng kit cần sửa riêng

| Kit | Style | Vi phạm | Selector (số lượng) | Ratio xấu nhất | Tệp gợi ý | Việc cần làm |
|---|---|---|---|---|---|---|
| explainer-ai-music-license-9x16 | midnight-launch | 49 (chi tiết 20) | `div.dt-hour`×11, `div.ba-item`×4, `div.title-text`×2, `div.note-label`×1 | 1.00 | palette.css, theme.css, CSS trong widgets/*.js | b: dùng cặp token on-* / đổi màu chữ theo nền literal (17) · a: thêm scrim/plate tối dưới chữ (2) · d: ghi ngoại lệ KIT-STYLE-EXCEPTIONS.md (1) |
| kit-travel-spot | mono-changelog | 20 | `div.scene-eyebrow`×5, `div.scene-title`×5, `div.scene-note`×5, `div.scene-credit`×5 | 1.10 | travel.css (scenes/travel), theme.css | a: thêm scrim/plate tối dưới chữ (20) |
| con-toi-noi-i-m-agree | midnight-launch | 9 | `div.title-text`×6, `span.sc-tag.bad`×2, `span.sc-tag.ok`×1 | 1.01 | palette.css, theme.css | a: thêm scrim/plate tối dưới chữ (6) · b: dùng cặp token on-* / đổi màu chữ theo nền literal (3) |
| kit-app-teardown | mono-changelog | 9 | `b`×5, `div.at-cat`×1, `div.lab`×1, `div.at-outro-tag`×1 | 1.82 | app-teardown.css | a: thêm scrim/plate tối dưới chữ (5) · e: xem frame thật (4) |
| demo-farm-market-v2-chanh-mat-ong | midnight-launch | 8 | `span`×5, `div.kraft-pill.rv`×1, `div.jl-top`×1, `div.jl-title`×1 | 1.00 | farm.css, scenes.css, theme.css | b: dùng cặp token on-* / đổi màu chữ theo nền literal (6) · a: thêm scrim/plate tối dưới chữ (1) · e: xem frame thật (1) |
| kit-kinetic-type | mono-changelog | 8 | `span.kt-line`×2, `div.kt-kicker`×1, `div.kt-ghost`×1, `div.kt-quote-mark`×1 | 1.00 | kinetic-type.css | e: xem frame thật (3) · a: thêm scrim/plate tối dưới chữ (3) · d: ghi ngoại lệ KIT-STYLE-EXCEPTIONS.md (2) |
| kit-documentary | mono-changelog | 7 | `span.credit-line`×4, `div`×2, `div#doc-brand`×1 | 2.02 | documentary.css | a: thêm scrim/plate tối dưới chữ (6) · e: xem frame thật (1) |
| kit-kinetic-type | midnight-launch | 6 | `span.kt-line`×3, `div.kt-ghost`×1, `div.kt-quote-mark`×1, `div.kt-sign`×1 | 1.03 | kinetic-type.css | a: thêm scrim/plate tối dưới chữ (4) · d: ghi ngoại lệ KIT-STYLE-EXCEPTIONS.md (2) |
| explainer-ai-music-license-9x16 | mono-changelog | 5 | `div.ch-who`×2, `div.ba-arrow`×1, `div.note-label`×1, `div.note-label.accent`×1 | 1.00 | palette.css, theme.css, CSS trong widgets/*.js | b: dùng cặp token on-* / đổi màu chữ theo nền literal (4) · d: ghi ngoại lệ KIT-STYLE-EXCEPTIONS.md (1) |
| kit-beat-motion | midnight-launch | 4 | `div.bm-text.short`×2, `div.bm-text`×1, `div.bm-text.small`×1 | 2.76 | beat-motion.css | e: xem frame thật (2) · b: dùng cặp token on-* / đổi màu chữ theo nền literal (2) |
| kit-documentary | midnight-launch | 3 | `div`×3 | 2.03 | documentary.css | e: xem frame thật (2) · a: thêm scrim/plate tối dưới chữ (1) |
| con-toi-noi-i-m-agree | mono-changelog | 3 | `span.sc-tag.bad`×2, `span.sc-tag.ok`×1 | 1.08 | palette.css, theme.css | b: dùng cặp token on-* / đổi màu chữ theo nền literal (3) |
| nha-toi-ban-mat-ong-rung | midnight-launch | 2 | `div.jl-top`×1, `div.jl-title`×1 | 2.23 | farm.css, scenes.css, theme.css | a: thêm scrim/plate tối dưới chữ (1) · e: xem frame thật (1) |
| kit-english-listening | mono-changelog | 2 | `div.vi`×2 | 1.04 | english-listening.css | b: dùng cặp token on-* / đổi màu chữ theo nền literal (2) |
| chom-chom-vuon-quang-ngai-chi | midnight-launch | 1 | `div.no.rv`×1 | 1.29 | farm.css, scenes.css, theme.css | b: dùng cặp token on-* / đổi màu chữ theo nền literal (1) |
| dau-lac-nguyen-chat-duoc-khep | midnight-launch | 1 | `span`×1 | 2.46 | farm.css, scenes.css, theme.css | a: thêm scrim/plate tối dưới chữ (1) |
| day-la-minh-nhot-1-dop | midnight-launch | 1 | `div.no.rv`×1 | 1.29 | farm.css, scenes.css, theme.css | b: dùng cặp token on-* / đổi màu chữ theo nền literal (1) |
| nha-toi-ban-dua-luoi-hoang | midnight-launch | 1 | `span`×1 | 2.94 | farm.css, scenes.css, theme.css | a: thêm scrim/plate tối dưới chữ (1) |
| tech-brief-wifi7-9x16 | midnight-launch | 1 | `div.tb-box.tb-pill.t-mint`×1 | 1.20 | tb-base.css, tb-scenes.css | b: dùng cặp token on-* / đổi màu chữ theo nền literal (1) |
| kit-woodcut-film | mono-changelog | 1 | `span.cw`×1 | 2.10 | woodcut.css | a: thêm scrim/plate tối dưới chữ (1) |
| nha-toi-ban-dua-luoi-hoang | mono-changelog | 1 | `span`×1 | 2.94 | farm.css, scenes.css, theme.css | a: thêm scrim/plate tối dưới chữ (1) |
| option-compare-editors-9x16 | mono-changelog | 1 | `div.oc-alert.rgb`×1 | 2.92 | theme.css | b: dùng cặp token on-* / đổi màu chữ theo nền literal (1) |
| tech-brief-wifi7-9x16 | mono-changelog | 1 | `small`×1 | 1.65 | tb-base.css, tb-scenes.css | c: dùng token muted phái sinh từ ink (1) |

Ghi chú mẫu lặp trong họ farm: `chom-chom-vuon-quang-ngai-chi`, `day-la-minh-nhot-1-dop`, `demo-farm-market-v2-chanh-mat-ong`, `nha-toi-*`, `dau-lac-nguyen-chat-duoc-khep` dùng chung bộ `farm.css/scenes.css/theme.css`; các ca còn lại đều là **chữ sáng trên tag/thẻ giấy literal** (`.no.rv`, `.jl-*`, `.kraft-pill`, `.pt-*`) ⇒ sửa theo cùng một công thức (đổi chữ sang `--on-tone` hoặc đổi thẻ sang `--surface`) ở từng kit, không cần thiết kế lại.

## 6. 23 vi phạm MỚI so với v2

Do bỏ trần 8 cụm + đo được bằng pixel-plate các ca trước đây trả UNMEASURED (overlay phía trên/nền nhiều cụm).

| Kit | Style | Selector | Chữ | Ratio | Nền thật | Nhận định |
|---|---|---|---|---|---|---|
| dau-lac-nguyen-chat-duoc-khep | midnight-launch | `span` | GIÁ THAM KHẢO | 2.46/3 | rgb(47, 47, 48) | LỖI THẬT cần sửa |
| kit-documentary | midnight-launch | `div` | BÊN | 2.92/3 | rgb(149, 150, 148) | cận ngưỡng — xem frame |
| kit-documentary | midnight-launch | `div` | LAN | 2.82/3 | rgb(153, 153, 147) | cận ngưỡng — xem frame |
| kit-app-teardown | mono-changelog | `div.at-outro-tag` | Bóc máy. Đo đạc. Hiểu  | 1.82/3 | rgb(140, 147, 156) | LỖI THẬT cần sửa |
| kit-documentary | mono-changelog | `div` | LAN | 2.82/3 | rgb(153, 153, 147) | cận ngưỡng — xem frame |
| kit-kinetic-type | mono-changelog | `div.kt-kicker` | 01 / 05 | 2.77/3 | rgb(141, 147, 153) | cận ngưỡng — xem frame |
| kit-kinetic-type | mono-changelog | `span.kt-number` | 0 | 2.78/3 | rgb(85, 93, 101) | cận ngưỡng — xem frame |
| kit-travel-spot | mono-changelog | `div.scene-eyebrow` | NINH BÌNH · 2 NGÀY 1 Đ | 1.17/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-travel-spot | mono-changelog | `div.scene-title` | 4 ĐIỂM DỪNG VỪA SỨC | 1.17/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-travel-spot | mono-changelog | `div.scene-note` | Lịch trình đi được thậ | 1.17/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-travel-spot | mono-changelog | `div.scene-eyebrow` | ĐỊNH VỊ CHUYẾN ĐI | 1.17/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-travel-spot | mono-changelog | `div.scene-title` | SÔNG NƯỚC & DI TÍCH | 1.17/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-travel-spot | mono-changelog | `div.scene-note` | Hợp chuyến tự túc ngắn | 1.17/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-travel-spot | mono-changelog | `div.scene-eyebrow` | NGÀY 1 · SÁNG | 1.12/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-travel-spot | mono-changelog | `div.scene-title` | THUYỀN TRÀNG AN | 1.17/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-travel-spot | mono-changelog | `div.scene-note` | Đến sớm, tránh giờ đôn | 1.17/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-travel-spot | mono-changelog | `div.scene-eyebrow` | NGÀY 1 · CHIỀU | 1.12/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-travel-spot | mono-changelog | `div.scene-title` | CỐ ĐÔ HOA LƯ | 1.17/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-travel-spot | mono-changelog | `div.scene-note` | Đi chậm giữa di tích | 1.17/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-travel-spot | mono-changelog | `div.scene-eyebrow` | NGÀY 2 · SÁNG | 1.12/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-travel-spot | mono-changelog | `div.scene-title` | HANG MÚA | 1.18/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-travel-spot | mono-changelog | `div.scene-note` | Mang giày đế bám | 1.17/3 | rgb(245, 245, 245) | LỖI THẬT cần sửa |
| kit-woodcut-film | mono-changelog | `span.cw` | Điều | 2.10/3 | rgb(204, 204, 204) | LỖI THẬT cần sửa |

Không có ca nào trong 23 ca là "cổng tự bịa": tất cả đều là chữ thật trên nền thật đã đo; nhóm travel-spot (15) và documentary (3) là ảnh sáng thật, nhóm còn lại là chữ trên thẻ màu literal.

## 7. 5 dòng ALREADY-BROKEN (hỏng từ GỐC, không do Style)

| Kit | Style | Vi phạm | Ví dụ (selector · ratio) | Hướng xử lý riêng |
|---|---|---|---|---|
| dau-lac-nguyen-chat-duoc-khep | midnight-launch | 1 | span "GIÁ THAM KHẢO" 2.46 | chữ đỏ trên nền ảnh tối: tăng độ sáng chữ/đổi sang `--on-accent` sáng |
| kit-kinetic-type | midnight-launch | 6 | div.kt-ghost 1.20 · div.kt-quote-mark 1.33 · span.kt-line 1.29 | ghost/quote → ngoại lệ trang trí; `kt-line` (chữ chính) phải nâng tương phản thật |
| nha-toi-ban-dua-luoi-hoang | midnight-launch | 1 | span "CHỌN LỌC" 2.94 | chip đỏ trên ảnh tối: đổi chữ sang `--paper` hoặc plate sáng hơn |
| tech-brief-wifi7-9x16 | midnight-launch | 1 | div.tb-box.tb-pill.t-mint "Wi-Fi 7" 1.20 | pill mint bị Style làm tối nhưng chữ `--on-tone` cũng tối: giữ pill sáng cố định như kit đã ghi chú |
| nha-toi-ban-dua-luoi-hoang | mono-changelog | 1 | span "CHỌN LỌC" 2.94 | như trên, bản light |

Đây là các dòng mà **lần đo GỐC (chưa áp Style) cũng dưới ngưỡng** ⇒ sửa ở kit để kit tự đạt, không đổ cho Style. Xử lý riêng (cùng đợt sửa kit nhưng không tính là hồi quy Style).

## 8. Cảnh báo phạm vi / điều kiện đọc số

- 29 vi phạm của explainer-ai-music-license-9x16/dark bị cap khỏi chi tiết (49 có, lưu 20). Khi sửa kit này phải chạy `node tools/kit-style-contrast.mjs --only explainer-ai-music-license-9x16 --both-styles` để lấy đủ danh sách.
- **14 ca nhóm (e)** là biên thật: ratio 85-100% ngưỡng và cụm nền xấu chỉ chiếm 2-10% diện tích ảnh - nên xem frame (`ffmpeg -ss <at>`) trước khi quyết, tránh sửa oan thiết kế.
- Lỗi dữ liệu nhỏ của cổng (đã biết, chờ audit v3): entry đi qua pixel-plate có `fontPx: null` (không ảnh hưởng ngưỡng vì `large`/`threshold` vẫn đúng) — nếu audit v3 yêu cầu, vá sau.
- Số ứng với trạng thái `kits/**` tại `scan-start` trong `gatefix/kits-snapshot-at-scan.txt`; teammate caption đã sửa 21 tệp song song nên khi sửa tiếp phải quét lại cuối.

## 9. Ước lượng công

- **17 kit**, **23 dòng kit×style** cần sửa (18 Style-broken + 5 already-broken).
- **2 sửa chung** (explainer widgets + travel-spot scenes): ~3–4 giờ, dứt 74/144 (51,4%).
- **15 kit còn lại**: mỗi kit 45–70 phút (sửa CSS + chạy `--only --both-styles` + so ảnh frame) ≈ **11–17 giờ**.
- Tổng ≈ **14–21 giờ ≈ 2 ngày công** (chưa gồm 14 ca biên phải xem frame: +2–3 giờ).
- Tệp dự kiến đụng: ~20–26 tệp CSS/widget trong `kits/**` (mỗi kit 1–2 tệp).

## 10. Cách kiểm sau khi sửa

```bash
node tools/kit-style-contrast.mjs --only <kit> --both-styles      # kiểm nhanh từng kit
node tools/kit-style-contrast.mjs --both-styles --write           # quét đầy đủ, so với v3-report.json
node tools/kit-style-contrast.mjs --lint                          # vẫn phải BLIND-TEXT 0/52, exit 0
```

Điều kiện đóng việc: PASS tăng từ 66; không phát sinh nhóm (e) mới; các dòng ALREADY-BROKEN chuyển PASS (tức kit tự đạt ở cả lần gốc).
