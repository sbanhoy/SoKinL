# Báo cáo & Đề nghị chỉ huy: Đưa các nhánh về `main` (`sbanhoy/SoKinL`)

- **Người gửi**: Gem (15/12/2026), theo chỉ đạo của anh Long.
- **Đối tượng nhận**: Chỉ huy.
- **Đề nghị**: Chỉ huy duyệt phương án và giao **Gem** là người trực tiếp thực hiện phần gom/tạo PR/merge trên GitHub (Gem đã kết nối sẵn GitHub MCP Server với tài khoản `sbanhoy`).

## 1. Hiện trạng nhánh (kiểm tra ngày 15/12/2026)

Trên GitHub (`sbanhoy/SoKinL`) và máy Mac hiện có 3 nhánh:

1. **`main`**:
   - Dừng ở lần merge PR #1 và PR #2 ngày **09/12/2026** (`967b7ec`).
   - Không bật branch protection (`protected: false`).
2. **`feat/ds-tao-anh`** (nhánh làm việc chính hiện tại):
   - Đang **đi trước `main` 58 commit** (toàn bộ công việc từ 09/12 đến 15/12 đều commit vào đây nên `main` bị đứng lại).
   - Trong đó, **11 commit mới nhất ở máy Mac** (từ `0b3a3f6` đến `bbf4771`) **chưa push lên `origin/feat/ds-tao-anh`** (remote đang dừng ở `9ae2c1b`).
   - Working tree cục bộ còn nhiều file sửa dở/mới tạo chưa commit: các phiếu ca trực/hàng chờ trong `.agents/night-queue/`, `.agents/night-queue-shadow/`, `.agents/tasks/`, `.agents/inbox/`, cùng một số chỉnh sửa ở `skills/minimal-talking-head/`, `tools/night/`, `tools/tg/`, `assets/reusable/`, `map/`.
3. **`feat/harness2-code-adapter`**:
   - Nhánh cũ, tụt sau `main` **311 commit** và **0 commit riêng** chưa vào `main`.

## 2. Đề xuất kế hoạch thực hiện (xin giao cho Gem làm)

1. **Xử lý nhánh cục bộ & 11 commit chờ push**:
   - Giữ nguyên working tree đang chạy dở (không tự ý `git add -A` để tránh lẫn phiếu ca trực/file tạm của chat khác), hoặc chỉ commit thêm những file chỉ huy xác nhận đã xong.
   - Push **11 commit** đã hoàn chỉnh trên `feat/ds-tao-anh` lên GitHub (`git push origin feat/ds-tao-anh`, hoặc dùng `origin-ssh` nếu HTTPS vướng keychain).
2. **Mở PR và merge vào `main`**:
   - Gem tạo Pull Request từ `feat/ds-tao-anh` → `main` trên `sbanhoy/SoKinL` qua GitHub MCP Server, tổng hợp rõ các mốc dọn repo, đổi tên `sokinl-*`, vá `minimal-talking-head`, và tiến hành merge khi chỉ huy duyệt.
3. **Dọn nhánh thừa**:
   - Xóa nhánh `feat/harness2-code-adapter` (trên remote và local) vì không còn commit riêng nào.
   - Theo ý chỉ huy: giữ `feat/ds-tao-anh` làm nhánh dev tiếp hay chuyển hẳn sang làm trên `main`.

## 3. Điểm cần chỉ huy chốt trước khi Gem chạy

- Có đẩy trước **58 commit đã commit** trên `feat/ds-tao-anh` lên `main`, hay cần gộp thêm file nào đang sửa dở trong working tree?
- Sau khi merge xong, có xóa luôn nhánh `feat/ds-tao-anh` không?
- Xác nhận giao **Gem** thực hiện các bước trên.
