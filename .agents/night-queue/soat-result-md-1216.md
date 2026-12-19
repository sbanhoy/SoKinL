# Task: Soát format RESULT.md của các run 24h gần đây (chỉ đọc)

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
approved_at=2026-12-16T03:18:00+07:00
map_note=khong-doi: task chỉ đọc và ghi báo cáo trong .agents/runs, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/runs/soat-result-md-1216/**
qc=test -s .agents/runs/soat-result-md-1216/BAO-CAO.md
qc=test -s .agents/runs/soat-result-md-1216/run-thieu-mau.csv
qc=grep -q "^run," .agents/runs/soat-result-md-1216/run-thieu-mau.csv
qc=grep -q "^| " .agents/runs/soat-result-md-1216/BAO-CAO.md
-->

## Mục tiêu
Có bảng đo các run trong `.agents/runs/` (ưu tiên run 24h gần nhất) đối chiếu điều kiện tối thiểu của `RESULT.md` theo WORKER.md: ≤40 dòng, có mục `Lệch spec`, có trạng thái và kết quả QC; chỉ ra run nào thiếu mẫu để quản lý nghiệm thu.

## Input
- `.agents/runs/*/RESULT.md` và `RESULT.json` (chỉ đọc; không sửa run khác).
- `.agents/state/run-ledger.csv` 20 dòng cuối (chỉ đọc).

## Việc phải làm
1. Lấy danh sách run có thư mục trong `.agents/runs/`, ưu tiên các run mới nhất trong 24h; đọc `RESULT.md` của từng run.
2. Với mỗi run, ghi nhận: số dòng, có mục `Lệch spec` không, có `status` không, có kết quả QC không; run không có `RESULT.md` cũng ghi một dòng.
3. Ghi báo cáo `BAO-CAO.md` (tổng số run đã soát, số run đạt/thiếu, 1 bảng Markdown bắt đầu bằng `| `, top vi phạm) và `run-thieu-mau.csv` (dòng đầu tiên đúng chữ `run,`).
4. Không sửa, không xoá, không chạy lại run nào.

## Acceptance (đo được)
- [ ] Artifact `.agents/runs/soat-result-md-1216/BAO-CAO.md` tồn tại, có bảng Markdown.
- [ ] Artifact `.agents/runs/soat-result-md-1216/run-thieu-mau.csv` tồn tại, header bắt đầu bằng `run,`.
- [ ] Tất cả `qc=` pass; không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc `.agents/runs/`; chỉ ghi trong `.agents/runs/soat-result-md-1216/**`.
- Không gọi mạng, không xoá, không push, không dùng `launchctl`.
- Không đọc file khoá/`.env*`.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
