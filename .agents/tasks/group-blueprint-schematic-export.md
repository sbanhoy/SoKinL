# Task: Tích hợp Module Isometric Schematic Generator từ anatomy vào Studio

<!-- meta
mode=accept-edits
effort=high
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-27T11:00+07:00
write_scope=video-lib/blueprint/**
write_scope=tools/generate-schematic.mjs
qc=test -f tools/generate-schematic.mjs
qc=node --check tools/generate-schematic.mjs
qc=test -f video-lib/blueprint/IsometricWrapper.tsx
qc=grep -q "IsometricWrapper" video-lib/blueprint/README.md

model=gemini-3.8-flash-high
-->

## Mục tiêu
Xây dựng công cụ CLI tự động hóa `tools/generate-schematic.mjs` dựa trên kiến trúc của `studio-groups/blueprint/anatomy` để sinh các file sơ đồ bóc tách linh kiện SVG chuẩn 4-tone từ dữ liệu JSON đầu vào, sẵn sàng nhúng trực tiếp vào kit `sokinl-kit-tech-brief` và `explainer`.

## Input
- Repo nguồn: `studio-groups/blueprint/anatomy/`
- Component hiện có: `video-lib/blueprint/IsometricWrapper.tsx` và mẫu SVG `video-lib/blueprint/samples/EngineSchematic.svg`.

## Việc phải làm
1. Phân tích engine tạo isometric SVG trong `anatomy/packages/core/`.
2. Viết công cụ Node.js độc lập `tools/generate-schematic.mjs` có khả năng:
   - Đọc file JSON đặc tả danh sách linh kiện (`parts: [{ id, name, layer, x, y, z, dimensions }]`).
   - Kết xuất file SVG đạt chuẩn XML với các thẻ nhóm `<g id="...">` và class quy định độ sâu phối cảnh isometric (góc nghiêng 30 độ).
   - Áp dụng chuẩn 4-tone màu kỹ thuật: `#79C0FF` (highlight), `#1F6FEB` (mid-tone), `#0D419D` (shadow), `#051D4D` (deep base).
3. Đảm bảo file SVG sinh ra có viewBox cố định `0 0 1080 1920` tương thích hoàn hảo với `video-lib/blueprint/IsometricWrapper.tsx`.
4. Cập nhật `video-lib/blueprint/README.md` hướng dẫn sử dụng công cụ CLI và cách cấu hình JSON mẫu.

## Acceptance (đo được)
- [ ] File script `tools/generate-schematic.mjs` vượt qua kiểm tra cú pháp `node --check`.
- [ ] Chạy thử nghiệm sinh được 1 file SVG mẫu tại `video-lib/blueprint/samples/TestSchematic.svg` hợp lệ XML.
- [ ] Tất cả các lệnh `qc=` đều PASS.
