# farm-market v2 — "Sạp chợ, ấn phẩm"  ·  **đã merge vào kit (2026-11-01)**

Phiên bản mới của look + motion cho kit **farm-market** (engine `agentvid-motion-farm-market-9x16`).
**Trạng thái: đã upgrade thẳng vào kit** — `template/styles/kraft.css` + `template/scenes/farm-scenes.js` + `template/index.html`
giờ chính là v2, nên mọi project tạo mới bằng `new-project.mjs` đều ra look này. Không thêm style/theme mới.
Thư mục này giữ lại để (a) làm changelog/backup tinh thần, (b) nâng cấp các project cũ đã copy template v1.
Đây là **lớp phủ theo từng project**, không sửa engine đang đóng băng: một project opt-in bằng 1 lệnh,
engine gốc vẫn render y như cũ cho các video đang chạy.

```bash
node farm-market-v2/apply.mjs "<project dir>"   # copy styles/v2.css + scenes/farm-v2-scenes.js, patch index.html
node scripts/snapshot-scenes.mjs                # soi 8 cảnh
node scripts/render-and-verify.mjs --skip-check --out renders/v2.mp4
```

`apply.mjs` chỉ sửa 4 chỗ trong `index.html`: link stylesheet, class `<body>`, script scenes, và options của
`InkTheme.build` (truyền `transitions` + `outro` của v2). Idempotent — chạy lại không nhân đôi gì.

---

## 1. Vì sao có v2

Bản `kraft` gốc đọc tốt ở ảnh tĩnh nhưng ở 9:16 tốc độ lướt thì:

- viền đen 4–6px + bóng offset cứng trên **mọi** vật thể → mọi thứ cùng độ nặng, mắt không biết nhìn đâu;
- `elastic.out` / `back.out(2)` / stagger 90ms → chữ rung, nhịp chậm hơn tiếng nói;
- font viết tay (Mali) dùng cho cả tiêu đề 112px → dấu tiếng Việt dày, lem ở cỡ lớn;
- scale từ 0 và stamp phóng 2.4× → cảm giác "template", không phải đồ thật.

v2 giữ chất liệu (giấy, tag treo, tem cao su, ảnh thật full-bleed) nhưng đổi cách dựng: **một hệ chữ,
một họ accent, hairline thay viền dày, chuyển động ngắn và dứt khoát**.

## 2. Look

| Thành phần | v2 |
|---|---|
| Giấy | `#f1e4cc → #e2cea8`, grain SVG inline, vignette nhẹ |
| Mực | `#221c14` · phụ `#7a664b` |
| Accent | terracotta `#b84a2b` · vàng tem `#b8862f` · lá `#2e5a38` |
| Display | Be Vietnam Pro 800, tracking −0.02…−0.05em |
| Thân | Be Vietnam Pro 500/600 |
| Viết tay | Mali **chỉ** ở tag giá / ghi chú nhỏ (giữ chất chợ quê, không làm hỏng tiêu đề) |
| Bề mặt | card `#fffaf0`, hairline `rgba(34,28,20,.24)`, bóng mềm 1 hướng |
| Lưới | lề 60–64px, nội dung trong x 60–950 / y 220–1340, caption dưới 1360 |

## 3. Motion (một họ curve, không phải bộ sưu tập)

| Việc | Giá trị |
|---|---|
| Vào (chữ, card, tag) | opacity 0→1, `y 24→0`, `scale .985→1`, **0.36–0.44s**, `power4.out` (≈ cubic-bezier(.23,1,.32,1)) |
| Chữ trong hook | cùng curve, **stagger 45ms**, không vượt quá 3 nhịp |
| Ra | **0.18s `power2.in`** — rời nhanh hơn vào |
| Chuyển cảnh giấy | `sweep` clip-path 0.62s `expo.inOut` (che kín màn rồi mới bỏ cảnh cũ); `lift` 0.5s `power3.out` (cảnh cũ rời trong 0.18s) |
| Ảnh 2 lớp | cross-fade 0.5s + `blur(6px)→0` (mắt đọc là *một* mặt phẳng đổi ảnh, không phải hai ảnh chồng) |
| Ken Burns | scale 1.09→1.0, linear suốt cảnh (không bao giờ "bắt đầu") |
| Tem cao su | 1.42→1 trong 0.2s `power3.in`, nén 0.965 rồi về 1 (`back.out(1.2)`) — 1 nhịp dứt khoát, không rung |
| CTA | nhịp 1.025 mỗi 4 beat, không phải 1.06 mỗi 2 beat |

