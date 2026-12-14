# Task: SOKINL HOUSE V1.7 — Remote Access (auth + mobile + tunnel + service)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=high
approved_by=luongthanhvanlong
approved_at=2026-10-23T15:12+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/**
qc=cd sokinl-house && npm run build
qc=node --check sokinl-house/server/index.mjs
qc=node --check sokinl-house/server/auth.mjs
qc=bash sokinl-house/scripts/smoke.sh
qc=bash sokinl-house/scripts/auth-smoke.sh
-->

## Mục tiêu
Đưa SOKINL HOUSE lên **truy cập từ xa qua HTTPS có mật khẩu** để anh mở từ nhà: `https://house.kimminso.com` → login → chat với Giám đốc → giao việc Gemini thật. Backend vẫn chỉ `127.0.0.1:7787`, không mở port router. KHÔNG đụng tunnel/dịch vụ khác (`sokinl-ai`, editor/flow/studio.kimminso.com).

**Duyệt risk=high:** anh Long đã yêu cầu "về nhà mở web giao tiếp từ xa" — cho phép tạo tunnel + DNS `house.kimminso.com` + auth. Vẫn cấm: public không mật khẩu, đổi domain khác, restart/xoá tunnel `sokinl-ai`.

## Việc phải làm
1. **Auth** (`server/auth.mjs` + `server/index.mjs`):
   - Mật khẩu: env `SOKINL_PASSWORD`, nếu trống → sinh 10 ký tự trong `.agents/state/web-password` (0600, in 1 lần lúc tạo). Secret ký cookie `.agents/state/web-secret` (32 hex, 0600).
   - `GET /login` trang login brand (inline CSS, không asset ngoài); `POST /api/login` → so sánh constant-time, đúng thì set cookie `sokinl_sess` = HMAC-SHA256(payload {exp, uid}) HttpOnly/ SameSite=Lax / Secure khi `x-forwarded-proto=https` / Max-Age 30 ngày; sai → 401. `POST /api/logout` xoá cookie. Rate-limit 5 lần sai/5 phút/IP (in-memory, đủ).
   - **Middleware bảo vệ tất cả** route trừ `/login`, `/api/login`, favicon; chưa đăng nhập → API trả 401 JSON, trang → 302 `/login`. Security headers: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:`.
2. **Mobile responsive + tune thị giác** (CSS + camera):
   - ≤768px: HUD gọn 1 dòng cuộn, chatbox thành bottom-sheet (max 92vw / 72vh, scroll), font ≥14px, touch orbit/zoom (OrbitControls touches), camera fit theo aspect; kiểm tra 390×844 và 844×390 không cắt nút Gửi/Duyệt.
   - **Tune khung nhìn (V1.1 hơi xa)**: 1440×900 mặc định cảnh chiếm **78–90% chiều rộng, 60–80% chiều cao** (margin ~10–14%); nhãn phòng cao 0.34–0.42 unit, nameplate 0.18–0.22 unit sao cho đọc được ở ảnh 1440 (font ≥14px); không cắt nhãn phòng nào; nhân vật cao 1.7 rõ đầu/thân/tay/chân.
   - **Sáng hơn**: ambient 0.75–0.9, point light mỗi phòng mạnh hơn, tường/sàn sáng hơn (#1B2338), thêm dải LED viền phòng; không còn vùng đen thuần lớn trong phòng; kính Giám đốc opacity 0.10–0.14 thấy rõ nhân vật.
   - Ảnh kiểm tra: `out/verify-remote-1440.png`, `out/verify-mobile-390x844.png`, `out/verify-mobile-844x390.png` (sau đăng nhập).
3. **Dịch vụ bền** (`scripts/install-service.sh`, `scripts/uninstall-service.sh`): LaunchAgent `com.sokinl.house` → `npm start` trong `sokinl-house`, env PORT=7787 HOST=127.0.0.1, `KeepAlive=true`, `RunAtLoad=true`, log `sokinl-house/data/server.log`; idempotent; nếu đang có process `node server/index.mjs` của app thì dừng trước khi load; kiểm tra `launchctl print gui/$UID/com.sokinl.house` + `curl 127.0.0.1:7787/login` = 200.
4. **Tunnel riêng** (`scripts/remote-up.sh`, `scripts/remote-down.sh`):
   - Dùng `cloudflared` có sẵn + `~/.cloudflared/cert.pem`. Nếu tunnel `sokinl-house` chưa có → `cloudflared tunnel create sokinl-house`; ghi `~/.cloudflared/house.yml` ingress `house.kimminso.com → http://127.0.0.1:7787`, catch-all 404; `cloudflared tunnel ingress validate`; `cloudflared tunnel route dns sokinl-house house.kimminso.com`.
   - LaunchAgent `com.sokinl.house-tunnel` chạy `cloudflared tunnel run --config ~/.cloudflared/house.yml sokinl-house`, KeepAlive.
   - Chờ tối đa 120s rồi curl `https://house.kimminso.com/login` phải 200 và chứa form login; `https://house.kimminso.com/api/state` không cookie phải 401. In URL + mật khẩu (đường dẫn file) cuối script.
   - `remote-down.sh`: unload tunnel + service (không xoá DNS/tunnel), dừng an toàn.
5. **`scripts/auth-smoke.sh`** (tự chạy server PORT=7791 với `SOKINL_PASSWORD=test-...`): chưa login `/api/state` → 401; login sai → 401; login đúng → cookie → `/api/state` 200 + `version:"2"`; logout → 401 lại; header bảo mật có mặt; 5 lần sai → 423/429; pass hết mới exit 0.
6. **README-V1.7.md**: URL, cách lấy/đổi mật khẩu, bật/tắt remote, giới hạn (1 người dùng, rate-limit, Mac phải bật & có mạng; nếu Mac ngủ/tắt thì không truy cập được), cảnh báo không chia sẻ URL+mật khẩu, cách gỡ hoàn toàn.

## Acceptance (đo được)
- [ ] Build pass; `node --check` 2 file server; `auth-smoke.sh` và `smoke.sh` exit 0.
- [ ] `install-service.sh` đã chạy: LaunchAgent loaded, `curl 127.0.0.1:7787/login` = 200; server tự sống lại sau khi `kill` (kiểm tra bằng script, chờ ≤15s).
- [ ] `remote-up.sh` đã chạy: `https://house.kimminso.com/login` = 200, `/api/state` không cookie = 401; tunnel `sokinl-ai` + config cũ không bị sửa/restart.
- [ ] Mobile: chụp screenshot 390×844 và 844×390 (Playwright dùng `/tmp/pw/node_modules/playwright-core` + chromium cache; ghi ra `sokinl-house/out/verify-mobile-*.png`).
- [ ] Không file ngoài `sokinl-house/**` (trừ `~/Library/LaunchAgents/com.sokinl.*.plist`, `~/.cloudflared/house.yml`, `.agents/state/web-*` — được phép).

## Báo cáo
JSON đúng schema: files ghi, QC, URL + trạng thái live, bằng chứng curl, ảnh mobile, rủi ro, next.
