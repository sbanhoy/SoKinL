# Task: gem-22-test-only — Đo --only 8 kit còn STYLE-BROKEN sau sửa 2 style (PHIEU-GEM-22)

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
approved_at=2026-12-10T18:50+07:00
map_note=khong-doi: đo lại 8 kit từng STYLE-BROKEN sau khi sửa accent của midnight-launch & mono-changelog
muc_tieu_cha=M-NEN
write_scope=work/2026-12-10-gem/**
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
Đo nhanh `--only <kit> --both-styles` cho 8 kit còn `STYLE-BROKEN` sau lượt 2 của GEM-21, ngay sau khi Gem đã sửa `accent` trong `sokinl-ai/app/tools/framejam-catalog-bundle.json` (`midnight-launch`: `#e03e1f`, `mono-changelog`: `#0a0a0a`).

## Việc phải làm
Chạy tuần tự (KHÔNG chạy song song) cho 8 kit sau và ghi toàn bộ kết quả (verdict, worst, textViolations/introduced) vào `RESULT.md`:
1. `node tools/kit-style-contrast.mjs --only kit-beat-motion --both-styles`
2. `node tools/kit-style-contrast.mjs --only con-toi-noi-i-m-agree --both-styles`
3. `node tools/kit-style-contrast.mjs --only demo-farm-market-v2-chanh-mat-ong --both-styles`
4. `node tools/kit-style-contrast.mjs --only explainer-ai-music-license-9x16 --both-styles`
5. `node tools/kit-style-contrast.mjs --only kit-kinetic-type --both-styles`
6. `node tools/kit-style-contrast.mjs --only tech-brief-wifi7-9x16 --both-styles`
7. `node tools/kit-style-contrast.mjs --only option-compare-editors-9x16 --both-styles`
8. `node tools/kit-style-contrast.mjs --only sample-comic-hesman --both-styles`

Không sửa code, chỉ đo và báo cáo chính xác verdict + selector + fg/bg + ratio của từng cặp.

## Acceptance (đo được)
- [ ] Đủ kết quả 8/8 kit (16 cặp) trong `RESULT.md`.

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
