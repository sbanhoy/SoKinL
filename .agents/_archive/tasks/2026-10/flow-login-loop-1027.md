# Task: Fix flow.kimminso.com reload loop — HEAD /login (cùng lỗi editor)

<!-- meta
mode=accept-edits
effort=medium
timeout_min=15
risk=high
approved_by=luongthanhvanlong
approved_at=2026-10-27T08:43+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-ai-flow/app/access.mjs
write_scope=sokinl-ai-flow/app/server.mjs
write_scope=.agents/reports/flow-login-loop-1027.md
qc=cd sokinl-ai-flow && node --check app/access.mjs
qc=curl -sI http://127.0.0.1:4318/login | head -1 | grep -q 200
qc=curl -sI https://flow.kimminso.com/login | head -1 | grep -q 200
-->

## Vấn đề
`flow.kimminso.com` dính cùng lỗi reload loop như `editor.kimminso.com` đã sửa hôm nay: `curl -I https://flow.kimminso.com/login` trả `302 Location: /login` → tự redirect vô hạn với HEAD. Nguyên nhân trong `sokinl-ai-flow/app/access.mjs` (`makeAccessGate`): chỉ xử lý `GET /login`, `HEAD /login` rơi xuống nhánh cuối `302 /login`; cookie phiên thiếu `Secure` khi chạy sau HTTPS.

## Việc phải làm
1. Áp cùng bản fix đã dùng cho `sokinl-ai/app/access.mjs` (xem file đó để tham chiếu — đang là bản đúng):
   - Xử lý `HEAD /login` giống GET (200, content-type html, không body).
   - Guard chống self-redirect: không bao giờ `302 Location: /login` khi request đang là `/login`.
   - Cookie: `Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000` + `Secure` khi HTTPS (`x-forwarded-proto === 'https'` hoặc socket encrypted).
   - Không đổi passcode/token/UI.
2. Restart live: `bash sokinl-ai/go-live.sh` (restart cả 4317/4318 + tunnel named), chờ tunnel lên.
3. Verify (ghi bằng chứng):
   - `curl -sI http://127.0.0.1:4318/login` → 200; `curl -sI https://flow.kimminso.com/login` → 200 (không 302).
   - `curl -s -L --max-redirs 5 -o /dev/null -w "%{http_code} %{num_redirects}" https://flow.kimminso.com/` → final 200, redirects ≤ 1.
   - Sau restart: `editor.kimminso.com/login` vẫn 200 (không regress); local 4317 200.
4. Ghi `.agents/reports/flow-login-loop-1027.md`: nguyên nhân, file sửa, output verify, rủi ro.

## Acceptance
- [ ] `node --check app/access.mjs` pass; local 4318 + public flow `/login` HEAD = 200, không loop; editor không regress.
- [ ] Không sửa file ngoài write_scope; JSON result đúng schema.

## Ràng buộc
- `go-live.sh` restart cả editor — chấp nhận; verify lại editor sau restart.
- Không đụng `sokinl-ai/app/**` (đã sửa và verify xong).

## Báo cáo cần có
Nguyên nhân; file sửa; output verify; rủi ro; next.
