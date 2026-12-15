# Task: Probe tier ultimate (default) — end-to-end

<!-- meta
mode=accept-edits
effort=high
timeout_min=10
risk=normal
approved_by=lead
approved_at=2026-10-27T09:51+07:00
resource=normal
depends_on=
subagents=no
write_scope=.agents/qoder/tests/**
qc=test -f .agents/qoder/tests/ultimate-ok.txt
qc=grep -qx OK .agents/qoder/tests/ultimate-ok.txt
-->

## Mục tiêu
Kiểm chứng đường chạy mặc định (tier `ultimate`) của cầu Qoder: tạo file `.agents/qoder/tests/ultimate-ok.txt` chứa đúng dòng `OK`.

## Việc phải làm
1. Tạo file `.agents/qoder/tests/ultimate-ok.txt` với nội dung đúng 1 dòng `OK`.
2. Tự chạy 2 lệnh `qc=` ở meta, xác nhận pass.
3. Trả JSON theo schema (status/summary/files_written/qc/next).

## Acceptance
- [ ] File tồn tại, nội dung đúng `OK`, 2 QC pass.

## Ràng buộc
- Chỉ ghi trong `.agents/qoder/tests/**`; không đụng file khác.
