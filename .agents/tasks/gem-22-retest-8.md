# Task: gem-22-retest-8 — Đo lại 8 kit STYLE-BROKEN sau bản vá (PHIEU-GEM-22)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=gem
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T19:18+07:00
map_note=khong-doi: đo lại 8 kit sau sửa mono-changelog accent #737373 và 6 kit CSS
muc_tieu_cha=M-NEN
write_scope=work/2026-12-10-gem/**
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
Đo lại tuần tự 8 kit (16 cặp) với `node tools/kit-style-contrast.mjs --only <kit> --both-styles` sau khi đã cập nhật `mono-changelog.palette.accent = "#737373"` và sửa 6 kit (`con-toi-noi-i-m-agree`, `explainer-ai-music-license-9x16`, `demo-farm-market-v2-chanh-mat-ong`, `kit-kinetic-type`, `option-compare-editors-9x16`, `sample-comic-hesman`).

## Việc phải làm
Chạy tuần tự (KHÔNG chạy song song), lưu log vào `work/2026-12-10-gem/contrast-22-v2/<kit>.log` và ghi bảng kết quả vào `RESULT.md`:
1. `node tools/kit-style-contrast.mjs --only kit-beat-motion --both-styles`
2. `node tools/kit-style-contrast.mjs --only con-toi-noi-i-m-agree --both-styles`
3. `node tools/kit-style-contrast.mjs --only demo-farm-market-v2-chanh-mat-ong --both-styles`
4. `node tools/kit-style-contrast.mjs --only explainer-ai-music-license-9x16 --both-styles`
5. `node tools/kit-style-contrast.mjs --only kit-kinetic-type --both-styles`
6. `node tools/kit-style-contrast.mjs --only tech-brief-wifi7-9x16 --both-styles`
7. `node tools/kit-style-contrast.mjs --only option-compare-editors-9x16 --both-styles`
8. `node tools/kit-style-contrast.mjs --only sample-comic-hesman --both-styles`

Không sửa code, chỉ đo và báo cáo chính xác verdict + selector + fg/bg + ratio của từng cặp còn `STYLE-BROKEN` (nếu có).

## Acceptance (đo được)
- [ ] Đủ kết quả 8/8 kit (16 cặp) trong `RESULT.md`.

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
