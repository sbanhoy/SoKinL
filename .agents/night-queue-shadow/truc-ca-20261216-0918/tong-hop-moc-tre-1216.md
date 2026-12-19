# Task: Tổng hợp các mốc 08/12 đang trễ để trình anh (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T09:18:00+07:00
map_note=khong-doi: task chi doc va ghi bao cao trong .agents/runs, khong doi he thong
muc_tieu_cha=M1208-TAP1
write_scope=.agents/runs/tong-hop-moc-tre-1216/**
qc=test -s .agents/runs/tong-hop-moc-tre-1216/BAO-CAO.md
qc=grep -q "^| " .agents/runs/tong-hop-moc-tre-1216/BAO-CAO.md
qc=grep -q "M1208-TAP1" .agents/runs/tong-hop-moc-tre-1216/BAO-CAO.md
qc=grep -q "M1208-KALLAWAY" .agents/runs/tong-hop-moc-tre-1216/BAO-CAO.md
-->

## Mục tiêu
Báo cáo ngắn gọn các mốc 08/12 đang trễ kèm bằng chứng và việc cần anh quyết; chỉ đọc, không làm thay. Kế hoạch ngày 16/12 giao cho M1208-TAP1 (risk R0).

## Input
- `map/kenh/lo-trinh.md` (chỉ đọc).
- `NOW.md` (chỉ đọc).
- `.agents/state/run-ledger.csv` 20 dòng cuối (chỉ đọc).

## Việc phải làm
1. Với từng mốc M1208-TAP1, M1208-O40, M1208-DRIVE, M1208-NHANAI, M1208-TREND, M1208-LONG16, M1208-KALLAWAY: ghi trạng thái (đạt / chưa đạt / chưa kiểm / trễ) kèm bằng chứng.
2. Ghi `.agents/runs/tong-hop-moc-tre-1216/BAO-CAO.md` có bảng Markdown bắt đầu bằng `| ` gồm các cột: ID mốc, trạng thái, bằng chứng, việc cần anh quyết.
3. Kết luận 3-5 dòng: mốc trễ nhất, mốc chờ anh chốt, ưu tiên tiếp theo.
4. Chỉ đọc, không giao việc, không chạy task, không sửa file ngoài write_scope.

## Acceptance (đo được)
- [ ] `.agents/runs/tong-hop-moc-tre-1216/BAO-CAO.md` tồn tại, không rỗng, có bảng Markdown liệt kê đủ M1208-TAP1 và M1208-KALLAWAY.
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec; không lệch ghi đúng chữ `không`.
