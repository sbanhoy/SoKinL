# Task: gem-22-retest-12 — Đo lại con-toi-noi-i-m-agree 2 lần + đo toàn bộ (PHIEU-GEM-22 SỬA 4)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=180
risk=R1
approved_by=gem
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-11T14:43+07:00
map_note=khong-doi: đo lại con-toi-noi-i-m-agree 2 lần rồi đo toàn bộ --both-styles --jobs 3 và qc-runner-1000 --signoff
muc_tieu_cha=M-NEN
write_scope=work/2026-12-10-gem/**
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
Chạy tuần tự theo đúng `SỬA 4`:
1. `node tools/kit-style-contrast.mjs --only con-toi-noi-i-m-agree --both-styles > work/2026-12-10-gem/contrast-22-v7-lan1.log 2>&1`
2. `node tools/kit-style-contrast.mjs --only con-toi-noi-i-m-agree --both-styles > work/2026-12-10-gem/contrast-22-v7-lan2.log 2>&1`
3. Nếu cả 2 lần đều 0 `STYLE-BROKEN`, chạy đo toàn bộ:
   `node tools/kit-style-contrast.mjs --both-styles --jobs 3 > work/2026-12-10-gem/contrast-22-full2.log 2>&1`
   `cd sokinl-ai && node app/tools/qc-runner-1000.mjs --signoff > ../work/2026-12-10-gem/qc1000-22-full2.log 2>&1`

Ghi bảng kết quả và `summary` mới vào `RESULT.md`. Không sửa code.

## Acceptance (đo được)
- [ ] Đủ kết quả 2 lần `--only con-toi-noi-i-m-agree --both-styles` + lượt đo toàn bộ trong `RESULT.md`.
- [ ] `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` có `summary.styleBroken = 0`.

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
