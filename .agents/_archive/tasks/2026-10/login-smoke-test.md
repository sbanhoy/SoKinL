# Task: Login smoke test — chứng minh pool không bắt đăng nhập lại

<!-- meta
mode=accept-edits
effort=low
model=gemini-3.8-flash-low
timeout_min=8
risk=normal
approved_by=lead
approved_at=2026-10-26T11:52+07:00
resource=normal
depends_on=
subagents=no
write_scope=.agents/reports/login-smoke.md
qc=test -f .agents/reports/login-smoke.md
qc=grep -q "LOGIN-SMOKE OK" .agents/reports/login-smoke.md
-->

## Việc phải làm
1. Tạo file `.agents/reports/login-smoke.md`, nội dung đúng 3 dòng: tiêu đề `# LOGIN-SMOKE OK`, dòng `time=…`, dòng `account-check=verified`. Không làm gì khác.

## Acceptance
- [ ] `.agents/reports/login-smoke.md` tồn tại và chứa `LOGIN-SMOKE OK`.
