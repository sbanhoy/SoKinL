# Task: Port 124 Shot Cards Từ video-shotcraft Thành Component Remotion SoKinL AI

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=allow
approved_at=2026-10-27T10:30+07:00
write_scope=sokinl-brand/components/shots/**
write_scope=.agents/tasks/rnd-video-shotcraft-port.md
qc=test -d sokinl-brand/components/shots
qc=test -f sokinl-brand/components/shots/README.md
qc=test -f sokinl-brand/components/shots/index.ts
qc=[ "$(find sokinl-brand/components/shots -name '*.tsx' -o -name '*.ts' | wc -l | tr -d ' ')" -ge 3 ]
-->

## Mục tiêu

Trích xuất các công thức shot card tiêu biểu từ repository `writings/rd-repos/video-shotcraft` (13.8k⭐, Apache-2.0) thành các React/Remotion component tái sử dụng trong `sokinl-brand/components/shots/`, giúp nâng cấp các video tech-brief và product-promo lên chuẩn điện ảnh.

## Input

- Thư mục nguồn đã clone: `writings/rd-repos/video-shotcraft/`
- Hướng dẫn kỹ thuật: `writings/rd-repos/video-shotcraft/SKILL.md`
- Chuẩn thương hiệu: `sokinl-brand/`

## Việc phải làm

1. Khảo sát thư mục shot card trong `writings/rd-repos/video-shotcraft/`.
2. Tạo thư mục đích `sokinl-brand/components/shots/` kèm `README.md` hướng dẫn sử dụng.
3. Port ít nhất 3 component shot card giá trị cao nhất sang TypeScript/Remotion:
   - `FeatureCalloutCard.tsx`: Thẻ hiển thị tính năng sản phẩm kèm chỉ dẫn thông số.
   - `CameraPushZoom.tsx`: Hiệu ứng zoom và trượt camera mượt mà (smooth eased push-in).
   - `ProductShowcaseFrame.tsx`: Khung viền giới thiệu sản phẩm giao diện hiện đại.
4. Tạo `sokinl-brand/components/shots/index.ts` export toàn bộ component để các kit Remotion import dễ dàng.
5. Chạy QC kiểm tra file tồn tại và không có lỗi cú pháp TypeScript cơ bản.

## Acceptance (đo được)

- [ ] Thư mục `sokinl-brand/components/shots/` được tạo.
- [ ] Có `README.md` mô tả danh mục shot card và cách import vào video Remotion.
- [ ] Có `index.ts` và ít nhất 3 component `.tsx` hoàn chỉnh.
- [ ] Tất cả các kiểm tra `qc=` đều vượt qua.

## Ràng buộc

- Chỉ ghi trong `sokinl-brand/components/shots/**` và task file này.
- Giữ nguyên bản quyền Apache-2.0 ghi chú trong header component.
- Không can thiệp vào tầng đóng băng `~/.claude/skills/**` hay sửa code kit gốc khi chưa có lệnh riêng.
- Format 9:16 (1080×1920) chuẩn Remotion.
