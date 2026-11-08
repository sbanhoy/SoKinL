# Design — `--surface/--card` toàn kho + xử lý nợ cổng (08/11/2026)

Anh Long lệnh trong chat 08/11: chia nhánh làm, sửa toàn bộ, push git, xử lý nợ.

## Intent

Style FrameJam chỉ tiêm biến gốc (`--paper`, `--ink`, `--accent`, `--surface`, `--card`) trong
`framejam-style.css`. Kit nào khai nền khối bằng số cứng thì Style tối không chạm tới: nền trang tối,
card vẫn trắng, chữ sáng trên nền trắng. Cổng hiện tại (`kit-style-contrast`) đo tương phản chữ/nền và
phần tử BIẾN MẤT, nhưng **không** đo "nền khối có theo Style hay không" — nên lỗi này lọt.

## Goals

1. Cổng bắt được SURFACE-STUCK: sau khi áp Style tối, còn phần tử khối có nền gần trắng tuyệt đối.
2. Sửa hết ca SURFACE-STUCK trong `kits/` (trừ các kit do nhánh B giữ).
3. Dọn nợ: 14 `var()` lồng (đã xong 08/11 bằng script), 5 kit literal token, 3 kit NO-EFFECT kỹ thuật,
   accent bị JS ghi đè ở `kit-niche-explainer` + `kit-documentary`.
4. Commit có chọn lọc + push `origin main`.

## Non-goals

- 3 kit NO-EFFECT cố ý (`comic-hype-free-music-sfx-9x16`, `news-reel`, `chom-chom-*`): palette/ảnh
  full-bleed là nhận diện, không đụng.
- 6 kit BLIND-TEXT: toàn project cũ ngoài kit live, ghi nhận chứ không sửa đợt này.
- Không đổi bố cục, kịch bản, HTML.

## Anti-goals

- Sửa cơ học `#fff → var(--surface)` vào chỗ trộn màu (gradient, `color-mix(..., white)`, bóng đổ):
  đó là điểm trộn, không phải nền khối.
- Nới ngưỡng cổng để "cho qua".

## Approaches đã cân

| Cách | Đánh đổi |
|---|---|
| A. Chỉ sửa ca mất chữ (tương phản ~0) | an toàn, nhưng vẫn còn card trắng chói, không đóng được audit mục c |
| **B. Sửa toàn bộ `#fff` khối → `var(--surface, #fff)` + cổng bắt SURFACE-STUCK** | sạch, đổi hiển thị nhẹ ở card (ngả theo giấy kit), phủ hết audit |
| C. Chỉ ghi giới hạn vào tài liệu | không sửa được gì |

**Anh Long chọn B.** Fallback `#fff` giữ nguyên hiển thị khi không áp Style nên rủi ro thấp.

## Cách làm (chia 3 nhánh, vùng ghi rời)

- **Nhánh A** — `tools/kit-style-contrast.mjs` + test: thêm nhóm SURFACE-STUCK (computed
  `background-color` của khối gần trắng > 235/255 trong khi `--paper` đã tối), xuất
  `sokinl-ai/docs/KIT-SURFACE-STUCK.json`, tính vào exit code.
- **Nhánh B** — 8 kit: 3 kit literal/NO-EFFECT + `kit-website-build-reel`, `test6-product-promo-9x16`,
  `kit-mascot-3d`, `kit-documentary`, `kit-niche-explainer`.
- **Nhánh C** — sửa mọi ca SURFACE-STUCK còn lại trong `kits/` (trừ 8 kit của B), theo danh sách nhánh A.
- **Lead** — chạy script bulk (`kit-css-vars --fix-nested --write`), verify độc lập bằng script, commit
  chọn lọc, push.

## Ràng buộc chung

- Màu chữ chỉ `rgb(var(--<x>-rgb) / a)`; cấm `color-mix()` cho màu chữ; cấm `var()` lồng.
- Không `git add -A`; `kits/` nhiều thư mục untracked, chỉ add đường dẫn file cụ thể.
- Giữ nhận diện kit: Style đổi được màu nhưng không phá bố cục.
