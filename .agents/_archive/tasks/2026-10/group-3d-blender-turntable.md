# Task: Tích hợp Pipeline Blender Headless Turntable từ dsh-blender-plugin

<!-- meta
mode=accept-edits
effort=high
timeout_min=45
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
approved_at=2026-10-27T11:00+07:00
write_scope=video-lib/blender/**
write_scope=tools/blender-turntable.sh
qc=test -f tools/blender-turntable.sh
qc=test -f video-lib/blender/README.md
qc=test -f video-lib/blender/turntable_generator.py
qc=grep -q "blender" tools/blender-turntable.sh

model=gemini-3.8-flash-high
-->

## Mục tiêu
Tích hợp năng lực điều khiển Blender headless từ `studio-groups/3d/dsh-blender-plugin` thành script tự động hoá kết xuất video turntable xoay 360 độ (1080×1920, 30fps) cho các mô hình 3D sản phẩm (.glb / .obj / .fbx) với kênh alpha trong suốt hoặc nền studio.

## Input
- Repo nguồn: `studio-groups/3d/dsh-blender-plugin/`
- Công cụ Blender trên máy macOS: `/Applications/Blender.app/Contents/MacOS/Blender` hoặc command `blender`.

## Việc phải làm
1. Trích xuất logic thiết lập studio 3 điểm sáng (key, fill, rim light) và quỹ đạo camera từ plugin sang script Python độc lập `video-lib/blender/turntable_generator.py`.
2. Viết shell script `tools/blender-turntable.sh` nhận tham số: `--input <model.glb>`, `--output <out.mp4>`, `--frames <150>`, `--resolution 1080x1920`.
3. Tích hợp cơ chế khóa render an toàn: Kiểm tra và tạo `agentvid-kits-2026-10/.claims/render` trước khi render Blender, giải phóng ngay khi kết thúc.
4. Viết tài liệu `video-lib/blender/README.md` mô tả các tham số, mẫu lệnh và cách chèn video render vào kit `sokinl-kit-product-promo`.

## Acceptance (đo được)
- [ ] File script `tools/blender-turntable.sh` có quyền thực thi (`chmod +x`), có cơ chế xử lý lock render an toàn.
- [ ] File Python `video-lib/blender/turntable_generator.py` thiết lập camera và lighting chuẩn 9:16.
- [ ] Có tài liệu `video-lib/blender/README.md`.
- [ ] Tất cả các lệnh `qc=` đều PASS.

## Ràng buộc
- Phải giải phóng lock render trong mọi trường hợp (kể cả khi Blender gặp lỗi).
- Không tự cài đặt extension hệ thống mà không có cờ cô lập.
