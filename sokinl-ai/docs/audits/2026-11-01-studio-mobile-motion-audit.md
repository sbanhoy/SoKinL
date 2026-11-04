# Audit studio-3d-live.html — mobile-native + review-animations

- File soi: `sokinl-ai/web/studio-3d-live.html` (3.226 dòng, 169 KB) + `sokinl-ai/web/apple-create.css`
- Skill dùng: `mobile-native` (LottieFiles/Emil Kowalski) + `review-animations`
- Ngày: 2026-11-01 · Người soi: DSH · **Chưa sửa gì** (đụng UI công khai → chờ anh Long duyệt)
- Giới hạn: máy này không cầm điện thoại thật; các mục đánh dấu 🖐 **phải xác nhận trên máy thật** (emulation không tái hiện được).

---

## 0. Trạng thái tốt sẵn có (không cần làm lại)

| Đã đúng | Bằng chứng |
|---|---|
| App shell dùng `100dvh`, không còn `100vh` | `:94 .frame{height:100dvh}` |
| Phản hồi lúc NHẤN, không chờ thả | `:823-827` `.vcard:active…:active{transform:scale(.985)}` + `--press-ms:100ms` |
| Spring token dùng chung, có `linear()` + fallback | `:767-773` |
| Vào trang dùng `translateY(8px)+opacity`, có stagger 24ms | `:829-834 apple-rise` |
| Không có `scale(0)`, không có `ease-in` trên UI | grep = 0 hit (`ease-in-out` duy nhất ở pulse :119) |
| `prefers-reduced-motion` / `-transparency` / `-contrast` đều có | `:838-856` |
| `touch-action:manipulation` cho nhóm nút chính | `:863` |
| `-webkit-text-size-adjust:100%` | `:860` |

Verdict motion: **không có lỗi "gãy cảm giác"** — chỉ còn 6 điểm vệ sinh. Verdict mobile: **có 4 lỗi chặn** (ô nhập zoom, tap highlight, canvas không kéo được, hover dính).

---

## 1. MOBILE-NATIVE — bảng lỗi (theo Symptom Table của skill)

| # | Triệu chứng | Dòng | Vì sao | Sửa |
|---|---|---|---|---|
| M1 | 🖐 Trang web tự phóng to khi chạm ô nhập brief | `:574 .gd-row input{font-size:13.5px}`, `:352 .ws-draft-row input{13.5px}` | iOS zoom khi input < 16px, **không tự zoom lại**; đây là lý do người ta hay gắn `maximum-scale=1` (sai) | `@media (pointer:coarse){.gd-row input,.ws-draft-row input{font-size:16px}}` (giữ 13.5px trên desktop) |
| M2 | 🖐 Mỗi lần chạm có nháy xám | shell studio không có `-webkit-tap-highlight-color` (chỉ scope `.ap` ở `apple-create.css:121,519,627,743,823,1106` có) | iOS/Android tô overlay lên mọi phần tử có click handler — tín hiệu "đây là website" to nhất, đè lên phản hồi `:active` em đã làm | `html{-webkit-tap-highlight-color:transparent}` (1 dòng, toàn cục cho shell) |
| M3 | 🖐 Xoay 3D trên điện thoại chỉ cuộn trang | canvas `:201`, `:234` không có `touch-action`; JS kéo xoay ở `:1681 pointerdown/pointermove` | Không khai báo `touch-action`, browser giữ gesture → `pointermove` bị cắt, 360° không chạy trên touch | `canvas.live3d{touch-action:none}` (đúng: canvas này tự xử lý mọi trục) |
| M4 | 🖐 Hover dính sau khi chạm (nút sáng/viền cam, thẻ nhấc lên) | 15 selector `:hover` **ngoài** media query: `:127,:173,:190,:229,:309,:347,:380,:429,:572,:593,:604,:624,:677,:809,:815` (+`:802-804`) | Touch không có hover; trình duyệt giả hover tới lần chạm sau → trạng thái "đang trỏ" bị giữ | Bọc tất cả vào `@media (hover:hover) and (pointer:fine){…}`; **xoá** 2 khối chữa cháy `@media (hover:none)` `:290,:807` (đang phải undo từng rule một — thêm rule mới là quên undo) |
| M5 | Chữ dưới đáy bị home-indicator che / không tràn viền | `:5` viewport thiếu `viewport-fit=cover`; `env(safe-area-*)` = 0 hit trong shell (chỉ `.ap-foot` `apple-create.css:1027` có) | Không có `viewport-fit=cover` thì `env()` luôn trả 0px → đệm an toàn vô hiệu | `content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content"` + `padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))` cho khối cuối `.frame` |
| M6 | Kéo xuống đỉnh trang bị pull-to-refresh / nảy cả trang | `:135 main{overflow:auto}`, không có `overscroll-behavior` (0 hit) | App có scroll container riêng → chain scroll ra page | `html,body{overscroll-behavior:none}` + `main{overscroll-behavior:contain}` |
| M7 | Thanh trạng thái lệch màu nền | không có `theme-color`, không có `color-scheme` (0 hit) | Status bar lấy màu từ `theme-color`; thiếu → xám mặc định | 2 thẻ `theme-color` (light `#f7f7f4`, dark `#0a0a0a`) + `<meta name="color-scheme" content="light dark">` |
| M8 | Giữ lâu trên nút → bôi đen chữ nút | `user-select:none` chỉ có 1 chỗ `:592 .gd-attach-btn` | Nút là *control*, chữ phải không chọn được; body vẫn phải chọn được | `button,[role=button],.rail-dots button{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}` (**không** đặt lên body) |
| M9 | 🖐 Carousel tự trượt mỗi 4,2s khi đang đọc | `:2267 AUTO_MS=4200`; pause chỉ nghe `mouseenter`/`focusin` `:2288-2290` | Trên phone không có mouseenter → không cách nào dừng; vừa đọc vừa bị đẩy | Thêm `pointerdown`/`touchstart` → `paused=true` (hoặc tắt autoplay khi `(hover:none)`) |

