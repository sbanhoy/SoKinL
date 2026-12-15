# Task: gem-25-dsh — Chạy kiểm tra HTTP/Chrome/SRE ngoài sandbox cho PHIEU-GEM-25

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
approved_at=2026-12-12T23:00+07:00
map_note=khong-doi: chạy kiểm tra lại nhóm B, contrast 3 kit vừa sửa, pixels --all và sre-daemon --once ngoài sandbox cho PHIEU-GEM-25
muc_tieu_cha=M-NEN
write_scope=work/2026-12-12-gem/**,sokinl-ai/docs/KIT-STYLE-PIXELS.json
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
Chạy lần lượt các lệnh bị chặn HTTP/Chrome/mạng trong sandbox để khép `PHIEU-GEM-25`:
1. `node sokinl-ai/app/tools/qc-runner-1000.mjs --group B --json work/2026-12-12-gem/qc-b-25.json > work/2026-12-12-gem/qc-b-25.log 2>&1`
2. `node tools/kit-style-contrast.mjs --only dau-lac-nguyen-chat-duoc-khep --both-styles > work/2026-12-12-gem/contrast-25-dau-lac.log 2>&1`
3. `node tools/kit-style-contrast.mjs --only nha-toi-ban-dau-dau-phong --both-styles > work/2026-12-12-gem/contrast-25-nha-toi.log 2>&1`
4. `node tools/kit-style-contrast.mjs --only so-sanh-suc-manh-giua-gemini --both-styles > work/2026-12-12-gem/contrast-25-so-sanh.log 2>&1`
5. `node tools/kit-style-pixels.mjs --all > work/2026-12-12-gem/pixels-25.log 2>&1`
6. `node tools/itops/sre-daemon.mjs --once > work/2026-12-12-gem/sre-once-25.log 2>&1`

Không sửa code nguồn trong phiếu DSH này.

## Acceptance (đo được)
- [ ] `qc-b-25.json`: `TC-0137`, `TC-0176`, `TC-0178` đều PASS.
- [ ] `contrast-25-*.log`: 0 `VANISHED`, tỷ lệ `UNMEASURED <= 5%` cho cả 3 kit ở `midnight-launch` và `mono-changelog`.
- [ ] `sokinl-ai/docs/KIT-STYLE-PIXELS.json`: `generatedAt` mới (`< 24h`).
- [ ] `sre-once-25.log`: chạy xong `runSreCycle`, cập nhật `.agents/state/sre-status.json`.

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
