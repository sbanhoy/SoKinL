# Task: thanh số (bars) — nhãn và con số không được dính nhau

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long ("Làm vòng bố cục" — 15/11/2026)
approved_at=2026-11-15T08:00+07:00
resource=light
subagents=no
write_scope=sokinl-core/engines/motion/overlays/tech/tb-scenes.css
write_scope=sokinl-core/engines/motion/overlays/OVERLAYS.md
write_scope=.agents/runs/c21-bars/**
qc=node tools/studio-ci/checks/check-overlays4.mjs
qc=node tools/studio-ci/checks/check-apply-core.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ ngắn, mỗi Edit 1 khối CSS.

## Lỗi (Claude dựng thật 15/11 07:07, "Vì sao pin điện thoại bị chai")
Chế độ mỏng (`.tb-few`) phóng to số của thanh → nhãn dài + số dài dính nhau: **"Nhiều nhất1.000 lần"**. Project mẫu `kits/fixture-tech-sparse-9x16` cảnh `s04-numbers` đã tái hiện (cách 1 px).

## Việc phải làm
`.tb-bar .hd` có khoảng cách tối thiểu giữa nhãn và số (vd `gap` ≥ 24 px); nhãn được co/xuống dòng (`min-width:0`, `text-wrap: balance`) thay vì đè; nếu cần, giảm nhẹ cỡ số ở chế độ mỏng khi số dài. Bộ kiểm: nhãn–số cách ≥ 20 px ở cả mẫu mỏng và mẫu đầy đặn; mọi ngưỡng cũ giữ PASS. Thêm 1 dòng vào mục "Vòng 4" của `OVERLAYS.md`.

## Cấm
Chỉ ghi trong `write_scope`. Không sửa `kits/*`, `~/.claude/skills/**`, bộ kiểm. Không restart, không render.

## Acceptance
- [ ] 2 lệnh `qc=` pass. RESULT.md ≤ 4 dòng.
