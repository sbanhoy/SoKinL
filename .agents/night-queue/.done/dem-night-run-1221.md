# Task: Đếm số đêm night-run ổn định từ run-ledger (chỉ đọc, shadow)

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
approved_at=2026-12-21T06:12:00+07:00
map_note=khong-doi: chi doc va ghi bao cao dem so lieu trong .agents/reports/dem-night-run-1221
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/reports/dem-night-run-1221/**
qc=test -s .agents/reports/dem-night-run-1221/BAO-CAO.md
qc=grep -Eq '^(SO_DEM_ON_DINH|DANH_SACH_NGAY|KET_LUAN)=' .agents/reports/dem-night-run-1221/BAO-CAO.md
-->

## Mục tiêu
Đếm bằng số liệu thật số đêm night-run ổn định liên tiếp gần nhất và tổng số đêm đạt, đối chiếu mốc `M2412-NIGHT10` (night-run ổn định ≥10 đêm trước 24/12), để biết còn thiếu bao nhiêu đêm. Chỉ đọc, không chạy night-run.

## Input
- `.agents/state/run-ledger.csv` (sổ chạy; lọc các run night-run/night liên quan).
- Danh sách thư mục `.agents/runs/` (chỉ đọc tên/ngày và RESULT/QC của các run night-run liên quan).
- `NOW.md` mục 1 và `map/kenh/lo-trinh.md` mốc `M2412-NIGHT10` (chỉ đọc).
- Có thể dùng file trạng thái/kế hoạch night trong workspace nếu tồn tại (chỉ đọc), ghi rõ đường dẫn.

## Việc phải làm
1. Xác định nguồn và tiêu chí "đêm night-run ổn định" từ dữ liệu đọc được (run done, không QC FAIL, exit 0 nếu có); nêu rõ tiêu chí và giả định nếu tài liệu không định nghĩa sẵn.
2. Lập danh sách ngày/đêm có night-run ổn định, đếm chuỗi liên tiếp gần nhất và tổng số đêm đạt; chỉ rõ 10 ngày gần nhất đạt/không đạt.
3. Ghi `.agents/reports/dem-night-run-1221/BAO-CAO.md` có đúng các dòng khoá `SO_DEM_ON_DINH=`, `DANH_SACH_NGAY=`, `KET_LUAN=` (kèm bảng chi tiết và nguồn dữ liệu).
4. Không sửa file ngoài `write_scope`, không chạy `night-run.sh` hay task nào, không gọi mạng, không gửi Telegram.

## Acceptance (đo được)
- [ ] `.agents/reports/dem-night-run-1221/BAO-CAO.md` tồn tại, có đủ 3 dòng khoá và số đếm khớp danh sách ngày nêu trong báo cáo.
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc và ghi trong `write_scope`; không xoá, không mạng, không push, không launchctl.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
