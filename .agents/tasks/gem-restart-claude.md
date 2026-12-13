# Task: gem-restart-claude — Khởi động lại app Claude, mở chat mới gắn Content Creater, chọn Sonnet trung bình, gõ "nối thư mục"

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=10
risk=R1
approved_by=gem
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-12T11:26+07:00
map_note=khong-doi: khởi động lại app Claude, mở chat mới gắn thư mục Content Creater, chọn model Sonnet trung bình, gõ và gửi "nối thư mục"
muc_tieu_cha=M-NEN
write_scope=.agents/runs/gem-restart-claude/**
qc=pgrep -x Claude
-->

## Mục tiêu
Thực hiện tuần tự 4 bước trên ứng dụng Claude Desktop (macOS) theo yêu cầu của anh Long:
1. **Khởi động lại app Claude**:
   - Thoát app `Claude` (`osascript -e 'tell application "Claude" to quit' || true`), chờ tắt hẳn (nếu còn treo sau 5 giây thì `pkill -x Claude || true`, chờ thêm 2 giây).
   - Mở lại `open -a "Claude"`, chờ cửa sổ app sẵn sàng (~3–5 giây).
2. **Mở 1 chat Claude mới có gắn thư mục `Content Creater`**:
   - Dùng `osascript` / System Events (hoặc công cụ GUI trên macOS) tạo chat mới (`Cmd+N` hoặc nút New chat) và gắn thư mục `/Users/luongthanhvanlong/VScode/Content Creater` (Cowork / local folder `Content Creater`).
3. **Chọn model Sonnet mức trung bình**:
   - Trong bộ chọn model của chat mới, chọn `Sonnet` mức trung bình (medium / mặc định).
4. **Gõ và gửi chat**:
   - Nhập đúng nội dung `nối thư mục` vào ô chat và nhấn gửi (`Enter`).

Nếu bước GUI nào bị chặn quyền Accessibility hoặc không xác định được nút trên giao diện Claude Desktop, ghi rõ bước đã làm được và bước cần anh Long bấm tay vào `RESULT.md`. Không sửa bất kỳ file nào trong repo.

## Acceptance (đo được)
- [ ] `pgrep -x Claude` trả về PID mới của app Claude đang chạy (`exit 0`).
- [ ] Đã mở chat mới gắn thư mục `/Users/luongthanhvanlong/VScode/Content Creater`, chọn Sonnet trung bình, và gửi tin nhắn `nối thư mục` (hoặc ghi rõ nếu thiếu quyền GUI/Accessibility).

## Lệch spec
- Ghi rõ mọi thay đổi so với spec (nếu không có ghi `không`).
