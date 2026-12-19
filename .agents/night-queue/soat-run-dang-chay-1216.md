# Task: Soát các run "đang chạy" trong 24h và dấu hiệu treo (chỉ đọc)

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
write_scope=.agents/runs/soat-run-dang-chay-1216/**
qc=test -s .agents/runs/soat-run-dang-chay-1216/BAO-CAO.md
qc=test -s .agents/runs/soat-run-dang-chay-1216/dang-chay.csv
qc=grep -q "^run," .agents/runs/soat-run-dang-chay-1216/dang-chay.csv
qc=grep -q "^| " .agents/runs/soat-run-dang-chay-1216/BAO-CAO.md
-->

## Mục tiêu
Làm rõ 3 run "đang chạy" mà NOW.md ghi trong 24h: run nào còn tiến triển thật, run nào có dấu hiệu treo/bỏ rơi (có thư mục run nhưng không có RESULT.md/QC.json và không cập nhật lâu), để quản lý quyết định chăm sóc; chỉ đọc, không can thiệp.

## Input
- `NOW.md` mục 1 (chỉ đọc).
- `.agents/runs/*/RESULT.md`, `RESULT.json`, `QC.json` và thời điểm sửa đổi thư mục (chỉ đọc).
- `.agents/state/run-ledger.csv` 20 dòng cuối (chỉ đọc).
- `.agents/runs/truc-ca-20261216-0318/**` là run hiện tại, đánh dấu riêng và không tính là treo.

## Việc phải làm
1. Liệt kê các thư mục run trong `.agents/runs/` có dấu hiệu đang chạy/bỏ dở (không có `RESULT.md` hoặc `RESULT.json`, hoặc không có trong ledger), ưu tiên theo thời điểm sửa đổi gần nhất trong 24h.
2. Với mỗi run, ghi: thời điểm sửa cuối, có RESULT/QC không, có trong ledger không, dấu hiệu treo (tuổi im lặng) và đề xuất xử lý (theo dõi / kiểm thủ công / chờ quản lý).
3. Ghi `BAO-CAO.md` (tổng số, kết luận có/không có run treo, 1 bảng Markdown bắt đầu bằng `| `) và `dang-chay.csv` (dòng đầu đúng chữ `run,`).
4. Không dùng `ps`/`kill`/`launchctl`, không chạy lại hay dừng run nào, không xoá file.

## Acceptance (đo được)
- [ ] Artifact `.agents/runs/soat-run-dang-chay-1216/BAO-CAO.md` tồn tại, có bảng Markdown.
- [ ] Artifact `.agents/runs/soat-run-dang-chay-1216/dang-chay.csv` tồn tại, header bắt đầu bằng `run,`.
- [ ] Tất cả `qc=` pass; không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc `.agents/runs/`, `NOW.md`, ledger; chỉ ghi trong `.agents/runs/soat-run-dang-chay-1216/**`.
- Không gọi mạng, không xoá, không push, không dùng `launchctl`, không đọc file khoá/`.env*`.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
