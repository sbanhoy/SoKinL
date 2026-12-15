# Task: gem-22-retest-9 — Đo lại 4 kit vừa vá (PHIEU-GEM-22)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=gem
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T21:35+07:00
map_note=khong-doi: đo lại 4 kit sau khi vá title-box, kt-credit/kt-quote-mark, hesman kick/hl/tag/cover-title, tech-brief tb-pill/dim
muc_tieu_cha=M-NEN
write_scope=work/2026-12-10-gem/**
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
Đo lại tuần tự 4 kit (8 cặp) với `node tools/kit-style-contrast.mjs --only <kit> --both-styles`, lưu log vào `work/2026-12-10-gem/contrast-22-v4/<kit>.log` và ghi bảng kết quả vào `RESULT.md`:
1. `node tools/kit-style-contrast.mjs --only con-toi-noi-i-m-agree --both-styles`
2. `node tools/kit-style-contrast.mjs --only kit-kinetic-type --both-styles`
3. `node tools/kit-style-contrast.mjs --only sample-comic-hesman --both-styles`
4. `node tools/kit-style-contrast.mjs --only tech-brief-wifi7-9x16 --both-styles`

Không sửa code, chỉ đo và báo cáo verdict + selector + fg/bg + ratio nếu còn `STYLE-BROKEN` hoặc `UNMEASURED`.

## Acceptance (đo được)
- [ ] Đủ kết quả 4/4 kit (8 cặp) trong `RESULT.md`.

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
