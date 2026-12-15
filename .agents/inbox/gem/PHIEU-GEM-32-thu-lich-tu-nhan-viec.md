# PHIEU-GEM-32: Thử Gem tự nhận việc theo lịch (kế hoạch đội hình 1c, anh Long duyệt 15/12/2026)

- Bậc R0, mốc cha `M-NEN`. Đây là **phiếu thử**: chỉ đo xem lượt chạy theo lịch của Gemini.app có đọc được và ghi được file trên Mac không. Không làm phiếu nào khác trong lượt chạy theo lịch.
- Phạm vi mở luật: chỉ tính năng lịch có sẵn của Gemini (scheduled action) trên tài khoản chính chủ của anh. Không dùng `agy`/Antigravity, không script bấm giao diện.
- Ghi được: `.agents/inbox/claude/TU-GEM-2026-12-15-32-lich.md`, `work/2026-12-15-gem/BAO-CAO-GEM-32.md`. Cấm ghi chỗ khác.

## Việc
1. **Lượt thường (bây giờ):** tạo một lịch (scheduled action) trong Gemini.app, giờ chạy **00:10 ngày 16/12**, chạy 1 lần, nội dung: «Đọc `.agents/inbox/gem/PHIEU-GEM-32-thu-lich-tu-nhan-viec.md`, làm mục 2». Nếu Gemini không có tính năng lịch, hoặc lịch không truy cập được file Mac, thì ghi lý do vào báo cáo rồi dừng. Gặp bước cần anh bấm thì ghi rõ bước đó.
2. **Lượt theo lịch (00:10 ngày 16/12):** ghi file `.agents/inbox/claude/TU-GEM-2026-12-15-32-lich.md`, 3 dòng: giờ chạy thật; tên 3 file mới nhất trong `.agents/inbox/gem/` (để chứng minh đọc được thư mục); câu «lich-ok».
3. Báo cáo `work/2026-12-15-gem/BAO-CAO-GEM-32.md`: tạo lịch bằng cách nào (các bước), giới hạn thấy được (số lịch tối đa, có quyền đọc/ghi file không, có cần mở app không).

## Điều kiện đạt (chỉ huy tự kiểm)
- File `TU-GEM-2026-12-15-32-lich.md` có thời điểm sửa trong khoảng 00:10–00:40 ngày 16/12, và 3 tên file khớp `ls -t .agents/inbox/gem | head -3` lúc đó.
- Không có file đó thì 1c **chưa chạy được**: chỉ huy báo anh, giữ cách cũ (anh nhắc Gem).
