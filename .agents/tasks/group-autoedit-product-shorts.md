# Task: Tích Hợp Module Tạo Video Ngắn Bán Hàng Từ URL Sản Phẩm (Product URL → Shorts 9:16)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
# resource: normal | render (render = độc quyền 1/lúc; tự bật nếu write_scope chứa .claims/render)
resource=normal
# depends_on: tên task phải xong trước; để trống nếu độc lập
depends_on=
# subagents: allow = cho worker chia subagent song song khi task lớn; no = 1 agent
subagents=no
approved_at=2026-10-27T11:00+07:00
write_scope=tools/product-url-to-shorts.py
write_scope=tools/product-url-to-shorts.sh
write_scope=.agents/tasks/group-autoedit-product-shorts.md
qc=test -f tools/product-url-to-shorts.py || test -f tools/product-url-to-shorts.sh
qc=grep -qi "shorts\|product" tools/product-url-to-shorts.*
qc=grep -qi "9:16\|1080" tools/product-url-to-shorts.*
-->

## Mục tiêu

Xây dựng module chuyển đổi URL sản phẩm thương mại điện tử thành cấu trúc video ngắn bán hàng 9:16 (1080×1920) chuẩn SoKinL AI Studio, kế thừa tư duy phân tích hook bán hàng và dàn trang từ `studio-groups/autoedit/openshorts` (7.1k⭐, MIT). Module nhận URL sản phẩm (Shopee, TikTok Shop, landing page), trích xuất thông tin trọng tâm (tiêu đề, giá, 3 tính năng giải quyết nỗi đau), và tự động tạo file `brief.md` cùng `shotlist.json` tương thích với các kit video SoKinL AI hiện có (`sokinl-kit-farm-market` hoặc `sokinl-kit-product-promo`).

## Input

- Tham khảo mã nguồn & kỹ thuật: `studio-groups/autoedit/openshorts/` (`skills/openshorts/SKILL.md`, `mcp_server.py`, `saasshorts.py`)
- Brand kit & cấu trúc SoKinL AI: `sokinl-brand/` và 6 kit video 9:16
- Tài liệu kỹ thuật: `.agents/catalog/GROUP-AUTOEDIT.md`

## Việc phải làm

1. Khảo sát luồng phân tích sản phẩm và trích xuất điểm nhấn (hook & selling points) trong `studio-groups/autoedit/openshorts`.
2. Xây dựng script `tools/product-url-to-shorts.py` hỗ trợ các tham số:
   - `--url <product_url>`: URL sản phẩm cần tạo video.
   - `--kit <kit-name>`: Chọn kit tương ứng (mặc định: `product-promo` hoặc `farm-market`).
   - `--out-dir <path>`: Thư mục lưu trữ kết quả phân tích và shotlist.
   - `--duration <sec>`: Thời lượng video mục tiêu (mặc định: 15s cho ads bán lẻ, 30s cho explainer).
3. Script thực hiện:
   - Thu thập metadata sản phẩm (giả lập hoặc fetch meta tags HTML: title, price, images, description).
   - Dàn dựng kịch bản 3 hồi chuẩn TikTok/Reels: (1) 3s Hook giật sự chú ý, (2) 7s Demo tính năng vượt trội, (3) 5s Call To Action (giảm giá/đặt hàng).
   - Xuất file cấu hình `shotlist.json` định dạng chuẩn 9:16 (1080×1920) có thể đưa trực tiếp vào engine render của SoKinL AI.
4. Tạo script wrapper `tools/product-url-to-shorts.sh` để dễ dàng kiểm thử từ CLI.

## Acceptance (đo được)

- [x] File `tools/product-url-to-shorts.py` và/hoặc `tools/product-url-to-shorts.sh` tồn tại và có quyền thực thi.
- [x] Chạy lệnh thử nghiệm sinh ra file cấu hình `shotlist.json` chứa thông số chuẩn dọc `9:16` và độ phân giải `1080,1920`.
- [x] Tất cả các kiểm tra `qc=` đều vượt qua.
- [x] Không sửa đổi file ngoài `write_scope`.
- [x] Báo cáo kết quả bằng JSON đúng schema.

## Ràng buộc

- Chuẩn video: 9:16 (1080×1920), 30fps, tiếng Việt có dấu.
- Thời lượng: 15s cho quảng cáo sản phẩm.
- Không bịa thông tin sản phẩm hoặc cam kết sai sự thật.

## Báo cáo cần có

- Tóm tắt; file đã ghi; kết quả kiểm thử mẫu; việc tiếp theo.
