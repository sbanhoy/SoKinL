# Task: Tích hợp Bộ Cinematic Shot Cards từ video-shotcraft vào video-lib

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
write_scope=video-lib/shots/**
qc=test -f video-lib/shots/HUDTargetLock.tsx
qc=test -f video-lib/shots/GridWireframe.tsx
qc=test -f video-lib/shots/MacroSensorReveal.tsx
qc=grep -q "HUDTargetLock" video-lib/shots/index.ts

model=gemini-3.8-flash-high
-->

## Mục tiêu
Porting bổ sung 3 shot card điện ảnh chuyên sâu từ kho 124 shot cards của `studio-groups/video/video-shotcraft` vào thư viện `video-lib/shots/`: HUDTargetLock (khoanh vùng mục tiêu radar), GridWireframe (lưới không gian công nghệ) và MacroSensorReveal (zoom cận cảnh cảm biến quang học) chuẩn video dọc 9:16 (1080×1920) 30fps.

## Input
- Repo nguồn: `studio-groups/video/video-shotcraft/`
- Thư viện hiện có: `video-lib/shots/` (`FeatureCallout.tsx`, `CameraPushZoom.tsx`, `ProductShowcaseFrame.tsx`, `index.ts`)

## Việc phải làm
1. Phân tích mã nguồn shot card trong `video-shotcraft/src/components/shots/`.
2. Chuyển đổi và chuẩn hóa 3 component sang chuẩn TypeScript + Remotion:
   - `video-lib/shots/HUDTargetLock.tsx`: Hiệu ứng vòng xoay quét radar, 4 góc ngắm HUD và nhãn thông số động.
   - `video-lib/shots/GridWireframe.tsx`: Mặt sàn lưới 3D phối cảnh chuyển động tiến về phía trước.
   - `video-lib/shots/MacroSensorReveal.tsx`: Chuyển động lướt ống kính quang học với vệt sáng lóa ngang (anamorphic flare).
3. Đảm bảo toàn bộ animation dùng `spring()` hoặc `interpolate()` của Remotion từ `useCurrentFrame()`.
4. Cập nhật `video-lib/shots/index.ts` để export toàn bộ component mới và types tương ứng.
5. Cập nhật `video-lib/shots/README.md` với bảng thông số props và ví dụ minh họa.

## Acceptance (đo được)
- [ ] 3 file component `.tsx` mới được tạo tại `video-lib/shots/` không có lỗi cú pháp TypeScript.
- [ ] File `video-lib/shots/index.ts` export đầy đủ 6 shot card (3 cũ + 3 mới).
- [ ] Màu sắc mặc định tương thích hoàn hảo với nhận diện SoKinL AI (Mint `#52d6a4`, Amber `#ffc21a`).
- [ ] Tất cả các lệnh `qc=` đều PASS.
