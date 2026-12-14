# Task: so trùng header bỏ qua ký tự nối U+2060

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=10
risk=normal
approved_by=anh Long ("Làm vòng bố cục" — 15/11/2026)
approved_at=2026-11-15T08:00+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/board-tech.mjs
write_scope=.agents/runs/c21-hdr2/**
qc=node --check sokinl-ai/app/tools/board-tech.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc. Chỉ sửa `board-tech.mjs`. Nghĩ ngắn, 1 Edit.

## Lỗi (Claude đọc diff c21-header)
`sameText` trong `board-tech.mjs` không bỏ U+2060 (word joiner, do `polishText` chèn sau "-"), nên chữ màn hình "Wi-Fi 7" không được nhận là trùng tên cột "Wi-⁠Fi 7" → header lặp chữ. Sửa: `sameText` xoá `⁠` (và `​`) trước khi so.

## Acceptance
- [ ] 2 lệnh `qc=` pass. RESULT.md ≤ 3 dòng.
