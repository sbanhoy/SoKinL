# Task: P1 Marketing — Chiến Dịch Nội Dung & Video Ngắn Dịch Vụ Thiết Kế & In 3D Đa Dòng Sản Phẩm

Phòng chủ trì: P1 — Chiến lược thị trường, Marketing & Tăng trưởng
Trưởng phòng: Mai Anh | Chuyên viên: Bảo Ngọc, Quốc Huy

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=15
risk=normal
dept=p1
approved_by=lead
approved_at=2026-10-28T13:25:00+07:00
write_scope=data/marketing/p1-3d-print-campaign.md
qc=test -f data/marketing/p1-3d-print-campaign.md
qc=grep -q 'Vali Chống Sốc' data/marketing/p1-3d-print-campaign.md
qc=grep -q 'Thiết Bị IoT' data/marketing/p1-3d-print-campaign.md
qc=grep -q 'Chai Mỹ Phẩm' data/marketing/p1-3d-print-campaign.md
qc=grep -q 'Khối Tinh Thể' data/marketing/p1-3d-print-campaign.md
-->

## 1. Bối cảnh & Mục tiêu
Hệ thống 3D Showcase trên Web Studio của SoKinL AI vừa hoàn thiện tính năng xuất Bản vẽ kỹ thuật Blueprint SVG và bảng thông số SKU in 3D cho 4 dòng sản phẩm:
1. `hard-case`: Vali Chống Sốc (Chống va đập IP67, nhựa PETG/ABS, ứng dụng đựng flycam/thiết bị đo).
2. `tech-gadget`: Thiết Bị IoT (Vỏ module cảm biến thông minh, khe tản nhiệt, nhựa PLA Tough).
3. `cosmetic-bottle`: Chai Mỹ Phẩm (Vỏ chai cao cấp thiết kế công thái học, nhựa Resin/PETG trong suốt).
4. `parametric-crystal`: Khối Tinh Thể (Quà tặng decor hình học tham số, hiệu ứng ánh sáng, Resin SLA).

Nhiệm vụ của Phòng 1 (Marketing & Tăng trưởng) là xây dựng **Bộ tài liệu chiến dịch truyền thông đa kênh toàn diện** được lưu tại `data/marketing/p1-3d-print-campaign.md`.

## 2. Yêu cầu chi tiết nội dung đầu ra (`data/marketing/p1-3d-print-campaign.md`)
Tài liệu cần cấu trúc rõ ràng, chuyên nghiệp, tiếng Việt chuẩn xác:

### Phần 1: Thông điệp cốt lõi & Định vị chiến dịch
- Slogan & Big Idea: "Từ Bản Vẽ Kỹ Thuật Đến Hiện Thực In 3D Trong 24 Giờ".
- 3 giá trị khác biệt: Xem trước 3D thời gian thực trên web, Tải Blueprint SVG tức thì, Độ chính xác cơ khí cao.

### Phần 2: Bộ 4 Kịch bản Video Ngắn 9:16 (TikTok / Reels / Shorts)
Mỗi sản phẩm có 1 kịch bản chi tiết 15s - 30s:
- **Video 1 (Vali Chống Sốc - Hard Case):**
  - Hook 3s đầu: Cảnh drop-test hoặc mô phỏng va đập.
  - Thân bài: Chi tiết bản vẽ Blueprint SVG và cấu trúc gân chịu lực.
  - Kêu gọi hành động (CTA): "Tải bản vẽ kỹ thuật và đặt in ngay tại SoKinL AI".
- **Video 2 (Thiết Bị IoT - Tech Gadget):**
  - Hook 3s: Lắp ráp module mạch điện tử vừa khít 100% vào vỏ in 3D.
  - Thân bài: Các khe tản nhiệt và khoang pin chuẩn mm.
  - CTA: "Bảo vệ linh kiện công nghệ của bạn bằng vỏ in 3D chuẩn xác".
- **Video 3 (Chai Mỹ Phẩm - Cosmetic Bottle):**
  - Hook 3s: Ánh sáng phản chiếu trên bề mặt bóng mịn như thủy tinh.
  - Thân bài: Nắp xoay ren kín nước, thiết kế định vị thương hiệu mỹ phẩm độc quyền.
  - CTA: "Sản xuất mẫu bao bì độc bản trước khi làm khuôn hàng loạt".
- **Video 4 (Khối Tinh Thể - Parametric Crystal):**
  - Hook 3s: Khối hình học ma trận khúc xạ ánh sáng huyền ảo trên bàn làm việc.
  - Thân bài: Cấu trúc toán học tham số phức tạp mà gia công truyền thống không làm được.
  - CTA: "Quà tặng công nghệ đậm chất tương lai từ SoKinL AI".

### Phần 3: Bài viết SEO Landing Page chuẩn kỹ thuật (800 - 1200 từ)
- Tiêu đề H1 hấp dẫn chứa từ khóa: "Dịch Vụ In 3D & Chế Tác Mẫu Vỏ Công Nghiệp Chuẩn Kỹ Thuật Tại SoKinL AI".
- Cấu trúc H2, H3 mạch lạc:
  - Quy trình 4 bước: Thiết kế 3D -> Xuất Schematic Blueprint -> In mẫu thử nghiệm -> Giao hàng toàn quốc.
  - Bảng so sánh vật liệu: PLA Tough, PETG, ABS, Resin kỹ thuật cao.
  - Bảng cam kết dung sai kỹ thuật (±0.15mm) và thời gian giao hàng.
  - Phần FAQ (5 câu hỏi thường gặp của khách hàng B2B về file in 3D, độ bền và chi phí).

## 3. Tiêu chí nghiệm thu (Acceptance Criteria)
- Ghi đúng file: `data/marketing/p1-3d-print-campaign.md`.
- Đầy đủ thông tin của cả 4 dòng sản phẩm: Vali Chống Sốc, Thiết Bị IoT, Chai Mỹ Phẩm, Khối Tinh Thể.
- Kịch bản video có shotlist rõ ràng, chỉ dẫn góc quay, âm thanh, thoại voiceover.
