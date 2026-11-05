# `_shared/motion-tiers.js` — tầng chuyển động 3 cấp dùng chung

Module này là bản chuẩn của `scenes/motion-tiers.js` trong kit farm. Kit khác (tech-brief,
option-compare, comic, product-promo…) chỉ cần:

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/SplitText.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/DrawSVGPlugin.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/Flip.min.js"></script>
<script src="_shared/motion-tiers.js"></script>
```

Rồi trong scene handler:

| Việc | Gọi |
|---|---|
| Số liệu / hook / từ khoá (`.em`, `.pt-num`) | `MT.enterHero(kit, el, t, { from: 1.45 })` |
| Thẻ cấu trúc (`.card`, `.plank`, `.photo-frame`) | `MT.enterCard(kit, el, t, { y: 64, rx: 14 })` |
| Chữ dẫn | `MT.enterText(kit, el, t, { stagger: 0.035 })` |
| Khoanh/gạch đúng lúc đọc tới từ | `MT.anchorStroke(kit, host, t)` |
| Số chạy + nhún | `MT.counterRoll(kit, el, t, 350000, fmt)` |
| Vệt sáng quét thẻ giá | `MT.sheen(kit, host, t)` |
| Phóng vào điểm tâm ảnh | `MT.magnifier(kit, img, t, [x, y])` |
| Vòng sáng quanh chủ thể tách nền | `MT.ringSweep(kit, host, t)` |
| Nhún camera theo phách | `MT.microPunch(kit, t)` · `MT.punchBeats(kit, start, end, beatLen)` |
| Luật 1.2 Giây (nhịp phụ mỗi 1.2s) | `MT.rhythm(kit, host, start, end)` |

Mọi hàm chỉ animate `transform`/`opacity`/`clip-path`/`filter`, đều là `fromTo` có
`immediateRender: false` ở mốc > 0 → seek được, render tất định (GSAP-CONTRACT §1).
Thiếu plugin (offline) thì module tự hạ cấp: mask reveal bằng `y`, nét vẽ bằng `kit.draw`.
