# Task: Tích Hợp Engine Isometric Blueprint SVG Từ anatomy Vào SoKinL AI

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-27T10:30+07:00
write_scope=sokinl-brand/components/blueprint/**
write_scope=.agents/tasks/rnd-anatomy-blueprint.md
qc=test -d sokinl-brand/components/blueprint
qc=test -f sokinl-brand/components/blueprint/README.md
qc=test -f sokinl-brand/components/blueprint/IsometricWrapper.tsx
qc=test -f sokinl-brand/components/blueprint/samples/EngineSchematic.svg
-->

## Mục tiêu

Tích hợp khả năng vẽ bản vẽ sơ đồ bóc tách kỹ thuật (isometric blueprint/schematic SVG) từ repository `writings/rd-repos/anatomy` (21.1k⭐, MIT) thành React/Remotion wrapper component trong `sokinl-brand/components/blueprint/`, phục vụ cho các video giải thích công nghệ và tech-brief.

## Input

- Thư mục nguồn đã clone: `writings/rd-repos/anatomy/`
- Tài liệu quy chuẩn kỹ thuật: `writings/rd-repos/anatomy/SKILL.md`
- Tài liệu thương hiệu: `sokinl-brand/`

## Việc phải làm

1. Khảo sát nguyên tắc 4-tone shading và quy chuẩn cấu trúc SVG isometric trong `writings/rd-repos/anatomy/SKILL.md`.
2. Tạo thư mục `sokinl-brand/components/blueprint/` kèm `README.md` hướng dẫn tạo blueprint SVG cho video.
3. Viết component `IsometricWrapper.tsx`:
   - Nhận vào file SVG hoặc raw SVG string.
   - Thêm animation vẽ từng nét (stroke dashoffset animation) hoặc fade-in từng tầng chi tiết (exploded layering).
   - Thêm khung thẻ thông số kỹ thuật (callout readout card) theo phong cách của anatomy.
4. Trích xuất hoặc tạo 1 file SVG mẫu chuẩn isometric `samples/EngineSchematic.svg` minh họa động cơ/máy móc để kiểm thử trực quan.
5. Chạy các lệnh `qc=` xác thực.

## Acceptance (đo được)

- [ ] File `IsometricWrapper.tsx` hoàn thiện, hỗ trợ animate timeline trong Remotion (`useCurrentFrame`).
- [ ] File mẫu `samples/EngineSchematic.svg` chuẩn cú pháp SVG isometric 4-tone shading.
- [ ] File `README.md` tóm tắt quy tắc vẽ SVG bóc tách kỹ thuật cho AI Agent.
- [ ] Tất cả các kiểm tra `qc=` đều vượt qua.

## Ràng buộc

- Chỉ ghi trong `sokinl-brand/components/blueprint/**` và file task này.
- Thuần SVG/CSS/TypeScript, không kéo thư viện ngoài nặng nề.
- Đảm bảo responsive hiển thị sắc nét ở tỉ lệ dọc 9:16 (1080×1920) và 16:9.
