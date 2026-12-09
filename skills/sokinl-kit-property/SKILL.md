---
name: sokinl-kit-property
description: "Playbook làm video vị trí bất động sản 20–40 s bằng kit property (engine tools/map-video và template agentvid-property-9x16): ảnh dự án kết hợp bản đồ tối dark neon, vẽ tuyến neon thật tới các tiện ích kèm số phút/km OSRM, nhạc nền −14 LUFS, gate A/B/C và đóng gói out/. Dùng cho video vị trí dự án căn hộ, đất nền, kết nối giao thông."
metadata:
  version: 1.0.0
  kitId: property
  engine: tools/map-video
  template: agentvid-property-9x16
  brandDefault: "SoKinL AI"
  output: "720x1280 @30fps · 20–40 s · music only"
  tags: property, real-estate, map, dark-neon, osrm, 9x16
---

# Vị trí BĐS — Bản đồ tiện ích 9:16 (`property`)

> 1 video = 1 dự án = 1 kit. Engine nằm trong repo: `<WORKSPACE>/tools/map-video/` kết hợp template `$HOME/.claude/skills/agentvid-property-9x16/template/`.

## 1. Khi nào dùng — và khi nào KHÔNG
- **Dùng khi:** Cần làm video giới thiệu vị trí địa lý, mạng lưới kết nối giao thông của một dự án bất động sản; có 2–4 ảnh dự án/phối cảnh (ảnh AI phải có nhãn disclosure); có toạ độ điểm xuất phát và các tiện ích trọng điểm (ga metro, trường học, bệnh viện, chợ).
- **KHÔNG dùng khi:** Cần review chi tiết số liệu, bảng giá, tỷ suất căn hộ (→ dùng `review`); video phân tích quy hoạch diện rộng đời sống (→ dùng `life-problem`); sản phẩm không có yếu tố bản đồ thực tế (→ dùng `product-promo`).

## 2. Input tối thiểu
- `project.json`: cấu hình dự án (`title`, `duration`, `stations[]`, `route`).
- Toạ độ & khoảng cách: toạ độ điểm đến (`coord`) và khoảng cách (`km`) tra cứu từ OSRM thật.
- Ảnh dự án: 2–4 ảnh chất lượng cao (nếu ảnh AI phải giữ `hook.disclosure: "ẢNH TẠO BẰNG AI"`).
- Nhạc nền: file audio sạch tại `assets/audio.m4a`, tinh chỉnh chuẩn −14 LUFS.

## 3. Ngữ pháp hình & thời lượng
- Thời lượng: 20–40 giây (chuẩn 30s / 900 frames @ 30fps). Khung hình: dọc 9:16 (720×1280).
- Visual: `dark-neon` (nền tối `#0c0e11`, sông hồ `#0a1b2d`, tuyến neon phát sáng vẽ dần theo tiến trình).
- HUD & thông số: hiển thị `GA X/Y · KM · PHÚT`, nhãn tiện ích bám sát đầu tuyến vẽ.
- Âm thanh: chỉ nhạc nền (music-only), không voiceover, không phụ đề SRT.

## 4. Pipeline
Chạy từ thư mục dự án (sử dụng engine `tools/map-video/` trong workspace):
```bash
node tools/map-video/build.mjs --config project.json --out out --no-render
node tools/map-video/build.mjs --config project.json --out out --from 0 --to 900 --no-encode
node tools/map-video/build.mjs --config project.json --out out --no-render --qc --audio assets/audio.m4a
```
- Bước 1: Khởi tạo layout trang HTML và nạp toạ độ tuyến từ OSRM/corridor.
- Bước 2: Dựng chuỗi frame qua Chrome headless (CDP) để kiểm tra chuyển động và nhãn.
- Bước 3: Mã hoá ghép video MP4 với ffmpeg, tích hợp nhạc nền và chạy kiểm định QC.

## 5. Gate A/B/C
- **Gate A (Nội dung):** Toạ độ và km/phút đo bằng OSRM thực tế; ảnh AI có dòng disclosure; không bịa thời gian.
- **Gate B (Bố cục):** Nhãn ga không chồng chéo (xét khoảng cách 2 chiều x < 190px, y < 52px), HUD né safe-zone TikTok (<1650px).
- **Gate C (Kỹ thuật):** MP4 đạt 720×1280 @ 30fps, duration lệch ≤ 0.15s, |LUFS + 14| ≤ 1.0, không có đoạn đen > 0.4s trong `qc.json`.

## 6. Đóng gói out/
Thư mục đầu ra `out/<id>/` chuẩn gồm:
- `<id>.mp4`: Video hoàn thiện 720×1280 @ 30fps kèm nhạc nền chuẩn âm lượng.
- `poster.jpg`: Ảnh bìa thumbnail trích xuất từ khung hình ấn tượng nhất.
- `qc.json`: Biên bản nghiệm thu đo đạc kỹ thuật âm thanh và hình ảnh tự động.
- `frames/`: Tập hợp khung hình render để kiểm tra đối soát lỗi visual.

## 7. Lỗi hay gặp
1. Tile OSM gốc bị chặn mạng: engine bắt buộc dùng `tiles.openfreemap.org`.
2. Nhãn ga đè nhau: kích hoạt thuật toán chống chồng đè 2 chiều trên cả trục x và y.
3. Chrome `--virtual-time-budget` không chờ mạng: phải đợi tín hiệu `document.title='READY'`.
4. Vệt sáng lạ trên nền: thuộc tính `fill-pattern` trong style map; cần loại bỏ pattern trên layer sông ngòi/đầm lầy.
5. Lệch số liệu tổng: km ở cảnh kết phải lấy từ biến `TOTAL` thực tế, không hard-code tay.

## 8. Cấu trúc thư mục
```
<project>/
├── project.json              # Cấu hình dự án, toạ độ, nhãn tiện ích
├── assets/ (hook-01.jpg, audio.m4a)
└── out/ (<id>.mp4, poster.jpg, qc.json, frames/)
```

## 9. Brand & license
- Brand mặc định: SoKinL AI (`sokinl-brand/brand.default.json`).
- Bản quyền bản đồ: Bắt buộc credit `Bản đồ © OpenStreetMap contributors`.
- Typography & Nhạc: Font Manrope bản địa (SIL OFL 1.1); nhạc thương mại/CC0 sạch (−14 LUFS).
