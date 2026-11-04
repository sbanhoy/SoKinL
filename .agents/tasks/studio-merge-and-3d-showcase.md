# Task: Tích hợp 3D Showcase lên Web Studio và Gộp domain editor vào studio.kimminso.com

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=30
risk=normal
approved_by=lead
approved_at=2026-10-28T11:05:00+07:00
write_scope=sokinl-ai/app/server.mjs
write_scope=sokinl-ai/web/index.html
write_scope=sokinl-ai/web/simple.js
write_scope=sokinl-ai/web/simple.css
write_scope=sokinl-ai/web/advanced.html
write_scope=sokinl-ai/web/app.js
write_scope=sokinl-ai/web/style.css
write_scope=sokinl-ai/LIVE-URLS.txt
write_scope=sokinl-ai/GO-LIVE.md
write_scope=sokinl-ai/go-live.sh
qc=node -c sokinl-ai/app/server.mjs
qc=node -c sokinl-ai/web/simple.js
qc=node -c sokinl-ai/web/app.js
qc=grep -qi 'ThreeJsViewer' sokinl-ai/web/index.html
qc=grep -qi 'showcase-3d' sokinl-ai/web/index.html
qc=grep -qi 'studio.kimminso.com' sokinl-ai/app/server.mjs
qc=grep -qi 'editor.kimminso.com' sokinl-ai/app/server.mjs
qc=grep -qi '3d-showcase' sokinl-ai/web/advanced.html
-->

## Mục tiêu
1. **Gộp trang web**: Hợp nhất hoàn toàn `editor.kimminso.com` và `studio.kimminso.com` thành trang Studio duy nhất: `https://studio.kimminso.com`. Trên máy chủ `server.mjs`, mọi lượt truy cập vào `editor.kimminso.com` (hoặc `editor.*`) phải được chuyển hướng 301 (Permanent Redirect) sang `https://studio.kimminso.com`, giữ nguyên path và query parameters. Cập nhật các tài liệu/script go-live liên quan.
2. **Ứng dụng 3D Showcase lên Web**: Tích hợp component WebGL 3D Viewer (`sokinl-ai/web/components/ThreeJsViewer.js`) trực tiếp vào giao diện web:
   - Trên `sokinl-ai/web/index.html` (giao diện chính): Thêm mục điều hướng "Mô hình 3D" trên masthead nav và tạo section tương tác 3D trực quan (`#showcase-3d`) với 4 preset procedural mesh (vali chống sốc `hard-case`, thiết bị IoT `tech-gadget`, chai mỹ phẩm `cosmetic-bottle`, tinh thể `parametric-crystal`), các nút chuyển preset, nút xoay lật 360°, bật/tắt wireframe, đổi màu điểm nhấn và thông số kỹ thuật $0 API.
   - Trên `sokinl-ai/web/advanced.html` (Bản chuyên sâu): Thêm nút "Mô hình 3D" (`data-view="3d-showcase"`) và giao diện xem trước / quản lý asset 3D tương tác trong `app.js`.

## Input
- `sokinl-ai/web/components/ThreeJsViewer.js` (đã có sẵn WebGL 3D Viewer hoàn chỉnh)
- `sokinl-ai/app/server.mjs`
- `sokinl-ai/web/index.html`, `sokinl-ai/web/simple.js`, `sokinl-ai/web/simple.css`
- `sokinl-ai/web/advanced.html`, `sokinl-ai/web/app.js`, `sokinl-ai/web/style.css`
- `sokinl-ai/LIVE-URLS.txt`, `sokinl-ai/GO-LIVE.md`, `sokinl-ai/go-live.sh`

## Việc phải làm

### 1. Gộp domain editor vào studio.kimminso.com
- Trong `sokinl-ai/app/server.mjs`:
  - Tại đầu hàm xử lý HTTP request (trước `accessGate`), kiểm tra header `x-forwarded-host` hoặc `host`:
    ```javascript
    const reqHost = (req.headers["x-forwarded-host"] || req.headers.host || "").toLowerCase();
    if (reqHost.startsWith("editor.kimminso.com") || reqHost.startsWith("editor.")) {
      const dest = `https://studio.kimminso.com${req.url}`;
      res.writeHead(301, {
        Location: dest,
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      });
      res.end(`Đang chuyển hướng sang https://studio.kimminso.com`);
      return;
    }
    ```
- Cập nhật văn bản nhận diện thương hiệu từ `editor.kimminso.com` sang `studio.kimminso.com`:
  - `sokinl-ai/web/index.html`: Footer `.foot-brand` đổi thành `SoKinL Studio · studio.kimminso.com`.
  - `sokinl-ai/LIVE-URLS.txt`: Đặt URL chính là `https://studio.kimminso.com`, thêm ghi chú `editor.kimminso.com` tự động chuyển hướng 301.
  - `sokinl-ai/GO-LIVE.md`: Đổi domain bảng tóm tắt và hướng dẫn thành `studio.kimminso.com`.
  - `sokinl-ai/go-live.sh`: Đặt `MAIN_URL="https://studio.kimminso.com"`.

