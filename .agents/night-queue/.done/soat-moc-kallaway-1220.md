# Task: Soát hiện trạng mốc M1208-KALLAWAY sau chẩn đoán QC đỏ 1218 (chỉ đọc, shadow)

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
muc_tieu_cha=M1208-KALLAWAY
write_scope=.agents/reports/soat-moc-kallaway-1220/**
qc=test -s .agents/reports/soat-moc-kallaway-1220/REPORT.md
qc=grep -q "M1208-KALLAWAY" .agents/reports/soat-moc-kallaway-1220/REPORT.md
qc=grep -q "L1" .agents/reports/soat-moc-kallaway-1220/REPORT.md
-->

## Mục tiêu
Chốt hiện trạng mốc `M1208-KALLAWAY` (08/12) bằng bằng chứng file có sẵn: bản lồng ghép anh duyệt, luật L1–L7 anh duyệt và vào skill, gộp luồng 3 vào skill có anh duyệt, ngày anh chốt 02/12. Chỉ đọc, không sửa skill.

## Input
- `map/kenh/lo-trinh.md` mục `## Mốc` (dòng `M1208-KALLAWAY`).
- `.agents/runs/chan-doan-qc-do-kallaway-1217/`, `.agents/runs/soat-kallaway-qc-do-1218/`, `.agents/runs/ho-so-kallaway-1212/` (chỉ đọc RESULT.md, RESULT.json, QC.json, log nếu có).
- `skills/minimal-talking-head/` (chỉ đọc, ghi chú luật L1–L7 nếu có).
- `.agents/state/run-ledger.csv` 20 dòng cuối.

## Việc phải làm
1. Với từng hạng mục của mốc: ghi trạng thái đạt/chưa đạt/chưa có bằng chứng kèm đường dẫn file, dòng hoặc số đo cụ thể trong các run/skill đã đọc.
2. Ghi `REPORT.md` trong `write_scope`: bảng hạng mục | trạng thái | bằng chứng | việc còn lại | rủi ro, kèm lệnh đã dùng và kết quả.
3. Không sửa file trong `skills/minimal-talking-head/`, không gọi mạng, không xoá, không đoán nếu thiếu bằng chứng.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-moc-kallaway-1220/REPORT.md` tồn tại, nêu đủ hạng mục mốc `M1208-KALLAWAY` và 4 hạng mục con.
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc
- Chỉ đọc và ghi trong `write_scope`; không xoá, không mạng, không push, không launchctl, không sửa skill.
- Thời gian tối đa: 15 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
