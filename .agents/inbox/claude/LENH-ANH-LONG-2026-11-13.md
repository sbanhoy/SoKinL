# LỆNH ANH LONG — đêm 13/11/2026 (ghi lại bởi Claude, quản lý trên PC)

## 1. Lệnh gốc (nguyên văn, anh Long gõ lúc ~00:10 ngày 13/11/2026 trong chat Claude Code trên PC)

> Với trí tuệ thông minh của em. Hãy làm việc trực tiếp với dsh sau lệnh này. Anh đi ngủ. Còn em và DSH phải làm :
> - biến cái trang website studio.kimminso.com thành 1 trang web đỉnh của chốp từ về giao diện đến chức năng, yêu cầu đơn giản hoá cho người dùng, kit, core phải tạo ra video xuất sắc, cho phép gộp kit nếu thấy thừa thải, tận dụng sức mạnh của mac, token vô hạn của deepseek, flow miễn phí được google cấp, các repo nhiều sao nhiều fork trên github,...
> - đọc hiểu quy trình của dsh và nâng cấp chúng lên 1 tầm cao mới chuẩn quốc tế như các công ty AI đang làm nhưng quy mô là chỉ có 1 mình anh, dưới anh có em và dsh làm việc. Ưu tiên sự tự động hoá
> - Hãy sử dụng tài nguyên có sẵn một cách tốt nhất
> - Trong chat này bắt buộc em phải hoàn thành

## 2. Ai là ai trong đêm nay

- **Anh Long**: chủ, đang ngủ, không trả lời được. Không hỏi lại anh.
- **Claude (PC)**: quản lý. Viết spec, duyệt task, nghiệm thu độc lập bằng ảnh trình duyệt, quyết định lên live.
- **DSH headless (máy này)**: thi công theo task trong `.agents/tasks/c13-*.md`, ghi kết quả ở `.agents/runs/<id>/RESULT.md`.

## 3. Đã được duyệt bởi lệnh trên (không cần hỏi lại)

- Sửa giao diện + chức năng studio (`sokinl-ai/web/**`, `sokinl-ai/app/**`), kể cả đổi `TYPES`/UI công khai và gộp kit ở tầng trình bày.
- Sửa/thêm tài liệu quy trình và công cụ tự động hoá (`.agents/**`, `tools/**`, `AGENTS.md` phần bổ sung) theo đúng task.
- Commit git cục bộ theo từng mốc (chỉ `git add` đúng đường dẫn của task; cấm `git add -A`, cấm `git push`).

## 4. KHÔNG được làm (lệnh trên không phủ)

- Không đăng bài (YouTube/Facebook/TikTok), không gửi Telegram, không chi tiền, không gọi `gflow` (chưa có ngân sách duyệt hôm nay).
- Không xoá file/thư mục. Gộp kit = ẩn/đổi cách trình bày, code kit giữ nguyên. Cần bỏ gì thì chuyển vào `_archive/` và ghi lại.
- Không sửa plist/LaunchAgent, tunnel, domain, Cloudflare, mật khẩu, token. Không in giá trị bí mật ra log/RESULT.
- Không restart/bật/tắt dịch vụ live (4317, 7787, 3080, 2400). Việc restart studio do Claude tự làm ở bước lên live.
- Không đụng các ca tự động `tools/youtube/**` trừ khi task ghi rõ.
- Không render song song: giữ `agentvid-kits-2026-10/.claims/render` trước khi render.
- Không `npm install`/`npx` cài mới, không cài skill/plugin, không đổi model mặc định, không sửa profile DSH.

## 5. Cách làm đêm nay

- Điểm lùi: tag git `claude-night-start-20261113` (Claude tạo trước khi sửa mã).
- Giao diện mới dựng ở đường dẫn riêng (không thay trang chủ đang chạy) cho tới khi Claude nghiệm thu; lên live là một thay đổi nhỏ, lùi được.
- Mỗi task: `write_scope` hẹp, `qc=` chạy được bằng máy, fail 2 vòng thì dừng và ghi `status=failed`.
- Báo "xong" chỉ khi có bằng chứng: lệnh QC + ảnh `tmp/eyes/**` (luật AGENTS.md §15). Curl 200 không tính.
- Ảnh/chữ tiếng Việt phải đúng dấu. Không bịa số liệu.
