# Nguồn Nhạc & Luật Bản Quyền Cho Xưởng Content

Tài liệu so sánh các nguồn nhạc nền (BGM) và quy định pháp lý, bản quyền áp dụng trong xưởng sản xuất video.

## 1. Bảng so sánh 3 nguồn nhạc

| Tiêu chí | CC0 Local Synth (Khuyên dùng) | ACE-Step (Local AI) | Suno AI (Cloud AI) |
| :--- | :--- | :--- | :--- |
| **Chi phí** | 0đ | 0đ | Trả phí thuê bao (Pro / Premier) |
| **Bản quyền & Pháp lý** | **CC0 1.0 Universal** (Public Domain), 100% sạch, an toàn tuyệt đối cho thương mại | **Apache-2.0**, mã nguồn mở chạy local | Rủi ro pháp lý cao: Đã settle + license với WMG, BMG, Believe; nhưng **UMG + Sony vẫn đang kiện** (đơn kiện thứ 2, tháng 9/2026, nhắm cả model v6) |
| **Phương thức sinh / API** | Python + numpy/scipy + FFmpeg synth local, deterministic theo fixed seed | Model khuếch tán âm thanh cục bộ (checkpoint ~8.3GB) | API chính thức tại `platform.suno.com` **đóng** (chỉ đăng nhập cho account đã cấp, không docs / pricing / self-serve, chỉ mở cho đối tác chọn lọc từ 7/2026). Các "Suno API" trôi nổi (sunoapi.org, sunor.cc, ttapi, gcui-art) dùng cookie bên thứ ba → vi phạm ToS, license thương mại không đảm bảo |
| **Giới hạn số lượng** | Không giới hạn số bài | Không giới hạn số bài | Từ 2026-09-03: Pro 20 bài/tháng, Premier 60 bài/tháng (export từ Suno Studio của Premier không giới hạn) |
| **Phần cứng & Hiệu năng** | Cực nhẹ, chạy tức thì trên mọi máy CPU (vài giây/track) | Nặng: Checkpoint ~8.3GB; macOS cần `--bf16 false`; M2 Max ≈ 26s cho 1 phút nhạc (27 steps), M4 16GB chậm hơn | Chạy trên cloud server của Suno |
| **Độ ổn định** | Deterministic: chạy lại cùng seed ra đúng bit-by-bit cùng file MP3 | Thay đổi theo seed / sampler | Phụ thuộc dịch vụ bên ngoài |

## 2. Chi tiết từng nguồn

### 2.1 CC0 Local Synth (Khuyên dùng mặc định)
- **Đặc điểm:** Tự tổng hợp âm thanh số từ đầu bằng thuật toán (additive oscillators, noise shaping, filter, convolution reverb, bus master).
- **Chi phí & bản quyền:** 0đ, deterministic, không dùng AI, không sample bên thứ ba, không giới hạn số bài.
- **Tình trạng:** Nguồn nhạc an toàn nhất, sẵn sàng 100% cho mọi dự án thương mại và khách hàng.

### 2.2 ACE-Step
- **Đặc điểm:** Giấy phép Apache-2.0, chạy hoàn toàn cục bộ trên máy.
- **Yêu cầu kỹ thuật:** Checkpoint nặng ~8.3GB. Trên macOS bắt buộc thêm tham số `--bf16 false`. Tốc độ đo được: Apple Silicon M2 Max mất khoảng 26 giây cho 1 phút nhạc (27 steps); trên chip M4 16GB sẽ chậm hơn.
- **Sử dụng:** Dự phòng nội bộ khi cần phong cách âm nhạc phức tạp mà phần cứng đáp ứng được.

### 2.3 Suno AI
- **Tình trạng API:** API chính thức có tại `platform.suno.com` nhưng **đóng** — chỉ cho phép đăng nhập đối với tài khoản được cấp riêng, không có tài liệu public, không có pricing tự phục vụ; từ tháng 7/2026 chỉ mở cho nhóm đối tác chọn lọc. Mọi bên rao bán "Suno API" (như sunoapi.org, sunor.cc, ttapi, repo open-source gcui-art) đều là giải pháp lách dùng cookie bên thứ ba → vi phạm nghiêm trọng Điều khoản Dịch vụ (ToS), bản quyền thương mại không được đảm bảo.
- **Chính sách giới hạn tải:** Áp dụng từ ngày 2026-09-03: gói Pro giới hạn tải 20 bài/tháng, gói Premier giới hạn 60 bài/tháng (riêng xuất file từ Suno Studio của gói Premier không giới hạn).
- **Tình hình pháp lý:** Suno đã dàn xếp (settle) và ký thoả thuận cấp phép với WMG, BMG, Believe; tuy nhiên **UMG và Sony vẫn đang tiếp tục khởi kiện** (đơn kiện thứ 2 vào tháng 9/2026, nhắm vào cả model v6).

## 3. Luật mix & sử dụng nhạc của xưởng

1. **Âm lượng nền:** Trong mọi bản dựng video, nhạc nền (BGM) phải được mix thấp hơn giọng đọc (voiceover) từ **12–18 dB** để đảm bảo lời thoại rõ ràng.
2. **Minh bạch bản quyền:** Mọi project khi xuất bản phải ghi thông tin license và nguồn nhạc vào thư mục `content-kit/` của project đó.
3. **An toàn thương mại:** Tuyệt đối **không dùng nhạc AI đang tranh chấp** (như Suno) cho các video thương mại, quảng cáo trả phí hoặc sản phẩm bàn giao cho khách hàng. Mặc định sử dụng thư viện CC0 local synth (`music-lib/`).
