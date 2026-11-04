# Task: House V3 — Fix cuối trước khi gửi duyệt (biển phòng đọc được, nameplate, ảnh chat)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=25
risk=normal
approved_by=lead
approved_at=2026-10-26T11:18+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/src/scene-v3/**
write_scope=sokinl-house/src/v3.css
write_scope=sokinl-house/scripts/shot-v3.mjs
write_scope=sokinl-house/dist/**
write_scope=.agents/reports/v3-demo-desktop.png
write_scope=.agents/reports/v3-demo-mobile.png
write_scope=.agents/reports/v3-demo-room.png
write_scope=.agents/reports/v3-demo-chat.png
write_scope=.agents/reports/v3-demo-closeup.png
qc=cd sokinl-house && npm run build
qc=cd sokinl-house && node scripts/shot-v3.mjs
qc=test -s .agents/reports/v3-demo-desktop.png
qc=test -s .agents/reports/v3-demo-mobile.png
qc=test -s .agents/reports/v3-demo-chat.png
qc=test -s .agents/reports/v3-demo-closeup.png
-->

## Vấn đề (Lead đã xem ảnh polish, cần sửa đúng 4 điểm)
1. **Biển tên phòng không đọc được**: các bảng `P1/P2/P3/P4/PHÒNG TRÀ NƯỚC/PHÒNG HỌP` hiện là tấm trắng nhỏ có chữ màu rất nhỏ, ở 1440px gần như không đọc được (mobile càng tệ). Sửa `SignsV3.jsx`: bảng treo **2.6×0.62m**, nền trắng `#FFFFFF`, **chữ đậm `#1F2937` cỡ tương đương 42–48px canvas** (dòng chính) + dòng phụ nhỏ hơn màu phòng, **billboard luôn hướng camera** (hoặc xoay cố định về phía camera isometric), đặt cao 2.6–2.8m, không bị vách/đồ che; đủ 6 bảng: 4 phòng + trà nước + họp. Ưu tiên đọc rõ trên ảnh desktop 1440.
2. **Nameplate CEO quá to/che cảnh**: bảng "CEO AI — GIÁM ĐỐC ĐIỀU HÀNH" trong ảnh close-up che giữa màn hình. Thu nhỏ ~40%, đặt sát mặt bàn/ phía sau bàn CEO (y ~1.15, z phía sau desk), chữ vừa đủ đọc; ở chế độ `?cam=close` **ẩn các bảng tên lớn** (nameplate + biển phòng) để thấy nhân vật rõ.
3. **Ảnh chat phải có câu trả lời**: `shot-v3.mjs` hiện chụp khi bot còn "..." — sửa: sau khi gửi tin, `waitForFunction` chờ bong bóng trả lời của CEO xuất hiện (không còn typing indicator / có text > 40 ký tự), timeout 90s; nếu quá 60s vẫn chưa có thì chụp trạng thái loading + ghi log rõ. Ảnh `v3-demo-chat.png` phải thấy cả câu hỏi + câu trả lời (hoặc ghi lý do fail trong RESULT).
4. **Mobile lấp khoảng trống**: zoom camera mobile thêm ~8–10% (cảnh tròn chiếm ~52–55% chiều cao thay vì ~38%), vẫn giữ vòng tròn đầy đủ + 2 cánh (có thể crop mép 2 cánh ≤6%); giảm dải trống trên/dưới. Không đổi HUD/legend mobile (đang tốt).

## Ràng buộc
- Không đổi bố cục/roster/màu; không sửa file ngoài scope; không restart service; v2 build nguyên vẹn.
- 5 ảnh > 80KB; desktop phải thấy rõ 4 biển phòng đọc được + 2 biển phụ.

## Acceptance
- [ ] Build pass; 5 ảnh mới; nhìn ảnh desktop đọc được tên 6 khu vực; ảnh close-up không bị bảng che giữa; ảnh chat có hỏi + đáp.
- [ ] RESULT ghi rõ đã đọc/không đọc được từng biển trên ảnh (tự kiểm bằng ảnh).

## Báo cáo
File sửa; kích thước ảnh; xác nhận 6 biển đọc được; trạng thái chat; rủi ro.
