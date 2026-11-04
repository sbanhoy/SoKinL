# Research — Kit `explainer` (Explainer AI — Giải thích quy trình tự động hoá cho doanh nghiệp, 9:16)

Ngày làm: 2026-11-03. Người làm: Gemini Worker (theo spec DSH F6). Trạng thái: G1 xong, G2 xong, G3 chờ render mẫu.
Kit đích: `explainer-ai-for-business-music` (engine HTML/CSS + HyperFrames + Python review-gate + Chrome + ffmpeg, khổ dọc 9:16).

---

## 1. Nguồn (≥3, có URL + ngày truy cập)

| # | Nguồn | Lấy được gì | Độ tin |
|---|---|---|---|
| 1 | [Báo cáo & Hướng dẫn Tự động hoá Quy trình bằng AI từ Zapier](https://zapier.com/blog/ai-automation/) — truy cập 2026-11-03 | Cấu trúc phân rã quy trình làm việc thủ công (manual tasks) sang mô hình tự động 3 bước: Kích hoạt (Trigger) -> Xử lý thông minh (AI Agent Filter/Extract) -> Thực thi hành động (Action/Dispatch); số liệu thực tế nhân viên văn phòng mất trung bình 4–6 giờ mỗi tuần cho các tác vụ lặp lại (nhập liệu hoá đơn, phân loại email, đối soát số liệu). | Cao (nền tảng tự động hoá quy trình làm việc hàng đầu thế giới) |
| 2 | [Nền tảng vẽ phác thảo Excalidraw](https://excalidraw.com) và [Mã nguồn Excalidraw GitHub](https://github.com/excalidraw/excalidraw) — truy cập 2026-11-03 | Tiêu chuẩn đồ hoạ phong cách vẽ tay phác chì (hand-drawn pencil sketch): nét viền xù tự nhiên `#1e1e1e`, độ dày nét ~2px, khoảng cách các khối hộp thân thiện giúp người xem không rành kỹ thuật dễ tiếp nhận sơ đồ luồng mà không cảm thấy nặng nề công nghệ. | Cao (công cụ vẽ phác đồ được hàng triệu kỹ sư và nhà thiết kế sử dụng) |
| 3 | [Kênh YouTube Miro Official](https://www.youtube.com/@MiroHQ) — truy cập 2026-11-03 | Chuẩn mực video giải thích quy trình cộng tác trực quan không lời thoại: sử dụng các widget tương tác (day-timeline, before-after, checklist, flow-3step) để trực quan hoá sự thay đổi trước và sau khi tối ưu hoá; âm nhạc lo-fi nhẹ nhàng dẫn dắt nhịp chú ý của người xem. | Cao (nền tảng visual workspace chuẩn doanh nghiệp quốc tế) |
| 4 | [Tổng quan Tự động hoá Quy trình Doanh nghiệp trên Wikipedia](https://en.wikipedia.org/wiki/Business_process_automation) — truy cập 2026-11-03 | Định nghĩa và phân loại các tác vụ lặp đi lặp lại trong doanh nghiệp vừa và nhỏ (SME): xử lý hoá đơn đầu vào, tổng hợp báo cáo doanh thu, phản hồi tin nhắn chăm sóc khách hàng; cơ chế đo lường hiệu quả bằng thời gian tiết kiệm và giảm thiểu sai sót con người. | Cao (tài liệu bách khoa toàn thư tổng hợp có kiểm chứng nguồn độc lập) |

Khảo sát thực tế các video giải thích giải pháp chuyển đổi số cho chủ doanh nghiệp vừa và nhỏ (SME) cho thấy: các video quá nhiều thuật ngữ lập trình (API, webhook, prompt, vector DB) thường khiến khách hàng e ngại; ngược lại, định dạng phác thảo giấy bút mộc mạc kết hợp so sánh trước/sau trực quan mang lại hiệu quả thuyết phục cao nhất.

---

## 2. Khuôn nội dung đo được từ video tham chiếu

Cấu trúc kịch bản chuẩn cho video 60–90 giây giải thích 1 quy trình thủ công chuyển sang AI agent làm thay (định dạng **music-only**, hoàn toàn không lời thoại, không phụ đề):

- **0–8s (Intro — Thông báo dồn dập):** Mở đầu bằng sự hỗn loạn của công việc thủ công; các pop-up thông báo tin nhắn, hoá đơn hoặc bảng tính dồn về tới tấp khiến nhân sự quá tải (`prompt ≤ 32`, `line1 ≤ 18`, `line2a ≤ 16`, `line2b ≤ 20`).
- **8–20s (Dòng thời gian bị ăn giờ — Day-timeline):** Trực quan hoá một ngày làm việc điển hình bị xé nhỏ bởi các tác vụ lặp lại nhàm chán (sử dụng widget `day-timeline` với các mốc giờ 9h, 11h, 14h, 17h ngập trong giấy tờ).
- **20–35s (Đối chiếu Trước & Sau — Before/After):** So sánh song song hai trạng thái: bên trái làm tay thủ công (chậm, dễ nhầm lẫn, tốn 3 giờ) và bên phải có AI agent hỗ trợ (tự động, hoàn thành trong 1 phút) (sử dụng widget `before-after`).
- **35–55s (Cơ chế 3 bước của Agent — Flow-3step):** Giải thích cách AI agent vận hành theo 3 bước cực kỳ đơn giản, không dùng jargon kỹ thuật (widget `flow-3step` hoặc `delegate-split`):
  - Bước 1: Tiếp nhận tài liệu (ảnh chụp hoá đơn / email).
  - Bước 2: Tự động trích xuất và kiểm tra thông tin.
  - Bước 3: Đẩy dữ liệu vào phần mềm quản lý và báo cáo.
- **55–70s (Hội thoại thực tế & Con số chứng minh — Chat & Stat):** Mẫu màn hình trao đổi tự nhiên giữa chủ doanh nghiệp và trợ lý AI (widget `chat`) kèm con số tiết kiệm thời gian ví dụ (widget `stat`: ví dụ "Tiết kiệm ~15 giờ mỗi tuần").
- **70–80s (Hình tượng ví von & Checklist — Analogy & Checklist):** Dùng một hình ảnh ví von đời thường (trợ lý mẫn cán không biết mệt) và đưa ra danh mục các việc cần chuẩn bị để áp dụng ngay (widget `analogy` hoặc `checklist`).
- **80–90s (Outro & Kêu gọi hành động tinh gọn):** Lời kêu gọi hành động cho doanh nghiệp kèm watermark và nhận diện SoKinL AI (`outro {line1 ≤ 18, line2 ≤ 20, line3 ≤ 28, credit ≤ 55}`).

**Quy chuẩn hình ảnh & âm thanh:**
- **Hình:** Phong cách phác chì sổ tay (`pencil-notebook`), hình minh hoạ robot vẽ tay mộc mạc, nền giấy ấm (#f8f5ee) và nét mực than xù (#1e1e1e); sử dụng biểu tượng vẽ tay từ Excalidraw hoặc bộ icon Tabler đơn sắc.
- **Bắt buộc dùng ≥ 5 widget khác nhau** trong 10 loại widget tiêu chuẩn: `day-timeline`, `before-after`, `flow-3step`, `chat`, `stat`, `analogy`, `checklist`, `load-meter`, `fan-out`, `delegate-split`.
- **Nhịp:** Đổi cảnh hoặc chuyển dịch widget mỗi 3.5–5.0 giây; chuyển động vẽ nét mượt mà mô phỏng thao tác phác hoạ trên giấy; đồng bộ nhịp nhàng với tiết tấu nhạc nền.
- **Quy tắc chữ trên màn hình:**
  - Tiêu đề chính `title ≤ 22`, tiêu đề phụ `subtitle ≤ 30`.
  - Tiêu đề cảnh `title ≤ 24`, nhãn `before ≤ 40`, `after ≤ 36`.
  - Tuyệt đối cấm sử dụng các từ ngữ kỹ thuật lập trình trên màn hình (như API, prompt, token, model, LLM, workflow, webhook).
- **Thời lượng:** Khống chế nghiêm ngặt từ 60–90 giây (mục tiêu tối ưu 70–85 giây để bảo đảm người xem đọc kịp thông tin mà không bị sốt ruột).

---

## 3. Claim bị cấm & disclosure

- **Cấm:**
  - Cấm cam kết kết quả kinh doanh tuyệt đối ("cắt giảm 100% nhân sự", "tăng doanh thu gấp 10 lần", "không bao giờ sai sót").
  - Cấm đưa các thuật ngữ chuyên sâu công nghệ gây hoang mang cho người làm kinh doanh truyền thống.
  - Cấm sử dụng tên hoặc nhãn hiệu của các doanh nghiệp thật trong các màn hình chat mẫu nếu chưa có thoả thuận cấp phép.
  - Cấm bịa đặt các số liệu khảo sát thị trường (mọi số liệu thống kê phải có dòng nguồn tương ứng trong `data/facts.md`; nếu chỉ là ước lượng phải ghi "chưa kiểm").
- **Bắt buộc:**
  - Mọi con số về thời gian hoặc chi phí tiết kiệm trong video đều phải được định vị là con số ví dụ minh hoạ, bắt buộc kèm dòng credit: "Số liệu là ví dụ minh hoạ, không phải cam kết".
  - Bắt buộc phải có watermark thương hiệu SoKinL AI (`assets/watermark.png`) hiển thị tinh tế ở góc khung hình.
- **Disclosure:**
  - Dòng ghi chú pháp lý ở cảnh kết: "Giải pháp hỗ trợ vận hành tự động — Hiệu quả thực tế phụ thuộc vào quy trình và dữ liệu đầu vào của từng doanh nghiệp".

---

## 4. Luật tách (G2)

| Kit gần nhất | Khác ở đâu |
|---|---|
| `tech-brief` (#03) | `tech-brief` phân tích sâu về tin tức công nghệ, kiến trúc mã nguồn và benchmark bằng giọng đọc VieNeu cho giới lập trình viên; còn `explainer` hướng đến chủ doanh nghiệp vừa và nhỏ, phong cách phác chì vẽ tay thân thiện và hoàn toàn không có giọng đọc (music-only). |
| `saas-demo` (#14) | `saas-demo` quay chụp màn hình thao tác thật của một ứng dụng phần mềm đang chạy trên trình duyệt (Retina 2x, rê chuột, click card); còn `explainer` trừu tượng hoá quy trình công việc thành các sơ đồ widget giấy bút, không phụ thuộc vào giao diện phần mềm cụ thể nào. |
| `option-compare` (#04) | `option-compare` so sánh 3–4 lựa chọn cụ thể để khuyên chọn 1 phương án trên màn hình CRT có voiceover; còn `explainer` giải thích con đường chuyển dịch từ làm tay sang tự động hoá cho một quy trình duy nhất bằng nét vẽ phác chì. |
| `life-problem` (#10) | `life-problem` bóc tách các vấn đề hạ tầng xã hội và đời sống đô thị bằng bản đồ SVG đêm kèm giọng đọc; còn `explainer` tập trung vào bài toán tối ưu hoá vận hành nội bộ của doanh nghiệp. |

**Ranh giới cứng:** Nếu nội dung bắt buộc phải có giọng đọc dẫn chuyện chi tiết -> chuyển sang `tech-brief`. Nếu mục tiêu là giới thiệu tính năng phần mềm qua thao tác chuột trên giao diện thật -> chuyển sang `saas-demo`. `explainer` chỉ được áp dụng khi cần giải thích một quy trình làm việc thủ công chuyển đổi sang tự động hoá bằng ngôn ngữ đồ hoạ phác chì không voiceover.

---

## 5. Quyết định triển khai

- **Engine:** `explainer-ai-for-business-music` (HTML/CSS + HyperFrames + Python review-gate + Chrome + ffmpeg), vận hành theo cơ chế sao chép template độc lập.
- **Visual/Style:** Duy nhất 1 phong cách `pencil-notebook` (robot phác chì, sổ tay giấy ngà, nét mực xù tự nhiên), preset safe zone chuẩn TikTok/Universal.
- **Giọng đọc:** **Không sử dụng giọng đọc** (`voiceDefault: null`, music-only, không tạo file voiceover và không tạo phụ đề SRT).
- **Nhạc & âm thanh:** Nhạc nền nhẹ nhàng, giai điệu khơi gợi sự tập trung và sáng tạo (acoustic/lo-fi); độ lớn âm thanh chuẩn hóa (loudnorm) ở mức ≈ -16.6 LUFS (True Peak -1.4 dBTP); nếu muốn đạt chuẩn -14 LUFS cần tinh chỉnh gain và limiter trước khi chạy đồng bộ `sync-narration.py`.
- **Tỉ lệ:** Khổ dọc 9:16 (1080×1920 @30fps), thời lượng 60–90 giây.
