# Task: gem-22-retest-13 — Đo toàn bộ kit-style-contrast (--jobs 6) + qc-runner-1000 (PHIEU-GEM-22 SỬA 4)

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
approved_at=2026-12-11T17:00+07:00
map_note=khong-doi: đo toàn bộ 54 kit × 2 style với --jobs 6 (vừa timeout 45p) sau khi con-toi-noi-i-m-agree đã pass 2 lần --only, rồi chạy qc-runner-1000 --signoff
muc_tieu_cha=M-NEN
write_scope=work/2026-12-10-gem/**,sokinl-ai/docs/**
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
2 lượt `--only con-toi-noi-i-m-agree --both-styles` đã PASS sạch ở `gem-22-retest-12` (`contrast-22-v7-lan1.log`, `contrast-22-v7-lan2.log`, 0 STYLE-BROKEN, 0 UNMEASURED).
Task này chỉ chạy lượt đo toàn bộ để cập nhật `KIT-STYLE-CONTRAST.json` và chạy `qc-runner-1000`:
1. `node tools/kit-style-contrast.mjs --both-styles --jobs 6 > work/2026-12-10-gem/contrast-22-full3.log 2>&1`
   (dùng `--jobs 6` trên máy 10 nhân để hoàn thành trong khung ~30–35 phút < 45 phút; lưu ý exit code có thể là 1 nếu còn `ALREADY-BROKEN`/`UNMEASURED`/`VANISHED`, tool vẫn ghi `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` và `.md`).
2. `cd sokinl-ai && node app/tools/qc-runner-1000.mjs --signoff > ../work/2026-12-10-gem/qc1000-22-full3.log 2>&1`
3. Đọc `summary` mới từ `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` và kết quả `qc-runner-1000` (tổng điểm, P0 còn lại, trạng thái `TC-0853`) ghi vào `RESULT.md`.

Không sửa code kit hay bộ kiểm.

## Acceptance (đo được)
- [ ] `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` được cập nhật mới (`summary.styleBroken = 0`).
- [ ] Có kết quả `qc-runner-1000 --signoff` mới trong `work/2026-12-10-gem/qc1000-22-full3.log` và `RESULT.md` (`TC-0853` PASS).

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
