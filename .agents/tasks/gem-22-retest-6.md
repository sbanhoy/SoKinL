# Task: gem-22-retest-6 — Đo lại 5 kit vừa vá + tech-brief (PHIEU-GEM-22)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=25
risk=R1
approved_by=gem
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T20:00+07:00
map_note=khong-doi: đo lại 6 kit sau khi vá blendToBase/rgb(), kinetic-type :root, option-compare --bad, hesman .cap-box
muc_tieu_cha=M-NEN
write_scope=work/2026-12-10-gem/**
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
Đo lại tuần tự 6 kit (12 cặp) với `node tools/kit-style-contrast.mjs --only <kit> --both-styles`, lưu log vào `work/2026-12-10-gem/contrast-22-v3/<kit>.log` và ghi bảng kết quả vào `RESULT.md`:
1. `node tools/kit-style-contrast.mjs --only con-toi-noi-i-m-agree --both-styles`
2. `node tools/kit-style-contrast.mjs --only explainer-ai-music-license-9x16 --both-styles`
3. `node tools/kit-style-contrast.mjs --only kit-kinetic-type --both-styles`
4. `node tools/kit-style-contrast.mjs --only option-compare-editors-9x16 --both-styles`
5. `node tools/kit-style-contrast.mjs --only sample-comic-hesman --both-styles`
6. `node tools/kit-style-contrast.mjs --only tech-brief-wifi7-9x16 --both-styles`

Không sửa code, chỉ đo và báo cáo verdict + selector + fg/bg + ratio nếu còn `STYLE-BROKEN`.

## Acceptance (đo được)
- [ ] Đủ kết quả 6/6 kit (12 cặp) trong `RESULT.md`.

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
