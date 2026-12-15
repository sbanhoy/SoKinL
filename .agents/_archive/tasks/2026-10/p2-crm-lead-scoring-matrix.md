# Task: P2 Kinh Doanh & CRM — Ma Trận Chấm Điểm Lead B2B & Quy Trình Báo Giá Tự Động In 3D

Phòng chủ trì: P2 — Kinh doanh, CRM & Dịch vụ khách hàng
Trưởng phòng: Thu Hà | Chuyên viên: Minh Tuấn, Lan Chi

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=15
risk=normal
dept=p2
approved_by=lead
approved_at=2026-10-28T13:25:00+07:00
write_scope=data/sales/p2-lead-matrix-and-pricing-sop.md
qc=test -f data/sales/p2-lead-matrix-and-pricing-sop.md
qc=grep -q 'Ma Trận Chấm Điểm Lead' data/sales/p2-lead-matrix-and-pricing-sop.md
qc=grep -q 'Bảng Tính Báo Giá Nhanh' data/sales/p2-lead-matrix-and-pricing-sop.md
qc=grep -q 'Kịch Bản Phản Hồi 5 Phút' data/sales/p2-lead-matrix-and-pricing-sop.md
qc=grep -q 'Quy Trình Bảo Hành & In Lại' data/sales/p2-lead-matrix-and-pricing-sop.md
-->

## 1. Bối cảnh & Mục tiêu
Khi các chiến dịch của Phòng 1 thu hút khách hàng tiềm năng đến Web Studio và xem các mẫu in 3D (Vali chống sốc, Thiết bị IoT, Chai mỹ phẩm, Khối tinh thể), Phòng 2 cần có một hệ thống chuẩn hóa để:
1. Phân loại và chấm điểm chất lượng lead ngay khi có thông tin liên hệ.
2. Cung cấp báo giá sơ bộ tự động trong 5 phút dựa trên kích thước mm và vật liệu in.
3. Kịch bản chốt deal và quy trình hậu mãi, bảo hành in lại chuyên nghiệp.

Tài liệu cần được lưu tại: `data/sales/p2-lead-matrix-and-pricing-sop.md`.

## 2. Yêu cầu chi tiết nội dung đầu ra (`data/sales/p2-lead-matrix-and-pricing-sop.md`)

### Phần 1: Ma Trận Chấm Điểm Lead (Lead Scoring Matrix)
- Thang điểm 100 điểm:
  - Ngân sách (Budget): Dưới 500k (10đ), 500k - 2tr (25đ), 2tr - 10tr (40đ), >10tr (50đ).
  - Tình trạng file thiết kế (Authority/Asset): Chỉ có ý tưởng/ảnh vẽ tay (10đ), Có file phác thảo 2D (20đ), Đã có file 3D CAD/STEP/STL sẵn sàng in (30đ).
  - Nhu cầu thời gian (Need/Timeline): Cần gấp trong 24h - 48h (20đ), Cần trong 1 tuần (15đ), Chỉ tham khảo giá (5đ).
- Phân luồng xử lý:
  - Lead Hot (Điểm >= 75): Gọi điện trực tiếp trong 15 phút, gửi demo 3D và báo giá chính thức.
  - Lead Warm (Điểm 50 - 74): Nhắn Zalo/Telegram kèm kịch bản tư vấn và link xem 3D Showcase.
  - Lead Cold (Điểm < 50): Đưa vào chuỗi email/bot chăm sóc tự động, gửi tài liệu hướng dẫn in 3D.

### Phần 2: Bảng Tính Báo Giá Nhanh (Quick Quote Formula & Table)
- Công thức tính giá bán lẻ và B2B:
  `Giá = (Khối lượng gram * Đơn giá nhựa) + (Thời gian in giờ * Phí máy 20.000đ/h) + Phí xử lý hoàn thiện + Biên lợi nhuận (35 - 50%)`.
- Bảng đơn giá chuẩn cho 4 preset tiêu biểu:
  1. Vali Chống Sốc (PETG/ABS, 450g, 12h in): Giá dự kiến ~ 380.000đ - 450.000đ.
  2. Vỏ Thiết Bị IoT (PLA Tough, 120g, 4h in): Giá dự kiến ~ 110.000đ - 140.000đ.
  3. Chai Mỹ Phẩm Mẫu (Resin SLA, 85g, 6h in): Giá dự kiến ~ 160.000đ - 210.000đ.
  4. Khối Tinh Thể Trang Trí (Resin trong suốt, 95g, 7h in): Giá dự kiến ~ 180.000đ - 240.000đ.
- Chính sách chiết khấu số lượng: 5-10 cái (-10%), 11-50 cái (-20%), >50 cái (-30%).

### Phần 3: Kịch Bản Phản Hồi 5 Phút (Omnichannel Outreach Script)
- Mẫu tin nhắn Zalo/Telegram/Email phản hồi tức thì khi khách để lại thông tin.
- Hướng dẫn khách hàng mở 3D Showcase và bấm "Xuất Blueprint SVG" để xác nhận kích thước chuẩn trước khi in.
- Kịch bản xử lý khi khách chê giá đắt hoặc so sánh với các xưởng in truyền thống.

### Phần 4: Quy Trình Bảo Hành & In Lại (Reprint SOP)
- Cam kết 100% in lại miễn phí nếu lỗi do kỹ thuật: cong vênh quá dung sai ±0.2mm, nứt gãy lớp in, sai kích thước.
- Thời gian tiếp nhận khiếu nại và phản hồi phương án xử lý: trong vòng 4 giờ làm việc.
- Thời gian in lại và giao hàng hỏa tốc: trong vòng 24 giờ.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria)
- File tạo đúng tại: `data/sales/p2-lead-matrix-and-pricing-sop.md`.
- Có đủ 4 đề mục lớn theo đúng tiêu chuẩn QC:
  1. "Ma Trận Chấm Điểm Lead"
  2. "Bảng Tính Báo Giá Nhanh"
  3. "Kịch Bản Phản Hồi 5 Phút"
  4. "Quy Trình Bảo Hành & In Lại"
- Bảng biểu rõ ràng, số liệu giá cả thực tế, logic chặt chẽ.