Chỉ animate `transform / opacity / clip-path` (blur ≤ 6px, < 0.5s). Mọi tween đều `fromTo + immediateRender:false`
để HyperFrames seek từng frame không lệch trạng thái.

## 4. Trước → sau

| Before (kraft) | After (v2) | Why |
| --- | --- | --- |
| Viền đen 4–6px + bóng offset cứng cho mọi card | hairline 1px + bóng mềm một hướng | Cùng một độ nặng cho mọi vật = không có phân cấp thị giác |
| `scale(0.4) → 1`, `back.out(2.2)` | `scale(.985) → 1`, `power4.out` | Không vật gì hiện ra từ hư không; overshoot lớn làm chữ rung |
| `elastic.out(1,0.6)` cho tag, `elastic.out(1,0.5)` cho giá | `power4.out` 0.42s và 0.46s | Elastic kéo dài nhịp, lệch với tiếng nói |
| Stagger 90ms mỗi chữ | 45ms | 90ms × 8 chữ = 0.7s trễ; câu đã nói xong trước khi chữ hiện đủ |
| Vào 0.9s, ra 0.65s (gần bằng nhau) | vào 0.4s, ra 0.18s | Rời đi phải nhanh hơn ở lại |
| Cắt cứng giữa 2 ảnh trong cảnh photo | cross-fade 0.5s + blur 6px→0 | Hai ảnh chồng nhau không blur đọc là "2 vật", không phải "1 vật đổi" |
| Tiêu đề 112px bằng Mali (viết tay) | Be Vietnam Pro 800 / 104px, tracking −0.022em | Dấu tiếng Việt ở cỡ lớn cần font thân thẳng, không nhoè |
| Mọi chữ đều có shadow/outline | chỉ chữ trên ảnh mới có scrim + shadow | Outline toàn bộ làm chữ nào cũng "dán đè" |
| Tem 2.4× đập xuống | 1.42× + nén 0.965 | Cú đập vẫn mạnh nhưng không phá khung |
| Tag/counter/notes mỗi thứ một góc | tag trái-trên, counter phải-trên, notes dưới-trái | Ba neo cố định, mắt không phải đi tìm |

## 5. Giới hạn đã biết

- **Caption**: v2 dùng gạch chân `text-underline-offset 9px` thay `border-bottom` (border cắt chân chữ dấu).
  Từ chưa đọc để `rgba(...,.62)` — dưới ngưỡng AA 4.5:1 nhưng trên ngưỡng 3:1 cho chữ lớn; đổi sang `.75` nếu
  chạy cho người khiếm thị.
- **Layout check của HyperFrames** báo `content_overlap` ở 20.75–21.25s và `container_overflow` ở ảnh Ken Burns.
  Cả hai là **chủ ý** (chuyển cảnh giấy chồng lên nhau; ảnh zoom trong khung `overflow:hidden`), nên render
  chạy `--skip-check`; `lint` + `validate` vẫn phải sạch.
- **Ảnh nền tối**: offer cần plate giấy để giữ tương phản; nếu ảnh sản phẩm sáng đều có thể bỏ plate và dùng
  lại scrim.
- Chỉ dùng 2 kiểu chuyển cảnh (sweep / lift): bản nháp có `turn` nhưng nó để lộ cảnh cũ ở rìa trong 0.62s.
- v2 **không** đổi scene types, dữ liệu, voice, nhạc — chỉ look + motion. 1 video vẫn = 1 kit = 1 look.

## 6. Đo nhanh

```bash
npx --yes hyperframes@0.8.75 lint        # phải 0 error
npx --yes hyperframes@0.8.75 validate    # JS/asset/contrast
node scripts/snapshot-scenes.mjs          # renders/contact-sheet.jpg
```
