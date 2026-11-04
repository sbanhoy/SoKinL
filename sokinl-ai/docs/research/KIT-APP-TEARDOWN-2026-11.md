# Research — chủ đề kit `app-teardown` (Bung máy thiết bị 9:16 exploded view)

- Ngày: 2026-11-01 · slot G0: `kit-roadmap.md` #25 (prototype) · trạng thái: **đủ chốt chủ đề kit & cơ chế bung 3D**.
- Câu hỏi: *"Video bung máy thiết bị công nghệ tạo cảm giác cao cấp bằng cách nào, dựng không gian 3D thế nào không cần Three.js, và kit mình khác gì quảng cáo sản phẩm thường?"*
- Kết luận 1 dòng: **đây là định dạng hardware showcase 20–30s 9:16 music-only; cấu trúc = hero macro quét vỏ máy (0–4s) → bung máy 3–5 tầng trục Z (4–12s) → HUD đo thông số kỹ thuật (12–20s) → đóng gói logo; khác biệt là CSS 3D axonometric thuần 0đ render, kết hợp packshot tách nền đa lớp.**

## Chủ đề & khán giả

- **Chủ đề**: Mổ xẻ cấu trúc phần cứng của 1 thiết bị công nghệ (điện thoại, tai nghe, drone, linh kiện cơ khí), phô diễn độ tinh xảo bên trong bằng hiệu ứng bung lớp (exploded view) và HUD đo thông số.
- **Khán giả & nền tảng**: Tín đồ công nghệ, reviewer gear, nhà phát triển phần cứng trên TikTok, Reels, YouTube Shorts; thương hiệu muốn thể hiện chất lượng hoàn thiện của thiết bị.

## Nguồn (truy cập 2026-11-01)

