# Task: compare ở chế độ mỏng (.tb-few) với 2 dòng chữ dài — không tràn, không đè tiêu đề

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long ("Sửa khâu viết" — 15/11/2026; lỗi bố cục vòng 4 chặn render khi chữ rào làm dòng dài hơn)
approved_at=2026-11-15T09:50+07:00
resource=light
subagents=no
write_scope=sokinl-core/engines/motion/overlays/tech/tb-scenes.css
write_scope=sokinl-core/engines/motion/overlays/OVERLAYS.md
write_scope=.agents/runs/c22-compare-long/**
qc=node tools/studio-ci/checks/check-overlays4.mjs
qc=node tools/studio-ci/checks/check-apply-core.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ ngắn, mỗi Edit 1 khối CSS. Mỗi lần chạy qc ~1–2 phút.

## Lỗi (Claude dựng thật 15/11 09:41, "Giải thích Wi-Fi 7", render bị chặn)
Cảnh compare 2 dòng, chữ dài ("Wi-⁠Fi 6 khoảng 9,6 Gbps" | "Phụ thuộc router"; "Wi-⁠Fi 7 khoảng 46 Gbps" | "Phụ thuộc thiết bị"). Chế độ mỏng hiện tại (`tb-scenes.css`, khối "Vòng 4"): `.tb-few .tb-cell { padding: 170px 28px; font-size: 54px; }` → mỗi ô cao ≥ 340 px + chữ 2–3 dòng → cột cao ~1250 px, được gom giữa nên trồi lên đè tiêu đề → `hyperframes check` báo `content_overlap` → không render. Project mẫu `kits/fixture-tech-sparse-9x16` cảnh `s09-tips` đã tái hiện: tràn tới y1550, lẻ chữ "router", Layout ✗.

## Việc phải làm
Chỉ sửa khối compare của chế độ mỏng trong `tb-scenes.css`: bỏ padding dọc khổng lồ, dùng `min-height` cho ô (ô ngắn vẫn cao, ô chữ dài thì cao theo chữ); khi cột có ≥ 2 ô (vd `.tb-few .tb-ccol:has(.tb-cell + .tb-cell)` hoặc selector tương đương theo DOM thật) thì ô thấp hơn, chữ nhỏ lại (khoảng 46–48 px) và padding ngang nhỏ hơn để "Phụ thuộc router" không lẻ 1 chữ. Compare 1 dòng (cảnh `s05-compare`) phải giữ đạt như hiện tại (khối cao ≥ 440, gom giữa). Thêm 1 dòng vào mục "Vòng 4" của `OVERLAYS.md`.

## Cấm
Chỉ ghi trong `write_scope`. Không sửa `tb-base.css`, `kits/*`, `~/.claude/skills/**`, bộ kiểm, project mẫu. Không restart, không render.

## Acceptance
- [ ] 2 lệnh `qc=` pass (gồm dòng "hyperframes check … Layout 0 lỗi" cho cả mẫu mỏng và mẫu đầy đặn). RESULT.md ≤ 4 dòng.
