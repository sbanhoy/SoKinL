---
name: sokinl-kit-review
description: "Playbook làm video review bất động sản 25–40 s bằng kit review (engine tools/house-review và template agentvid-house-review-9x16): phong cách báo chí editorial-paper, hook giá mồi, bản đồ neon tuyến thật OSRM, số liệu quy mô, tiện ích, giá và tỷ suất thuê, gate A/B/C và đóng gói out/. Dùng cho review chung cư, nhà phố bán hoặc cho thuê."
metadata:
  version: 1.0.0
  kitId: review
  engine: tools/house-review
  template: agentvid-house-review-9x16
  brandDefault: "SoKinL AI"
  output: "720x1280 @30fps · 25–40 s · music only"
  tags: review, real-estate, house, editorial, osrm, photon, 9x16
---

# Review nhà — Báo chí phân tích BĐS 9:16 (`review`)

> 1 video = 1 dự án/căn nhà = 1 kit. Engine nằm trong repo: `<WORKSPACE>/tools/house-review/` kết hợp template `$HOME/.claude/skills/agentvid-house-review-9x16/template/`.

## 1. Khi nào dùng — và khi nào KHÔNG
- **Dùng khi:** Cần review, đánh giá chi tiết một dự án căn hộ, nhà phố cụ thể ("Có đáng mua không?", phân tích ưu/nhược điểm vị trí và giá); có toạ độ dự án, danh sách tiện ích ngoại khu, thông số quy mô, giá bán tham khảo và giá thuê; phong cách báo chí editorial.
- **KHÔNG dùng khi:** Video chỉ thuần túy vẽ đường bản đồ không kèm số liệu tài chính (→ dùng `property`); phân tích cơ chế hạ tầng đô thị vĩ mô không bán nhà (→ dùng `life-problem`); sản phẩm tiêu dùng hoặc thiết bị (→ dùng `product-promo`).

## 2. Input tối thiểu
- `map.json`: toạ độ dự án gốc (`origin`) và danh sách điểm tiện ích (`stops[]`) qua Photon/OSRM.
- `project.json`: kịch bản 6 cảnh (`hook`, `map`, `stats`, `chips`, `price`, `outro`).
- Số liệu & nguồn: mọi con số (diện tích, số căn, giá bán/m², giá thuê) có nguồn và ngày truy cập.
- Tỷ suất sinh lời: công thức tính tỷ suất thuê `thuê × 12 ÷ giá bán`, thể hiện rõ trên khung hình.

## 3. Ngữ pháp hình & thời lượng
- Thời lượng: 25–40 giây (chuẩn 36s / 1080 frames @ 30fps). Khung hình: dọc 9:16 (720×1280).
- Visual: `editorial-paper` (nền giấy kem ấm, đường kẻ mảnh đôi, chữ số lớn, bản đồ dark-neon).
- Cấu trúc 6 cảnh: `hook` (0–3.6s, tên + giá mồi), `map` (3.6–19.6s, tuyến neon OSRM), `stats` (19.6–24.3s, 4 chỉ số), `chips` (24.3–28.2s, tiện ích), `price` (28.2–32.8s, giá/m² + tỷ suất), `outro` (32.8s–hết, tóm tắt + CTA + nguồn).

## 4. Pipeline
Chạy từ thư mục dự án (sử dụng engine `tools/house-review/` trong workspace):
```bash
node ../tools/house-review/geo.mjs --config map.json
node ../tools/house-review/build.mjs --config project.json --out out --from 0 --to 150 --no-encode
node ../tools/house-review/build.mjs --config project.json --out out
node ../tools/house-review/build.mjs --config project.json --out out --no-render --qc
```
- Bước 1: Gọi Photon/OSRM phân giải toạ độ và tính khoảng cách/thời gian thực tế ra `map-spokes.json`.
- Bước 2: Dựng nháp 5s đầu (150 frames) để kiểm tra layout typography và dấu tiếng Việt.
- Bước 3: Render toàn bộ khung hình qua Chrome headless và ghép video MP4 với ffmpeg.
- Bước 4: Chạy kiểm định tự động các tiêu chí âm thanh và khung hình.

## 5. Gate A/B/C
- **Gate A (Nội dung & Pháp lý):** Mọi số liệu có nguồn + ngày truy cập trong `sources` và outro; giá ghi rõ "giá tham khảo [tháng/năm]"; tỷ suất ghi rõ công thức; không bịa tiến độ.
- **Gate B (Bố cục & Typography):** Dựng thử 150 frames; khoảng cách dòng tiêu đề hook ≥ 24px để dấu huyền không đè chữ; km/phút OSRM chuẩn xác.
- **Gate C (Kỹ thuật xuất bản):** Video 720×1280 @ 30fps, duration sai lệch ≤ 0.2s, |LUFS + 14| ≤ 1.5, không có đoạn đen > 0.4s trong `qc.json`.

## 6. Đóng gói out/
Thư mục xuất bản `out/` bao gồm:
- `<id>.mp4`: Video review bất động sản hoàn thiện chuẩn 720×1280.
- `poster.jpg`: Khung hình đại diện chất lượng cao làm thumbnail.
- `qc.json`: Kết quả thẩm định kỹ thuật luồng hình ảnh và âm thanh.
- `frames/`: Thư mục lưu trữ các khung hình render phục vụ kiểm tra chi tiết.

## 7. Lỗi hay gặp
1. Km "chim bay" sai thực tế: đường thẳng khác xa đường bộ do vướng sông/cầu; bắt buộc lấy từ OSRM.
2. Lỗi Photon Geocode tiếng Việt: tham số `lang=vi` bị lỗi; phải bỏ tham số này và lọc qua `properties.country`.
3. Dấu chữ bị dính: dấu huyền chữ "Ò" dòng 2 bị đáy dòng 1 ép thành dấu nặng nếu line-height < 24px.
4. Geocode lệch vị trí: thiếu toạ độ neo khiến tiện ích bị chọn nhầm tỉnh khác; kiểm tra lại `map-spokes.json`.
5. Nền giấy kem nén rất tốt: giữ bitrate ~0.6 Mbps để tối ưu dung lượng mà vẫn giữ độ nét.

## 8. Cấu trúc thư mục
```
<project>/
├── map.json                  # Toạ độ gốc và các điểm đến tiện ích
├── map-spokes.json           # Tuyến đường và khoảng cách từ OSRM
├── project.json              # Dữ liệu kịch bản 6 cảnh, số liệu, giá
└── out/                      # Video hoàn thiện, poster, qc.json, frames/
```

## 9. Brand & license
- Nhận diện thương hiệu: SoKinL AI chuẩn báo chí chuyên nghiệp.
- Bản quyền bản đồ: Credit OpenStreetMap contributors tại cảnh outro.
- Phông chữ & Nhạc: Manrope bản địa (SIL OFL 1.1); nhạc nền bản quyền sạch (−14 LUFS).
