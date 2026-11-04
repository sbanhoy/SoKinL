# Task: Tích hợp Module 3D Procedural từ img2threejs vào Studio 3D Showcase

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
write_scope=video-lib/3d/**
write_scope=sokinl-ai/web/components/ThreeJsViewer.js
qc=test -f video-lib/3d/ThreePreview.tsx
qc=test -f video-lib/3d/index.ts
qc=test -f video-lib/3d/README.md
qc=grep -q "ThreeCanvas" video-lib/3d/ThreePreview.tsx

model=gemini-3.8-flash-high
-->

## Mục tiêu
Trích xuất module sinh vật thể 3D procedural từ repository `studio-groups/3d/img2threejs` thành thư viện component Remotion 3D (`video-lib/3d/`) và viewer WebGL nhẹ cho giao diện SoKinL AI Studio, hỗ trợ người dùng tạo visual asset 3D $0 API từ hình ảnh sản phẩm.

## Input
- Mã nguồn nguồn: `studio-groups/3d/img2threejs/`
- Skill hỗ trợ: `~/.claude/skills/remotion-video-creation/rules/3d.md`

## Việc phải làm
1. Phân tích cấu trúc procedural mesh generator trong `img2threejs/lib/` và `img2threejs/cli/`.
2. Chuyển đổi sang component Remotion `video-lib/3d/ThreePreview.tsx` sử dụng `@remotion/three` và Three.js Canvas.
3. Ràng buộc toàn bộ chuyển động xoay/chiếu sáng vào `useCurrentFrame()` để đảm bảo deterministic khi render headless; cấm sử dụng `useFrame()`.
4. Tạo file wrapper `sokinl-ai/web/components/ThreeJsViewer.js` để nhúng xem trước trên giao diện web studio.
5. Export types và hướng dẫn tích hợp tại `video-lib/3d/index.ts` và `video-lib/3d/README.md`.

## Acceptance (đo được)
- [ ] Component `video-lib/3d/ThreePreview.tsx` tồn tại, tương thích chuẩn video dọc 9:16 (1080×1920) 30fps.
- [ ] Không chứa hàm gọi `useFrame()` gây giật hình khi xuất video.
- [ ] Đủ 3 file trong `video-lib/3d/`: `ThreePreview.tsx`, `index.ts`, `README.md`.
- [ ] Tất cả các lệnh `qc=` đều PASS.

## Ràng buộc
- Không sửa tầng đóng băng `~/.claude/skills/**` hay các kit sản xuất đang chạy.
- Tuân thủ palette màu SoKinL AI: Mint `#52d6a4`, nền `#080d10`, amber `#ffc21a`.
