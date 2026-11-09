# Vá 5 điểm audit v3 + quét lại (task-13) — 2026-11-09

Người sửa: `gate-measure`. Chỉ ghi `tools/kit-style-contrast.mjs`, `tools/kit-style-contrast.test.mjs`,
`sokinl-ai/docs/evidence/**`, `tmp/**`. KHÔNG sửa `kits/**`, `sokinl-ai/app/**` (teammate task-14 đang
sửa `kit-style-inject.mjs`), `sokinl-ai/QC.md`, `sokinl-ai/data/**`, `tmp/qc-1000/**`.
Báo cáo trước: `REPORT-GATE-FIX-V3.md` (audit v3 REJECT, 12/12 ca cũ đã khớp pixel thật).

## 1. Đã sửa 5 điểm audit v3

| # | Lỗi | Sửa gì | Bằng chứng |
|---|---|---|---|
| 1 | PASS giả do ghép fade/overlay chuyển cảnh vào MÀU CHỮ (travel-spot 20 ca fg 227,228,228 trên bg 245) | Màu chữ pixel lấy **CORE MODE**: erode 1px bỏ viền anti-alias, gom cụm thô, lấy mode — không lấy "cụm chữ xấu nhất"; chỉ fallback computed fill khi không có dữ liệu. Cờ `fgCompositedByOverlay` ghi vào entry | `kit-travel-spot/mono-changelog`: trước **20 vi phạm** (15 false) → sau **0 vi phạm, PASS** (98/98 mẫu đo được); ca `scene-title` ra ratio ~4,99 như audit đo |
| 2 | PASS giả do `box-shadow: inset` của phần tử chữ (j2: cổng 18,88 PASS, pixel thật 1,00) | `probeSurfaces` đánh dấu `insetShadowRisk` khi box-shadow inset nằm ở CHÍNH phần tử hoặc TỔ TIÊN của nó (vì inset shadow vẽ trong hộp); `measureTextEvidence` chạy plate; `resolveTextColor` không cho PASS bằng computed khi thiếu pixel; chấm worst 2 đường | repro j2 sau sửa: **ratio 1,00 FAIL** (bg rgb(255,255,255) 68,6%), trước PASS 18,88 |
| 3 | PASS giả do matchIndex lệch (j3: cổng 17,68 PASS, thật 1,00) | Plate lookup dùng ĐÚNG bộ lọc của collector: tag loại trừ, display/visibility, `rect.width>=2 && height>=2`, in-viewport — trước khi đếm ordinal | repro j3 sau sửa: đo đúng phần tử thứ hai, **ratio 1,00 FAIL** (trắng trên trắng); trước PASS 17,68 |
| 4 | Mask inset cứng 2–5px có thể cắt vùng chữ | Mask theo **INK BBOX**: bbox của pixel đổi A–B (glyph), trim 1% outlier; ghi `inkBBox` vào entry. Ca chữ sát mép (j1) vẫn đo đúng, không cắt glyph | entry có `inkBBox`; j1-edgeband vẫn PASS như audit xác nhận không phải fake |
| 5 | Thiếu bằng chứng trong entry plate | Mọi entry dùng plate có `bgPixel`, `fgPixel`, `fgPixelShare`, `fgCompositedByOverlay`, `inkBBox` (hoặc `usedFullBox` khi không chụp được ảnh A), `pixelClusters`/`pixelClustersTotal` | xem `gatefix/v4-report.json`; test mới kiểm các trường này |

**Thêm (bắt buộc để j3 đúng):** chữ TRÙNG màu nền (A–B không đổi, không có lớp phủ kín) trước đây bị
`skipped` — nay là **tương phản 1,00 = FAIL**; chỉ `skipped` khi bị lớp phủ kín (`above.covered >= 0,98`).

### 1b. Kiểm chứng bằng repro của audit (chạy trên code v4)

| Ca | Kỳ vọng audit v3 | Cổng v4 |
|---|---|---|
| 12 ca cũ: 10 dải / pseudo texture / cha+em / cha+b / overlay gradient / gradient-ảnh-canvas / vệt sáng / 4 dải / low-contrast | 1,22 · 1,00 · 14,21 PASS · 13,69 PASS · 1,06 · 1,00–1,12 · 1,12 · 2,64 · 1,07 | **khớp toàn bộ** (b-image 1,12 · e3 2,64 · e4 1,22 · d2 1,06 · c 1,00 · i/i2 PASS) |
| j1-edgeband (chữ sát mép + vệt trắng 2px) | audit kết luận KHÔNG chứng minh được fake PASS | v4 vẫn **PASS** (không bắt oan) |
| j2-insetshadow | pixel thật 1,00 (cổng v3 PASS giả 18,88) | **FAIL 1,00** (bg trắng 68,6%) |
| j3-matchindex | pixel thật 1,00 (cổng v3 PASS giả 17,68, đo nhầm phần tử) | **FAIL 1,00** (đo đúng span thứ hai) |
| travel-spot `scene-title/eyebrow/note/credit` | ratio thật 4,99 PASS | **PASS**, 0 vi phạm (cả 98/98 mẫu đo được) |

