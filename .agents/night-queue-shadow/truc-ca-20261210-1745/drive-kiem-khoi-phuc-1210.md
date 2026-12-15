# Task: Kiểm Drive mount và thử đọc khôi phục một file RM (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=25
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T17:45+07:00
map_note=khong-doi: task chỉ đo trạng thái Drive, không sửa hệ thống
muc_tieu_cha=M1208-DRIVE
write_scope=.agents/runs/drive-kiem-20261210/**
qc=test -s .agents/runs/drive-kiem-20261210/BAO-CAO.md
qc=grep -c "GoogleDrive" .agents/runs/drive-kiem-20261210/BAO-CAO.md
-->

## Mục tiêu
Trả lời bằng bằng chứng: bản lên Drive còn truy cập được không, bản dựng có còn RM không, và một file nhỏ đọc lại được từ Drive (thử khôi phục). Không mount, không đồng bộ, không sửa gì.

## Input
- `~/Library/CloudStorage/` (chỉ đọc): liệt kê thư mục Drive đang có.
- `map/kenh/lo-trinh.md` mục `M1208-DRIVE` và mục "Hiện trạng so với mốc 08/12".
- Bản dựng RM trong workspace (tìm bằng `glob`/`ls`, không đoán đường dẫn).

## Việc phải làm
1. Liệt kê thư mục `GoogleDrive-*` trong `~/Library/CloudStorage`, ghi tên chính xác và trạng thái đọc được/không.
2. Nếu đọc được: chọn 1 file nhỏ (< 5 MB) nghi là bản RM, chép sang `.agents/runs/drive-kiem-20261210/` và so kích thước + `shasum` nguồn/đích.
3. Kiểm bản dựng RM trong workspace có còn file RM không (đếm, liệt kê 5 đường dẫn mẫu).
4. Kết luận từng ý: `đạt` / `chưa đạt` / `không đo được`, kèm lệnh đã chạy.

## Acceptance (đo được)
- [ ] `BAO-CAO.md` có mục Drive, mục bản dựng RM, mục thử khôi phục, mỗi mục có lệnh + kết quả.
- [ ] Có ít nhất một dòng chứa chuỗi `GoogleDrive`.
- [ ] Không mount, không tạo symlink, không xoá, không gọi mạng.

## Ràng buộc
- Chỉ đọc ngoài workspace, chỉ ghi trong `.agents/runs/drive-kiem-20261210/`.
- Không `launchctl`, không push, không cài đặt, không sửa `sokinl-ai`.
- Thời gian tối đa: 25 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
