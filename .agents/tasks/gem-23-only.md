# Task: gem-23-only — Đo --only kit-niche-explainer và con-toi-noi-i-m-agree (PHIEU-GEM-23)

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
approved_at=2026-12-12T20:05+07:00
map_note=khong-doi: đo --only 2 kit đã sửa theo PHIEU-GEM-23 để kiểm tra không lùi, không chạy full sweep trong phiếu DSH
muc_tieu_cha=M-NEN
write_scope=work/2026-12-12-gem/**
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
Chạy kiểm tra `--only` cho 2 kit đã sửa theo `PHIEU-GEM-23`:
1. `node tools/kit-style-contrast.mjs --only kit-niche-explainer --both-styles > work/2026-12-12-gem/contrast-23-niche.log 2>&1`
2. `node tools/kit-style-contrast.mjs --only con-toi-noi-i-m-agree --both-styles > work/2026-12-12-gem/contrast-23-con-toi.log 2>&1`

Không chạy lượt đo toàn bộ trong phiếu DSH này. Không sửa code.

## Acceptance (đo được)
- [ ] `contrast-23-niche.log`: 0 `STYLE-BROKEN`, 0 `UNMEASURED` ở cả `midnight-launch` và `mono-changelog`.
- [ ] `contrast-23-con-toi.log`: 0 `STYLE-BROKEN`, 0 `UNMEASURED` ở cả `midnight-launch` và `mono-changelog`.

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
