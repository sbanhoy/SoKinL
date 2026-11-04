# Research — Kit `english-learning` (English lesson — Video bài học tiếng Anh ngắn, 9:16)

Ngày làm: 2026-11-03. Người làm: Gemini Worker (theo spec DSH F6). Trạng thái: G1 xong, G2 xong, G3 chờ render mẫu.
Kit đích: `explainer-english-learning-voice` (engine Python review-gate + Chrome + ffmpeg, khổ dọc 9:16 1080×1920, chế độ music-only).

---

## 1. Nguồn (≥3, có URL + ngày truy cập)

| # | Nguồn | Lấy được gì | Độ tin |
|---|---|---|---|
| 1 | [Từ điển Oxford Learner's Dictionaries](https://www.oxfordlearnersdictionaries.com) — truy cập 2026-11-03 | Tiêu chuẩn quốc tế học thuật về ký hiệu ngữ âm IPA (International Phonetic Alphabet) có dấu trọng âm chính (`ˈ`) và trọng âm phụ (`ˌ`); hệ thống ví dụ collocation ngữ cảnh và phân biệt từ dễ gây nhầm lẫn; căn cứ đối soát tuyệt đối cho mọi phiên âm trong bài học. | Cao (từ điển tiếng Anh cho người học uy tín hàng đầu của Đại học Oxford) |
| 2 | [Hội đồng Khảo thí Tiếng Anh Cambridge (Cambridge English Assessment)](https://www.cambridgeenglish.org) — truy cập 2026-11-03 | Tiêu chuẩn khung năng lực ngôn ngữ Châu Âu (CEFR); thống kê và phân loại các lỗi ngữ pháp, phát âm và dùng từ điển hình của người học ngôn ngữ thứ hai; phương pháp sư phạm truyền tải kiến thức vi mô (micro-learning) qua câu hỏi trắc nghiệm tương tác. | Cao (cơ quan khảo thí ngôn ngữ và nghiên cứu sư phạm hàng đầu thế giới) |
| 3 | [Bảng Ký hiệu Ngữ âm Quốc tế IPA trên Wikipedia](https://en.wikipedia.org/wiki/International_Phonetic_Alphabet) — truy cập 2026-11-03 | Tiêu chuẩn hiển thị các ký tự ngữ âm chuyên biệt (nguyên âm đôi, phụ âm xát, âm thanh hầu); quy chuẩn hiển thị phông chữ để tránh lỗi hiển thị ô vuông (tofu) trên các thiết bị di động. | Cao (tổng hợp chuẩn quốc tế của Hiệp hội Ngữ âm Quốc tế IPA) |
| 4 | [Tổng quan Ngữ pháp Tiếng Anh trên Wikipedia](https://en.wikipedia.org/wiki/English_grammar) — truy cập 2026-11-03 | Hệ thống phân loại cấu trúc câu, trật tự từ, cách dùng trợ động từ, mạo từ và giới từ; cung cấp cơ sở lý thuyết chuẩn xác để giải thích nguyên nhân gây ra lỗi sai thường gặp. | Cao (tài liệu bách khoa toàn thư tổng hợp có kiểm chứng nguồn độc lập) |

Khảo sát các kênh sáng tạo nội dung giáo dục tiếng Anh ngắn trên TikTok và Shorts cho thấy: các video lý thuyết dài dòng hoặc nói suông thường bị lướt qua rất nhanh; ngược lại, mô hình "gạch câu sai đỏ lòm -> đưa ra câu đúng xanh mướt -> giải thích IPA -> tình huống thực tế -> câu đố tương tác" mang lại tỷ lệ giữ chân người xem và tương tác bình luận cao vượt trội.

---

## 2. Khuôn nội dung đo được từ video tham chiếu

Cấu trúc kịch bản chuẩn cho video 60–90 giây bài học tiếng Anh ngắn khổ dọc 9:16 (định dạng **music-only**, hoàn toàn không lời thoại, không phụ đề):

- **0–8s (Hook kích thích chú ý — Sai lầm kinh điển):** Đưa ra ngay 1 câu tiếng Anh sai phổ biến mà hầu hết người Việt đều từng mắc phải; câu sai bị đóng khung đỏ kèm dấu gạch chéo lớn; mascot vẹt xanh Polly làm động tác ngạc nhiên/cảnh báo (`hook.title ≤ 20 ký tự`, `hook.wrong_sentence ≤ 32 ký tự`).
- **8–25s (Phân tích Lỗi 1 — Sửa câu & Phiên âm IPA chuẩn):**
  - Chuyển sang thẻ câu đúng với màu xanh lá thân thiện (`correct_sentence ≤ 32 ký tự`).
  - Hiển thị khối phiên âm ngữ âm IPA chuẩn có ký hiệu trọng âm chính (`ˈ`), dấu chấm tròn nhấp nháy chỉ rõ âm tiết nhấn trọng âm.
  - Giải thích nguyên nhân sai trong 1 câu súc tích (ví dụ: nhầm lẫn giữa động từ *make* và *do*, hoặc nuốt âm đuôi /-s/, /-ed/).
- **25–45s (Phân tích Lỗi 2 hoặc Thẻ từ vựng mở rộng — Flashcard):**
  - So sánh cặp từ dễ nhầm lẫn hoặc lỗi ngữ pháp bổ trợ liên quan trực tiếp đến lỗi 1.
  - Sử dụng widget `flashcard` mô phỏng thẻ nhớ lật mặt trước (nghĩa/cách dùng) và mặt sau (ví dụ thực tế).
- **45–65s (Hội thoại thực tế đời thường — Chat Bubble):**
  - Widget `chat` mô phỏng tin nhắn hội thoại 2 chiều giữa 2 nhân vật giao tiếp tự nhiên ngoài đời hoặc công sở.
  - Ứng dụng ngay câu mẫu vừa học vào ngữ cảnh đàm thoại thực tế giúp người xem nhớ lâu (`message ≤ 36 ký tự/bong bóng`).
- **65–80s (Tương tác đố vui trắc nghiệm — Interactive Quiz):**
  - Widget `quiz` đưa ra 1 câu hỏi bài tập áp dụng với 3 đáp án lựa chọn (A, B, C).
  - Đồng hồ đếm ngược 2 giây kèm âm thanh tích tắc kích thích người xem dừng lại suy nghĩ và để lại đáp án dưới phần bình luận.
  - Hiển thị đáp án đúng phát sáng kèm lời tán dương ngắn của mascot vẹt xanh.
- **80–90s (Tổng kết & Kêu gọi hành động — Recap & Outro):**
  - Mascot vẹt Polly tổng kết lại 1 nguyên tắc cốt lõi cần nhớ nhất trong ngày.
  - Dòng trích dẫn nguồn từ điển uy tín (`outro.credit`) và nhận diện thương hiệu SoKinL AI (`line1 ≤ 18`, `line2 ≤ 22 ký tự`).

**Quy chuẩn hình ảnh & âm thanh:**
- **Hình:** Phong cách sổ tay giấy nhớ vẽ tay (`sticky-doodle`); nền giấy pastel kem ấm (#fbf9f3), viền dán sticker; mascot vẹt xanh Polly thông thái; nét vẽ doodle ngộ nghĩnh, gần gũi với học sinh sinh viên và người đi làm.
- **Hệ thống widget bắt buộc:** Phối hợp linh hoạt tối thiểu 4 loại widget khác nhau trong 1 video: `card` (so sánh đúng/sai), `ipa` (phiên âm có chấm nhấn âm), `flashcard` (lật thẻ từ vựng), `chat` (hội thoại đàm thoại) và `quiz` (trắc nghiệm 3 đáp án).
- **Nhịp:** Đổi cảnh hoặc lật trang giấy nhớ mỗi 3.0–4.5 giây; hiệu ứng mascot nhún nhảy nhẹ nhàng; nhịp đếm ngược quiz tạo kịch tính.
- **Quy tắc chữ trên màn hình:**
  - Giới hạn độ dài mỗi dòng chữ trên giấy nhớ không quá 34 ký tự để tránh tràn lề hoặc chữ quá bé.
  - Mọi từ tiếng Anh hiển thị trong kịch bản phải bọc trong dấu ngoặc nhọn `{word}` để engine xử lý định dạng nổi bật.
  - Bắt buộc dùng phông chữ chuẩn hỗ trợ đầy đủ ký tự IPA quốc tế (Nunito, Pangolin, Noto Sans) để tránh hoàn toàn lỗi tofu.
- **Thời lượng:** Khống chế nghiêm ngặt từ 60–90 giây (tối ưu nhất 70–85 giây để bảo đảm người xem đọc kịp câu thoại và suy nghĩ làm bài đố trắc nghiệm).

---

## 3. Claim bị cấm & disclosure

- **Cấm:**
  - Cấm tự tiện bịa đặt quy tắc ngữ pháp hoặc phiên âm IPA không có trong từ điển chuẩn Oxford/Cambridge; cấm phiên âm theo kiểu "tiếng bồi" tiếng Việt thiếu khoa học.
  - Cấm giật tít cam kết phi thực tế ("thành thạo giao tiếp sau 3 ngày", "bí kíp đạt 8.5 IELTS trong 1 tuần", "phương pháp thần thánh thuộc 1000 từ mỗi ngày").
  - Cấm đưa các số liệu thống kê vô căn cứ về tỷ lệ người học mắc lỗi (nếu ước tính theo kinh nghiệm giảng dạy phải ghi rõ "chưa kiểm" hoặc "ước lượng sư phạm").
  - Cấm sử dụng các ví dụ thô tục, xúc phạm hoặc câu từ nhạy cảm về văn hoá trong các màn hình chat mẫu.
- **Bắt buộc:**
  - Mọi câu tiếng Anh sửa lại và phiên âm IPA bắt buộc phải tra cứu và đối soát trực tiếp từ Oxford Learner's Dictionaries hoặc Cambridge Dictionary.
  - Bắt buộc ghi nhận tên từ điển đối soát tại khung outro của video: ví dụ "Tra cứu phiên âm và mẫu câu theo Oxford Learner's Dictionaries".
  - Phải kiểm tra ảnh chụp giao diện `snapshots/contact-sheet.jpg` trước khi render để bảo đảm 100% ký tự IPA hiển thị sắc nét, không bị lỗi font.
- **Disclosure:**
  - Dòng ghi chú ở chân trang: "Nội dung bài học nhằm mục đích tham khảo giáo dục — Chuẩn phát âm tham chiếu theo từ điển Oxford Learner's".

---

## 4. Luật tách (G2)

| Kit gần nhất | Khác ở đâu |
|---|---|
| `explainer` (#05) | `explainer` giải thích quy trình tự động hoá 3 bước cho doanh nghiệp bằng phong cách phác chì robot trên nền sổ tay; còn `english-learning` chuyên biệt cho sư phạm ngôn ngữ, sử dụng giấy nhớ sticky-doodle, mascot vẹt xanh, bảng ngữ âm IPA động và widget câu đố tương tác 3 đáp án. |
| `option-compare` (#04) | `option-compare` so sánh 3–4 phương án đồng cấp để khuyên chọn 1 phương án trên màn hình CRT có voiceover; còn `english-learning` tập trung vào phép đối chiếu Đúng vs Sai trong sử dụng ngôn ngữ (Right vs Wrong), kèm đối thoại thực tế và không dùng voiceover (music-only). |
| `kinetic-type` (#13) | `kinetic-type` là video 10–25s chữ chuyển động bùng nổ theo nhịp nhạc tạo cảm hứng; còn `english-learning` là video bài giảng 60–90s có cấu trúc học tập hoàn chỉnh (phát hiện lỗi -> sửa sai -> ngữ âm -> hội thoại -> kiểm tra). |
| `footage-bum` (#16) | `footage-bum` yêu cầu bắt buộc phải có giáo viên thật quay video nói trước ống kính kèm phụ đề karaoke bóc băng; còn `english-learning` là đồ hoạ chuyển động giáo dục tự động hoá hoàn toàn, không phụ thuộc vào người quay hay lịch trình của giáo viên. |

**Ranh giới cứng:** Nếu nội dung có giáo viên thật đứng lớp quay video trước camera -> bắt buộc dùng `footage-bum`. Nếu là video chữ động ngắn truyền cảm hứng -> dùng `kinetic-type`. Nếu là giải thích quy trình công việc -> dùng `explainer`. Kit `english-learning` chỉ dành riêng cho các video bài học tiếng Anh ngắn 60–90s có sửa lỗi, phiên âm IPA và quiz tương tác.

---

## 5. Quyết định triển khai

- **Engine:** `explainer-english-learning-voice` (Python review-gate + Chrome + ffmpeg), vận hành ở chế độ sao chép mẫu độc lập (`createMode: template-copy`, cờ `--music-only`).
- **Visual/Style:** Duy nhất 1 phong cách khoá sẵn `sticky-doodle` (giấy nhớ pastel ấm, nét vẽ tay ngộ nghĩnh, mascot vẹt xanh Polly thông thái).
- **Giọng đọc:** **Hoàn toàn không dùng giọng đọc** (`voiceDefault: null`, music-only, không sinh file voiceover và không tạo phụ đề SRT).
- **Nhạc & âm thanh:** Nhạc nền lo-fi học tập thư giãn (lo-fi chill beats CC0 bundled); âm lượng được chuẩn hóa ở mức −14 LUFS (True Peak ≤ −1.0 dBTP); tích hợp hiệu ứng âm thanh lật thẻ (woosh), tiếng chuông đúng (ding) và đồng hồ đếm ngược tích tắc.
- **Tỉ lệ & Thời lượng:** Khổ dọc chuẩn 9:16 (1080×1920 @ 30fps), thời lượng mục tiêu từ 60–90 giây.
