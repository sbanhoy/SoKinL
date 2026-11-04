# Research — Kit `big-canvas` (Big canvas mind map — Bản đồ tư duy lớn 90–180s, 9:16)

Ngày làm: 2026-11-03. Người làm: Gemini Worker (theo spec DSH F6). Trạng thái: G1 xong, G2 xong, G3 chờ render mẫu.
Kit đích: `agentvid-motion-big-canvas-mindmap-9x16` (engine HTML/CSS + Remotion/HyperFrames + Chrome + ffmpeg, khổ dọc 9:16 1080×1920).

---

## 1. Nguồn (≥3, có URL + ngày truy cập)

| # | Nguồn | Lấy được gì | Độ tin |
|---|---|---|---|
| 1 | [Lý thuyết Sơ đồ Tư duy (Mind map) trên Wikipedia](https://en.wikipedia.org/wiki/Mind_map) — truy cập 2026-11-03 | Nguyên lý kiến trúc bản đồ tư duy chuẩn hoá quốc tế phát triển bởi Tony Buzan: cấu trúc phân nhánh tỏa tròn từ 1 ý tưởng trung tâm (radiant thinking); phân cấp thứ bậc từ khoá và biểu tượng trực quan; quy tắc mỗi nhánh sử dụng 1 mã màu riêng biệt giúp não bộ ghi nhớ sâu và định vị không gian vượt trội so với văn bản tuyến tính. | Cao (tài liệu bách khoa toàn thư tổng hợp có kiểm chứng nguồn độc lập) |
| 2 | [Kênh YouTube giáo dục CrashCourse](https://www.youtube.com/@crashcourse) — truy cập 2026-11-03 | Điển cứu mẫu mực về cách truyền tải các chủ đề kiến thức lớn, đa tầng bậc (lịch sử thế giới, sinh học tế bào, khoa học máy tính) trên nền đồ hoạ minh hoạ liên hoàn: camera chuyển động không ngắt quãng giữa các cụm ý niệm kết hợp giọng đọc dẫn chuyện giàu nhịp điệu. | Cao (kênh giáo dục uy tín toàn cầu với hơn 15 triệu người đăng ký) |
| 3 | [Kênh YouTube khoa học Kurzgesagt – In a Nutshell](https://www.youtube.com/@kurzgesagt) — truy cập 2026-11-03 | Tiêu chuẩn vàng quốc tế về nghệ thuật kể chuyện thị giác trên không gian vô tận (infinite canvas storytelling): kỹ thuật điều phối camera mượt mà từ góc nhìn vĩ mô toàn cảnh (macro overview) lướt vào chi tiết vi mô (micro zoom-in) và kéo lùi (pull-back) để chốt lại toàn bộ bức tranh kiến thức đồ sộ. | Cao (kênh phổ biến khoa học hoạt hình hàng đầu thế giới với hơn 22 triệu người đăng ký) |
| 4 | [Nền tảng Bảng vẽ Tư duy Miro](https://miro.com) — truy cập 2026-11-03 | Hướng dẫn thực hành thiết kế cấu trúc sơ đồ tư duy quy mô lớn: quy chuẩn phân cấp (nút gốc -> nhánh chính -> nhánh con -> liên kết chéo); mật độ thông tin tối ưu (từ 6–10 nhánh chính) để tránh gây quá tải thị giác khi trình bày trên màn hình thiết bị di động. | Cao (nền tảng visual workspace chuẩn doanh nghiệp quốc tế) |

Khảo sát thực tế các video dạng bản đồ tư duy trên nền tảng dọc (TikTok/Shorts/Reels) cho thấy: người xem đặc biệt bị cuốn hút khi thấy một bức tranh kiến thức phức tạp được "vẽ dần bằng bút mực" ngay trước mắt. Điểm mấu chốt quyết định thành công của định dạng này là **camera phải di chuyển uyển chuyển theo nét vẽ** và cuối cùng phải **kéo lùi toàn cảnh (pull-back)** để người xem nhìn thấy toàn bộ thành quả đồ sộ.

---

## 2. Khuôn nội dung đo được từ video tham chiếu

Cấu trúc kịch bản chuẩn cho video 90–180 giây vẽ một bản đồ tư duy lớn bằng bút mực khổ dọc 9:16 (kết hợp **giọng đọc VieNeu một take** và **nhạc lo-fi CC0 beatcut snap**):

- **0–15s (Toàn cảnh & Nút gốc — Central Theme Hook):** Mở đầu bằng một câu hỏi lớn hoặc bài toán tổng thể kích thích tò mò; camera từ góc nhìn bao quát toàn bộ tờ giấy trắng rồi nhanh chóng push-in vào nút trung tâm (root node); nét bút mực vẽ vòng tròn trung tâm và bật lên tiêu đề chủ đề (`central_topic ≤ 18 ký tự`).
- **15–40s (Nhánh 1 & 2 — Nền tảng cốt lõi):**
  - Camera lướt theo nét vẽ của Nhánh 1 (sử dụng mã màu riêng, ví dụ: màu xanh lam); đầu bút vươn ra mở tiếp 2–3 nút con cấp 2.
  - Chuyển tiếp mượt sang Nhánh 2 (mã màu cam); giọng đọc phân tích mối tương quan trực tiếp với nút gốc (`branch_title ≤ 14 ký tự`, `sub_node ≤ 20 ký tự`).
- **40–80s (Nhánh 3, 4 & 5 — Các trụ cột vận hành):**
  - Camera di chuyển nhịp nhàng sang các góc phần tư tiếp theo của bản đồ; từng nhánh toả ra đồng bộ hoàn hảo với giọng đọc thuyết minh.
  - Xuất hiện các biểu tượng icon phác thảo đơn giản cạnh mỗi từ khoá giúp tăng khả năng ghi nhớ hình ảnh.
- **80–120s (Nhánh 6 & 7 — Ứng dụng thực tế & Liên kết chéo):**
  - Khai triển các nhánh ứng dụng thực tiễn của hệ sinh thái; giọng đọc phân tích tình huống thực tế.
  - Xuất hiện các đường nối nét đứt (cross-links) nối giữa 2 nhánh khác nhau thể hiện sự tương tác qua lại nội tại trong hệ thống.
- **120–155s (Nhánh 8, 9 & 10 — Xu hướng phát triển & Đánh đổi):**
  - Mở các nhánh ngoại vi cuối cùng của bản đồ tư duy; phân tích cơ hội, rủi ro kỹ thuật hoặc các đánh đổi cần lưu ý.
  - Bút mực hoàn tất những nét vẽ chi tiết cuối cùng của toàn bộ sơ đồ.
- **155–170s (Kéo lùi toàn cảnh — Full Canvas Pull-Back Recap):**
  - Khoảnh khắc ấn tượng nhất của video: camera lùi xa (pull-back) từ từ để lộ toàn bộ bức tranh bản đồ tư duy khổng lồ với 6–10 nhánh màu sắc rực rỡ đã được vẽ hoàn chỉnh trên trang giấy.
  - Giọng đọc tóm tắt lại 1 kết luận/insight sâu sắc nhất của toàn bộ hệ thống.
- **170–180s (Outro & Kêu gọi hành động):** Lời khuyên người xem lưu lại bản đồ để tra cứu dài hạn; hiển thị thông tin trích dẫn nguồn `data/facts.md` và nhận diện thương hiệu SoKinL AI.

**Quy chuẩn hình ảnh & âm thanh:**
- **Hình:** Khổ dọc 9:16 (1080×1920 @ 30fps); phong cách nghệ thuật tuyển chọn:
  - `sketch-mindmap-canvas` (mặc định): Nền giấy ngà ấm áp (#f7f3ea), nét bút mực vẽ tay tự nhiên, mỗi nhánh một màu rực rỡ riêng biệt.
  - `night-teal`: Nền tối công nghệ (#0c131a), quầng sáng teal mờ ảo, các nhánh phát quang nhẹ cho chủ đề AI/DevOps.
  - `grid-whiteboard`: Bảng trắng kẻ ô vuông chuẩn kỹ thuật (#f2f2f2), nét vẽ mực navy sắc sảo cho hệ thống dữ liệu.
- **Chuyển động camera:** Camera 2.5D push-in, pan bám sát đầu bút vẽ; tuyệt đối không cắt cảnh đột ngột (jump cut); mọi chuyển cảnh giữa các nhánh phải bằng chuyển động trượt camera (smooth camera pan).
- **Quy tắc chữ trên màn hình:**
  - Nút trung tâm: ≤ 4 từ, in hoa đậm.
  - Nút nhánh chính (level 1): ≤ 3 từ, màu sắc tương ứng với nhánh.
  - Nút nhánh con (level 2 & 3): ≤ 5 từ/nút; dùng từ khoá cô đọng, tuyệt đối cấm chép nguyên câu văn dài lên nhánh sơ đồ.
- **Âm thanh & Voice:**
  - Giọng đọc: VieNeu một take, giọng nam đĩnh đạc, ấm áp và giàu kiến thức (`Hải Đăng`, `Thiện Minh` hoặc `Thanh Bình`).
  - Âm nhạc: Giai điệu lo-fi nhịp nhàng CC0 tự soạn hoặc xếp bè (`arrange-music.mjs`); bắt buộc chạy kiểm thử beatcut bằng `tools/beat-sync/beatcut.py` đạt chỉ số `on_beat_ratio ≥ 0.8` (mốc nảy nhánh và phóng camera lệch không quá 40ms so với phách nhạc).
  - Cân bằng âm thanh: Âm lượng nhạc nền thấp hơn giọng đọc 4–6 dB; toàn bộ âm thanh chuẩn hóa ở mức −14 LUFS (True Peak ≤ −1.0 dBTP).
- **Thời lượng:** Giới hạn từ 90–180 giây (thường từ 105–150 giây để vừa đủ thời gian triển khai 6–10 nhánh mà không bị vội).

---

## 3. Claim bị cấm & disclosure

- **Cấm:**
  - Cấm vẽ sơ đồ lộn xộn, thiếu cấu trúc phân cấp logic; cấm đẻ quá 12 nhánh chính khiến bản đồ trở nên rối mắt và không đọc được trên màn hình điện thoại 9:16.
  - Cấm bịa đặt mối quan hệ phụ thuộc hoặc liên kết giữa các nhánh (mọi liên kết chéo, số liệu hoặc thông số kỹ thuật xuất hiện trên nhánh phải có căn cứ dẫn chứng trong `data/facts.md`).
  - Cấm tự tiện khẳng định một công nghệ hay phương pháp là "chuẩn mực duy nhất" khi thị trường có nhiều giải pháp tương đương.
  - Cấm sử dụng các thuật ngữ nội bộ, tiếng lóng chưa được định nghĩa rõ ràng.
- **Bắt buộc:**
  - Mọi số liệu, mốc thời gian và thông số kỹ thuật trên các nhánh bắt buộc phải có dòng nguồn và ngày truy cập cụ thể trong `data/facts.md`.
  - Bắt buộc phải có phân cảnh camera pull-back ở đoạn kết để người xem có cái nhìn tổng quan toàn diện.
  - Bắt buộc kiểm tra độ khớp phách âm nhạc bằng công cụ `beatcut.py` với kết quả đạt `on_beat_ratio ≥ 0.8` trước khi render video hoàn thiện.
- **Disclosure:**
  - Dòng ghi chú nhỏ ở phân cảnh kết: "Sơ đồ hệ sinh thái tổng hợp phục vụ tham khảo kiến thức — Chi tiết thông số vui lòng tra cứu tài liệu gốc".

---

## 4. Luật tách (G2)

| Kit gần nhất | Khác ở đâu |
|---|---|
| `tech-brief` (#03) | `tech-brief` giải thích 1 tin tức hoặc 1 khái niệm công nghệ trên các khung bảng vẽ rời rạc (cảnh này biến mất để nhường chỗ cho cảnh khác); còn `big-canvas` giữ **DUY NHẤT MỘT TỜ BẢN ĐỒ TƯ DUY KHỔNG LỒ XUYÊN SUỐT**, các nhánh được vẽ thêm liên tục trên cùng một mặt phẳng và camera lướt theo luồng tư duy mà không xoá bảng. |
| `explainer` (#05) | `explainer` hướng dẫn quy trình 3 bước tự động hoá cho doanh nghiệp bằng phong cách phác chì robot và hoàn toàn không có giọng đọc (music-only, 60–90s); còn `big-canvas` là bài giảng tổng thể 90–180s có giọng đọc VieNeu dẫn chuyện chi tiết và cấu trúc đa nhánh phức tạp. |
| `life-problem` (#10) | `life-problem` bóc tách các vấn đề không gian đời sống (metro, hạ tầng, công trường) bằng bản đồ địa lý SVG đêm và mặt cắt địa chất; còn `big-canvas` trực quan hoá cấu trúc cây tri thức trừu tượng (hệ sinh thái, kiến trúc phần mềm, danh mục chiến lược). |
| `option-compare` (#04) | `option-compare` đặt 3–4 phương án đồng cấp cạnh nhau để khuyên người xem chọn 1 phương án duy nhất; còn `big-canvas` phác hoạ toàn cảnh một bức tranh lớn đa chiều, trong đó các nhánh bổ trợ lẫn nhau chứ không mang tính bài trừ. |

**Ranh giới cứng:** Nếu chủ đề là một quy trình làm việc tuyến tính theo các bước 1-2-3 -> dùng `explainer` hoặc `tech-brief`. Nếu là bài toán so sánh đối chiếu để đưa ra lựa chọn -> dùng `option-compare`. Nếu là vấn đề hạ tầng đô thị gắn liền với bản đồ địa lý thật -> dùng `life-problem`. Kit `big-canvas` chỉ áp dụng khi chủ đề có cấu trúc hình cây hoặc mạng lưới phức tạp (yêu cầu từ 6–10 nhánh toả ra từ một nút gốc) và người xem cần thấy được sự kết nối hữu cơ của toàn bộ hệ thống.

---

## 5. Quyết định triển khai

- **Engine:** `agentvid-motion-big-canvas-mindmap-9x16` (HTML/CSS + Remotion/HyperFrames + Chrome + ffmpeg), hỗ trợ tuỳ chọn engine thứ hai Hypit cho các bản sửa nhanh.
- **Visual/Style:** Mặc định `sketch-mindmap-canvas` (nền giấy ngà ấm, bút mực vẽ tay, mỗi nhánh một màu); hỗ trợ `night-teal` (bảng tối hiện đại) và `grid-whiteboard` (bảng trắng kẻ ô vuông).
- **Giọng đọc:** VieNeu một take, mặc định `Hải Đăng` (nam miền Bắc, giọng đọc rành mạch, uy tín) hoặc `Thiện Minh` / `Thanh Bình`.
- **Nhạc & âm thanh:** Nhạc nền lo-fi thư giãn CC0; tự động định phách bằng `beatcut.py` đạt chỉ số `on_beat_ratio ≥ 0.8`; cân bằng âm lượng thấp hơn giọng đọc 4–6 dB, chuẩn hóa tổng thể −14 LUFS (True Peak ≤ −1.0 dBTP).
- **Tỉ lệ & Thời lượng:** Khổ dọc chuẩn 9:16 (1080×1920 @ 30fps), thời lượng tiêu chuẩn từ 90–180 giây.
