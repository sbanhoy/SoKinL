# Task: SOKINL HOUSE V2.0b — fix HUD desktop bị cắt nút + camera 4 phòng to/giữa

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=18
risk=normal
approved_by=lead
approved_at=2026-10-23T17:44+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/**
qc=cd sokinl-house && npm run build
qc=test -f sokinl-house/dist/index.html
qc=bash sokinl-house/scripts/smoke.sh
qc=bash sokinl-house/scripts/telegram-selftest.sh
-->

## Bối cảnh
V2.0 đã live (4 phòng, 9 nhân vật). DSH chụp Playwright 1440×900: **nút "Tạo lệnh mới" ở header bị cắt mép phải** (quá nhiều chip: 2/4 + 4 chip phòng + badge Telegram + Lịch sử). Mobile 390×844 ổn nhưng **cảnh chỉ ~27% chiều cao**; desktop cảnh dồn lệch trái, thừa sàn trống bên phải. Chỉ sửa layout/camera, không đổi logic/roster/telegram.

## Việc phải làm
1. **HUD responsive cho 1440, 1280, 1024 và 390**:
   - Mọi button/control trong header nằm trọn: `rect.left ≥ 8`, `rect.right ≤ innerWidth - 8` ở cả 4 width (đo bằng Playwright, in số liệu).
   - Gọn lại: badge Telegram → chip icon ✈ kèm chấm xanh (tooltip "Telegram đã nối"), 4 chip phòng → nhóm gọn 1 hàng có thể thu thành "2/4" + popover khi hẹp; "Tạo lệnh mới" luôn **đầy đủ chữ + không bị cắt** (ưu tiên nhất), "Lịch sử" icon+chữ.
   - Không tạo thanh cuộn ngang ẩn; nếu thiếu chỗ thì wrap 2 hàng (như mobile) thay vì cắt.
2. **Camera 4 phòng**:
   - Desktop 1440×900: cảnh **căn giữa ngang** (bbox tâm x sai lệch ≤3% width), chiếm **86–94% chiều rộng, ≥28% chiều cao**; thấy đủ 4 nhãn phòng + 9 nhân vật, không cắt.
   - Mobile 390×844: cảnh chiếm ≥90% rộng, **≥32% cao**, tâm 42–52% chiều cao.
   - 1280×720 và 1024×768: không cắt nhãn; ảnh `out/verify-v20b-1440.png`, `out/verify-v20b-390x844.png`, `out/verify-v20b-1280.png` (>80KB).
3. Không đổi roster.json, auth, telegram, dispatch; chỉ CSS/layout + camera fit.
4. Restart service nạp code: `launchctl kickstart -k gui/$(id -u)/com.sokinl.house`; verify `127.0.0.1:7787/login`=200, `/api/state`=200 version 3, `/api/telegram/status` polling=true.

## Acceptance (đo được)
- [ ] 4 width: mọi control header `right ≤ width-8`, `left ≥ 8` (in JSON rect trong báo cáo).
- [ ] Ảnh 1440 + mobile đạt ngưỡng cảnh ở trên; nhãn 4 phòng đọc được.
- [ ] Build + smoke 25/25 + telegram-selftest 8/8 pass; service restart 200; không file ngoài `sokinl-house/**`.

## Báo cáo
JSON schema: files, QC, số đo rect + % cảnh từng width, kết luận ảnh, rủi ro, next.
