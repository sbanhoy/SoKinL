# Research — Kit `option-compare` (Option compare — So sánh 3–4 lựa chọn dễ nhầm, 9:16)

Ngày làm: 2026-11-03. Người làm: Gemini Worker (theo spec DSH F6). Trạng thái: G1 xong, G2 xong, G3 chờ render mẫu.
Kit đích: `agentvid-motion-option-compare-basic-9x16` (engine HTML/CSS + Remotion/HyperFrames + Chrome + ffmpeg, khổ dọc 9:16).

---

## 1. Nguồn (≥3, có URL + ngày truy cập)

| # | Nguồn | Lấy được gì | Độ tin |
|---|---|---|---|
| 1 | [Nielsen Norman Group — Comparison Tables for Decision-Making](https://www.nngroup.com/articles/comparison-tables/) — truy cập 2026-11-03 | Nguyên tắc thiết kế bảng so sánh lựa chọn hỗ trợ ra quyết định: tối đa 3–4 phương án trên màn hình di động dọc để tránh quá tải nhận thức; giữ 1 trục so sánh nhất quán; phần kết luôn cần quy tắc lựa chọn (decision rule) rõ ràng thay vì để người xem tự suy diễn. | Cao (tổ chức nghiên cứu trải nghiệm người dùng số 1 thế giới) |
| 2 | [Kênh YouTube Fireship](https://www.youtube.com/@Fireship) — truy cập 2026-11-03 | Khuôn mẫu video so sánh công nghệ ngắn gọn (dòng video "Which tool to choose / X vs Y in 100 seconds"): mỗi lựa chọn được gán 1 biểu tượng và 1 đặc trưng cốt lõi ("Chọn khi..."), nhịp cắt dứt khoát 2.5–3.5s, kết bài bằng 1 câu chốt thực tế (rule-of-thumb). | Cao (chuẩn mực so sánh công nghệ dạng ngắn với hơn 3 triệu lập trình viên theo dõi) |
| 3 | [Kho biểu tượng mã nguồn mở Iconify](https://iconify.design) — truy cập 2026-11-03 | Thư viện biểu tượng kỹ thuật và thương hiệu (Simple Icons, Tabler); quy tắc sử dụng icon vector đơn sắc trắng trên nền tối để tối ưu nhận diện thị giác trên màn hình di động khi người xem tắt âm thanh; tuân thủ bản quyền biểu tượng thương hiệu (dùng để định danh, không sửa đổi logo). | Cao (kho vector icon chuẩn quốc tế với hơn 200.000 biểu tượng) |
| 4 | [TikTok Creative Center — Commercial Video Insights](https://ads.tiktok.com/business/creativecenter/inspiration/popular/pc/en) — truy cập 2026-11-03 | Thống kê hiệu suất video dạng tư vấn lựa chọn/so sánh: người xem giữ chân cao nhất khi hook nêu thẳng vấn đề phân vân thường gặp ("Đừng nhầm 3 công cụ này"), độ dài 40–56s đạt tỷ lệ hoàn thành video tối ưu, chữ hiển thị ngắn gọn tránh mép dưới. | Cao (dữ liệu phân tích hành vi người xem từ TikTok toàn cầu) |

Khảo sát thực tế các video dạng so sánh lựa chọn ("Which one to choose / X vs Y vs Z") cho thấy: người xem thường bị rối khi có quá nhiều thông số kỹ thuật vụn vặt; họ cần một người phân loại giúp theo tình huống sử dụng thực tế và chỉ rõ "khi nào thì nên chọn phương án nào".

---

## 2. Khuôn nội dung đo được từ video tham chiếu

Cấu trúc kịch bản chuẩn cho video 40–56 giây so sánh 3–4 lựa chọn dễ lẫn:

- **0–5s (Hook & Stack tổng quan):** Đặt ngay câu hỏi về sự phân vân thường gặp kèm hình ảnh xếp chồng các lựa chọn ("Đang phân vân giữa Notion, Obsidian và Apple Notes?", "Đừng nhầm 3 mô hình AI này"). Mỗi lựa chọn xuất hiện kèm 1 icon đặc trưng và âm thanh glitch/tick dứt khoát.
- **5–32s (Duyệt lần lượt 3–4 Option):** Mỗi lựa chọn được dành 1 phân cảnh CRT riêng biệt với màu tín hiệu đặc trưng (Option 1: cyan, Option 2: amber, Option 3: green, Option 4: magenta):
  - Tên lựa chọn (`name ≤ 12` ký tự).
  - Tối đa 3 chip đặc tính cốt lõi (`chip ≤ 19` ký tự).
  - 1 câu khẳng định kịch bản sử dụng (`answer ≤ 28` ký tự: "Chọn khi cần làm việc nhóm", "Chọn khi ưu tiên bảo mật offline").
  - 1 dòng chi tiết bổ trợ (`bullet ≤ 30` ký tự).
- **32–42s (Bảng Pick tổng kết):** Bảng ma trận gom lại 3–4 lựa chọn; mỗi dòng tóm tắt 1 lý do chọn; dòng cuối cùng đặt dấu hỏi chấm "?" tạo điểm dừng tò mò trước khi lật mở phương án đặc biệt.
- **42–50s (Focus option cuối — "Chỉ khi..."):** Lựa chọn cuối cùng luôn là phương án có điều kiện ràng buộc ngặt nghèo nhất (`kicker ≤ 26`, `alert ≤ 18`: ví dụ "Chỉ khi dự án có ngân sách lớn" hoặc "Chỉ khi bạn sẵn sàng tự vận hành server").
- **50–56s (Quy tắc ngón tay cái & Outro):** Đưa ra 2–3 dòng quy tắc thực chiến (`ruleLine ≤ 34`: "Dưới 10 người chọn A, trên 100 người chọn B") và kết thúc bằng outro nhận diện thương hiệu SoKinL AI.

**Quy chuẩn hình ảnh & âm thanh:**
- **Hình:** Giao diện màn hình CRT quét tia hoài cổ (`crt-signal-hud`), mỗi lựa chọn mang 1 màu tín hiệu độc lập do engine tự gán theo chỉ số (không đổi màu thủ công); icon vector đơn sắc màu trắng; chỉ dùng màu accent hổ phách (`#ffc21a`) cho phương án được khuyên dùng.
- **Nhịp:** Đổi cảnh hoặc chuyển thẻ mỗi 2.5–3.5 giây; hiệu ứng chuyển cảnh glitch nhẹ hoặc scanline dứt khoát; nhịp drum nhạc nền giữ nhịp ổn định.
- **Quy tắc chữ trên màn hình:** Tuân thủ chặt chẽ giới hạn advisory của theme: `name ≤ 12`, `chip ≤ 19`, `answer ≤ 28`, `bullet ≤ 30`, `kicker ≤ 26`, `ruleLine ≤ 34`, `alert ≤ 18`.
- **Thời lượng:** Ngân sách tổng thời lượng 40–56 giây (nhạc nền bundled 116 BPM kéo dài 63.49s, phần trống kết thúc ở khoảng 58s); kịch bản voiceover tiếng Việt khống chế nghiêm ngặt dưới 190 âm tiết (mục tiêu 46–52s).

---

## 3. Claim bị cấm & disclosure

- **Cấm:**
  - Cấm bịa đặt thông số kỹ thuật, giá gói cước hoặc tính năng không có thật của các phương án được so sánh.
  - Cấm dìm hàng vô căn cứ hoặc kết luận phiến diện mang tính bài trừ ("công cụ này hoàn toàn vô dụng", "đừng bao giờ dùng công cụ X") khi công cụ đó vẫn có phân khúc người dùng riêng.
  - Cấm tự ý biến tấu màu sắc biểu tượng thương hiệu thành các màu rực rỡ sai quy chuẩn (bắt buộc giữ icon màu trắng đơn sắc trên nền tối).
  - Cấm so sánh khập khiễng giữa các công cụ khác hẳn phân khúc mà không nêu rõ bối cảnh (ví dụ so sánh phần mềm doanh nghiệp giá nghìn đô với ứng dụng miễn phí cá nhân).
- **Bắt buộc:**
  - Mọi thông số về giá cước, dung lượng miễn phí, giới hạn số người dùng bắt buộc phải có dòng nguồn và ngày truy cập cụ thể trong `data/facts.md`.
  - Mọi số liệu chưa được đối soát trực tiếp từ website chính thức của đơn vị phát hành phải ghi rõ "chưa kiểm".
- **Disclosure:**
  - Bắt buộc ghi nhận bản quyền biểu tượng: "Biểu tượng và nhãn hiệu thuộc về các chủ sở hữu tương ứng, sử dụng cho mục đích phân tích và định danh độc lập".
  - Nếu có phương án có tài trợ hoặc liên kết tiếp thị, phải nêu rõ ràng theo quy định minh bạch thương mại.

---

## 4. Luật tách (G2)

| Kit gần nhất | Khác ở đâu |
|---|---|
| `tech-brief` (#03) | `tech-brief` đi sâu giải thích kiến trúc và cơ chế vận hành của 1 công nghệ/công cụ duy nhất trên bảng vẽ sơ đồ; còn `option-compare` đặt 3–4 phương án cạnh nhau trên cùng một trục để giúp người xem chọn ra phương án phù hợp. |
| `explainer` (#05) | `explainer` hướng dẫn quy trình chuyển giao 3 bước từ thủ công sang tự động hoá cho doanh nghiệp bằng nét vẽ phác chì (music-only, không voice); còn `option-compare` có giọng đọc phân tích chi tiết, mang phong cách CRT HUD và tập trung giải quyết bài toán lựa chọn công cụ. |
| `comic-hype` (#06) | `comic-hype` dùng phong cách truyện tranh halftone để tạo sự hào hứng cho một đợt ra mắt tính năng/sản phẩm mới; còn `option-compare` giữ thái độ khách quan, điềm đạm, mổ xẻ ưu nhược điểm để tư vấn. |
| `life-problem` (#10) | `life-problem` bóc tách các vấn đề không gian đời sống (hạ tầng, quy hoạch, thủ tục) bằng bản đồ SVG đêm và mặt cắt; còn `option-compare` là bảng phân loại giải pháp kỹ thuật/công cụ số trên màn hình tín hiệu CRT. |

**Ranh giới cứng:** Nếu chỉ có 1 công nghệ cần giải thích cơ chế -> dùng `tech-brief`. Nếu muốn so sánh đối đầu trực diện 2 đối thủ qua nhiều hiệp đấu -> dùng định dạng Face-off. `option-compare` chỉ được kích hoạt khi có từ 3–4 lựa chọn cùng một phân khúc và mục tiêu cuối cùng là đưa ra quy tắc chọn lựa ("chọn cái nào, khi nào").

---

## 5. Quyết định triển khai

- **Engine:** `agentvid-motion-option-compare-basic-9x16` (HTML/CSS + Remotion/HyperFrames + Chrome + ffmpeg), vận hành độc lập.
- **Visual/Style:** Màn hình CRT tín hiệu `crt-signal-hud` (màu sắc của từng option do engine gán tự động theo chỉ số index 0..3, tuyệt đối không can thiệp màu cứng trong dữ liệu).
- **Giọng đọc:** VieNeu một take, mặc định `Hải Đăng` (nam miền Bắc, giọng đọc dứt khoát, trung tính, phù hợp phong cách tư vấn khách quan) hoặc `Thanh Bình` / `Thiện Minh`.
- **Nhạc & âm thanh:** Nhạc nền bundled 116 BPM (tự động sao chép thành `assets/audio/music/bgm-raw.mp3`), đi kèm bộ âm thanh hiệu ứng SFX có sẵn (glitch khi chuyển cảnh, stamp khi chốt bảng, tick khi hiện từng option); không cần API key tạo nhạc bên ngoài.
- **Tỉ lệ:** Khổ dọc 9:16 (1080×1920 @30fps), căn chuẩn safe box tránh che lấp các chip thông tin và bảng chốt ở cuối video.