**Ghi rõ chỗ lệch yêu cầu (audit v3 điểm 4):** thử mask CHỈ theo ink bbox (A–B diff) thì repro
`b-image` (chữ trắng nửa trên ảnh trắng) và `e4-truncate` (dải sáng 10%) bị **PASS giả trở lại**
(glyph vô hình trên nền không tạo pixel đổi A–B ⇒ ink bbox bỏ sót vùng nền đó). Vì vậy mask cuối =
**hộp chữ (inset 1–6px theo border-radius) HỢP ink bbox** + **bỏ cụm chỉ nằm sát mép mask** (pixel
sát mép là viền anti-alias/góc bo, không phải nền sau glyph). Cách này giữ đúng cả 12 ca cũ và j1
PASS, j2/j3 FAIL đúng — an toàn hơn mask ink thuần.

## 2. Sửa số liệu sai trong `REPORT-GATE-FIX-V3.md`

Audit v3 đúng: bản V3 ghi "221 mất / 23 mới / 92 giữ" là tính trên danh sách đã cap 20/kit.
Tính lại trên toàn bộ `text.introduced + text.preexisting`:
- v2 = **348** = **121 giữ + 227 mất**; v3 = **144** = **121 giữ + 23 mới**. Đã sửa mục 6 của
  `REPORT-GATE-FIX-V3.md` (227 mất, 121 giữ; 185/42 là nhóm caption/viền-mép).
- Số quét v3 cũ vẫn giữ nguyên (66/18/5/7/8; 6.806/139; 144) — chỉ phần phân rã diff được sửa.

## 3. Test

`node --test tools/kit-style-contrast.test.mjs` → **102 test, 101 pass, 0 fail** (1 skip `KSC_SLOW`).
Test mới khoá 3 ca repro + bằng chứng: inset shadow (kể cả của tổ tiên) phải đo bằng plate; màu chữ
core mode không bị anti-alias/overlay làm bạc; chữ trùng nền = FAIL 1,00 còn bị phủ kín = skipped;
entry plate có `bgPixel`/`fgPixel`/`fgCompositedByOverlay`/`inkBBox`.

`node tools/kit-style-contrast.mjs --lint` → exit 0, **BLIND-TEXT 0/52**.

## 4. Trạng thái `kits/**` lúc quét

Teammate khác đang sửa `kits/**` song song; snapshot `git status --short kits/` lúc `scan-start` ghi
trong `gatefix/kits-snapshot-v4.txt` (118 dòng thay đổi/untracked + hash toàn bộ CSS). Số ở mục 5 ứng
với trạng thái đó.

## 5. Quét đầy đủ lại (code v4)

Lần quét: `node tools/kit-style-contrast.mjs --both-styles --write` · sinh lúc `2026-11-09T00:55:14.803Z` · 104 dòng kit×style.

| Kết luận | v4 (sau 5 fix audit v3) | v3 (audit đã đo) | Δ |
|---|---|---|---|
| PASS | 62 | 66 | -4 |
| STYLE-BROKEN | 17 | 18 | -1 |
| ALREADY-BROKEN | 7 | 5 | +2 |
| UNMEASURED | 10 | 7 | +3 |
| NO-TEXT | 8 | 8 | +0 |
| NO-DATA | 0 | 0 | +0 |
| VANISHED | 0 | 0 | +0 |
| SURFACE-STUCK | 0 | 0 | +0 |
| **Tổng dòng** | **104** | **104** | 0 |

Lớp đo chữ: **6787** mẫu đo được · **226** chưa đo được (3.22%) · **124** vi phạm · **4185** mẫu đo qua pixel plate · **13** dòng bị chặn PASS vì phủ < 95%.

So v3: vi phạm 144 → **124** (-20); PASS 66 → **62**; UNMEASURED 7 → **10**; mẫu đo được 6806 → **6787**.

UNMEASURED còn lại theo dòng:

