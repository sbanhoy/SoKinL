# Task: Soát hiện trạng mốc M1208-DRIVE từ run drive blocked/failed (chỉ đọc, shadow)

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
approved_at=2026-12-20T12:11+07:00
map_note=khong-doi: chi doc va ghi bao cao hien trang
muc_tieu_cha=M1208-DRIVE
write_scope=.agents/reports/soat-moc-drive-1220/**
qc=test -s .agents/reports/soat-moc-drive-1220/REPORT.md
qc=grep -q "M1208-DRIVE" .agents/reports/soat-moc-drive-1220/REPORT.md
qc=grep -q "day-drive-mount-0112-1214" .agents/reports/soat-moc-drive-1220/REPORT.md
-->

## Mục tiêu
Chốt hiện trạng mốc `M1208-DRIVE` (RM ra khỏi bản lên Drive, Drive mount + thử khôi phục) bằng bằng chứng file có sẵn, chỉ rõ việc đã đạt, việc còn chặn và đề xuất bước kế tiếp, để task sau có phạm vi hẹp.

## Input
- `map/kenh/lo-trinh.md` mục `## Mốc` và `## Hiện trạng so với mốc 08/12`.
- `.agents/runs/day-drive-mount-0112-1214/`, `.agents/runs/day-drive-minimal-0112-1214/`, `.agents/runs/kiem-ke-rm-drive-1219/`, `.agents/runs/ra-trang-thai-drive-1216/`, `.agents/runs/bang-chung-drive-mount-1212/` (chỉ đọc RESULT.md, RESULT.json, QC.json, log nếu có).
- `.agents/state/run-ledger.csv` 20 dòng cuối.

## Việc phải làm
1. Đọc các run trên, ghi lại lệnh/kết quả đo được: mount Drive có thành công không, khôi phục thử có chạy không, RM đã ra khỏi bản chưa, lỗi chặn cụ thể từ log/RESULT.
2. Ghi `REPORT.md` trong `write_scope`: bảng hạng mục mốc | trạng thái đạt/chưa đạt/chưa có bằng chứng | bằng chứng (file, dòng) | chặn gì | bước kế tiếp đề xuất | rủi ro.
3. Không gọi mạng/Drive API, không mount, không xoá, không sửa file ngoài `write_scope`, không đoán nếu thiếu log.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-moc-drive-1220/REPORT.md` tồn tại, nêu đủ từng hạng mục của mốc `M1208-DRIVE` và 2 run `day-drive-mount-0112-1214`, `day-drive-minimal-0112-1214`.
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc
- Chỉ đọc và ghi trong `write_scope`; không xoá, không mạng, không push, không launchctl.
- Thời gian tối đa: 15 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
