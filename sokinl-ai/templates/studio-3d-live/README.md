# Template v2 — Studio "3D Live Time" (8 kiểu video · 8 sân khấu 3D thời gian thực)

Mở trực tiếp:
- `open sokinl-ai/web/studio-3d-live.html`
- Hoặc `open sokinl-ai/templates/studio-3d-live/index.html`
- Khi chạy server (`cd sokinl-ai && npm start`): `http://127.0.0.1:4317/studio-3d-live.html`

## Tham số URL hỗ trợ
- `?mode=rail|ring|grid` — chọn chế độ sân khấu màn đầu:
  - `rail`: Dải 4 thẻ 3D Live xoay vòng (mặc định)
  - `ring`: Vòng xoay không gian 3D 360° (kéo ngang để xoay bàn xoay 8 thẻ)
  - `grid`: Toàn cảnh 8 sân khấu 3D chạy đồng thời 60 FPS
- `?type=english-learning|farm|tech|option-compare|explainer|comic|product-promo|profile-intro` — mở thẳng Workspace của kiểu video kèm sân khấu 3D tương tác.
- `?wire=1` — bật chế độ khung dây (Wireframe 3D).

## 5 nguyên tắc từ `studio-v2.html` + Nâng cấp 3D Live Time
1. **Thấy trước bằng 3D thời gian thực (60 FPS, $0 API)**: Thay toàn bộ hình tĩnh CSS bằng 8 sân khấu 3D Procedural có chiều sâu Z-buffer, ánh sáng, lưới sàn 3D và nhãn neo theo toạ độ 3D:
   - `english-learning`: Bảng giấy nhớ 3D + Vẹt Mint Voxel 3D vỗ cánh + Sóng âm phiên âm IPA.
   - `farm`: Bàn xoay gỗ + Hũ mật ong lục giác 3D tách lớp + 3 chiếc lá bay quanh quỹ đạo 3D.
   - `tech`: 4 tầng phần cứng Isometric Exploded View (Đế tản nhiệt, PCB, Lõi bát diện, Vòm ăng-ten 320 MHz).
   - `option-compare`: 3 tháp dữ liệu 3D (A, B, C) tự động đổi chiều cao theo thanh trượt điểm số.
   - `explainer`: 3 khối quy trình 3D nối ống dẫn kèm hạt dữ liệu chạy dọc luồng tự động.
   - `comic`: 4 tấm khung truyện xếp lớp chiều sâu Z-Parallax + Khối nổ đa diện 3D (`BÙM!`).
   - `product-promo`: Bàn xoay Studio 3D + Khối sản phẩm flagship + Đổi mood ánh sáng (`Ruby`, `Amber`, `Carbon`).
   - `profile-intro`: Khổ ngang 16:9 với 3 tượng đài cột mốc sự nghiệp (`2012 · 2018 · 2026`).
2. **Đổi kiểu = Đổi da + Đổi bố cục + Đổi vật thể 3D**: Sửa chữ, chọn giấy nhớ hoặc kéo thanh điểm ở cột trái sẽ cập nhật ngay tức thì lên vật thể và nhãn 3D ở cột phải.
3. **Điều khiển Camera & Tách lớp 3D trực tiếp**:
   - Kéo chuột trực tiếp trên khung 3D để xoay góc nhìn 360° (`Yaw` / `Pitch`), lăn chuột để Zoom, nhấp đúp để về `Auto Orbit`.
   - 4 góc máy cài sẵn: `Orbit 360°`, `Isometric`, `Terminal Tilt`, `Cận cảnh Macro`.
   - Thanh trượt `Độ tách lớp 3D (Explode 0–100%)` và nút bật/tắt `Khung dây 3D (Wireframe)`.
4. **Chuẩn nội dung 60–90 giây (Luật 30% Hook mồi)**: Tích hợp thanh 5 nhịp (`0–3s Hook mồi 30%` → `3–15s Luận đề` → `15–45s 2 Luận điểm` → `45–60s Phản biện` → `60–75s Quyết định/CTA`) đồng bộ trực tiếp với độ tách lớp và chuyển động trên sân khấu 3D.
5. **Riêng tư & Chế độ che khi demo**: Giữ nguyên pill `Máy này thôi` và nút `👁 Chế độ che` (làm mờ toàn bộ canvas 3D + gắn nhãn `🔒 ĐÃ CHE KHI DEMO`).