Ghi chú: `:714` set input 15px rồi `:861` sửa lại 16px — đang đúng nhưng là 2 rule đá nhau, nên gộp.

---

## 2. REVIEW-ANIMATIONS — findings (Before → After → Why)

| Before | After | Why |
|---|---|---|
| `transition:all .15s ease` × 8 chỗ (`:125,:147,:307,:345,:378,:399,:571,:592`) | `transition:transform .15s var(--ease-spring),border-color .15s ease,color .15s ease` | `all` animate cả property không định trước → rơi khỏi GPU, khó đoán, dễ animate nhầm `width/box-shadow` |
| `.rail-dots button{transition:width .25s}` `:179` (6px→22px) | `transform:scaleX()` + `transform-origin:left`, hoặc giữ width nhưng 120ms | `width` là layout property: mỗi frame reflow cả hàng dots |
| `will-change:transform` thường trực: `:164 .rail-track`, `:796 img`, `:801 .vcard` (8 thẻ = 8 layer) | Bỏ hẳn; nếu cần thì bật bằng class ngay trước animation rồi tắt | `will-change` thường trực = layer vĩnh viễn, tốn VRAM trên máy yếu; đúng luật: chỉ dùng "trước khi animate" |
| `animation:pulseLive 2s infinite` scale 1→1.25 `:119-121` (badge LIVE) | Bỏ scale, chỉ giữ opacity 1↔.55, hoặc 1 nhịp rồi dừng | Chuyển động vô hạn ở ngoại vi mắt, không mang thông tin mới, chạy 100% thời gian |
| Carousel autoplay 4,2s (`:2267`) | Tắt autoplay khi `(hover:none)`; desktop giữ + pause on `pointerdown` | Motion không do người dùng khởi phát, lặp lại, cạnh nội dung đang đọc → mất kiểm soát |
| `@media (prefers-reduced-motion){…transition:none!important}` `:839` | Giữ transition màu/opacity, chỉ bỏ transform | Chuẩn: reduced-motion = nhẹ đi, không phải tắt hết; tắt hết làm mất luôn phản hồi hover/press |
| `@keyframes pgIn{from{translateX(14px)}}` `:681` | `transition`/`@starting-style` hoặc WAAPI để retarget từ vị trí hiện tại | Bấm chuyển trang nhanh → keyframe restart từ 0, giật; transition thì ngắt được |
| `.vcard-media img{transition:transform .55s}` `:796` | `.32s` | 550ms cho hover zoom đọc là "trễ"; ngân sách UI < 300ms, ảnh hover ~300–350ms là đủ |
| `backdrop-filter:blur(22px) saturate(180%)` header `:787` + 7 chip/blur nhỏ (`:99,:244,:275,:416,:637,:671,:291`) trong lúc thẻ `transform` | Giữ blur ở header; chip nhỏ đổi sang `rgba()` đặc | Mỗi frame có transform bên trong vùng blur → repaint + blur lại; iOS tụt frame rõ |
| `body.demo … canvas{filter:blur(9px) saturate(.55)}` `:331` | Overlay `background:rgba(...)` lên trên canvas | `filter` trên canvas đang vẽ liên tục = blur lại mỗi frame |

