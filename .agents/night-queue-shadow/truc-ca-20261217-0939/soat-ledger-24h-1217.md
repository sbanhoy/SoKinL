# Task: Đối soát run-ledger 24h: 7 run failed, 2 run chưa rõ và mâu thuẫn truc-ca-0339

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-17T02:50:00Z
map_note=khong-doi: task chi đọc và báo cáo, không đổi hệ thống
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/reports/soat-ledger-24h-1217/**
write_scope=.agents/runs/soat-ledger-24h-1217/**
qc=test -s .agents/reports/soat-ledger-24h-1217/BAO-CAO.md
qc=test -s .agents/runs/soat-ledger-24h-1217/RESULT.json
-->

## Mục tiêu
Làm rõ 7 run failed, 2 run chưa rõ trạng thái trong 24h và mâu thuẫn của `truc-ca-20261217-0339` (exit 1 nhưng QC pass), để phân biệt lỗi thật với lỗi ghi sổ, phục vụ mốc night-run ổn ≥10 đêm.

## Input
- `.agents/state/run-ledger.csv` (20 dòng gần nhất + các dòng trong 24h)
- `NOW.md` mục 1 (27 run trong 24h) và mục 2 (QC đỏ)
- `.agents/runs/<id>/RESULT.json`, `QC.json` của các run liên quan
- Không quét toàn bộ `.agents/tasks/`; không đọc file khoá

## Việc phải làm
1. Lọc các run trong 24h có trạng thái `failed`, `missing`, hoặc chưa rõ; lập bảng: run, nguồn ghi (ledger/NOW/QC.json), trạng thái từng nguồn, mâu thuẫn.
2. Với `truc-ca-20261217-0339`: đối chiếu exit code, RESULT.json (status, qc) và QC.json; kết luận exit 1 là lỗi wrapper hay lệch ghi sổ.
3. Phân loại nguyên nhân gốc: run fail thật (QC đỏ/timeout) vs lỗi ghi sổ vs run mồ côi; mỗi kết luận nêu file bằng chứng.
4. Ghi khuyến nghị hẹp (không tự sửa ledger/không xoá dòng) để Team nền quyết.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-ledger-24h-1217/BAO-CAO.md` tồn tại, có bảng đủ 7 run failed + 2 run chưa rõ + 1 mục riêng `truc-ca-20261217-0339`.
- [ ] `.agents/runs/soat-ledger-24h-1217/RESULT.json` đúng hợp đồng (status, files, qc, lech_spec).
- [ ] Mọi `qc=` pass; không ghi ngoài `write_scope`.
- [ ] Không sửa `run-ledger.csv`.

## Ràng buộc
- Chỉ đọc, chỉ ghi trong `write_scope`; không xoá file, không gọi mạng, không push, không launchctl.
- Thời gian tối đa: 20 phút.

## Lệch spec
- Liệt kê mỗi chỗ lệch một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