### 2. Tích hợp 3D Showcase vào Trang chủ (index.html, simple.js, simple.css)
- **HTML (`sokinl-ai/web/index.html`)**:
  - Trên masthead nav: Thêm `<a href="#showcase-3d">Mô hình 3D</a>`.
  - Nhúng module script: `<script type="module" src="components/ThreeJsViewer.js"></script>`.
  - Thêm một `<section id="showcase-3d" class="showcase-3d">` đặt giữa phần Kit Picker và Recent Projects (hoặc vị trí thẩm mỹ):
    - Tiêu đề: `Mô hình 3D &amp; Procedural Mesh ($0 API)`.
    - Phụ đề: `Dựng vật thể 3D trực tiếp bằng code Three.js chuẩn dọc 9:16 — Không tốn credit AI, xoay 360°, xuất sang video Remotion tức thì.`
    - Thẻ điều khiển preset: 4 nút chọn (`hard-case`, `tech-gadget`, `cosmetic-bottle`, `parametric-crystal`) với badge và trạng thái active rõ ràng.
    - Sân khấu 3D: `<div id="threejs-canvas-stage" class="threejs-stage"></div>` với tỉ lệ hiển thị hiện đại (khung xem chuẩn 9:16 thu gọn hoặc 4:5 có responsive).
    - Hàng nút thao tác nhanh: Bật/tắt xoay tự động (Auto-Rotate), Bật/tắt lưới toạ độ (Wireframe), Đổi màu điểm nhấn (Mint / Gold / Cyber), Đặt lại góc nhìn (Reset Camera).
    - Khối thẻ thông tin kỹ thuật:
      * Card 1: `$0 Chi phí API` — 100% giải thuật procedural Three.js chạy trên trình duyệt / Mac local.
      * Card 2: `Khung dọc 9:16` — Tối ưu tỉ lệ cho TikTok, Reels, Shorts.
      * Card 3: `Remotion Ready` — Kết xuất deterministic theo từng frame, không giật lag.
- **JavaScript (`sokinl-ai/web/simple.js`)**:
  - Bổ sung logic khởi tạo `ThreeJsViewer` (hoặc gọi qua `window.createThreeJsViewer` / module import):
    - Khởi tạo viewer gắn vào `#threejs-canvas-stage` khi DOM sẵn sàng.
    - Bắt sự kiện khi người dùng click vào các thẻ preset để gọi viewer chuyển preset (`viewer.loadPreset(name)` hoặc khởi tạo lại).
    - Kết nối các nút điều khiển (wireframe toggle, autoRotate toggle, resetCamera).
- **CSS (`sokinl-ai/web/simple.css`)**:
  - Định dạng layout của section `.showcase-3d` theo tone màu SoKinL AI: nền `#080d10`, bo góc mềm mại, viền sáng tinh tế, glassmorphism, accent mint `#52d6a4` và amber `#ffc21a`.
  - Đảm bảo stage 3D hiển thị sắc nét trên cả desktop lẫn mobile.

### 3. Tích hợp 3D Showcase vào Bản chuyên sâu (advanced.html, app.js, style.css)
- **HTML (`sokinl-ai/web/advanced.html`)**:
  - Trên `<nav class="topnav">`, thêm: `<button class="navbtn" data-view="3d-showcase">Mô hình 3D</button>`.
  - Nhúng `<script type="module" src="components/ThreeJsViewer.js"></script>`.
- **JavaScript (`sokinl-ai/web/app.js`)**:
  - Xử lý khi `state.view === "3d-showcase"`: render view hiển thị sân khấu 3D procedural mesh tương tác với đầy đủ controls và liên kết sang các dự án kit `product-promo` hoặc `tech-brief`.
- **CSS (`sokinl-ai/web/style.css`)**:
  - Bổ sung styles cho giao diện view `3d-showcase` hài hòa với bố cục của bản chuyên sâu.

## Acceptance
- [ ] Mọi file sửa đều có cú pháp JS/HTML hợp lệ (`node -c` pass).
- [ ] Truy cập với host `editor.kimminso.com` trả về HTTP 301 chuyển hướng về `https://studio.kimminso.com`.
- [ ] Section `#showcase-3d` hiển thị trên trang chủ với đầy đủ 4 preset và tương tác 3D WebGL trực quan.
- [ ] Bản chuyên sâu có tab/view "Mô hình 3D" hoạt động mượt mà.
- [ ] Toàn bộ 8 lệnh QC đều PASS 100%.
- [ ] Không đụng file ngoài `write_scope`.
