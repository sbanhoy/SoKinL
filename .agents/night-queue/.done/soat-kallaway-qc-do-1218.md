# Task: Soát nguyên nhân QC đỏ kallaway-link-mau-1217 (3/3 FAIL, chỉ đọc)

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
approved_at=2026-12-18T02:15:00.000Z
map_note=khong-doi: chi doc log va ghi bao cao trong .agents/reports
muc_tieu_cha=M1208-KALLAWAY
write_scope=.agents/reports/soat-kallaway-qc-do-1218/**
qc=test -s .agents/reports/soat-kallaway-qc-do-1218/BAO-CAO.md
qc=grep -q "^## Kết luận" .agents/reports/soat-kallaway-qc-do-1218/BAO-CAO.md
qc=grep -q "^| " .agents/reports/soat-kallaway-qc-do-1218/BAO-CAO.md
-->

## Mục tiêu
Xác định vì sao run `kallaway-link-mau-1217` có 3/3 QC FAIL trong 24h để mốc M1208-KALLAWAY có bằng chứng nguyên nhân; chỉ đọc và ghi báo cáo, không sửa run cũ, không chạy lại.

## Đầu vào (chỉ đọc)
- `.agents/runs/kallaway-link-mau-1217/` (RESULT.md, RESULT.json, QC.json, log/ báo cáo nếu có)
- `.agents/state/run-ledger.csv` dòng của run này
- `NOW.md` mục 2 (QC đỏ trong 24h)
- `map/kenh/lo-trinh.md` mục M1208-KALLAWAY (ngữ cảnh, chỉ đọc)

## Việc phải làm
1. Liệt kê đúng 3 mục QC đã FAIL của run, trích lệnh QC và dòng lỗi ngắn nhất từ output có sẵn.
2. Phân loại nguyên nhân mỗi mục: hạ tầng / dữ liệu đầu vào / bộ kiểm / sản phẩm; chỗ nào không có bằng chứng thì ghi "không thấy bằng chứng", không đoán bừa.
3. Ghi báo cáo `.agents/reports/soat-kallaway-qc-do-1218/BAO-CAO.md` gồm bảng `| mục QC | lệnh | kết quả | nguyên nhân/ghi chú |`, mục `## Kết luận` (3-5 dòng) và bước sửa hẹp nhất an toàn (đề xuất, không tự làm).

## Acceptance (đo được)
- [ ] `.agents/reports/soat-kallaway-qc-do-1218/BAO-CAO.md` tồn tại, có bảng Markdown bắt đầu bằng `| `, có mục `## Kết luận`, nêu đủ 3 mục QC FAIL.
- [ ] Mọi `qc=` pass.
- [ ] Chỉ đọc file đầu vào, chỉ ghi trong `write_scope`; không sửa run cũ, không chạy lại task, không gọi mạng, không xoá, không push, không `launchctl`.
- [ ] Báo cáo có mục `Lệch spec` (ghi `không` nếu không lệch).

## Ràng buộc
- Không đọc `.agents/config/*.yml`, `.env*`, `~/.config/sokinl/secrets.env`, không in khoá.
- Không sửa bộ kiểm, không nới `qc=`.
- Thời gian tối đa: `timeout_min` phút. Hết giờ thì ghi phần đã làm và việc còn lại.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
