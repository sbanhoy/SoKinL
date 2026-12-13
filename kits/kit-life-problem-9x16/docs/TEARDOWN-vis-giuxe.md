# Teardown kỹ thuật — video tham chiếu @vis.giuxe (2 video: 50 s và 69 s)

Mục đích: bảng đối chiếu **kỹ thuật** để kit `life-problem` không chỉ "giống look" mà dựng lại được cơ chế hình.
Frame mẫu: 100 frame @2 fps (`/tmp/kit-life-ref/dense`), phân tích bằng `gemini-3.8-flash-high`.

## 1. Bảng kỹ thuật → cách kit làm

| # | Kỹ thuật trong video mẫu | Bằng chứng (frame) | Kit `life-problem` làm thế nào | Trạng thái |
|---|---|---|---|---|
| 1 | Bản đồ 3D đô thị: khối nhà extrude, màu phẳng, không texture | 1–13 | Footprint OSM thật (≈3.500 nhà quanh 9 ga) extrude theo `building:levels`/`height`; mesh gộp 1 draw call | ✅ |
| 2 | Nền vệ tinh thật (orthophoto) ở cảnh viễn thám | 14–50 | 220 tile ESRI World Imagery (z14 toàn tuyến + z16 nội đô), ghép đúng toạ độ Web-Mercator | ✅ |
| 3 | Camera bay liên tục: dolly thấp → kéo lên cao → tilt → whip zoom | toàn video | Rig camera theo beat (lat/lon/alt/lookAt/fov), nội suy easeInOut, drift nhẹ; xử lý suy biến `up` khi nhìn thẳng đứng | ✅ |
| 4 | Tuyến vẽ dần (trim path) phát sáng | 14–22 | TubeGeometry dọc hình học OSM thật của tuyến 1 (19,1 km) + `setDrawRange` theo tiến độ | ✅ |
| 5 | Ga: khối cam/xanh + vòng nhịp | 1–5, 23–27 | 14 ga toạ độ thật (OSM relation), box + ring pulse | ✅ |
| 6 | Đoàn tàu chạy trên tuyến | 3–8, 23–27 | Box train bám `curve.getPointAt(progress)` + hướng theo tangent | ✅ |
| 7 | Mặt cắt địa chất + nhà ga ngầm + thước độ sâu | video B (rào tôn) | Sân khấu 3D riêng: 4 tầng đất, hộp ga 3 tầng (sàn, cột, thang cuốn, ke ga, tàu), thước −10/−20/−30 m overlay | ⚠️ đủ ý, chưa dày chi tiết như mẫu |
| 8 | Banner tiêu đề đổi theo nhịp, tab màu | cả 2 video | Banner kem + tab cam, tự thu cỡ chữ, 4 biến thể (ticket/hazard/doc/bill) | ✅ |
| 9 | Pill số liệu nổi + nhãn địa danh ghim theo bản đồ | 5–27 | Nhãn ga **chiếu toạ độ 3D → màn hình** mỗi frame (project), pill HTML | ✅ |
| 10 | Chip disclaimer cố định góc trái | cả 2 | `HÌNH MINH HOẠ — KHÔNG PHẢI BẢN ĐỒ CHÍNH THỨC` | ✅ |
| 11 | Mascot góc phải dưới ở đoạn chốt | cuối video | SVG mascot, pop-in | ✅ |
| 12 | Nhịp ~3 s/cảnh, đổi hình liên tục | toàn video | 8 beat, 4,0–5,9 s (chậm hơn mẫu ~30%) | ⚠️ chậm hơn |
| 13 | Chuyển cảnh: zoom xuyên / whip / morph | 13→14, 27→28 | Cắt mềm bằng camera bay (không có whip-pan/motion blur) | ⚠️ thiếu 2 hiệu ứng |
| 14 | Grade: teal-orange, vignette, grain | toàn video | ACES + vignette + grain overlay | ✅ |

## 2. Khác biệt có chủ đích

- **Không dùng ảnh vệ tinh Google** (bản quyền) → ESRI World Imagery + ghi nguồn; OSM ODbL.
- **Không mô phỏng ảnh vệ tinh giả** như bản v1 (SVG) — đã bỏ hoàn toàn.
- Disclaimer đổi thành "không phải bản đồ chính thức" vì bản đồ là dữ liệu thật nhưng đường tuyến là hình học OSM, không phải hồ sơ dự án.

## 3. Còn thiếu so với mẫu (để anh quyết có làm tiếp)

1. **Whip-pan + motion blur** giữa cảnh viễn thám và cảnh cận cảnh (mẫu dùng ở 13→14 và 27→28).
2. **Mặt cắt dày chi tiết** như video B (47 m, 15 tầng, vòng tường 486 m, sơ đồ thi công top-down).
3. **Nhịp nhanh hơn**: mẫu ~3 s/beat, kit đang 4–6 s/beat vì script 625 ký tự / 8 beat.
4. **Nhãn địa danh phụ** (Bitexco, chợ Bến Thành, sông Sài Gòn) — mẫu ghim nhiều pin hơn.
