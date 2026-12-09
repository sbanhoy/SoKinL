# Task: Fixture thường — chứng minh nhánh chạy được (dry-run)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=10
risk=normal
approved_by=fixture (không phải task thật)
approved_at=2026-11-13T07:00+07:00
resource=normal
depends_on=
subagents=no
write_scope=tmp/ci/**
qc=test -d .agents
-->

## Mục tiêu

Task mẫu bậc R1 cho `tools/night/night-run.sh --dry-run`. Không được chạy thật.

## Việc phải làm

1. Không làm gì. Đây là fixture để `--dry-run` in kế hoạch.

## Acceptance

- [ ] `night-run.sh --dry-run --queue tools/night/fixtures/queue` in dòng "SẼ CHẠY" cho task này.
