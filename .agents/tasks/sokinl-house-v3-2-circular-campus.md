# Task: House V3.2 — 1 vòng tròn 6 phòng, hành lang tròn, panel 13 người (theo duyệt của anh)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=normal
approved_by=lead
approved_at=2026-10-26T12:20+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/src/scene-v3/**
write_scope=sokinl-house/src/v3.css
write_scope=sokinl-house/v3.html
write_scope=sokinl-house/scripts/shot-v3.mjs
write_scope=sokinl-house/dist/**
write_scope=.agents/reports/v3-demo-desktop.png
write_scope=.agents/reports/v3-demo-room.png
write_scope=.agents/reports/v3-demo-closeup.png
write_scope=.agents/reports/v3-demo-mobile.png
write_scope=.agents/reports/v3-demo-mobile-panel.png
write_scope=.agents/reports/v3-demo-people.png
qc=cd sokinl-house && npm run build
qc=test -f sokinl-house/dist/v3.html
qc=cd sokinl-house && node scripts/shot-v3.mjs
qc=test -s .agents/reports/v3-demo-desktop.png
qc=test -s .agents/reports/v3-demo-room.png
qc=test -s .agents/reports/v3-demo-closeup.png
qc=test -s .agents/reports/v3-demo-mobile.png
qc=test -s .agents/reports/v3-demo-mobile-panel.png
qc=test -s .agents/reports/v3-demo-people.png
qc=test -z "$(grep -rl 'KHÔNG GIAN VĂN PHÒNG' sokinl-house/src 2>/dev/null)"
-->

## Mục tiêu
Sửa demo V3 theo **đúng 6 yêu cầu duyệt của anh Long** (đọc kỹ `sokinl-house/DESIGN-V3.md` mục 8 — V3.2, và `sokinl-house/roster.v3.json` mới): gộp tất cả vào **1 vòng tròn**, **hành lang tròn quanh phòng Giám đốc**, **phòng Giám đốc có 6 cửa**, decor theo chức năng, nhân viên **ngồi hướng ra tường ngoài**, **panel trái khoá cứng 13 người** (mobile có nút ẩn/hiện), **bỏ legend "KHÔNG GIAN VĂN PHÒNG"**, bấm phòng → detail bên phải.

## Input (đọc trước khi code)
- `sokinl-house/DESIGN-V3.md` **mục 8** (bắt buộc, thay thế mục 1 & 5).
- `sokinl-house/roster.v3.json` (**chỉ đọc**; đã có layout `circular-campus-6`, `sector.centerDeg`, `sign.position`, `employees[].desk/facingDeg`, `decor`, `auxRooms` pantry 180° / meeting 0°).
- Code hiện tại `sokinl-house/src/scene-v3/**` (đang theo layout cũ 4 sector + 2 cánh chữ nhật).

## Việc phải làm
1. **Dựng lại cảnh theo mục 8.1**: 1 vòng tròn duy nhất; phòng Giám đốc tâm r=3.2 với **6 cửa** mở 0/60/120/180/240/300°; **hành lang vành khuyên 3.2–5.0**; vành ngoài 5.0–10.8 chia **6 sector 58°**: P1 60°, P2 300°, P3 240°, P4 120°, **trà nước 180° (trái)**, **họp 0° (phải)**. Xoá `WingsV3` dạng cánh chữ nhật; mọi phòng cùng bán kính, tường ngoài kính cong có cửa sổ. Cửa mỗi phòng thẳng tâm với cửa Giám đốc.
2. **Bàn ghế hướng ra tường ngoài** theo mục 8.2: 3 cụm/phòng tại `desk`, ghế quay mặt ra ngoài (`facingDeg`), bàn giữa ghế và tường; ghế công thái học (tựa đầu, tay vịn), màn hình treo tay, đèn bàn, cốc, cây mini, thảm; cảm giác tự decor. Dựng decor theo `decor` từng phòng (P1 ring light/mood board/camera/tripod; P2 headset/CRM/pinboard; P3 máy in 3D/filament/kệ mẫu; P4 server rack/switch/dual monitor/security board; trà nước máy cà phê/tủ lạnh/quầy island/sofa; họp bàn oval 8 ghế/màn hình/bảng trắng; Giám đốc bàn executive/kệ sách/ghế khách/bảng quyết định). Cây xanh + đèn cây + thảm nhẹ khắp nơi.
3. **Di chuyển qua hành lang** mục 8.3: nhân viên idle đi bộ bàn → cửa phòng → cung hành lang → phòng đích (ưu tiên trà nước, đôi khi phòng khác/phòng họp) → đứng 4–8s → về; **luôn có 1–2 người đang đi trong hành lang** để ảnh thấy rõ; trạng thái panel vẫn `Sẵn sàng` (không fake working).
4. **Panel trái khoá cứng 13 người** mục 8.4: desktop panel 300px từ dưới HUD tới đáy, tiêu đề `NHÂN SỰ 13`, mỗi dòng (chấm màu phòng, tên, chức danh, chip trạng thái, hoạt động hiện tại 1 dòng), nhóm theo phòng; **xoá hoàn toàn legend "KHÔNG GIAN VĂN PHÒNG"**. Mobile ẩn mặc định + nút nổi `👥 13 nhân sự` mở drawer trái (X/nền đóng). Dữ liệu 13 người từ `GET /api/state?v=3` → employees (fallback `/api/state`), refresh 8–10s.
5. **Giữ nguyên**: HUD sáng, panel chi tiết bên phải khi bấm phòng, chat CEO, lịch sử, theme/màu phòng, responsive. Không đổi roster/DESIGN. Không restart service (build xong server tự phục vụ dist).
6. **`scripts/shot-v3.mjs` → 6 ảnh** theo mục 8.5 (desktop có panel trái; room bấm P1 có panel phải; closeup `?cam=close` thấy hành lang + người đi + 6 cửa; mobile mặc định; mobile mở panel; people cận panel trái đọc được). Ảnh >80KB, không canvas trắng.

## Acceptance
- [ ] `npm run build` pass; `dist/v3.html` tồn tại; v2 nguyên vẹn.
- [ ] Ảnh desktop: nhìn rõ **1 vòng tròn đủ 6 phòng** (không còn cánh chữ nhật), thấy hành lang tròn, 6 cửa Giám đốc, panel trái 13 người; không còn legend "KHÔNG GIAN VĂN PHÒNG".
- [ ] Ảnh closeup: thấy ≥1 người đang đi trong hành lang + cửa Giám đốc.
- [ ] Ảnh room: bấm phòng ra detail bên phải. Ảnh mobile: có nút "13 nhân sự"; ảnh mobile-panel: panel mở.
- [ ] 6 ảnh >80KB; không sửa file ngoài scope.

## Báo cáo
File sửa; xác nhận 6 yêu cầu nào đã đạt (tick); kích thước 6 ảnh; điều còn lệch; rủi ro.
