# Task: Đếm số đêm night-run ổn định từ run-ledger.csv so với ngưỡng 10 đêm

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
approved_at=2026-12-18T06:09:00+07:00
map_note=khong-doi: báo cáo đếm, không đổi hệ thống
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/reports/dem-dem-nightrun-1218/**
qc=test -s .agents/reports/dem-dem-nightrun-1218/BAO-CAO.md
qc=grep -q "^## Kết luận" .agents/reports/dem-dem-nightrun-1218/BAO-CAO.md
qc=grep -q "^| " .agents/reports/dem-dem-nightrun-1218/BAO-CAO.md
-->

## Mục tiêu
Đếm số đêm night-run ổn định tính từ `.agents/state/run-ledger.csv` (và `RESULT.json` của các run liên quan nếu có) để so với ngưỡng mốc 10 đêm của M2412-NIGHT10 (hạn 24/12). Chỉ đọc và báo cáo.

## Input (chỉ đọc)
- `.agents/state/run-ledger.csv` (sổ chạy; dùng cột trạng thái + thời điểm nếu có)
- `NOW.md` mục 1 (số liệu 24h gần nhất)
- `.agents/runs/*/RESULT.json` của các run night-run gần nhất nếu cần đối chiếu trạng thái

## Việc phải làm
1. Xác định định nghĩa "đêm ổn định": đêm có ít nhất 1 run night-run và không có run night-run nào `failed`/`blocked`. Ghi định nghĩa này vào báo cáo.
2. Lọc các run night-run trong `run-ledger.csv` (tên bắt đầu bằng `night-run` hoặc `M2412-NIGHT10`/`night`), nhóm theo ngày (YYYYMMDD hoặc trường ngày).
3. Lập bảng `| ngày đêm | số run night-run | done | failed | blocked | đêm ổn định? |` cho các đêm tìm thấy.
4. Ghi `BAO-CAO.md` trong `.agents/reports/dem-dem-nightrun-1218/` gồm bảng trên, đếm tổng số đêm ổn định, so với ngưỡng 10 đêm (đủ/thiếu bao nhiêu), số ngày còn lại tới 24/12, mục `## Kết luận` và giả định đã chọn.
5. Nếu ledger thiếu cột/trường thời gian: ghi rõ thiếu gì và không đoán bừa; ghi phương án đo thay thế an toàn nhất đã dùng.

## Acceptance (đo được)
- [ ] `.agents/reports/dem-dem-nightrun-1218/BAO-CAO.md` tồn tại, có bảng, có mục `## Kết luận`, có con số đếm đêm ổn định và chênh so ngưỡng 10.
- [ ] Không ghi ngoài `write_scope`; không đọc file khoá.
- [ ] Tất cả `qc=` pass.

## Ràng buộc
- Chỉ đọc và ghi báo cáo trong `write_scope`. Không sửa ledger, không chạy task/dịch vụ, không mạng, không xoá.
- Không đọc file khoá (`~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `.env*`, `.agents/state/*.env`).
- Thời gian tối đa: 15 phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
