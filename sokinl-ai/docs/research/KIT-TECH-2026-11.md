# Research — Kit `tech` (Tech brief — Bản tin & giải thích công nghệ, 9:16)

Ngày làm: 2026-11-03. Người làm: Gemini Worker (theo spec DSH F6). Trạng thái: G1 xong, G2 xong, G3 chờ render mẫu.
Kit đích: `agentvid-motion-tech-brief-9x16` (engine HTML/CSS + Remotion/HyperFrames + Chrome + ffmpeg, khổ dọc 9:16).

---

## 1. Nguồn (≥3, có URL + ngày truy cập)

| # | Nguồn | Lấy được gì | Độ tin |
|---|---|---|---|
| 1 | [Kênh YouTube ByteByteGo](https://www.youtube.com/@ByteByteGo) — truy cập 2026-11-03 | Chuẩn mực giải thích kiến trúc hệ thống dạng bảng vẽ diagram động: phân rã vấn đề phức tạp thành các khối hộp trực quan (tree, stack, flow, compare); cấu trúc 1 vấn đề -> giải pháp -> cơ chế hoạt động -> đánh đổi kỹ thuật (trade-offs). | Cao (kênh kiến trúc hệ thống uy tín hàng đầu của Alex Xu, hàng triệu lượt xem) |
| 2 | [Kênh YouTube Fireship](https://www.youtube.com/@Fireship) — truy cập 2026-11-03 | Khuôn mẫu video tin công nghệ ngắn cô đọng ("Code Report", "100 Seconds of Code"): hook 3 giây đánh trúng tâm lý tò mò của lập trình viên; nhịp cắt dồn dập; kết luận sắc bén "vậy lập trình viên cần làm gì". | Cao (hơn 3 triệu lập trình viên theo dõi, chuẩn mực video tech ngắn thế giới) |
| 3 | [Artificial Analysis — AI Model & API Benchmarks](https://artificialanalysis.ai) — truy cập 2026-11-03 | Dữ liệu đo lường benchmark độc lập về hiệu năng các mô hình AI/LLM: tốc độ sinh từ (tokens/s), độ trễ phản hồi từ đầu tiên (TTFT), chỉ số chất lượng MMLU/Arena Elo và chi phí $/1M token; quy tắc trích dẫn benchmark phải kèm phiên bản model và ngày kiểm thử. | Cao (nền tảng đo lường benchmark API AI độc lập được quốc tế công nhận) |
| 4 | [GitHub Trending Repositories](https://github.com/trending) — truy cập 2026-11-03 | Nguồn trích xuất sự kiện và công cụ mã nguồn mở mới nổi: số lượng star tăng trưởng trong ngày, tech stack, release notes và changelog chính thức làm căn cứ viết brief kỹ thuật. | Cao (nền tảng mã nguồn mở số 1 thế giới) |

Khảo sát các kênh giải thích công nghệ hàng đầu cho thấy: người xem công nghệ đánh giá cao **bản chất cơ chế** và **số liệu benchmark đo được**, ghét tin đồn thổi phồng không có căn cứ.

---

## 2. Khuôn nội dung đo được từ video tham chiếu

Cấu trúc kịch bản chuẩn cho video 60–240 giây giải thích 1 tin/chủ đề công nghệ trên bảng vẽ dần:

- **0–5s (Hook tin tức/con số sốc):** Nêu ngay sự kiện mới hoặc con số gây bất ngờ ("Model này nhanh gấp 3 lần Claude với giá chỉ 1/10", "Tại sao giao thức mới này lại đe dọa thay thế TCP?").
- **5–30s (Bối cảnh & Vấn đề gốc):** Điểm nghẽn kỹ thuật hiện tại là gì? Tại sao các giải pháp cũ không còn đáp ứng được quy mô?
- **30–90s (Bóc tách cơ chế trên bảng vẽ dần):** Vẽ sơ đồ kiến trúc từng bước (tree, stack, flow, compare); các khối hộp và mũi tên xuất hiện đồng bộ với giọng đọc; trực quan hoá luồng dữ liệu.
- **90–150s (Số liệu chứng minh & Benchmark):** Biểu đồ cột so sánh (bar-compare), thông số đo lường có nguồn cụ thể; ảnh chụp trang web công khai qua script `capture-shot.mjs` có ghi rõ nguồn.
- **150–200s (Đánh đổi & Rủi ro):** Điểm yếu là gì? Khi nào không nên dùng? (Tránh thiên vị 1 chiều).
- **200–240s (Chốt hành động):** Trả lời câu hỏi "Lập trình viên / doanh nghiệp nên làm gì ngay hôm nay?".

**Quy chuẩn hình ảnh & âm thanh:**
- **Hình:** Bảng vẽ kỹ thuật hiện đại, nền tối quầng sáng teal (`night-teal`) hoặc bảng trắng kẻ ô vuông (`grid-whiteboard`); khối thẻ bo góc viền sáng nhẹ; font code monospace cho thuật toán; ảnh chụp trang công khai có thanh credit nguồn ở góc dưới.
- **Nhịp:** Đổi cảnh hoặc vẽ thêm 1 khối mỗi 2.5–4.0 giây; chuyển động vẽ mượt mà; beatcut snap khớp phách nhạc synth với sai số ≤ 40ms, đạt chỉ số `on_beat_ratio ≥ 0.8`.
- **Quy tắc chữ trên màn hình:** Tiêu đề 1–4 từ in đậm; text-on-screen ≤ 5 từ/dòng; mọi số liệu đo lường phải đi kèm đơn vị rõ ràng (GB/s, ms, $/1M token).
- **Thời lượng:** 60–240 giây; câu thoại voiceover ngắn gọn, chia thành từng cảnh đơn ý.

---

## 3. Claim bị cấm & disclosure

- **Cấm:**
  - Cấm dùng từ tuyệt đối hóa không có căn cứ ("nhanh nhất lịch sử", "đè bẹp 100%", "hoàn hảo không lỗi") khi nguồn chưa chứng minh.
  - Cấm trích dẫn số liệu benchmark ảo hoặc so sánh không cùng điều kiện đo (ghi "chưa kiểm" nếu số liệu từ tweet/bài post chưa qua kiểm chứng độc lập).
  - Cấm chụp màn hình trang web riêng tư, dashboard nội bộ có token/dữ liệu cá nhân (PII).
  - Cấm kết luận công nghệ A "khai tử" công nghệ B khi cả hai giải quyết hai bài toán khác nhau.
- **Bắt buộc:**
  - Mọi số liệu, ngày tháng, benchmark hiển thị trên hình bắt buộc phải có dòng nguồn và ngày truy cập tương ứng trong `data/facts.md`.
  - Mọi ảnh chụp trang web công khai phải ghi credit rõ ràng: "Nguồn: site, ngày".
- **Disclosure:**
  - Nếu mô hình AI hoặc công nghệ đang ở giai đoạn thử nghiệm kín (closed beta/preview), bắt buộc hiện chip ghi chú "Thử nghiệm nội bộ — Chưa phát hành chính thức".

---

## 4. Luật tách (G2)

| Kit gần nhất | Khác ở đâu |
|---|---|
| `saas-demo` (#14) | `saas-demo` demo giao diện ứng dụng web/phần mềm thật qua Playwright (cuộn trang, rê chuột, card tính năng); còn `tech-brief` giải thích khái niệm, thuật toán, tin tức trên bảng vẽ sơ đồ trừu tượng (tree/stack/flow/compare). |
| `life-problem` (#10) | `life-problem` bóc tách vấn đề không gian đời sống (metro, hạ tầng, tiền bạc, quy hoạch) bằng bản đồ SVG đêm + mặt cắt địa chất; còn `tech-brief` tập trung vào công nghệ phần mềm, AI, phần cứng máy tính và kiến trúc hệ thống trên bảng vẽ. |
| `explainer` (#05) | `explainer` hướng dẫn quy trình 3 bước tự động hoá cho doanh nghiệp bằng phong cách bút chì giấy vẽ tay (music-only, không voice); còn `tech-brief` là bản tin/bài phân tích có voiceover dẫn dắt chi tiết và nhạc synth điện tử. |
| `option-compare` (#04) | `option-compare` ép so sánh 3–4 phương án đồng cấp để khuyên chọn 1 phương án; còn `tech-brief` đi sâu vào 1 chủ đề/công nghệ duy nhất để hiểu rõ bản chất. |

**Ranh giới cứng:** Nếu chủ đề là demo tính năng trên web app có link chạy được → dùng `saas-demo`. Nếu là vấn đề quy hoạch/hạ tầng/đời sống cần bản đồ → dùng `life-problem`. `tech-brief` bắt buộc phải là chủ đề công nghệ/kỹ thuật và có dữ liệu kiểm chứng được.

---

## 5. Quyết định triển khai

- **Engine:** `agentvid-motion-tech-brief-9x16` (HTML/CSS + Remotion/HyperFrames + Chrome + ffmpeg), vận hành độc lập.
- **Visual/Style:** Mặc định `night-teal` (nền tối #0d151c quầng teal hiện đại); tuỳ chọn `grid-whiteboard` (bảng trắng kẻ ô vuông cho bài toán dữ liệu, bảng so sánh và dòng code).
- **Giọng đọc:** VieNeu một take, mặc định `Hải Đăng` (nam miền Bắc, giọng đọc công nghệ chắc chắn, mạch lạc, dễ theo dõi) hoặc `Thanh Bình` / `Thiện Minh`.
- **Nhạc & âm thanh:** Nhạc nền synth điện tử tự soạn CC0 (`compose-synth-music.mjs`), tự drop phách tại cảnh cao trào (`climax: true`), không cần trả phí bản quyền; mix nhạc thấp hơn giọng đọc 4–6 dB.
- **Tỉ lệ:** 9:16 (1080×1920 @30fps), căn chuẩn safe box tránh che lấp các khối diagram quan trọng.