| Kit | Style | Lý do | Đo được |
|---|---|---|---|
| gemini-4-agron-vs-claude-fable | midnight-launch | độ phủ phép đo chữ chỉ 94/115 mẫu (6% chưa đo được > 5%) — không được coi là đạt | 94/115 |
| kit-paper-collage | midnight-launch | độ phủ phép đo chữ chỉ 109/109 mẫu (6% chưa đo được > 5%) — không được coi là đạt | 109/109 |
| nha-toi-ban-dau-dau-phong | midnight-launch | độ phủ phép đo chữ chỉ 68/79 mẫu (5% chưa đo được > 5%) — không được coi là đạt | 68/79 |
| so-sanh-suc-manh-giua-gemini | midnight-launch | độ phủ phép đo chữ chỉ 40/56 mẫu (14% chưa đo được > 5%) — không được coi là đạt | 40/56 |
| tech-brief-wifi7-9x16 | midnight-launch | độ phủ phép đo chữ chỉ 85/160 mẫu (23% chưa đo được > 5%) — không được coi là đạt | 85/160 |
| gemini-4-agron-vs-claude-fable | mono-changelog | độ phủ phép đo chữ chỉ 94/115 mẫu (7% chưa đo được > 5%) — không được coi là đạt | 94/115 |
| kit-paper-collage | mono-changelog | độ phủ phép đo chữ chỉ 109/109 mẫu (6% chưa đo được > 5%) — không được coi là đạt | 109/109 |
| nha-toi-ban-dau-dau-phong | mono-changelog | độ phủ phép đo chữ chỉ 68/79 mẫu (5% chưa đo được > 5%) — không được coi là đạt | 68/79 |
| so-sanh-suc-manh-giua-gemini | mono-changelog | độ phủ phép đo chữ chỉ 40/56 mẫu (20% chưa đo được > 5%) — không được coi là đạt | 40/56 |
| tech-brief-wifi7-9x16 | mono-changelog | độ phủ phép đo chữ chỉ 85/160 mẫu (23% chưa đo được > 5%) — không được coi là đạt | 85/160 |

Vi phạm nặng nhất mỗi dòng (nền là nền THẬT đã đo; entry có bgPixel/fgPixel để đối chiếu):

