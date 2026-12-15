# Task: gem-22-retest-11 — Đo lại 3 kit mới STYLE-BROKEN + 4 kit chống lùi (PHIEU-GEM-22 SỬA 3)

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
approved_at=2026-12-11T09:25+07:00
map_note=khong-doi: đo lại kit-science-paper, kit-learning-path, kit-cinematic-explain + 4 kit chống lùi sau khi vá CSS tại kit
muc_tieu_cha=M-NEN
write_scope=work/2026-12-10-gem/**
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
Đo lại tuần tự 7 kit (14 cặp) với `node tools/kit-style-contrast.mjs --only <kit> --both-styles`, lưu log vào `work/2026-12-10-gem/contrast-22-v6/<kit>.log` và ghi bảng kết quả vào `RESULT.md`:
1. `node tools/kit-style-contrast.mjs --only kit-science-paper --both-styles`
2. `node tools/kit-style-contrast.mjs --only kit-learning-path --both-styles`
3. `node tools/kit-style-contrast.mjs --only kit-cinematic-explain --both-styles`
4. `node tools/kit-style-contrast.mjs --only con-toi-noi-i-m-agree --both-styles`
5. `node tools/kit-style-contrast.mjs --only tech-brief-wifi7-9x16 --both-styles`
6. `node tools/kit-style-contrast.mjs --only kit-kinetic-type --both-styles`
7. `node tools/kit-style-contrast.mjs --only sample-comic-hesman --both-styles`

Không sửa code, chỉ đo và báo cáo verdict + selector + fg/bg + ratio nếu còn `STYLE-BROKEN` hoặc `ALREADY-BROKEN`.

## Acceptance (đo được)
- [ ] Đủ kết quả 7/7 kit (14 cặp) trong `RESULT.md`.

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
