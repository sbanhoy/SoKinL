# Task: Fix mất thanh nhập chat trên mobile — house.kimminso.com (V3.3)

<!-- meta
mode=accept-edits
effort=medium
model=gpt-oss-120b-medium
timeout_min=45
risk=high
approved_by=anh
approved_at=2026-10-28T23:10+07:00
model_swap=2026-10-29T11:05+07 — Gemini weekly quota 0% (reset 30/10 13:08 VN); anh Long ra lệnh "làm luôn không cần đợi" → chạy GPT-OSS 120B medium (free quota, 0đ)
resource=normal
subagents=no
write_scope=sokinl-house/src/**
write_scope=sokinl-house/v3.html
write_scope=sokinl-house/scripts/qc-mobile-chat.mjs
qc=cd sokinl-house && npm run build
qc=cd sokinl-house && node scripts/qc-mobile-chat.mjs
qc=grep -q "100dvh" sokinl-house/src/v3.css
qc=grep -q "safe-area-inset-bottom" sokinl-house/src/v3.css
qc=curl -s -m 5 -o /dev/null -w '%{http_code}' http://127.0.0.1:7787/login | grep -qx 200
-->

## Hiện tượng (anh Long báo + screenshot)

Trên điện thoại mở `https://house.kimminso.com`, khung chat CEO AI **không có thanh nhập** (📎 + ô nhập + nút Gửi) ở đáy; nội dung chat kết thúc sát đáy rồi tới thanh công cụ trình duyệt. Không thể gửi tin.

Bằng chứng: `sokinl-house/data/inbox/telegram/20261028/1793203502557-photo-AQADsxdrG_9QEFd-.jpg` (588×1280).
Đo bằng Playwright headless tại 390×844 (không có thanh trình duyệt): drawer 0–844, `.v3-chat-input-bar` 777–844 → trên máy thật vùng nhìn thấy chỉ ~744px nên thanh nhập bị che.

## Nguyên nhân

- `sokinl-house/src/v3-entry.jsx` đặt container `height: 100vh`; iOS/Android Safari/Chrome tính `100vh` gồm cả thanh địa chỉ → đáy drawer (chứa thanh nhập) nằm ngoài vùng nhìn thấy.
- `.v3-chat-drawer-backdrop` là `position: absolute; height: 100%` theo container đó, không theo viewport thật.
- `.v3-chat-input-bar` không có `flex-shrink: 0`, không có `env(safe-area-inset-bottom)`.
- `v3.html` viewport thiếu `viewport-fit=cover`.

## Việc phải làm

1. `v3-entry.jsx`: đổi container sang class/CSS dùng `height: 100dvh` (fallback `100vh` cho trình duyệt cũ), bỏ inline 100vh.
2. `v3.css`:
   - `.v3-chat-drawer-backdrop`: `position: fixed; inset: 0; height: 100dvh;`
   - `.v3-chat-drawer`: `height: 100%; max-height: 100dvh; overflow: hidden;`
   - `.v3-chat-messages`: thêm `min-height: 0;`
   - `.v3-chat-input-bar`: `flex-shrink: 0; padding-bottom: calc(14px + env(safe-area-inset-bottom));`
   - mobile (≤768px): input font-size 16px (tránh iOS zoom), thanh nhập luôn hiện.
3. (P1, nếu kịp) iOS keyboard: lắng nghe `visualViewport.resize` trong `CheoChatV3.jsx`, set `--vvh` để drawer không bị keyboard che; nếu không làm được thì ghi rõ trong RESULT.
4. `v3.html`: viewport thêm `viewport-fit=cover`.
5. Viết `sokinl-house/scripts/qc-mobile-chat.mjs`: mở `dist/v3.html` qua static server tạm (python3 http.server cổng 5199) bằng Playwright + Chrome hệ thống, viewport 390×844 và 360×640, click `.v3-fab-chat`, assert `.v3-chat-input-bar` và `.v3-chat-input` visible + `bottom <= innerHeight`, in `PASS ...` exit 0 / `FAIL ...` exit 1. Dùng `createRequire` trỏ `/Users/luongthanhvanlong/.npm/_npx/5e2e484947874241/node_modules/` (playwright đã có sẵn, KHÔNG cài thêm, KHÔNG tải browser; dùng `channel: 'chrome'`).
6. `cd sokinl-house && npm run build`, rồi `launchctl kickstart -k gui/$(id -u)/com.sokinl.house`; kiểm tra `http://127.0.0.1:7787/login` = 200.

## Ghi chú môi trường (lead, 2026-10-29T11:05+07)
- Playwright có sẵn: `/Users/luongthanhvanlong/.npm/_npx/5e2e484947874241/node_modules/`; Chrome: `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`. KHÔNG cài/tải thêm browser.
- House server cổng 7787 ĐANG chạy (`/login` = 200). Vẫn build lại; `launchctl kickstart` lỗi thì ghi vào RESULT, KHÔNG sửa `sokinl-house/server/**`, KHÔNG đụng tunnel.
- Việc chính: `src/v3-entry.jsx` + `src/v3.css` + `v3.html` + tạo `scripts/qc-mobile-chat.mjs`. P1 (`visualViewport` trong `CheoChatV3.jsx`) chỉ làm nếu còn thời gian.

## Acceptance

- [ ] Ở 390×844 và 360×640: `.v3-chat-input` nhìn thấy, đáy thanh nhập ≤ chiều cao viewport.
- [ ] CSS có `100dvh` + `env(safe-area-inset-bottom)`; build PASS; house server 200 sau restart.
- [ ] Không sửa `sokinl-house/server/**`, không đọc/in token, không đụng tunnel/cloudflared.
- [ ] RESULT ghi rõ file đã sửa + output qc + phần P1 nào chưa làm.
