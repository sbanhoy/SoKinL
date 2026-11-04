# Task: Sửa CSP + crash HudV3 — house.kimminso.com hiển thị lại UI V3.3

<!-- meta
mode=accept-edits
effort=high
timeout_min=40
risk=high
approved_by=luongthanhvanlong
approved_at=2026-10-27T08:40+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/src/scene-v3/HudV3.jsx
write_scope=sokinl-house/server/auth.mjs
write_scope=sokinl-house/server/index.mjs
write_scope=sokinl-house/dist/**
write_scope=sokinl-house/scripts/verify-house-ui-1027.mjs
write_scope=.agents/reports/house-ui-csp-hudv3-1027.md
qc=cd sokinl-house && node --check server/auth.mjs
qc=cd sokinl-house && node --check server/index.mjs
qc=cd sokinl-house && npm run build
qc=cd sokinl-house && grep -q "nonce-" server/auth.mjs
qc=curl -s -D- -o /dev/null http://127.0.0.1:7787/login | grep -qi "script-src"
-->

## Vấn đề (anh Long báo tối 26/10)
Mở https://house.kimminso.com (sau đăng nhập) chỉ thấy nền vàng kem, không có UI. RCA cũ (2 run đã done nhưng CHƯA apply) chỉ rõ 2 nguyên nhân:
1. `server/auth.mjs` → `setSecurityHeaders()` đặt CSP thiếu `script-src`, nên `default-src 'self'` chặn inline script `window.__SOKINL_TOKEN__` do `server/index.mjs` (~dòng 193 và 220) chèn vào HTML. React app không boot.
2. `src/scene-v3/HudV3.jsx` (~dòng 260) gán `live.logs[0]` (object) hoặc `live.current_task` (object) vào `person.task`, rồi (~dòng 499) render `{person.task}` → React error #31 "Objects are not valid as a React child" → crash toàn bộ `#root`, chỉ còn background.

## Việc phải làm
1. Sửa CSP đúng cách, KHÔNG dùng `unsafe-inline`: mỗi response sinh nonce (`crypto.randomBytes(16).toString('base64')`); `setSecurityHeaders(res, nonce)` thêm `script-src 'self' 'nonce-<nonce>'`; khi render HTML có inline script thì chèn `nonce="<nonce>"`; các call site trong `index.mjs` truyền nonce xuống. Giữ nguyên các directive cũ (`default-src`, `style-src`, `img-src`).
2. Fix HudV3: thêm helper `toTaskText(v)` trả string (string → giữ; object → `description || title || message || text || label || ''`; fallback `p.task`). Dùng cho `current_task` và `logs[0]`, render chỉ string. Không đổi layout/design.
3. Build lại: `cd sokinl-house && npm run build` (dist mới). Kiểm tra HTML mà server trả về tham chiếu bundle `dist/assets/main-*.js` mới.
4. Restart: `launchctl kickstart -k gui/$(id -u)/com.sokinl.house`; chờ 2s.
5. Verify (ghi bằng chứng vào report):
   - `curl -s -D- -o /dev/null http://127.0.0.1:7787/login | grep -i content-security-policy` → có `script-src 'self' 'nonce-`.
   - Login bằng mật khẩu trong `.agents/state/web-password` (KHÔNG in mật khẩu ra log), tạo cookie, GET `http://127.0.0.1:7787/v3.html` → 200; HTML chứa `nonce=` và trỏ `/assets/main-*.js` tồn tại thật trong `dist/assets/`.
   - `ls -l sokinl-house/dist/assets/main-*.js` (mtime mới).
   - `grep -n "toTaskText" sokinl-house/src/scene-v3/HudV3.jsx` ≥ 2 chỗ.
   - server.log có dòng khởi động mới, không có lỗi 500.
   - Viết `sokinl-house/scripts/verify-house-ui-1027.mjs` (không cần browser): đọc HTML sau login, assert có nonce + bundle tồn tại; in PASS/FAIL.
6. Ghi `.agents/reports/house-ui-csp-hudv3-1027.md`: nguyên nhân, file sửa, output verify, rủi ro/rollback.

## Acceptance
- [ ] `npm run build` exit 0; `node --check` pass; CSP có `script-src` nonce; HTML v3 sau login chứa nonce + bundle mới.
- [ ] HudV3 không còn render object (có `toTaskText`, render string).
- [ ] `/login` = 200 sau restart; service running; không sửa file ngoài write_scope; JSON result đúng schema.

## Ràng buộc
- Public site đang chạy — restart nhanh, KeepAlive lo; không đổi mật khẩu/token/route auth.
- Không sửa `sokinl-house/server/chat.mjs`, `telegram.mjs`, `local-llm.mjs` (task khác đang sở hữu).
- Không dùng `unsafe-inline` cho script; không cài thêm dependency nếu không cần.

## Báo cáo cần có
Nguyên nhân; file sửa (kèm dòng); output verify; rủi ro; việc tiếp theo.
