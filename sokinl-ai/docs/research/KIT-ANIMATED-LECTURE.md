# KIT-ANIMATED-LECTURE — Bài giảng hoạt hình (G1 research)

Truy cập nguồn: 2026-11-04. Người làm: DSH. Slot #28. Trạng thái: G1 xong, chờ G2/G3.

## 0. Kit này giải quyết việc gì, cho ai

Biến một chủ đề kiến thức (khái niệm, cơ chế, quy trình) thành bài giảng 3–4 phút vẽ tay hoạt hình, có giọng đọc TTS và phụ đề cháy máy. Dành cho kênh giáo dục, đào tạo nội bộ, và brand muốn giải thích chủ đề dài hơn mức một video feed thông thường. Điểm bán: người xem thấy nét vẽ xuất hiện theo lời giảng, như ngồi trước bảng.

## 1. Nguồn

| # | Nguồn | Lấy được gì | Độ tin |
|---|---|---|---|
| 1 | [wyzowl.com — Video Marketing Statistics 2026](https://wyzowl.com/video-marketing-statistics/) | Chốt độ dài và kênh: chỉ 4% marketer đánh giá video ≥3 phút hiệu quả nhất (30–60s: 51%, 1–2 phút: 20%, 2–3 phút: 5%) → bài giảng 3–4 phút là độ dài thiểu số, bắt buộc chia chương giữ chân; YouTube là kênh được dùng nhiều nhất (82%) và hiệu quả nhất (69%) → kênh chính cho bản dài; 96% người xem đã từng xem explainer để học về sản phẩm; 63% thích học qua video ngắn; 89% nói chất lượng video ảnh hưởng niềm tin vào brand. Policy của Wyzowl: được dùng số liệu nếu dẫn link | Cao: khảo sát 12 năm liên tiếp, có CSV công khai, nhưng mẫu 266 người là nhỏ |
| 2 | [b2w.tv — How to Write an Explainer Video Script](https://www.b2w.tv/blog/explainer-video-script) (09/2026) | Chốt khuôn kịch bản: dài chuẩn 30s–3 phút; tốc độ đọc 130–150 từ/phút, bảng quy đổi 3 phút ≈ 390–450 từ; quy trình 10 bước (mục tiêu → khán giả → chia section → mở bằng vấn đề → giải pháp → CTA → cắt gọn → visual-first "show don't tell"); benchmark riêng của họ: median explainer 88 giây | Trung bình: blog của studio animation bán dịch vụ, số benchmark tự công bố |
| 3 | [pexo.ai — How to Write an Explainer Video Script in 2026](https://pexo.ai/blog/how-to-write-explainer-video-script-8973) (09/2026) | Chốt kỷ luật hook và CTA: 2 dòng đầu mở bằng câu hỏi/nỗi đau của người xem, không mở bằng tên sản phẩm; mỗi video một thông điệp; một proof point có số cụ thể thay vì năm tính từ; đúng một CTA ("một động từ, một đích"); cấu trúc How-It-Works mở bằng câu hỏi — hợp nội dung giảng giải; đọc to toàn bộ kịch bản trước khi chốt | Trung bình: blog bán tool AI video, nhưng quy trình khớp b2w và kiểm chéo được |
| 4 | [flixier.com — How to Make Khan Academy Style Videos](https://flixier.com/blog/how-to-make-khan-academy-style-videos) (06/2025) | Chốt thẩm mỹ vẽ tay kiểu bài giảng: bảng ảo nền một màu dễ nhìn; tách layer nền và layer nét vẽ để sửa không hỏng nền; giá trị cốt lõi của format Khan Academy là **thấy hình vẽ xuất hiện real-time theo lời giảng**, chia chủ đề phức tạp thành từng khối nhỏ dễ hiểu | Trung bình: blog bán tool, mô tả đúng phương pháp Sal Khan dùng (SmoothDraw + tablet) |

Cả 4 URL đã `web_fetch` ngày 2026-11-04, trả nội dung đúng chủ đề.

## 2. Khuôn nội dung chốt cho kit

- **Tỉ lệ và dài:** 9:16, **3–4 phút (180–240 giây)**. Vì ≥3 phút là độ dài thiểu số (nguồn 1), bản 9:16 dùng cho feed/YouTube Shorts; bản dài nên xuất thêm 16:9 cho YouTube — kênh hiệu quả nhất cho video dài.
- **Lời thoại:** 390–600 từ cho 3–4 phút theo chuẩn 130–150 từ/phút (nguồn 2). Kịch bản tiếng Việt đếm theo âm tiết, phải calibrate bằng timing TTS thật ở bước align, không tin con đếm từ.
- **Cấu trúc 4 nhịp, 10–16 cảnh, mỗi cảnh 12–25 giây:**
  1. **Mở (0–8s):** câu hỏi hoặc nỗi đau của người xem (nguồn 3), nét vẽ đầu tiên xuất hiện cùng câu hỏi. Không chào hỏi, không intro.
  2. **Thân (8s–~3 phút):** 3–5 section, mỗi section 30–50 giây, **một ý — một hình vẽ**. Nét vẽ hiện theo lời (nguồn 4). Giữa các section nghỉ ~0,5 giây và có dòng chữ báo tên section — đây là cơ chế "chia chương" giữ chân cho độ dài ≥3 phút (nguồn 1).
  3. **Chốt (~30–40s cuối):** recap — các hình chính của bài hiện lại trong 1 khung, một câu gói toàn bài.
  4. **CTA/kết (8–12s cuối):** đúng một CTA cụ thể (nguồn 3) + brand endcard. Kết cứng.
- **Câu mở mẫu:** dạng câu hỏi ("Vì sao X lại Y?") hoặc nỗi đau ("Bạn học mãi mà không nhớ?"). **Câu chốt mẫu:** một câu khẳng định gói thông điệp duy nhất của bài.
- **Hình vẽ:** nền giấy/bảng một màu, nét tay ink hoặc chalk; layer nền tách layer nét; chữ viết tay tối thiểu, nếu có thì cao ≥ 48px trên khung 1080×1920 để đọc được trên điện thoại.
- **Chữ trên màn hình:** phụ đề cháy máy 2–5 từ/cụm, chừa 120px trên và 220px dưới cho UI.
- **Âm thanh:** giọng TTS VieNeu một take; nhạc nền thấp hơn giọng 12–18 dB; nghỉ giọng rõ ở chỗ chuyển section.
- **Đầu vào tối thiểu:** chủ đề + khán giả; 3–5 section (mỗi section: ý chính, phác tả hình vẽ, 1–3 từ khoá lên bảng); câu chốt; CTA.

## 3. Số liệu

- Số Wyzowl (4%, 51%, 82%, 96%, 63%, 89%): được phép lên hình **nếu** ghi nguồn "Wyzowl 2026" kèm link ở caption (đúng policy của họ). Không ghi nguồn thì không lên hình.
- "Median explainer 88s" của b2w: benchmark tự công bố của studio bán dịch vụ → chỉ dùng định hướng thiết kế, không phát ngôn trong video.
- Số liệu trong nội dung bài giảng: chỉ dùng khi khách đưa kèm nguồn kiểm được. Không có nguồn thì bỏ số, nói bằng hình.

## 4. Claim bị cấm và disclosure

- Cấm số liệu bịa: "80% mọi người…", "nghiên cứu cho thấy…" mà không có nguồn thật.
- Cấm cam kết kết quả học: "chắc chắn hiểu sau 1 lần xem", "thành thạo trong 3 phút", "bao nhớ bài".
- Cấm chứng thực giả: học viên bịa, điểm số bịa, tên trường/tổ chức bịa ("được Harvard kiểm chứng").
- Cấm lời khuyên y tế/pháp lý/tài chính được trình bày như sự thật trong bài giảng; chủ đề nhạy cảm phải có disclaimer và anh duyệt.
- Cấm so sánh hạ đối thủ ("khoá học kia dạy sai") không dẫn nguồn.
- Disclosure: giọng đọc là TTS và hình vẽ dàn dựng bằng máy — ghi "video minh hoạ, giọng đọc tổng hợp" ở caption khi nội dung dễ bị hiểu là người thật giảng.

## 5. Luật tách

| Kit gần nhất | Khác ở đâu |
|---|---|
| `tech` (Tech brief, live) | Cùng họ "bảng vẽ dần" nhưng tech là **một tin/chủ đề công nghệ**, kiểu bản tin, 60–240s. Lecture là **bài giảng có cấu trúc sư phạm**: câu hỏi mở → nhiều section → recap → CTA, 3–4 phút. Đề bài là tin AI/công nghệ mới → dùng `tech` |
| `big-canvas` (Big canvas mind map, live) | Big canvas vẽ **MỘT bản đồ tư duy liên tục**, camera đi theo nét bút, 90–180s, không chia section. Lecture là **nhiều cảnh rời**, mỗi section một hình vẽ, bảng được dọn giữa các phần. Đề bài là sơ đồ hoá cả một lĩnh vực trong 1 khung → dùng `big-canvas` |
| `explainer` (Explainer AI, live) | Explainer 60–90s, chủ đề "việc làm tay → AI làm thay", **không voice**, chỉ nhạc nền. Lecture bắt buộc có giọng đọc + phụ đề, dài gấp 3–4 lần. Đề bài là clip ngắn giới thiệu AI tool không lời → dùng `explainer` |
| `english-learning` (live) | Dạy tiếng Anh cụ thể (lỗi hay gặp, IPA, quiz). Đề bài là bài tiếng Anh → dùng `english-learning`, không nhét vào lecture |

Quy tắc gọn: **chủ đề tin tức → `tech`; một khung sơ đồ → `big-canvas`; ngắn không lời → `explainer`; bài giảng dài có giọng đọc → kit này.**

## 6. Lỗi thường gặp của format này

- Kịch bản dài không chia chương: người xem rớt giữa phút 2. Cứ 30–50 giây phải có một móc mới (câu hỏi nhỏ, hình vẽ bất ngờ, đổi màu nét).
- Nét vẽ đi trước hoặc trễ lời thoại; khung hình đứng yên >3 giây trông như video chết — lỗi nặng nhất với format "vẽ theo lời".
- Chữ viết tay quá nhỏ trên màn 9:16 xem bằng điện thoại.
- TTS đều đều 4 phút không ngắt nghỉ → buồn ngủ; phải chèn pause ở ranh giới section.
- Nhồi 3–4 thông điệp vào một bài; format giảng chỉ chở **một** thông điệp, các ý phụ là section phục vụ ý chính.

## 7. Việc còn lại của kit này

- G2: bảng luật tách ở trên đã nêu 4 kit live; đối chiếu lại `tech` khi dựng template vì hai kit chung engine "bảng vẽ dần".
- G3: dựng mẫu 9:16 dài 3 phút, chủ đề trung tính (vd "cách não ghi nhớ"), 5 vòng hiệu chuẩn theo `GOAL-15-11.md`; trục khó nhất là đồng bộ nét vẽ–lời thoại và pause giữa section.
