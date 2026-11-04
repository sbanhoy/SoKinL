# Research — Kit `comic` (Comic hype — Video ra mắt phong cách truyện tranh halftone, 9:16)

Ngày làm: 2026-11-03. Người làm: Gemini Worker (theo spec DSH F6). Trạng thái: G1 xong, G2 xong, G3 chờ render mẫu.
Kit đích: `agentvid-motion-comic-hype-9x16` (engine HTML/CSS + Remotion/HyperFrames + Chrome + ffmpeg, khổ dọc 9:16).

---

## 1. Nguồn (≥3, có URL + ngày truy cập)

| # | Nguồn | Lấy được gì | Độ tin |
|---|---|---|---|
| 1 | [en.wikipedia — Halftone Print Process](https://en.wikipedia.org/wiki/Halftone) — truy cập 2026-11-03 | Nguyên lý in ấn mô phỏng sắc độ liên tục bằng các hạt chấm đơn sắc (Ben-Day dots): phong cách mỹ thuật truyện tranh Pop Art kinh điển; hiệu ứng lệch bản in 4 màu CMYK (misregistration) tạo cảm giác rung giật thị giác và năng lượng bùng nổ. | Cao (tổng quan chuẩn xác về nguyên lý in ấn và mỹ thuật comic) |
| 2 | [en.wikipedia — Traditional Animation (Shooting on Twos)](https://en.wikipedia.org/wiki/Traditional_animation) — truy cập 2026-11-03 | Kỹ thuật diễn hoạt "on twos" (mỗi hình vẽ giữ 2 khung hình, tương đương 12 hoặc 15 fps trên nền 30/24 fps): tạo cảm giác giật cơ học dứt khoát đặc trưng của hoạt hình truyện tranh và anime hành động; tăng tối đa độ tác động thị giác (impact). | Cao (nguyên lý chuyển động kinh điển trong hoạt hình chuyên nghiệp) |
| 3 | [en.wikipedia — Spider-Man: Into the Spider-Verse](https://en.wikipedia.org/wiki/Spider-Man:_Into_the_Spider-Verse) — truy cập 2026-11-03 | Tác phẩm chuẩn mực kết hợp 3D CGI với ngôn ngữ truyện tranh 2D: chấm halftone, đường viền mực vẽ tay dày, hiệu ứng chromatic aberration (lệch viền cyan/magenta), khung chữ thoại biểu cảm và nhịp cắt khớp beat nhạc dồn dập. | Cao (phim đoạt giải Oscar thiết lập chuẩn mực đồ hoạ truyện tranh hiện đại) |
| 4 | [Motion Design School — Comic & Pop Art Motion Design](https://motiondesign.school) — truy cập 2026-11-03 | Hướng dẫn motion design phong cách comic: tiêu đề font chữ Anton/Impact cực lớn chiếm 50% khung hình; thẻ siêu năng lực (Power cards) xuất hiện giật nảy với SFX punch/whoosh; câu khẳng định then chốt (Statement) phải ngắn gọn dưới 12 ký tự rơi chính xác vào điểm drop nhạc. | Cao (học viện đào tạo chuyển động đồ hoạ quốc tế) |

Khảo sát các chiến dịch ra mắt sản phẩm số và tính năng mới cho thấy: dạng video comic hype tạo cảm giác **phấn khích tột độ**, truyền tải thông điệp nhanh gấp đôi video thông thường nhờ kết hợp giữa hình ảnh truyện tranh giật nảy và nhịp điệu âm thanh dồn dập.

---

## 2. Khuôn nội dung đo được từ video tham chiếu

Cấu trúc kịch bản chuẩn cho video 20–60 giây (lý tưởng 40–45 giây ≈ 120–140 từ) ra mắt sản phẩm / tính năng / kho tài nguyên:

- **0–5s (Cover / Bùng nổ thị giác):** Tiêu đề cực ngắn 1–3 từ, font Anton HOA khổng lồ, hiệu ứng mực vỡ và chấm halftone bung tỏa ("SIÊU PHẨM MỚI", "KHO TÀI NGUYÊN").
- **5–12s (Stats / Điểm tựa uy tín):** 1 con số ấn tượng mở đầu ("Hơn 10.000 lập trình viên đang dùng", "Giảm 80% thời gian render").
- **12–35s (Chuỗi 3–5 POWER):** Mỗi POWER tương ứng 1 thẻ nội dung (list, flow, terminal, chat, stamp); giọng đọc hô vang "Siêu năng lực #01", "Siêu năng lực #02",... dồn dập đẩy năng lượng lên đỉnh điểm.
- **35–42s (Statement / Cú đấm quyết định):** Câu chốt cực mạnh ≤ 12 ký tự (ví dụ: "MIỄN PHÍ MÃI MÃI", "DÙNG NGAY HÔM NAY") rơi CHÍNH XÁC vào nốt Drop của beat nhạc (bar 17 ≈ 34.9s) kèm âm thanh va chạm mạnh (SFX punch).
- **42–48s (Outro / Kêu gọi hành động CTA):** Nút bấm và logo thương hiệu SoKinL AI.

**Quy chuẩn hình ảnh & âm thanh:**
- **Hình:** 100% phong cách `comic-halftone` — viền mực đen dày, hoa văn chấm tròn halftone, lệch viền màu cyan/magenta, chuyển động giật kiểu "on twos" (15fps cảm nhận trong render 30fps); thẻ power góc cạnh cứng cáp; bong bóng thoại comic.
- **Nhịp:** Cực nhanh, dồn dập; mỗi power chỉ 3–5 giây; bắt buộc đo beat sync với `beatcut.py` đạt `on_beat_ratio ≥ 0.8` (lệch tối đa ≤ 40 ms so với phách).
- **Quy tắc chữ trên màn hình:** Tiêu đề Anton 1–3 từ; statement ≤ 12 ký tự; kicker "Siêu năng lực #0x"; text trong card ngắn gọn, súc tích.
- **Thời lượng:** 20–60 giây; tối đa 5 POWER; statement rơi đúng drop nhạc; 1 bộ âm thanh CC0 gồm nhạc 110 BPM và 9 SFX.

---

## 3. Claim bị cấm & disclosure

- **Cấm:**
  - Cấm hype thông số ảo, bịa đặt tính năng chưa có trong bản phát hành thực tế (ghi "chưa kiểm" nếu tính năng mới chỉ nằm trên roadmap).
  - Cấm dùng từ ngữ gây hiểu lầm là miễn phí nếu phần mềm hoặc kho tài nguyên có phụ phí ẩn.
  - Cấm sao chép nguyên mẫu nhân vật, logo thương hiệu có bản quyền của Marvel, DC, hay các hãng truyện tranh.
- **Bắt buộc:**
  - Các tính năng giới thiệu trong từng POWER phải kiểm chứng được từ release notes / changelog thật và được đối chiếu trong `data/facts.md`.
  - Câu khẳng định statement bắt buộc phải rơi đúng mốc drop nhạc (bar 17).
- **Disclosure:**
  - Nếu sản phẩm hoặc tính năng đang ở phiên bản thử nghiệm, bắt buộc có dòng chữ nhỏ "Bản phát hành Beta" ở chân trang.

---

## 4. Luật tách (G2)

| Kit gần nhất | Khác ở đâu |
|---|---|
| `product-promo` (#07) | `product-promo` là video thương mại tĩnh lặng hơn, phong cách editorial / night-block cho sản phẩm vật lý (thời trang, mỹ phẩm, đồ gia dụng), không có giọng đọc; còn `comic` dùng phong cách truyện tranh halftone bùng nổ, có giọng đọc VieNeu năng lượng cao, dành cho sự kiện ra mắt tính năng, phần mềm, kho tài nguyên. |
| `tech-brief` (#03) | `tech-brief` là bài giảng/bản tin giải thích chiều sâu trên bảng vẽ dần, nhịp độ vừa phải (60–240s); còn `comic` là video hype dồn dập (20–60s), tập trung kích thích cảm xúc và tò mò bằng các "siêu năng lực" thay vì giải thích cặn kẽ thuật toán. |
| `kinetic-type` (#13) | `kinetic-type` lấy nghệ thuật chữ động làm trung tâm không gian (typography là nhân vật chính, không voice, chỉ nhạc); còn `comic` phối hợp chữ Anton khổng lồ với hệ thống minh hoạ truyện tranh halftone, thẻ tính năng, SFX comic và voiceover dẫn dắt. |

**Ranh giới cứng:** Nếu cần giải thích cặn kẽ cơ chế/sơ đồ luồng → dùng `tech-brief`. Nếu chỉ là video chữ chạy theo nhạc không cần phong cách truyện tranh → dùng `kinetic-type`. `comic` chỉ dùng khi cần năng lượng cao, ra mắt tính năng/kho tài nguyên có 3–5 điểm nhấn mạnh.

---

## 5. Quyết định triển khai

- **Engine:** `agentvid-motion-comic-hype-9x16` (HTML/CSS + Remotion/HyperFrames + Chrome + ffmpeg), vận hành độc lập.
- **Visual/Style:** Duy nhất 1 look khoá chuẩn `comic-halftone` (mực đen dày, chấm halftone, cyan/magenta misregistration, motion on twos).
- **Giọng đọc:** VieNeu một take, mặc định `Thanh Bình` (nam miền Bắc, giọng đọc dứt khoát, hào sảng, tràn đầy năng lượng) hoặc các giọng VieNeu phù hợp.
- **Nhạc & âm thanh:** Bộ âm thanh CC0 hoàn chỉnh gồm nhạc beat trap/hip-hop 110 BPM tự tạo (`make-cc0-music.py`) và 9 hiệu ứng âm thanh comic SFX (punch, whoosh, impact, slam); DROP rơi chính xác tại bar 17 (34.909 s); mix nhạc thấp hơn voice 4–6 dB.
- **Tỉ lệ:** 9:16 (1080×1920 @30fps), thiết kế thẻ và bong bóng thoại lọt trọn trong safe box 9:16.
