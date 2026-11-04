# Research — chủ đề kit `saas-demo` (Demo web-app/SaaS 9:16 & 16:9)

- Ngày: 2026-11-01 · slot G0: `kit-roadmap.md` #24 (prototype) · trạng thái: **đủ chốt chủ đề kit & quy trình capture**.
- Câu hỏi: *"Làm video demo phần mềm/SaaS ngắn chuyển đổi cao theo cấu trúc nào, chụp web bằng gì an toàn, và kit mình khác gì các video giới thiệu chung?"*
- Kết luận 1 dòng: **định dạng chuẩn là demo trải nghiệm phần mềm 20–40s xuất đồng thời 9:16 (TikTok/Reels) và 16:9 (Landing/YouTube); khuôn 4 hồi: Hook nỗi đau (0–5s) → Tour giao diện thật (5–15s) → 3 tính năng cốt lõi (15–30s) → CTA dùng thử; khác biệt là pipeline capture tự động bằng Playwright, che PII, render card động 0đ.**

## Chủ đề & khán giả

- **Chủ đề**: Biến website, landing page hoặc ứng dụng web thật thành video demo sản phẩm chuyên nghiệp, có tour cuộn trang, mô phỏng con trỏ chuột và card tính năng nổi bật.
- **Khán giả & nền tảng**: Khách hàng tiềm năng, nhà phát triển, người dùng B2B/B2C trên TikTok, Reels, YouTube Shorts (bản dọc 9:16) và khách vào landing page hoặc kênh YouTube sản phẩm (bản ngang 16:9).

## Nguồn (truy cập 2026-11-01)

| # | Nguồn | Nguồn nói gì | Kit mình học được gì / khác biệt |
|---|---|---|---|
| 1 | [playwright.dev — Screenshots](https://playwright.dev/docs/screenshots) | Hỗ trợ full page, clip element, mask selector để ẩn phần tử động/cookie banner trước khi chụp màn hình. | Xây dựng pipeline `capture-pages.mjs` tự động che cookie banner/PII và chụp chuẩn từng khung cảnh. |
| 2 | [playwright.dev — Emulation](https://playwright.dev/docs/emulation) | Giả lập viewport chính xác theo tỷ lệ màn hình desktop (1920×1080) và mobile (1080×1920). | Chụp đồng thời 2 kích thước từ cùng 1 URL để phục vụ dựng cả 2 tỷ lệ 9:16 và 16:9 mà không vỡ layout. |
| 3 | [navattic.com — Product Demo Videos](https://www.navattic.com/blog/product-demo-videos) | Demo video hiệu quả cần tập trung vào "Aha Moment", giải quyết vấn đề ngay 10s đầu thay vì show mọi tính năng. | Giới hạn demo trong 3 tính năng mạnh nhất, cắt bỏ màn hình đăng nhập rườm rà, đi thẳng vào giá trị. |
| 4 | [arcade.software — Interactive Demo Guide](https://arcade.software) | Trực quan hoá luồng thao tác người dùng bằng hiệu ứng zoom pan và con trỏ chuột tăng tương tác vượt trội. | Tích hợp card `cursor-flyover` và `graze-face-tour` mô phỏng rê chuột và lướt mắt qua giao diện. |

## Luật tách (G2 khác biệt với kit gần nhất)

- **So với `tech-brief` (#03)**:
  - *Năng lực mới*: Tự động hoá chụp ảnh màn hình web thật qua Playwright (`capture-pages.mjs`), xuất song song 2 tỷ lệ (9:16 và 16:9), mô phỏng chuyển động chuột (cursor) trên UI thật.
  - *Loại nội dung mới*: Demo sản phẩm số thật (SaaS, web-app, landing page); `tech-brief` chỉ giải thích lý thuyết/sơ đồ trừu tượng, không có giao diện app thật.
- **So với `product-promo` (#07)**:
  - *Năng lực mới*: Hiển thị giao diện phẳng nhiều tầng chiều sâu CSS (depth layer, spotlight sweep) thay vì tách nền sản phẩm vật lý (packshot isolation).
  - *Loại nội dung mới*: Phần mềm và công cụ số thay vì hàng tiêu dùng vật lý (thời trang, đồ gia dụng).
- **Ranh giới cứng**: Nếu là sản phẩm vật lý cầm nắm được → dùng `product-promo`. Nếu chỉ là kiến thức công nghệ không có link website chạy được → dùng `tech-brief`. `saas-demo` bắt buộc phải có URL hoặc screenshot app thật.

## Đầu vào tối thiểu

- URL website/app cần capture (kèm quyền `permission: owner|public-demo|licensed`) hoặc 3–5 ảnh chụp màn hình UI.
- Tên phần mềm + tagline hook 1 dòng.
- 3 tính năng cốt lõi (mỗi tính năng 1 tiêu đề ≤ 6 từ + 1 dòng mô tả).
- 1 câu kêu gọi hành động CTA (ví dụ: "Dùng thử miễn phí 14 ngày").

## Rủi ro & giải pháp

- **Lộ thông tin cá nhân (PII) / Bảo mật**: Chặn chụp dashboard nội bộ có token/dữ liệu thật; bắt buộc dùng selector masking hoặc dữ liệu demo/staging sạch.
- **Bản quyền giao diện**: Script từ chối capture URL bên ngoài nếu chưa có cờ xác nhận quyền sở hữu (`owner` hoặc `public-demo`).
- **Thay đổi giao diện app**: Xây dựng kịch bản dạng modular scene; khi app cập nhật giao diện, chỉ cần chạy lại 1 lệnh capture mà không sửa mã video.

## Phán quyết G2 — 2026-11-01 (DSH kiểm tay · cùng chuẩn: khác ở **NĂNG LỰC**)

**Kết luận: QUA G2 — giữ slot 24.** Khác `tech-brief` ở năng lực đo được, không phải look.

| Điểm khác | Trạng thái kiểm (nguồn `~/.claude/skills/`) |
|---|---|
| `scripts/capture-pages.mjs` — Playwright mở **URL ngoài** (`page.goto(targetUrl)`) | ✓ duy nhất toàn bộ kit: grep `goto(` trong `agentvid-motion-*/scripts/*.mjs` chỉ hit file này. `tech-brief` chỉ có `lib/headless-browser.mjs` để chụp **stage của chính nó**, không ra Internet. |
| Chặn quyền trước khi chụp: `permission ∈ {owner, public-demo, licensed}`, sai → `[SECURITY ERROR]` exit | ✓ có thật, dòng 101–125 |
| Xuất 2 tỷ lệ (9:16 + 16:9) từ cùng bộ capture | ✓ có `aspect.json` + `aspect-wide.json` |
| So với `product-promo` (#07) | ✓ khác: UI phẳng/CSS depth ≠ packshot tách nền sản phẩm vật lý |

**Ranh giới cứng:** không có URL/screenshot app thật → **không** dùng kit này (dùng `tech-brief`); không có quyền chụp → dừng, không lách.
**Rủi ro còn lại cho G3:** QC 24/24 là của worker; DSH chưa tự soi frame bản 16:9.
