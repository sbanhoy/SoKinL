---
name: sokinl-kit-saas-demo
description: "Playbook sản xuất video demo sản phẩm SaaS & ứng dụng web thực tế 20–40s bằng kit saas-demo (engine agentvid-motion-saas-demo-9x16): xuất đồng thời 9:16 dọc (TikTok/Reels) và 16:9 ngang (YouTube/Landing), 1080x1920 & 1920x1080 @30fps; 3 style ink-press / studio-dark / signal-light; pipeline chụp trang thực tế scripts/capture-pages.mjs có kiểm soát quyền và che PII; kế thừa 10 shot cards từ video-shotcraft; kiểm tra review gate A/B/C, render proof 2 tỉ lệ và đóng gói out/. Dùng cho các ứng dụng web, startup SaaS, dashboard quản trị, công cụ indie hacker và app launch."
metadata:
  version: 1.0.0
  created: 2026-11-01
  kitId: saas-demo
  engine: agentvid-motion-saas-demo-9x16
  brandDefault: "SoKinL AI"
  output: "1080x1920 hoặc 1920x1080 @30fps · 20–40 s"
  tags: saas-demo, web-app, landing, product-demo, 9x16, 16x9, remotion, shotcraft
---

# SaaS Demo — Video Giới Thiệu Web & Ứng Dụng SaaS (9:16 & 16:9)

> 1 video = 1 web-app = 1 style = 1 kit.
> `SK="$HOME/.claude/skills/agentvid-motion-saas-demo-9x16"`.
> Khác với `app-teardown` (bung linh kiện phần cứng) và `product-promo` (lookbook bán lẻ vật lý), kit **`saas-demo`** là kit duy nhất chuyên biệt để **trình diễn luồng sử dụng, tính năng thực tế và giá trị nghiệp vụ của phần mềm web/app** từ chính giao diện người dùng thật.

---

## 1. Khi Nào Dùng / Khi Nào KHÔNG Dùng

- **NÊN DÙNG KHI:**
  - Sản phẩm là nền tảng SaaS, ứng dụng web (web-app), phần mềm quản lý, tiện ích mở rộng (browser extension), bảng điều khiển (dashboard) hoặc ứng dụng đám mây.
  - Có địa chỉ web đang chạy (localhost, staging, hoặc production) hoặc có sẵn ảnh chụp màn hình chất lượng cao (Retina 2x).
  - Cần xuất bản đồng thời cả **2 tỉ lệ**: video ngắn 9:16 (TikTok, Reels, Shorts) và video ngang 16:9 (nhúng trang đích Landing page, kênh YouTube chính thức, slide gọi vốn pitch deck).
  - Cần thể hiện luồng thao tác trực quan: con trỏ chuột lướt và click tương tác, camera lướt 3D trên bề mặt giao diện, 3 tính năng trụ cột dựng dần và chứng minh bằng số liệu hiệu quả.

- **TUYỆT ĐỐI KHÔNG DÙNG KHI:**
  - **Sản phẩm phần cứng vật lý cần tháo rời linh kiện cơ khí:** Smartphone, chip bán dẫn, tai nghe, bàn phím cơ (→ Chuyển sang `app-teardown`).
  - **Hàng hóa tiêu dùng hữu hình, thời trang, đồ gia dụng:** (→ Chuyển sang `product-promo` hoặc `farm-market`).
  - **Video giải thích khái niệm trừu tượng không có giao diện cụ thể:** (→ Chuyển sang `explainer` hoặc `tech-brief`).

---

## 2. Chuẩn Bị & Chính Sách Thu Thập Dữ Liệu (Capture Policy)

Để video đạt độ sắc nét chuẩn điện ảnh và tuân thủ pháp lý:
1. **Dữ liệu giả lập thực tế (Realistic Seed Data)**:
   - Trước khi chụp ảnh, hãy chắc chắn trang web đã được điền dữ liệu mẫu phong phú và trực quan. Tránh để trang trống hoặc dùng chữ placeholder "Lorem Ipsum".
2. **Quyền hạn chụp trang (`permission`)**:
   - `owner`: Sản phẩm do bạn trực tiếp sở hữu hoặc quản lý.
   - `public-demo`: Trang web demo công khai. Khi chụp URL bên ngoài phải có cờ `--allow-remote`.
   - `licensed`: Trang web được cấp phép ủy quyền quay chụp bằng văn bản.
3. **Che chắn thông tin nhạy cảm (PII Masking)**:
   - Trong `data/captures.plan.json`, khai báo mảng `mask: [".user-email", ".cookie-banner", ".token-key"]` để tự động ẩn các phần tử riêng tư.
4. **Chạy pipeline chụp trang**:
   ```bash
   node "$SK/scripts/capture-pages.mjs"
   ```
   Script sẽ tự động xuất ảnh độ nét cao vào `public/captures/<id>.png` và lập danh mục kiểm toán tại `data/captures.json`.

