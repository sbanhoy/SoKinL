# Task: flow 3 bước (không ghi chú) cũng dùng ô rộng ở giữa

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=20
risk=normal
approved_by=anh Long ("Làm vòng bố cục" — 15/11/2026)
approved_at=2026-11-15T08:00+07:00
resource=light
subagents=no
write_scope=sokinl-core/engines/motion/overlays/tech/tb-scenes.css
write_scope=sokinl-core/engines/motion/overlays/tech/scenes/tb-dom.js
write_scope=sokinl-core/engines/motion/overlays/OVERLAYS.md
write_scope=.agents/runs/c21-flow3/**
qc=node tools/studio-ci/checks/check-overlays4.mjs
qc=node tools/studio-ci/checks/check-apply-core.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ ngắn, mỗi Edit 1 chỗ.

## Lỗi (Claude soi lưới sau c21-layout)
Cảnh `s08-apply` của `kits/fixture-tech-sparse-9x16` (flow 3 bước, không `note`) vẫn dùng ô `.tb-step .card` rộng 560 px, `margin-left: 0` → chữ bước lệch trái (tâm x≈368 trên khung 1080). Chế độ `.tb-few` (c21-layout) chỉ bật khi ≤ 2 mục.

## Việc phải làm
- Flow có ≤ 3 bước và KHÔNG bước nào có `note` → ô bước rộng ~860–900 px, căn giữa (như chế độ mỏng của flow 2 bước). Flow có `note` hoặc ≥ 4 bước (mẫu đầy đặn) giữ nguyên.
- Bộ kiểm: chữ các bước flow tâm x 460–620; mọi ngưỡng cũ giữ PASS. Ghi 1 dòng vào mục "Vòng 4" của `OVERLAYS.md`.

## Cấm
Chỉ ghi trong `write_scope`. Không sửa `kits/*`, `~/.claude/skills/**`, bộ kiểm. Không restart, không render.

## Acceptance
- [ ] 2 lệnh `qc=` pass. RESULT.md ≤ 5 dòng.
