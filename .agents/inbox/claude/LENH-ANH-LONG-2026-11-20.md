# LỆNH ANH LONG — 20/11/2026 (ghi lại bởi Claude Team, quản lý chạy trên Mac mini)

## 1. Lệnh gốc (anh Long gõ trong chat Claude Team ngày 20/11/2026)

> nếu có công việc nào của DSH đụng tới Skill minimal-talking-head thì em nói nó không được đụng tới mà đợi claude cá nhân vào xử lý. Việc của em là : Nói chuyện và hiểu toàn bộ từ lịch sử, định hướng mà anh và nó đã dày công xây dựng từ thời khai thiên lập địa. Sau đó Em hướng dẫn, sửa các lỗi mà nó đang gặp phải

## 2. Ai là ai từ 20/11

- **Anh Long:** chủ.
- **Claude Team (Mac mini, chạy tại chỗ):** quản lý mới, giao việc cho DSH headless trực tiếp, không qua SSH.
- **Claude PC:** vẫn làm tới 15/12/2026, giữ riêng `skills/minimal-talking-head/`.
- **DSH:** thi công.

## 3. Luật cứng mới

- `skills/minimal-talking-head/`: DSH **không đụng** (không ghi, không chạy, không render, không dọn). Gặp việc đụng tới thì `status=blocked`, lý do "chờ Claude PC". Chi tiết ở `AGENTS.local.md` mục 0b.

## 4. Phạm vi đã duyệt cho Claude Team

- Đọc toàn bộ lịch sử: git, `.agents/**`, `docs/**`, `~/.dsh/sessions` (chỉ đọc, không chép bí mật).
- Viết báo cáo vào `.agents/reports/**`.
- Chẩn đoán lỗi DSH, viết task sửa lỗi theo PROTOCOL v2. Việc sửa vẫn theo bậc rủi ro: R1 Claude Team duyệt; R3 (bảo mật, key, plist, tunnel, xoá dữ liệu, đăng bài, chi tiền) chỉ anh duyệt từng lần.
