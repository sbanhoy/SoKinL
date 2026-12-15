# Task: Smoke test cầu cc-task (không phải việc nội dung)

<!-- meta
mode=accept-edits
role=summarize
timeout_min=8
risk=low
approved_by=lead
write_scope=.agents/state/cc-smoke.txt
qc=test -s .agents/state/cc-smoke.txt
qc=grep -q 'models=' .agents/state/cc-smoke.txt
-->

## Mục tiêu
Chứng minh cầu `.agents/bin/cc-task` chạy được end-to-end: gọi model, ghi file trong
`write_scope`, qc pass. Đây là lần chạy thử, không sản xuất nội dung.

## Việc phải làm
1. Đếm số dòng bắt đầu bằng chữ không phải khoảng trắng trong `.agents/catalog/cc-models-1030.txt`
   (chỉ cần `wc -l`).
2. Ghi đúng 3 dòng vào `.agents/state/cc-smoke.txt`:
   - dòng 1: `models=<số dòng>`
   - dòng 2: `run=<ISO time hiện tại>`
   - dòng 3: `source=.agents/catalog/cc-models-1030.txt`
3. Không sửa file nào khác.

## Acceptance
- [ ] `.agents/state/cc-smoke.txt` tồn tại, đúng 3 dòng
- [ ] qc pass
- [ ] RESULT nêu số model đếm được
