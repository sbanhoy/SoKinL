# Task: board-fill: kiểm bản điền và tin nhắn (checkFill, buildFillMessages, buildPatchMessages)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=20
risk=normal
approved_by=anh Long ("Tạm ẩn, làm 11 kit", 24/11/2026)
approved_at=2026-11-24T17:40+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/board-fill.mjs
write_scope=.agents/runs/b2-check/**
qc=node tools/studio-ci/checks/check-board-fill.mjs --only=slots,apply,check,msg
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Đặc tả nằm NGUYÊN trong khối chú thích trên từng hàm của `sokinl-ai/app/tools/board-fill.mjs` — đọc kỹ, làm đúng từng chữ. KHÔNG sửa chú thích, tên export, `board-specs.mjs`. Viết từng hàm một, nghĩ ngắn. Không gọi LLM, không restart, không render.
Điền thân các hàm: `checkFill, buildFillMessages, buildPatchMessages`. Các hàm slots/apply đã xong, KHÔNG sửa.

## Cấm
Chỉ ghi trong `write_scope`. RESULT.md ≤ 3 dòng.