### Verdict
- **Không** có vi phạm "feel-breaking" (không `ease-in`, không `scale(0)`, có press + reduced-motion + stagger).
- **Block ở tầng mobile** (M1–M4) — 4 lỗi này người dùng thấy ngay trên điện thoại.
- Motion: **Approve kèm 6 điểm vệ sinh** ở trên.

---

## 3. Patch đề xuất (dán được ngay, không đổi bố cục desktop)

```html
<!-- thay dòng 5 -->
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#f7f7f4" />
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0a0a0a" />
<meta name="color-scheme" content="light dark" />
```

```css
/* thêm ngay sau :root (trước tầng style cũ để không đè gì) */
html{-webkit-tap-highlight-color:transparent;overscroll-behavior:none}
body{overscroll-behavior:none}
main{overscroll-behavior:contain}
canvas.live3d{touch-action:none}              /* M3: kéo xoay 3D trên touch */
button,[role="button"],.rail-dots button,.rail-nav{
  user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
@media (pointer:coarse){.gd-row input,.ws-draft-row input{font-size:16px}}  /* M1 */
@media (hover:hover) and (pointer:fine){                                    /* M4: bọc toàn bộ :hover */
  /* chuyển 15 rule :hover hiện có vào đây, xoá 2 khối @media (hover:none) */
}
```

JS cho M9 (quanh `:2288`):
```js
rail.addEventListener("pointerdown", () => { paused = true; }, { passive: true });
```

---

## 4. Cần anh quyết

1. ~~Duyệt cho em áp M1–M9 + 6 điểm vệ sinh motion~~ → **anh đã duyệt, đã áp 21:35** (xem §5).
2. M4 phải di chuyển 15 rule `:hover` — diff trung bình, không rủi ro logic, nhưng nên xem diff trước khi golive.
3. Sau khi áp: em tự soi lại bằng grep + mở GUI trên điện thoại anh để 🖐 xác nhận 2 mục (input zoom, canvas xoay).

---

## 5. ĐÃ ÁP (2026-11-01 21:35) — file đã sửa, chưa golive

Bản backup nguyên trước khi sửa: `sokinl-ai/docs/audits/backup/studio-3d-live.20261101-212449.html`
Patch để soi: `sokinl-ai/docs/audits/2026-11-01-studio-fixes.diff` (293 dòng, 63 dòng thêm).

| Mục | Trạng thái | Ghi chú |
|---|---|---|
| M1 ô nhập 13.5px | ✅ | `@media (pointer:coarse){.gd-row input,.ws-draft-row input{font-size:16px}}` — desktop giữ 13.5px |
| M2 tap highlight | ✅ | `html{-webkit-tap-highlight-color:transparent}` |
| M3 canvas kéo xoay | ❌ KHÔNG CÓ THẬT | **ĐÍNH CHÍNH 21:50**: runtime DOM có **0 `<canvas>`** — code vẽ 3D (`drawSceneByType`, ~1360-1650) không được mount ở trang này; rule `canvas.live3d{touch-action:none}` vô hại nhưng không sửa lỗi nào. Card chỉ có `<img>`. |
| M4 hover dính | ✅ | **20 rule `:hover`** bọc `@media (hover:hover) and (pointer:fine)`, bọc tại chỗ (không dời vị trí → cascade y nguyên); xoá khối chữa cháy `@media (hover:none)` |
| M5 notch / safe area | ✅ | viewport `viewport-fit=cover` + `interactive-widget=resizes-content`; `.frame` đệm `env(safe-area-inset-top/bottom)` |
| M6 pull-to-refresh | ✅ | `html,body{overscroll-behavior:none}` + `main{overscroll-behavior:contain}` |
| M7 status bar | ✅ | 2 `theme-color` (light/dark) + `color-scheme: light dark` |
| M8 long-press bôi chữ | ✅ | `button,[role=button],.rail-nav,.rail-dots button{user-select:none;…;touch-action:manipulation}` |
| M9 autoplay dính khi đọc | ✅ (một phần) | thêm `pointerdown` → `paused=true`; **chưa** tắt hẳn autoplay trên `(hover:none)` — chờ anh quyết vì nó là chủ ý thiết kế |
| Motion: `transition:all` ×8 | ✅ | đổi thành danh sách property cụ thể |
| Motion: `will-change` thường trực ×3 | ✅ | bỏ (`rail-track`, `img`, 8 `.vcard`) |
| Motion: `pulseLive` scale vô hạn | ✅ | chỉ còn opacity 1↔.45 |
| Motion: reduced-motion tắt hết transition | ✅ | giữ color/background/border/shadow 150ms, bỏ transform |
| Motion: hover zoom ảnh 550ms | ✅ | 320ms |
| Motion: dots `width .25s` | ⚠️ giữ | chỉ hạ 250→180ms; đổi sang `scaleX` sẽ làm hàng dots nhảy vị trí → không đáng |
| Motion: `backdrop-filter` 7 chip | ⏸ giữ | đây là **vật liệu thiết kế** (kính mờ), không phải bug; chỉ nên đo FPS trên máy thật trước khi đổi sang `rgba()` đặc |
| Motion: `pgIn` keyframes khi bấm trang nhanh | ⏸ giữ | tần suất thấp, chưa thấy giật; đổi sang transition sẽ phải viết lại logic `go(page)` |
| Motion: `filter:blur` trên canvas demo | ⏸ giữ | chỉ chạy ở `body.demo`, không phải đường dùng chính |

