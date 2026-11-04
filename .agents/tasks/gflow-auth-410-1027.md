# Task: Sửa lỗi gflow auth 410 — nâng cấp CLI + renew Flow session

<!-- meta
mode=accept-edits
model=gemini-3.8-flash-high
effort=high
timeout_min=30
risk=normal
approved_by=lead
approved_at=2026-10-27T12:00+07:00
resource=normal
subagents=no
depends_on=
write_scope=.agents/state/gflow-auth-*
write_scope=.agents/tasks/gflow-auth-*
qc=bash -c 'export PATH="$HOME/.local/bin:$PATH"; gflow --version 2>&1 | grep -q "0\.90"'
qc=test -f .agents/state/gflow-auth-diag.md
qc=grep -qE "flow_domain|status_code|410|renew" .agents/state/gflow-auth-diag.md
-->

## Hiện trạng (DSH đã đo lúc 11:58)
- `gflow` CLI: **0.86.0** (đã cũ); PyPI mới nhất **0.90.0**.
- Anh Long đã bấm login + đăng nhập Google 11:53–11:56: `gflow auth list` → profile `default`, account `longkin93@gmail.com`, Session **present**, last used 04:56 UTC. → **Login có lưu session**, nhưng:
- `gflow auth status` **EXIT=1**, log: `cookie_decryption_failed_falling_back_to_playwright`, `playwright_cookie_read all_cookies=53 flow_domain=0 flow_path_root=0`, `auth_flow_session_unexpected_response status_code=410` → app flow coi là chưa login (`needsLogin: true`, reason `expired`).
- Không còn tiến trình login/Chrome gflow nào đang chạy.

## Việc phải làm
1. **Nâng cấp**: `uv tool install gflow-cli==0.90.0` (hoặc `uv tool upgrade gflow-cli`); xác nhận `gflow --version` = 0.90.x. Nếu lỗi mạng/upgrade hỏng → rollback `uv tool install gflow-cli==0.86.0` và ghi rõ.
2. **Renew headless**: `gflow auth renew` (timeout ≤120s) → rồi `gflow auth status`, lưu output JSON lines.
   - Nếu exit 0 và `flow_domain` > 0 / message "Flow session OK" → THÀNH CÔNG, dừng.
   - Nếu vẫn 410/exit≠0: chạy lại `gflow auth status` (ghi status_code + flow_domain), thử `gflow auth workdir`/`gflow auth list --json` nếu CLI hỗ trợ; đọc changelog 0.90 (`curl -s https://pypi.org/pypi/gflow-cli/json | head -c 2000`) tìm thay đổi auth.
3. Viết `.agents/state/gflow-auth-diag.md` ≤25 dòng: version trước/sau, lệnh đã chạy, exit code, status_code, flow cookies, kết luận đúng 1 trong 4 — (a) đã fix, (b) **cần anh Long login lại 1 lần** (ghi chính xác lệnh + account), (c) account không có Flow/Veo credits, (d) lỗi khác kèm bằng chứng.
4. Không đụng `sokinl-ai-flow/**` (app để task khác); không in token/cookie ra output; **không chạy `gflow auth logout`**.

## Acceptance
- 3 qc PASS; RESULT ≤30 dòng: số version mới, exit code `gflow auth status`, kết luận (a/b/c/d), bước tiếp theo cho anh Long.
