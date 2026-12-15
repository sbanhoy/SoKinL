# Task: Gom 11 QC đỏ 24h thành bảng nguyên nhân, chỉ ra 3 ca sửa được trong 1 task hẹp

<!-- meta
mode=accept-edits
# depth: spec 1 trang
depth=spec 1 trang
model=
timeout_min=20
# risk: R0 = chỉ đọc + ghi 1 báo cáo trong tmp/
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-14T12:07+07:00
map_note=khong-doi: việc soát chỉ đọc và ghi báo cáo trong tmp/, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=tmp/truc-ca-1214-qc-do/**
qc=test -s tmp/truc-ca-1214-qc-do/BANG-QC-DO.md
qc=grep -c '^| ' tmp/truc-ca-1214-qc-do/BANG-QC-DO.md
-->

## Mục tiêu
`NOW.md` mục 2 báo 11 run có QC đỏ trong 24h nhưng chỉ nêu 3 tên. Dựng một bảng đủ 11 ca,
mỗi ca một dòng: run · mốc · QC đỏ/tổng · nguyên nhân gốc · sửa được trong 1 task hẹp hay không.
Cuối bảng chốt đúng 3 ca đáng sửa trước, mỗi ca một dòng lý do.

## Input (chỉ đọc)
- `NOW.md` mục 2 (3 ca đã có tên) và mục 1 (21 run 24h).
- `.agents/state/run-ledger.csv` — lọc các dòng 24h gần nhất.
- `.agents/runs/<id>/RESULT.json` + `QC.json` của từng run đó (chỉ đọc, không sửa).
- Không đọc `.agents/tasks/` (hơn 400 file), không đọc `tools/night/checks/**`.

## Việc phải làm
1. Lấy danh sách 11 run QC đỏ từ ledger + RESULT.json; ghi lại ID chính xác.
2. Với mỗi run, đọc `QC.json` để biết lệnh nào FAIL (không đọc cả log dài, chỉ dòng lỗi).
3. Gom nguyên nhân thành nhóm (thiếu file đầu ra · lệch schema · lệnh QC không tồn tại · lỗi môi trường).
4. Chốt 3 ca sửa được trong 1 task hẹp, mỗi ca ghi rõ task hẹp sẽ đụng đường nào.

## Acceptance (đo được)
- [ ] `tmp/truc-ca-1214-qc-do/BANG-QC-DO.md` tồn tại, có bảng ≥11 dòng dữ liệu.
- [ ] Bảng có đủ 5 cột: run · mốc · QC đỏ/tổng · nguyên nhân gốc · sửa được (có/không).
- [ ] Cuối file có mục "3 ca sửa trước" đúng 3 dòng, mỗi dòng kèm đường dẫn sẽ đụng.
- [ ] Không ghi file nào ngoài `write_scope`, không xoá file, không gọi mạng.

## Ràng buộc
- Chỉ đọc. Không sửa `RESULT.json`/`QC.json` của run khác, không chạy lại run nào.
- Không kết luận "hệ thống hỏng" từ 1 ca; mỗi kết luận phải kèm tên file + dòng.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