### Đợt 2 (anh chọn A + D + B, 22:24) — đã áp & golive

| Việc | Kết quả |
|---|---|
| **A. Tách file + cache** | `studio-3d-live.html` **170.900 → 1.778 bytes**; CSS 52.8KB + JS 109KB ra file riêng, gộp 5 khối `<style>` cũ theo đúng thứ tự. Asset có `?v=<hash>` → `Cache-Control: public, max-age=31536000, immutable`; HTML vẫn `no-store`. Server `app/server.mjs:1873` đã sửa. Script chống quên: `node sokinl-ai/scripts/hash-assets.mjs`. |
| **D. Autoplay** | `start()` return sớm khi `matchMedia("(hover: none)")` → điện thoại không tự trượt; desktop giữ nguyên. |
| **B. PWA** | `manifest.json` (standalone, icon 192/512 + maskable), `sw.js` (HTML network-first, asset cache-first), icon SVG→PNG, `<link rel=manifest>`, `apple-touch-icon`, `apple-mobile-web-app-*`, đăng ký SW chỉ khi http(s). |

**Verify đợt 2:** body DOM của bản live **trùng khít** bản trước khi tách (64 card, chỉ khác placeholder random);
`css?v=` và `js?v=` trả `immutable` cả local và `studio.kimminso.com`; `/manifest.json`, `/sw.js`, 3 icon đều 200 đúng MIME;
server restart pid mới; HTML no-store ⇒ sửa là thấy ngay.

**Số liệu tải trang (4G):** lần đầu ≈ 171KB (ngang cũ, thêm 4 request); **lần thứ 2 trở đi ≈ 0** cho CSS/JS
(trước đây mỗi lần F5 đều tải lại 170KB vì `no-store`). Đó là phần nâng cấp thật của A.

### Verify đã chạy (script, không phải cảm nhận)

```
ungated hover: 0 · empty wrappers: 0 · hover lồng trong hover:none: 0
braces balanced: True (5 <style> block)
rules old/new: 445/449 · lost selector: chỉ khối undo đã xoá (đúng chủ ý)
transition:all: 0 · will-change: 0 · tap-highlight: 1 · safe-area: 2 · overscroll: 3
DOM render headless: 72 thẻ vcard + 4 rail-item (JS không vỡ)
```

⚠️ **Không so sánh được bằng pixel**: trang có 3D canvas tự chạy, mỗi lần chụp lệch 3–6% pixel ngẫu nhiên.
Đã kiểm bằng cách khác: chạy biến thể chỉ đổi text (không đổi cấu trúc) → lệch **0.05%** ⇒ layout không xê dịch.

### Còn phải làm trên máy thật (anh cầm điện thoại)

1. Chạm ô "brief" ở màn 2 → **không được tự zoom**.
2. ~~Kéo xoay khối 3D~~ → **bỏ**: trang này không có khối 3D nào (xem đính chính M3).
3. Chạm nút bất kỳ → **không nháy xám**, và không dính trạng thái hover.
4. Mở dưới notch (Safari) → header không chui vào tai thỏ, đáy không bị home indicator che.