| Kit | Style | Kết luận | Ratio | Ngưỡng | Selector | Chữ | fgPixel | bgPixel | nguồn nền | overlay | at |
|---|---|---|---|---|---|---|---|---|---|---|---|
| chom-chom-vuon-quang-ngai-chi | midnight-launch | STYLE-BROKEN | 1.29 | 3 | `div.no.rv` | 01/1 | rgb(242, 242, 243) | rgb(255, 210, 63) | paint-stack | không | 4.735 |
| con-toi-noi-i-m-agree | midnight-launch | STYLE-BROKEN | 1.00 | 3 | `div.note-text` | Đọc nhấn âm đầu: A-g | rgb(10, 10, 11) | rgb(10, 10, 11) | pixel-plate | không | 16.988 |
| day-la-minh-nhot-1-dop | midnight-launch | STYLE-BROKEN | 1.29 | 3 | `div.no.rv` | 01/1 | rgb(242, 242, 243) | rgb(255, 210, 63) | paint-stack | không | 4.955 |
| demo-farm-market-v2-chanh-mat-ong | midnight-launch | STYLE-BROKEN | 1.00 | 3 | `span` | Sánh mịn · ngọt dịu | rgb(242, 242, 243) | rgb(251, 241, 229) | pixel-plate | không | 14.06 |
| explainer-ai-music-license-9x16 | midnight-launch | STYLE-BROKEN | 1.00 | 3 | `div.title-text` | Trước và sau | rgb(242, 242, 243) | rgb(252, 241, 221) | pixel-plate | không | 22.584 |
| kit-beat-motion | midnight-launch | STYLE-BROKEN | 2.76 | 3 | `div.bm-text` | LÀM VIDEO | rgb(242, 242, 243) | rgb(255, 91, 58) | pixel-plate | không | 4.286 |
| kit-documentary | midnight-launch | STYLE-BROKEN | 2.02 | 3 | `div` | TÀU | rgb(255, 253, 247) | rgb(183, 180, 180) | pixel-plate | không | 11.805 |
| kit-kinetic-type | midnight-launch | ALREADY-BROKEN | 1.33 | 3 | `div.kt-ghost` | MUA RẺ | rgb(45, 53, 60) | rgb(21, 32, 42) | pixel-plate | có | static |
| nha-toi-ban-mat-ong-rung | midnight-launch | STYLE-BROKEN | 2.20 | 3 | `div.jl-top` | MẬT ONG RỪNG CHUẨN | rgb(242, 242, 243) | rgb(165, 165, 165) | pixel-plate | không | 3.301 |
| video-videoagent-kit-9x16 | midnight-launch | ALREADY-BROKEN | 2.24 | 3 | `div.tb-box.tb-card.tb-cell` | Tự ráp tự động | rgb(86, 101, 97) | rgb(30, 49, 44) | pixel-plate | có | static |
| chom-chom-long-khanh-45k-kg | mono-changelog | ALREADY-BROKEN | 1.16 | 3 | `span` | CHỌN LỌC | rgb(245, 230, 196) | rgb(249, 247, 247) | pixel-plate | có | 6.607 |
| con-toi-noi-i-m-agree | mono-changelog | STYLE-BROKEN | 1.08 | 3 | `span.sc-tag.bad` | SAI | rgb(192, 57, 43) | rgb(199, 62, 62) | paint-stack | không | 8.494 |
| demo-farm-market-v2-chanh-mat-ong | mono-changelog | ALREADY-BROKEN | 1.02 | 3 | `span` | Cách dùng | rgb(10, 10, 10) | rgb(7, 7, 7) | pixel-plate | có | static |
| explainer-ai-music-license-9x16 | mono-changelog | STYLE-BROKEN | 1.00 | 3 | `div.ba-arrow` | → | rgb(192, 57, 43) | rgb(192, 57, 43) | paint-stack | không | 22.584 |
| kit-app-teardown | mono-changelog | STYLE-BROKEN | 1.97 | 3 | `div.at-outro-tag` | Bóc máy. Đo đạc. Hiể | rgb(98, 98, 98) | rgb(140, 147, 156) | pixel-plate | không | 13.5 |
| kit-documentary | mono-changelog | STYLE-BROKEN | 2.02 | 3 | `div` | TÀU | rgb(255, 253, 247) | rgb(183, 180, 180) | pixel-plate | không | 11.805 |
| kit-english-listening | mono-changelog | STYLE-BROKEN | 1.04 | 3 | `div.vi` | Sáng thứ bảy nào Lin | rgb(220, 233, 245) | rgb(236, 236, 236) | paint-stack | không | 11.571 |
| kit-kinetic-type | mono-changelog | STYLE-BROKEN | 1.54 | 3 | `span.kt-line` | Rẻ là một cái giá | rgb(10, 10, 10) | rgb(40, 51, 60) | pixel-plate | có | 10.714 |
| kit-niche-explainer | mono-changelog | STYLE-BROKEN | 1.00 | 3 | `div.ne-note` | Không phải vì yếu. | rgb(251, 235, 221) | rgb(251, 235, 221) | pixel-plate | không | 1.431 |
| kit-woodcut-film | mono-changelog | STYLE-BROKEN | 2.30 | 3 | `span.cw` | Điều | rgb(133, 133, 133) | rgb(204, 204, 204) | computed+pixel | có | 0.574 |
| nha-toi-ban-mat-ong-rung | mono-changelog | ALREADY-BROKEN | 1.02 | 3 | `span` | Chất lượng | rgb(10, 10, 10) | rgb(7, 7, 7) | pixel-plate | có | static |
| option-compare-editors-9x16 | mono-changelog | STYLE-BROKEN | 2.88 | 3 | `div.oc-alert.rgb` | DỄ CHỌN NHẦM | rgb(255, 65, 85) | rgb(251, 231, 233) | computed+pixel | không | 4.028 |
| video-videoagent-kit-9x16 | mono-changelog | ALREADY-BROKEN | 1.78 | 3 | `div.tb-box.tb-card.tb-cell` | Tự ráp tự động | rgb(231, 231, 231) | rgb(166, 177, 174) | pixel-plate | có | static |
| xin-gioi-thieu-voi-moi-nguoi-6 | mono-changelog | ALREADY-BROKEN | 1.16 | 3 | `span` | LÀM TAY | rgb(245, 230, 196) | rgb(249, 247, 247) | pixel-plate | có | 5.019 |

Danh sách đầy đủ (tối đa 20 vi phạm/kit): `sokinl-ai/docs/KIT-STYLE-CONTRAST.json`.

## 6. Độ tin tự đánh giá

_(điền sau khi có số)_

## 7. Hạn chế còn lại

- Mẫu lấy ở các mốc TẤT ĐỊNH (giữa scene/caption + mốc đều), không phải mọi frame.
- Pixel plate dùng Chrome headless viewport 1080×1920 DPR 1; ảnh chụp theo hộp chữ nên chữ khác bị ẩn
  toàn trang ở ảnh B (không nhiễm), nhưng nếu có phần tử vẽ đè bằng ảnh động không bắt được bằng A–B
  đúng frame thì vẫn có thể lệch.
- Chữ trang trí/pseudo-element: vẫn đo được qua plate; nếu là trang trí cố ý thì người duyệt phải
  loại bằng ngoại lệ (`KIT-STYLE-EXCEPTIONS.md`), cổng không tự biết "cố ý".
