# Task: House V3 — Polish demo (khung hình, màu, CEO, label, avatar, ảnh chat/close-up)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=40
risk=normal
approved_by=lead
approved_at=2026-10-26T11:05+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/src/scene-v3/**
write_scope=sokinl-house/src/v3.css
write_scope=sokinl-house/v3.html
write_scope=sokinl-house/scripts/shot-v3.mjs
write_scope=sokinl-house/dist/**
write_scope=.agents/reports/v3-demo-desktop.png
write_scope=.agents/reports/v3-demo-mobile.png
write_scope=.agents/reports/v3-demo-room.png
write_scope=.agents/reports/v3-demo-chat.png
write_scope=.agents/reports/v3-demo-closeup.png
qc=cd sokinl-house && npm run build
qc=test -f sokinl-house/dist/v3.html
qc=cd sokinl-house && node scripts/shot-v3.mjs
qc=test -s .agents/reports/v3-demo-desktop.png
qc=test -s .agents/reports/v3-demo-mobile.png
qc=test -s .agents/reports/v3-demo-room.png
qc=test -s .agents/reports/v3-demo-chat.png
qc=test -s .agents/reports/v3-demo-closeup.png
-->

## Bối cảnh
Bản demo V3 đã build + chụp ảnh OK (`sokinl-house/v3.html`, `src/scene-v3/**`; 3 ảnh cũ trong `.agents/reports/v3-demo-*.png`). Lead đã xem ảnh và cần **tinh chỉnh** để gửi anh Long duyệt. Đọc `DESIGN-V3.md` + `roster.v3.json` trước. **Không đổi bố cục 4 phòng/vòng tròn/CEO/trà nước/họp; không phá v2.**

## Việc phải làm (theo thứ tự ưu tiên)
1. **Khung hình desktop**: cảnh tròn hiện chiếm ~65% chiều cao, dư nhiều nền trên/dưới. Sửa camera desktop (≥1024px) để 4 phòng + trà nước + phòng họp chiếm ~78–82% chiều cao khung (giữ toàn bộ vòng tròn + 2 cánh trong hình), tâm cảnh nằm giữa vùng giữa HUD (~72px) và legend (~620px); vd `position:[0,21,23] fov:40 lookAt:[0,0.6,0]` — tự chỉnh và kiểm bằng ảnh.
2. **Nền lấp khoảng trống**: mở rộng mặt sàn/ground plane (≥120×120, màu `#EFE8DA`/`#EAE2D2`) để nền trên/dưới liền mạch (không còn dải trống khác màu ở desktop/mobile); thêm bóng mềm radial dưới vòng tròn. Không dùng fog tối.
3. **Mobile (390×844)**: camera fit trọn cảnh (cả 2 cánh) với lề ~6%, không cắt pantry/meeting; giảm dải trống trên/dưới; HUD gọn có pill `Cổng Gemini x/y` (nhỏ), legend 2×2 hoặc scroll ngang; nút Chat CEO đáy phải; không tràn/che chữ.
4. **Màu phòng ban rõ hơn**: tăng độ hiện diện Đỏ/Xanh dương/Vàng/Xanh lá — sàn sector dùng tint đậm hơn (alpha 0.55–0.7 hoặc màu `#FDECEA/#E3F2FD/#FFF8E1/#E8F5E9` phủ rõ), thêm tấm kính/vách màu phòng + viền đậm; áo nhân viên đúng màu phòng. Vẫn sáng, không neon.
5. **Khu CEO**: bàn CEO hiện là khối đen lớn → đổi bàn trắng-kem viền vàng gold, có laptop/tablet, nameplate "CEO AI"; CEO mặc suit tối đứng cạnh bàn, tay cầm tablet; thêm 2 ghế khách + cây; biển "CEO AI — GIÁM ĐỐC" rõ hơn (to hơn, không bị che).
6. **Label phòng**: biển tên 3D hiện là pill nhỏ → làm bảng treo lớn hơn (~2.4×0.55m) trên cột/khung, nền trắng chữ màu phòng + mã phòng, dễ đọc từ ảnh 1440px. Giữ tiếng Việt đúng dấu.
7. **Avatar người hơn**: scale nhân vật +8–12%; mặt có mắt+lông mày+miệng rõ hơn ở cự ly gần; tóc phân biệt nam/nữ/búi; thêm cổ tay/bàn tay trên bàn phím; tư thế ngồi tự nhiên; CEO đứng. Không đổi palette roster.
8. **Ảnh chụp mới** (`scripts/shot-v3.mjs`, giữ login/luồng cũ):
   - 5 ảnh: desktop 1440×900, mobile 390×844, room panel (bấm `[data-dept="p1"]`), **chat** (`data-testid` mở drawer chat, gửi "Báo cáo nhanh tình hình hôm nay", chờ reply tối đa 45s, chụp `.agents/reports/v3-demo-chat.png`), **close-up** (dùng URL `?cam=close` — thêm hỗ trợ tham số này: camera gần tâm CEO/P1 để thấy avatar rõ, vd position [0,9,12] lookAt [0,0.8,-1]).
   - Ảnh >80KB, không canvas trắng.
9. **Dữ liệu trạng thái (chuẩn bị cho backend v3)**: HUD/legend ưu tiên `GET /api/state?v=3` (shape: `{version:"3",gates:{count,available,masked},departments:[{id,status,current_task,queued,color}],local:{model}}`); nếu 404/không có `departments` → fallback `GET /api/state` như hiện tại. Không bịa trạng thái: phòng không có việc hiển thị "Sẵn sàng", có run hiển thị "Đang làm".
10. Không sửa file ngoài scope; **không restart service** (build xong server tự phục vụ dist mới).

## Acceptance
- [ ] Build pass, `dist/v3.html` tồn tại, v2 vẫn build.
- [ ] 5 ảnh mới tồn tại >80KB; desktop cảnh chiếm ≥75% chiều cao; mobile không cắt 2 cánh; close-up thấy rõ mặt/áo nhân vật; chat hiện bong bóng hỏi+đáp.
- [ ] Không thay đổi bố cục 4 phòng + CEO giữa + trà nước trái + họp phải; không đổi roster/DESIGN.

## Báo cáo cần có
File sửa; thông số camera mới; kích thước 5 ảnh; lệnh chat đã test (reply có đến không); điều còn lệch; rủi ro.
