# Task: Soát hợp đồng RESULT.json các run gần đây (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
timeout_min=15
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T00:18:24+07:00
map_note=khong-doi: task chỉ đọc và ghi báo cáo trong .agents/runs, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/runs/soat-hop-dong-result-1216/**
qc=test -s .agents/runs/soat-hop-dong-result-1216/BAO-CAO.md
qc=grep -q "^| " .agents/runs/soat-hop-dong-result-1216/BAO-CAO.md
qc=test -s .agents/runs/soat-hop-dong-result-1216/vi-pham.csv
-->

## Mục tiêu
Kiểm các `RESULT.json` của run trong 24h gần nhất có đúng hợp đồng không (khoá `files` không phải `files_written`, mọi `qc` có `status`, `lech_spec` là mảng) để phát hiện run bị wrapper đánh failed oan hoặc thiếu bằng chứng.

## Input
- `.agents/state/run-ledger.csv` (20 dòng cuối và các run trong 24h)
- `.agents/runs/<id>/RESULT.json` của tối đa 50 run gần nhất

## Việc phải làm
1. Với mỗi run trong 24h, đọc `RESULT.json` và kiểm: `status` thuộc `done|failed|blocked`; `files` là mảng; mỗi phần tử `qc` có `cmd` và `status` thuộc `PASS|FAIL`; có `lech_spec` là mảng; không có khoá sai tên như `files_written`.
2. Ghi `vi-pham.csv` cột `run,loi` cho mọi vi phạm; không có vi phạm thì ghi dòng tiêu đề kèm ghi chú rỗng.
3. Ghi `BAO-CAO.md` có bảng `| run | trạng thái | đạt hợp đồng | ghi chú |`, mục `## Kết luận` và gợi ý sửa mẫu nếu thấy lỗi hệ thống.
4. Chỉ đọc và ghi trong `write_scope`; không sửa file run cũ, không chạy lại run.

## Acceptance (đo được)
- [ ] `BAO-CAO.md` có bảng dữ liệu và kết luận
- [ ] `vi-pham.csv` tồn tại
- [ ] Không sửa file ngoài `write_scope`

## Lệch spec
- Liệt kê chỗ làm khác spec (nếu có); không lệch ghi đúng chữ `không`.