---

## 3. Lựa Chọn Phong Cách Thiết Kế (Styles)

Chọn 1 trong 3 style trong `theme.json`:
1. **`ink-press`** (Giấy Ngà & Mực Đậm — Tinh thần Ink Press):
   - Nền giấy ngà (`#f2eee6`), chữ mực đậm (`#13110f`), viền báo chí cổ điển, điểm nhấn hổ phách (`#955905`).
   - Phù hợp: Công cụ tri thức, nền tảng nghiên cứu, ứng dụng ghi chú, quản trị tài liệu.
2. **`studio-dark`** (Nền Than & Viền Neon — Hiện đại & Công nghệ):
   - Nền than sâu thẳm (`#0b0f17`), viền neon mảnh (`#00ffcc`), bóng đổ sắc nét.
   - Phù hợp: Ứng dụng AI, Cloud, DevOps, công cụ lập trình viên, Fintech.
3. **`signal-light`** (Sáng Thanh Lịch & Cam SoKinL — Chuẩn mực doanh nghiệp):
   - Nền sáng sạch sẽ (`#f8fafc`), card trắng nổi bật, điểm nhấn cam SoKinL AI (`#ff7a1a`).
   - Phù hợp: Phần mềm B2B SaaS, CRM, quản trị doanh nghiệp, E-commerce.

---

## 4. Quy Trình Vận Hành 4 Bước

### Bước 1: Khởi tạo & Cấu hình Dữ liệu (`data/product.json`)
Tạo file thông số sản phẩm:
```json
{
  "name": "Tên Sản Phẩm",
  "category": "SAAS DEMO",
  "style": "studio-dark",
  "tagline": "Khẩu hiệu định vị ngắn gọn",
  "headline": "Tiêu đề ấn tượng chính",
  "voice": false,
  "music": "audio/music/raw-minimal.mp3",
  "features": [
    { "id": "feat-1", "title": "Tính năng 1", "desc": "Mô tả giá trị thực tiễn" },
    { "id": "feat-2", "title": "Tính năng 2", "desc": "Mô tả giá trị thực tiễn" },
    { "id": "feat-3", "title": "Tính năng 3", "desc": "Mô tả giá trị thực tiễn" }
  ],
  "proof": {
    "metric": "+320%",
    "label": "Tăng trưởng tương tác",
    "quote": "Tiết kiệm 85% thời gian xử lý thủ công."
  },
  "cta": {
    "label": "Bắt đầu miễn phí",
    "url": "tensanpham.com"
  }
}
```

### Bước 2: Kiểm Tra Review Gates (A / B / C)
- **Gate A (Content & Asset Preflight):**
  - Đã có tối thiểu 3 ảnh chụp giao diện trong `public/captures/*.png`.
  - Có đủ 3 tính năng trọng tâm và thông điệp rõ ràng, tiếng Việt đúng dấu.
  - Số liệu chứng minh (`proof`) là số liệu thật hoặc trích dẫn thật — **tuyệt đối không bịa số liệu ảo**.
- **Gate B (Motion & Aesthetic Rules):**
  - **Luật R1**: Giữ tĩnh cảnh Outro CTA tối thiểu ≥ 1.0 giây (≥ 30 frames).
  - **Luật R4**: Tổng hiệu ứng chấn động/rung lắc camera ≤ 3 lần toàn video.
  - **Bố cục An toàn (Safe Box)**:
    - 9:16: Toàn bộ tiêu đề, card và CTA nằm trong vùng an toàn `y: 360–1620, x: 80–1000`.
    - 16:9: Toàn bộ nội dung chính nằm trong vùng an toàn `y: 80–1000, x: 120–1800`.
- **Gate C (Render & Technical Verification):**
  - Chạy script render có khóa claim:
    ```bash
    node "$SK/scripts/render-and-verify.mjs"
    ```
  - Tự động kiểm tra:
    - `out/proof-9x16.mp4`: Chuẩn 1080×1920 @30fps.
    - `out/proof-16x9.mp4`: Chuẩn 1920×1080 @30fps.
    - Chuẩn hóa color atom bt709, không xuất hiện frame đen đầu/cuối.
    - Trích xuất ≥ 6 ảnh QA vào thư mục `out/qa/`.

### Bước 3: Đóng Gói & Xuất Bản
Toàn bộ thành phẩm xuất khẩu hoàn chỉnh tại thư mục `out/`:
- `out/proof-9x16.mp4` (Bản master dọc 9:16)
- `out/proof-16x9.mp4` (Bản master ngang 16:9)
- `out/qa/*.jpg` (Bộ ảnh kiểm định 5 cảnh cho cả 2 tỷ lệ)
