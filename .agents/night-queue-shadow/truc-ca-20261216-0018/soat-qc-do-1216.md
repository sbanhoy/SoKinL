# Task: Soát các run có QC đỏ trong 24h (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
timeout_min=20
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
write_scope=.agents/runs/soat-qc-do-1216/**
qc=test -s .agents/runs/soat-qc-do-1216/BAO-CAO.md
qc=grep -q "^| " .agents/runs/soat-qc-do-1216/BAO-CAO.md
qc=test -s .agents/runs/soat-qc-do-1216/qc-do.csv
-->

## Mục tiêu
Rà các run có QC đỏ trong 24h gần nhất (NOW.md ghi 10 run) để chỉ rõ nguyên nhân gốc và phân loại lỗi, làm đầu vào cho việc giảm QC đỏ.

## Input
- `.agents/state/run-ledger.csv` (cột thời gian và số QC đậu/tổng ở cuối file)
- `.agents/runs/*/QC.json` và `RESULT.md` của các run có QC đỏ, tối đa 15 run gần nhất
- `NOW.md` mục "QC đỏ trong 24h"

## Việc phải làm
1. Lọc các run có `qc_pass < qc_total` trong cửa sổ 24h tính tới 2026-12-16 00:18 giờ VN.
2. Với mỗi run, đọc `QC.json`/`RESULT.md` (chỉ phần QC và lỗi) để ghi nguyên nhân gốc ngắn gọn.
3. Phân loại mỗi run: hạ tầng / dữ liệu đầu vào / bộ kiểm / sản phẩm. Không sửa gì ở các run cũ.
4. Ghi `BAO-CAO.md` gồm bảng `| run | thời gian | QC đậu/tổng | nguyên nhân gốc | phân loại |` và mục `## Kết luận` nêu nhóm lỗi lặp nhiều nhất.
5. Ghi `qc-do.csv` với cột `run,thoi_gian,qc_pass,qc_total,nguyen_nhan,phan_loai`.

## Acceptance (đo được)
- [ ] `BAO-CAO.md` có bảng dữ liệu và ít nhất 1 dòng dữ liệu cho mỗi run đã tìm thấy
- [ ] `qc-do.csv` tồn tại, không rỗng
- [ ] Không sửa file ngoài `write_scope`

## Lệch spec
- Liệt kê chỗ làm khác spec (nếu có); không lệch ghi đúng chữ `không`.
