# Task: Báo trạng thái Pro hết hạn và PHIEU-PRO-06 (chỉ đọc)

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
map_note=khong-doi: task chỉ đọc và ghi báo cáo trong .agents/runs, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/runs/bao-pro-het-han-1216/**
qc=test -s .agents/runs/bao-pro-het-han-1216/BAO-CAO.md
qc=grep -q "^| " .agents/runs/bao-pro-het-han-1216/BAO-CAO.md
qc=grep -q "PHIEU-PRO-06" .agents/runs/bao-pro-het-han-1216/BAO-CAO.md
-->

## Mục tiêu
Báo quản lý/anh biết Pro cá nhân đã hết hạn 15/12/2026, tài nguyên `assets/reusable/brooks-thu/` vẫn gán cho Pro, và trạng thái phiếu `PHIEU-PRO-06`, để anh quyết người nhận mới. Kế hoạch ngày 16/12 giao cho `M-NEN` (risk R0).

## Input
- `map/kenh/lo-trinh.md` mục "Ràng buộc thời gian" (chỉ đọc).
- `NOW.md` mục 8 (chỉ đọc).
- `.agents/decisions/` tìm phiếu/tài liệu mã `PHIEU-PRO-06` (chỉ đọc).
- `assets/reusable/brooks-thu/` chỉ kiểm tra tồn tại nếu cần.
- Không đọc file khoá, `.agents/config/*.yml`, `.env*`.

## Việc phải làm
1. Xác nhận từ `lo-trinh.md` mốc Pro cá nhân hết hạn (15/12/2026) và ghi nguồn.
2. Tìm tài liệu `PHIEU-PRO-06` trong `.agents/decisions/` (cả pending/history nếu có), ghi trạng thái hiện tại và đường dẫn bằng chứng.
3. Ghi `.agents/runs/bao-pro-het-han-1216/BAO-CAO.md` có bảng Markdown bắt đầu bằng `| ` với các cột: hạng mục, trạng thái/bằng chứng, nguồn; kết luận rõ: Pro hết hạn ngày nào, tài nguyên `brooks-thu` đang gán cho ai, `PHIEU-PRO-06` đang ở trạng thái nào, cần anh quyết gì.
4. Không sửa phiếu, không ghi `.agents/decisions/pending/`, không gửi Telegram, không gọi mạng.

## Acceptance (đo được)
- [ ] `.agents/runs/bao-pro-het-han-1216/BAO-CAO.md` tồn tại, không rỗng, có bảng Markdown và chứa `PHIEU-PRO-06`.
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec; không lệch ghi đúng chữ `không`.
