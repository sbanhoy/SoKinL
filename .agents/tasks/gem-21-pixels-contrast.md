# Task: gem-21-pixels-contrast — Chạy 1 lượt full Contrast 108/108 cặp (PHIEU-GEM-21)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=100
risk=R1
approved_by=gem
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T15:20+07:00
map_note=khong-doi: chạy đủ 108 cặp contrast sau khi Gem đã vá nốt 9 kit
muc_tieu_cha=M-NEN
write_scope=kits/**
write_scope=sokinl-ai/app/tools/kit-style-inject.mjs
write_scope=work/2026-12-10-gem/**
qc=node tools/kit-gate/theme-gate.mjs --strict
-->

## Mục tiêu
Task 1 (`node tools/kit-style-pixels.mjs --all`) đã **PASS 54, NO-EFFECT 0, INVERTED 0** ở lượt chạy trước.
Task này chạy **DUY NHẤT 1 LẦN** trọn bộ contrast 108/108 cặp sau khi Gem đã vá CSS cho các kit còn lại (`con-toi-noi-i-m-agree`, `demo-farm-market-v2-chanh-mat-ong`, `explainer-ai-music-license-9x16`, `kit-beat-motion`, `kit-kinetic-type`, `tech-brief-wifi7-9x16`, `dau-lac-nguyen-chat-duoc-khep`).

## Việc phải làm
1. Chạy thử nhanh `--only` trên 7 kit vừa vá + 2 kit UNMEASURED (`nha-toi-ban-dau-dau-phong`, `so-sanh-suc-manh-giua-gemini`) hoặc chạy thẳng **1 tiến trình duy nhất** toàn bộ contrast (tuyệt đối không chạy 2 tiến trình chồng nhau):
   `node tools/kit-style-contrast.mjs --both-styles --jobs 3 > /tmp/gem21-contrast.log 2>&1`
2. Chờ chạy xong đủ 108/108 cặp (~70 phút), trích toàn bộ phần tổng kết và mọi dòng `STYLE-BROKEN` / `VANISHED` / `UNMEASURED` (nếu còn) vào `RESULT.md`.

## Acceptance (đo được)
- [ ] `/tmp/gem21-contrast.log` đo đủ 108/108 cặp.
- [ ] `STYLE-BROKEN 0, VANISHED 0, UNMEASURED 0` (hoặc ghi rõ tên kit × style × phần tử nếu còn lỗi để báo cáo).

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
