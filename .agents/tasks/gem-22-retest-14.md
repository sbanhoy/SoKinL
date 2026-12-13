# Task: gem-22-retest-14 — Đo --only con-toi-noi-i-m-agree và kit-niche-explainer (PHIEU-GEM-22 SỬA 5)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R1
approved_by=gem
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-11T23:25+07:00
map_note=khong-doi: đo --only 2 kit vừa sửa theo SỬA 5 (con-toi-noi-i-m-agree và kit-niche-explainer), không chạy full sweep trong phiếu DSH
muc_tieu_cha=M-NEN
write_scope=work/2026-12-10-gem/**
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
Chạy kiểm tra `--only` cho 2 kit đã sửa CSS theo `SỬA 5`:
1. `node tools/kit-style-contrast.mjs --only con-toi-noi-i-m-agree --both-styles > work/2026-12-10-gem/contrast-22-v8-con-toi.log 2>&1`
2. `node tools/kit-style-contrast.mjs --only kit-niche-explainer --both-styles > work/2026-12-10-gem/contrast-22-v8-niche.log 2>&1`

Không chạy lượt đo toàn bộ trong phiếu DSH này. Không sửa code.

## Acceptance (đo được)
- [ ] `contrast-22-v8-con-toi.log`: 0 `STYLE-BROKEN`, 0 `UNMEASURED` ở cả `midnight-launch` và `mono-changelog`.
- [ ] `contrast-22-v8-niche.log`: 0 `STYLE-BROKEN`, 0 `UNMEASURED` ở cả `midnight-launch` và `mono-changelog`.

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
