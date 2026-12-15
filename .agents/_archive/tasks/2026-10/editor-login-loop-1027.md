# Task: Fix editor.kimminso.com reload loop — HEAD /login + cookie Secure

<!-- meta
mode=accept-edits
effort=medium
timeout_min=20
risk=high
approved_by=luongthanhvanlong
approved_at=2026-10-27T08:40+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-ai/app/access.mjs
write_scope=sokinl-ai/app/server.mjs
write_scope=.agents/reports/editor-login-loop-1027.md
qc=cd sokinl-ai && node --check app/access.mjs
qc=curl -sI http://127.0.0.1:4317/login | head -1 | grep -q 200
qc=curl -s -L --max-redirs 5 -o /dev/null -w "%{http_code}" https://editor.kimminso.com/login | grep -q 200
-->

## Vấn đề (anh Long báo tối 26/10)
"Web load lại trang liên tục". Đã verify: `curl -I https://editor.kimminso.com/login` trả `302 Location: /login` → tự redirect về chính nó (loop HEAD). Nguyên nhân trong `sokinl-ai/app/access.mjs` (makeAccessGate): chỉ xử lý `GET /login`, còn `HEAD /login` rơi xuống nhánh cuối `302 Location: /login` → loop khi browser/prefetch gửi HEAD. Cookie phiên cũng thiếu cờ `Secure` khi chạy sau HTTPS (Cloudflare), Safari có thể từ chối lưu → tái loop.

## Việc phải làm
1. Trong `sokinl-ai/app/access.mjs`: xử lý `req.method === 'HEAD'` giống GET `/login` (writeHead 200, content-type html, `res.end()` không body). Đảm bảo không có nhánh nào redirect về chính `/login` khi request đang là `/login` (guard chống self-redirect).
2. Cookie đăng nhập: giữ `HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`, thêm `Secure` khi request qua HTTPS (`req.headers['x-forwarded-proto'] === 'https'` hoặc `req.socket.encrypted`). Không đổi passcode, không đổi UI, không đổi route khác.
3. Restart live theo cách chuẩn: `bash sokinl-ai/go-live.sh` (restart 4317 + 4318 + tunnel named), chờ tunnel lên.
4. Verify + ghi bằng chứng:
   - `curl -sI http://127.0.0.1:4317/login` → 200.
   - `curl -sI https://editor.kimminso.com/login` → 200 (không 302).
   - `curl -s -L --max-redirs 5 -o /dev/null -w "%{http_code} %{num_redirects}" https://editor.kimminso.com/login` → `200 0`.
   - `curl -s -L --max-redirs 5 -o /dev/null -w "%{http_code} %{num_redirects}" https://editor.kimminso.com/` → final 200, num_redirects ≤ 1.
   - Login: POST `/login` với `token=$(cat sokinl-ai/.access-token)` (KHÔNG in token) → 302 `/`; header `Set-Cookie` có `Secure` khi đi qua HTTPS.
   - `curl -sI https://flow.kimminso.com/login` → 200 (nếu dùng cùng module).
5. Ghi `.agents/reports/editor-login-loop-1027.md`: nguyên nhân, file/dòng sửa, output verify, rủi ro.

## Acceptance
- [ ] `node --check app/access.mjs` pass; local + public `/login` HEAD = 200, không loop; root chỉ redirect 1 hop tới /login.
- [ ] Cookie có Secure qua HTTPS; không lộ token ra log/task.
- [ ] Không sửa file ngoài write_scope; JSON result đúng schema.

## Ràng buộc
- Public site đang chạy; `go-live.sh` sẽ pkill+restart tunnel named — chấp nhận được, nhưng phải verify URL cố định còn sống.
- Không đụng `sokinl-ai/app/kits.mjs`, `router.mjs`, projects, web UI.

## Báo cáo cần có
Nguyên nhân; file sửa; output verify (5 mục trên); rủi ro; next.
