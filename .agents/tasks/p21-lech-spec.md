# Task: P21 — mục "Lệch spec" bắt buộc trong báo cáo worker

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long ("Giao đợt 2" — sửa lỗi DSH đợt 2, 24/11/2026)
approved_at=2026-11-24T19:00+07:00
resource=light
subagents=no
write_scope=.agents/task-template.md
write_scope=.agents/WORKER.md
write_scope=.agents/runs/p21-lech-spec/**
qc=grep -q '^## Lệch spec' .agents/task-template.md
qc=grep -q 'Lệch spec' .agents/WORKER.md
qc=grep -q 'lech_spec' .agents/WORKER.md
qc=test "$(git diff --numstat .agents/task-template.md .agents/WORKER.md | awk '{s+=$2} END {print s+0}')" -le 3
qc=test "$(wc -l < .agents/WORKER.md)" -le 35
-->

## Bối cảnh
Worker đôi khi đổi sang cách dễ làm hơn mà không báo (lỗi P21). Cần một chỗ cố định để worker khai mọi chỗ làm khác spec, và quản lý đọc chỗ đó khi nghiệm thu.

## Việc phải làm
1. `.agents/task-template.md`: thêm một khối ngay TRƯỚC `## Báo cáo cần có`, đúng tiêu đề `## Lệch spec`, 2–3 dòng: worker phải liệt kê mọi chỗ làm khác spec (đổi cách làm, bỏ bước, thêm file, giả định khi thiếu thông tin), mỗi chỗ một dòng kèm lý do; không lệch thì ghi đúng chữ `không`. Không có mục này thì quản lý coi là chưa nghiệm thu. Trong `## Báo cáo cần có`, thêm "lệch spec" vào danh sách các mục.
2. `.agents/WORKER.md`, phần `## Kết thúc`:
   - Bước 2 (RESULT.md): thêm "mục `Lệch spec` (không lệch thì ghi `không`)" vào danh sách nội dung.
   - Bước 3 (RESULT.json): thêm rằng RESULT.json có thêm khoá `lech_spec` là mảng chuỗi (rỗng nếu không lệch).
   - Giữ file ≤ 35 dòng, giọng văn như cũ, không viết lại phần khác.
3. Không sửa `tools/night/result-check.mjs` (khoá mới chỉ là khuyến nghị, chưa bắt buộc ở bộ kiểm).

## Cấm
Chỉ ghi trong `write_scope`. Không sửa `AGENTS.md`, `PROTOCOL.md`. Diff chỉ được xoá/thay tối đa 3 dòng cũ. Không commit.

## Acceptance (đo được)
- [ ] 5 `qc=` đều PASS
- [ ] RESULT.md có mục `Lệch spec`, RESULT.json có khoá `lech_spec` (tự áp dụng luật mới ngay ở task này)
