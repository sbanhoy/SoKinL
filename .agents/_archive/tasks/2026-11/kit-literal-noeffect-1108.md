# Task: Sửa nợ kit — literal token, NO-EFFECT, accent bị JS ghi đè

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=90
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-08T09:30+07:00
write_scope=kits/option-compare-editors-9x16/**
write_scope=kits/tech-brief-wifi7-9x16/**
write_scope=kits/video-videoagent-kit-9x16/**
write_scope=kits/kit-website-build-reel/**
write_scope=kits/test6-product-promo-9x16/**
write_scope=kits/kit-mascot-3d/**
write_scope=kits/kit-documentary/**
write_scope=kits/kit-niche-explainer/**
qc=node tools/kit-style-contrast.mjs --lint
-->

## Mục tiêu

8 kit trong `write_scope` còn nợ cổng: token màu literal trùng palette gốc, Style đổi nhưng hình không đổi
(NO-EFFECT), và accent bị JS ghi đè nên Style accent không chạm. Sửa để Style FrameJam đổi được màu thật,
tương phản PASS cả 2 Style, không đổi bố cục.

## Nợ cụ thể (đo sáng 08/11)

| Kit | Nợ |
|---|---|
| `option-compare-editors-9x16` | `styles/layout-crt.css:50` `#0a0c16` ~ paper |
| `tech-brief-wifi7-9x16` | `styles/night-teal.css:12` `#0b1014` ~ paper |
| `video-videoagent-kit-9x16` | `styles/night-teal.css:12` `#0b1014` ~ paper |
| `kit-website-build-reel` | `website-build-reel.css:36` `#1b1b1f` ~ ink; NO-EFFECT ở pixel gate |
| `test6-product-promo-9x16` | NO-EFFECT (tự khai biến riêng, không map về biến FrameJam) |
| `kit-mascot-3d` | NO-EFFECT (3D canvas phủ nền) |
| `kit-documentary` | `documentary.css:80` `rgba(10,11,12,0.62)` ~ paper; accent set inline từ BRAND trong `scenes/documentary-scenes.js` nên Style accent không chạm |
| `kit-niche-explainer` | accent set inline từ BRAND trong `scenes/niche-explainer-scenes.js` nên Style accent không chạm (kit đã có alias `ne-card`→surface) |

## Việc phải làm

1. Chạy `node tools/kit-style-contrast.mjs --lint` và `node tools/kit-style-pixels.mjs --kit <id> --style midnight-launch` cho từng kit để xác nhận nợ, ghi lại số trước khi sửa.
2. Literal token: đổi thành `var(--paper, <màu gốc>)` / `var(--ink, <màu gốc>)` đúng kênh. Không đổi giá trị màu
   (giữ nhận diện kit), chỉ để nó đọc biến.
3. NO-EFFECT:
   - `kit-website-build-reel`: map biến riêng của kit về `--paper/--ink/--accent/--surface` (dùng
     `KIT_ALIASES` ở `sokinl-ai/app/tools/kit-css-vars.mjs` chỉ khi cần, nhưng **không sửa file đó** —
     thay vào đó khai báo gốc trong CSS của kit thành `var(--paper, <gốc>)`).
   - `test6-product-promo-9x16`: như trên.
   - `kit-mascot-3d`: nền 3D canvas không đổi được bằng CSS thì khai báo `--paper` xuống canvas
     (`renderer.setClearColor` đọc `getComputedStyle(...).getPropertyValue('--paper')` hoặc scene background),
     giữ nguyên nội dung 3D.
4. Accent JS (`kit-niche-explainer`, `kit-documentary`): accent khai báo inline bằng `style="--ne-accent: <x>"` /
   `--doc-accent` từ BRAND. Chuyển sang: chỉ set khi BRAND **không** có Style, hoặc dùng
   `var(--accent, <brand>)` để Style thắng. Không phá brand khi không áp Style.
5. Chạy lại từng kit: `node tools/kit-style-contrast.mjs --only <kit> --both-styles` (timeout ≥ 300000) và
   `node tools/kit-style-pixels.mjs --kit <kit> --style midnight-launch`. Ghi số sau khi sửa.

## Acceptance (đo được)

- [ ] 8 kit: `kit-style-pixels` không còn NO-EFFECT cho các kit sửa được bằng CSS/JS (`kit-mascot-3d`
      được phép là PASS nếu canvas đọc `--paper`); không có INVERTED
- [ ] 8 kit: `--only <kit> --both-styles` PASS cả 2 Style (không STYLE-BROKEN, không VANISHED)
- [ ] `--lint` không còn liệt kê 3 literal của 3 kit đầu; `kit-documentary` literal hết
- [ ] Accent: sau khi áp Style tối, `kit-niche-explainer` và `kit-documentary` có accent khác accent mặc định
      (chứng minh bằng 1 ảnh chụp hoặc 1 dòng CSS computed in ra)
- [ ] Không sửa file ngoài `write_scope`, không `git add`, không commit
- [ ] Báo cáo ≤ 12 dòng: bảng kit | nợ | trước | sau | cách sửa | rủi ro

## Ràng buộc

- Màu chữ: **chỉ** `rgb(var(--<x>-rgb) / a)`; cấm `color-mix()` cho màu chữ; cấm `var()` lồng.
- Không đổi kịch bản, HTML, bố cục, biên độ animation.
- Giữ nhận diện kit: Style đổi được màu nhưng không phá bố cục.
- Không sửa `tools/**`, `sokinl-ai/app/**`, cấm sửa `KIT_ALIASES` ngoài scope.
