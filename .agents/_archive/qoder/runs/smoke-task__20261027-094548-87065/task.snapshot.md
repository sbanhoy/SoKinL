# Task: Smoke test Qoder worker

<!-- meta
mode=accept-edits
effort=high
qoder_model=efficient
timeout_min=10
risk=normal
approved_by=lead
subagents=no
write_scope=.agents/qoder/smoke/**
qc=test -f .agents/qoder/smoke/ok.txt
qc=grep -qx OK .agents/qoder/smoke/ok.txt
-->

## Mục tiêu
Tạo file `.agents/qoder/smoke/ok.txt` với nội dung đúng là `OK` (chỉ đúng 2 chữ cái OK, có thể kèm newline cuối dòng).

## Acceptance
- File `.agents/qoder/smoke/ok.txt` tồn tại.
- Lệnh `grep -qx OK .agents/qoder/smoke/ok.txt` pass.
- Trả về object JSON đúng schema `.agents/result.schema.json` với `status="done"`.
