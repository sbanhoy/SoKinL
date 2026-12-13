# Task: gem-22-retest-10 — Đo lại 2 kit cuối vừa vá (PHIEU-GEM-22)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R1
approved_by=gem
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-11T04:40+07:00
map_note=khong-doi: đo lại kit-kinetic-type (.kt-credit 24px bold) và sample-comic-hesman (bỏ rotate, i ✓, boom-word, #u-* mix 82%)
muc_tieu_cha=M-NEN
write_scope=work/2026-12-10-gem/**
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
Đo lại tuần tự 2 kit (4 cặp) với `node tools/kit-style-contrast.mjs --only <kit> --both-styles`, lưu log vào `work/2026-12-10-gem/contrast-22-v5/<kit>.log` và ghi bảng kết quả vào `RESULT.md`:
1. `node tools/kit-style-contrast.mjs --only kit-kinetic-type --both-styles`
2. `node tools/kit-style-contrast.mjs --only sample-comic-hesman --both-styles`

Không sửa code, chỉ đo và báo cáo verdict + selector + fg/bg + ratio nếu còn `STYLE-BROKEN` hoặc `ALREADY-BROKEN`.

## Acceptance (đo được)
- [ ] Đủ kết quả 2/2 kit (4 cặp) trong `RESULT.md`.

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
