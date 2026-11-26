# Task: Fixture risk=R3 — chứng minh R3 kiểu mới cũng bị chặn (dry-run)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=5
risk=R3
approved_by=fixture (không phải task thật)
approved_at=2026-11-13T07:00+07:00
resource=normal
depends_on=
subagents=no
write_scope=tmp/ci/**
qc=test -d .agents
-->

## Mục tiêu

Task mẫu bậc R3 cho `tools/night/night-run.sh --dry-run`: phải bị chặn, chuyển `.blocked/`, chờ anh Long duyệt.

## Việc phải làm

1. Không làm gì. Đây là fixture để `--dry-run` in dòng "CHẶN".

## Acceptance

- [ ] `night-run.sh --dry-run --queue tools/night/fixtures/queue` in dòng "CHẶN: chuyển .../.blocked/" cho task này.
- [ ] Dry-run không chuyển file, không gọi LLM.
