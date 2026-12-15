# Task: House V3 — UI demo vòng tròn sáng (4 phòng + CEO + trà nước + phòng họp)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=50
risk=normal
approved_by=lead
approved_at=2026-10-26T10:45+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/v3.html
write_scope=sokinl-house/src/v3-entry.jsx
write_scope=sokinl-house/src/v3.css
write_scope=sokinl-house/src/scene-v3/**
write_scope=sokinl-house/vite.config.js
write_scope=sokinl-house/scripts/shot-v3.mjs
write_scope=sokinl-house/dist/**
write_scope=.agents/reports/v3-demo-desktop.png
write_scope=.agents/reports/v3-demo-mobile.png
write_scope=.agents/reports/v3-demo-room.png
qc=cd sokinl-house && npm run build
qc=test -f sokinl-house/dist/v3.html
qc=grep -q "rollupOptions" sokinl-house/vite.config.js
qc=cd sokinl-house && node scripts/shot-v3.mjs
qc=test -s .agents/reports/v3-demo-desktop.png
qc=test -s .agents/reports/v3-demo-mobile.png
qc=test -s .agents/reports/v3-demo-room.png
-->

## Mục tiêu
Dựng **trang demo giao diện V3** của SOKINL HOUSE tại `v3.html` (mở qua `http://127.0.0.1:7787/v3.html`): sân hình tròn 4 phòng ban (Đỏ–Xanh dương–Vàng–Xanh lá) gộp quanh **phòng Giám đốc ở giữa**, **phòng trà nước bên trái**, **phòng họp bên phải**; giao diện sáng; nhân vật 3D giống người. Đây là bản demo để anh Long duyệt thiết kế trước khi thay giao diện chính. **Đọc kỹ `sokinl-house/DESIGN-V3.md` và `sokinl-house/roster.v3.json` trước khi code.**

## Input
- `sokinl-house/DESIGN-V3.md` — thiết kế chi tiết (bố cục, màu, nội thất, nhân vật, HUD, responsive).
- `sokinl-house/roster.v3.json` — dữ liệu tổ chức + toạ độ sector/bàn/avatar.
- Mã tham khảo: `sokinl-house/src/scene/*` (R3F), `scripts/capture-verify.mjs` (Playwright, Chrome path), `server/chat.mjs` (payload `/api/chat`).

## Việc phải làm
1. Vite multi-page: tạo `v3.html` + `src/v3-entry.jsx`; sửa `vite.config.js` thêm `build.rollupOptions.input={main:'index.html',v3:'v3.html'}`. Fix các chỗ khác nếu build multi-page yêu cầu. **v2 phải build y nguyên.**
2. Dựng cảnh theo DESIGN-V3 mục 1–4 trong `src/scene-v3/` (chia file như mục 6). Dùng dữ liệu roster.v3.json (import JSON).
3. Nhân vật người hoá theo DESIGN mục 4: da/tóc/mặt/kính/áo/quần/tay chân; 12 nhân sự + CEO; ngồi bàn hoặc đứng; animation nhẹ bằng ref.
4. HUD sáng + legend 4 phòng + panel phòng + drawer chat CEO + modal lịch sử + clock theo DESIGN mục 5. Nút legend có `data-dept="p1"…`, `data-testid="v3-hud"`.
5. `scripts/shot-v3.mjs`: login `http://127.0.0.1:7787/login` bằng mật khẩu trong `../.agents/state/web-password` (tham khảo `scripts/capture-verify.mjs`, playwright-core `/tmp/pw/node_modules/playwright-core/index.mjs`, Chrome `~/Library/Caches/ms-playwright/chromium-1223/...`), rồi chụp:
   - `.agents/reports/v3-demo-desktop.png` (1440×900, chờ canvas + `[data-testid="v3-hud"]`, đợi ~3.5s)
   - `.agents/reports/v3-demo-mobile.png` (390×844, isMobile)
   - `.agents/reports/v3-demo-room.png` (desktop, bấm `[data-dept="p1"]` rồi chờ panel)
   Ảnh phải > 80KB (nếu canvas trắng/WebGL lỗi → ghi rõ trong RESULT, không fake).
6. Build + chụp lại tới khi ảnh có cảnh thật (không phải nền trống).

## Acceptance (đo được)
- [ ] `npm run build` pass; `dist/v3.html` tồn tại; `dist/index.html` (v2) vẫn build được.
- [ ] 3 screenshot tồn tại, >80KB, mở được; cảnh có vòng tròn 4 màu + phòng giữa/sát trái/phải + nhân vật.
- [ ] Không sửa file v2 ngoài `vite.config.js`; không restart service; không ghi ngoài write_scope.

## Ràng buộc
- Tiếng Việt đúng dấu; label 3D dùng CanvasTexture.
- Không neon/tối; phải sáng, sạch như DESIGN (kem/trắng, nắng ấm).
- Không dùng `useFrame` của Remotion (R3F `useFrame` OK). Không setState trong useFrame.
- Mobile không tràn ngang; HUD đọc được.
- Ảnh chụp là bằng chứng duy nhất — nếu WebGL headless lỗi, thử `--use-gl=angle` / `--enable-unsafe-swiftshader` trước khi báo blocked.

## Báo cáo cần có
Tóm tắt; danh sách file; lệnh build + screenshot và kích thước từng ảnh; điều gì còn lệch DESIGN; rủi ro; gợi ý bước tiếp.
