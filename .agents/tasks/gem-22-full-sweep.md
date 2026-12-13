# Task: gem-22-full-sweep — Đo toàn bộ kit-style-contrast và qc-runner-1000 (PHIEU-GEM-22)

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
approved_at=2026-12-11T04:50+07:00
map_note=khong-doi: đo toàn bộ 52 kit × 2 style sau khi 4 kit cuối hết STYLE-BROKEN, rồi chạy qc-runner-1000
muc_tieu_cha=M-NEN
write_scope=work/2026-12-10-gem/**,sokinl-ai/docs/**
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
Chạy toàn bộ cổng tương phản và QC-1000 sau khi đã xử lý hết các cặp `STYLE-BROKEN`:
1. `node tools/kit-style-contrast.mjs --both-styles --jobs 3 > work/2026-12-10-gem/contrast-22-full.log 2>&1` (lưu ý exit code có thể là 1 nếu còn `ALREADY-BROKEN`/`UNMEASURED`/`VANISHED`, vẫn ghi `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` và `.md` — đọc `summary` từ `KIT-STYLE-CONTRAST.json`).
2. `cd sokinl-ai && node app/tools/qc-runner-1000.mjs --signoff > ../work/2026-12-10-gem/qc1000-22.log 2>&1`
3. Ghi bảng `summary` mới từ `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` và kết quả `qc-runner-1000` (tổng điểm, P0 còn lại, trạng thái TC-0853) vào `RESULT.md`.

Không sửa code kit hay bộ kiểm.

## Acceptance (đo được)
- [ ] `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` được cập nhật mới (`summary.styleBroken`, `pass`, `alreadyBroken`, `unmeasured`, `vanished`, `noText`).
- [ ] Có kết quả `qc-runner-1000` mới trong `work/2026-12-10-gem/qc1000-22.log` và `RESULT.md`.

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