| # | Nguồn | Nguồn nói gì | Kit mình học được gì / khác biệt |
|---|---|---|---|
| 1 | [developer.mozilla.org — Perspective](https://developer.mozilla.org/en-US/docs/Web/CSS/perspective) | CSS perspective định hình không gian chiều sâu 3D trên toạ độ phẳng; kết hợp rotateX và rotateZ tạo góc nhìn trục đo axonometric chân thực. | Áp dụng phối cảnh `perspective 2400` + `rotateX(54deg)` + `rotateZ(-34deg)` để mô phỏng không gian bung máy 3D mà không cần Three.js. |
| 2 | [developer.mozilla.org — Transform Style](https://developer.mozilla.org/en-US/docs/Web/CSS/transform-style) | Thuộc tính `transform-style: preserve-3d` cho phép các phần tử con duy trì toạ độ không gian 3D độc lập. | Dựng các tầng linh kiện (vỏ ngoài, bo mạch, pin, khung thép) nổi độc lập theo trục Z và di chuyển mượt mà. |
| 3 | [ifixit.com — Teardown Guidelines](https://www.ifixit.com/Teardown) | Tiêu chuẩn tháo dỡ thiết bị: tách từ lớp ngoài cùng đến linh kiện cốt lõi, tập trung vào chi tiết tản nhiệt, chip và vật liệu cấu thành. | Lấy nhịp bung máy từ ngoài vào trong, kèm nhãn định danh cho từng bộ phận linh kiện. |
| 4 | [advids.co — Exploded View Animations](https://advids.co) | Exploded view video cần khoảng dừng (hold) sau khi bung để người xem kịp quan sát cấu tạo, tránh bung quá nhanh gây rối mắt. | Tuân thủ luật R1/R3: giữ tĩnh cảnh bung máy ≥0.8s; hạn chế hiệu ứng giật toàn màn hình ≤3 lần theo luật R4. |

## Luật tách (G2 khác biệt với kit gần nhất)

- **So với `product-promo` (#07)**:
  - *Năng lực mới*: Engine bung máy CSS 3D axonometric (tách 3–5 lớp theo trục Z), camera macro quét góc cạnh, overlay HUD đo thông số kỹ thuật (FUI specs).
  - *Loại nội dung mới*: Mổ xẻ cấu tạo bên trong của DUY NHẤT 1 thiết bị kỹ thuật số; `product-promo` là dạng lookbook quảng cáo bán lẻ 1–6 món hàng thông thường (thời trang, đồ gia dụng).
- **So với `tech-brief` (#03)**:
  - *Năng lực mới*: Tương tác trực tiếp với ảnh chụp packshot phần cứng thật đã tách nền trong không gian 3D; `tech-brief` là motion infographic/sơ đồ phẳng 2D.
  - *Loại nội dung mới*: Hardware teardown / gadget breakdown vật lý thay vì giải thích khái niệm phần mềm trừu tượng.
- **Ranh giới cứng**: Nếu là sản phẩm không có cấu tạo cơ khí/điện tử (đồ ăn, thời trang) → dùng `product-promo`. Nếu là giải thích khái niệm không có thiết bị thật → dùng `tech-brief`. `app-teardown` chỉ áp dụng cho 1 thiết bị công nghệ có ≥3 tầng linh kiện đáng phô diễn.

## Đầu vào tối thiểu

- 1 ảnh packshot thiết bị sạch (hoặc 3–5 ảnh cắt lớp linh kiện đã tách nền trong suốt).
- Tên thiết bị + phân loại danh mục (category).
- 3–4 thông số kỹ thuật chính (specs: nhãn + giá trị, ví dụ: "Chipset: M4 Pro", "Chống nước: IP68").
- Lựa chọn 1 trong 3 phong cách (`lab-steel`, `studio-warm`, `neon-teardown`).

## Rủi ro & giải pháp

- **Bản quyền thương hiệu & logo**: Không dùng logo nhãn hàng thật trong các mẫu video thương mại khi chưa có uỷ quyền; mẫu demo dùng thương hiệu hư cấu có chú thích rõ ràng.
- **Sai thông số kỹ thuật**: Không tự bịa thông số; thông số hiển thị phải lấy trực tiếp từ dữ liệu người dùng khai báo trong `product.json`.
- **Chuyển động gây chóng mặt**: Khống chế số lần rung lắc và scale toàn màn hình ≤ 3 lần/video (luật R4), đảm bảo tính sang trọng và độ sắc nét kỹ thuật.

## Phán quyết G2 — 2026-11-01 (DSH kiểm tay · cùng chuẩn: khác ở **NĂNG LỰC**)

**Kết luận: CHƯA QUA G2 — tạm giữ slot 25 ở trạng thái prototype, cấm merge `kits.mjs`.**
Lý do: năng lực khai trong Luật tách **chưa được cài** trong engine.

| Điểm khác khai báo | Trạng thái kiểm (nguồn `~/.claude/skills/agentvid-motion-app-teardown-9x16/`) |
|---|---|
| `scripts/cutout-packshot.mjs` tách nền packshot | ✓ có thật, duy nhất (không kit nào khác có file này) |
| "Engine bung máy CSS 3D axonometric 3–5 lớp trục Z + camera macro + HUD FUI" | ✗ **không có mã**: grep `translateZ|rotateX|rotateY|matrix3d|explode` trong toàn kit = **0 hit**; `template/src` chỉ có `Root.tsx`, `index.ts`, `theme.ts` (scaffold Remotion rỗng) |
| Video mẫu "QC, gate pass, 5,5/10" | ◦ có, nhưng 5,5/10 là điểm **dưới chuẩn** — không dùng làm bằng chứng năng lực |

**Điều kiện để qua G2 (làm được, không cần anh duyệt vì không đổi UI công khai):**
1. Hoặc **cài thật** lớp 3D explode vào `template/src` (perspective + translateZ cho 3–5 layer, camera quét) → render lại mẫu ≥ 8/10 → mở lại G2.
2. Hoặc **hạ claim**: định vị lại thành "cutout breakdown 2D" (chỉ dùng `cutout-packshot` + chuyển động 2D), sửa Luật tách, và khi đó phải chứng minh khác `product-promo` ở năng lực — nhiều khả năng **không đủ** → gộp thành style của `product-promo`, xoá slot 25.

Không làm gì thêm cho tới khi chọn 1 trong 2 hướng trên.
