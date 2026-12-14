# Task: Thí Điểm 2 Phong Cách Video Code-First Từ lemo-opuscar Vào Studio

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=50
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=allow
approved_at=2026-10-27T10:30+07:00
write_scope=.agents/formats/opuscar-styles/**
write_scope=.agents/tasks/rnd-lemo-opuscar-styles.md
qc=test -d .agents/formats/opuscar-styles
qc=test -f .agents/formats/opuscar-styles/README.md
qc=test -f .agents/formats/opuscar-styles/satellite-briefing/style-guide.md
qc=test -f .agents/formats/opuscar-styles/exploded-teardown/style-guide.md
-->

## Mục tiêu

Trích xuất tài liệu hướng dẫn và mã nguồn mẫu cho 2 phong cách video code-first giá trị cao nhất từ `writings/rd-repos/lemo-opuscar` (8.2k⭐, MIT):
1. **Satellite Briefing**: Phân tích dữ liệu ảnh vệ tinh, bản đồ địa hình và báo cáo kỹ thuật.
2. **Exploded Teardown**: Bóc tách sản phẩm phần cứng đa lớp theo từng linh kiện.
Tạo bộ tài liệu chuẩn format tại `.agents/formats/opuscar-styles/` để DSH có thể chỉ đạo sản xuất video explainer không tốn chi phí API video khuếch tán.

## Input

- Thư mục nguồn đã clone: `writings/rd-repos/lemo-opuscar/`
- Kỹ năng & tài liệu: `writings/rd-repos/lemo-opuscar/plugin/skills/lemo-opuscar/SKILL.md`

## Việc phải làm

1. Khảo sát danh mục 51+ style trong `writings/rd-repos/lemo-opuscar/`.
2. Tạo thư mục `.agents/formats/opuscar-styles/` và viết `README.md` tổng hợp danh mục style code-first.
3. Tạo thư mục `.agents/formats/opuscar-styles/satellite-briefing/`:
   - Viết `style-guide.md` quy định bảng màu, font, bố cục camera và nhịp cắt cho phong cách Satellite Briefing.
   - Trích xuất prompt mẫu và cấu trúc scene code tương ứng.
4. Tạo thư mục `.agents/formats/opuscar-styles/exploded-teardown/`:
   - Viết `style-guide.md` quy định cách tách lớp linh kiện, trục chuyển động và ghi chú thông số.
   - Trích xuất prompt mẫu và cấu trúc code Canvas/WebGL.
5. Chạy các lệnh `qc=` kiểm tra.

## Acceptance (đo được)

- [ ] Thư mục `.agents/formats/opuscar-styles/` được tạo đầy đủ.
- [ ] Có `README.md` mô tả phương pháp làm video code-first thay thế diffusion video.
- [ ] Có 2 bản `style-guide.md` chi tiết cho *Satellite Briefing* và *Exploded Teardown*.
- [ ] Tất cả kiểm tra `qc=` đều vượt qua.

## Ràng buộc

- Chỉ ghi trong `.agents/formats/opuscar-styles/**` và file task này.
- Giữ nguyên license MIT của dự án gốc.
- Không tự tiện chạy `npm install` hay tải model bên ngoài khi thực hiện task này.
