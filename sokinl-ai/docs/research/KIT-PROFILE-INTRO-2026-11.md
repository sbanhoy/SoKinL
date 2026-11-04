# Research — Kit `profile-intro` (Profile intro — Showreel giới thiệu hồ sơ cá nhân, 16:9)

Ngày làm: 2026-11-03. Người làm: Gemini Worker (theo spec DSH F6). Trạng thái: G1 xong, G2 xong, G3 chờ render mẫu.
Kit đích: `agentvid-motion-profile-intro-16x9` (engine HTML/CSS + Remotion/HyperFrames + Chrome + ffmpeg, khổ ngang 16:9 1920×1080).

---

## 1. Nguồn (≥3, có URL + ngày truy cập)

| # | Nguồn | Lấy được gì | Độ tin |
|---|---|---|---|
| 1 | [Kho tư liệu Steve Jobs Archive](https://stevejobsarchive.com) — truy cập 2026-11-03 | Tiêu chuẩn cấu trúc giới thiệu di sản và hành trình một nhà sáng lập: kết hợp hình ảnh tư liệu nguyên bản, mốc thời gian sự nghiệp then chốt, trích dẫn phát ngôn nguyên văn và triết lý cá nhân cốt lõi; cách sắp xếp thông tin tạo ấn tượng sâu đậm mà không khoa trương. | Cao (tổ chức lưu trữ chính thức di sản Steve Jobs) |
| 2 | [Trang giới thiệu chính thức Tim Ferriss (About & Speaking)](https://tim.blog) — truy cập 2026-11-03 | Khuôn mẫu hồ sơ chuyên gia, tác giả sách bán chạy và diễn giả quốc tế: định vị chức danh súc tích trong 1 dòng; số liệu định lượng có nguồn kiểm chứng (số bản sách in, số lượt tải podcast, danh mục đầu tư); trích dẫn chứng thực từ báo chí uy tín. | Cao (trang web chính chủ của tác giả kiêm nhà đầu tư hàng đầu) |
| 3 | [Nền tảng video nghệ thuật Vimeo](https://vimeo.com) — truy cập 2026-11-03 | Chuẩn mực dựng video showreel cá nhân khổ ngang 16:9 chuẩn phát sóng: nhịp cắt dựng bám chặt beat drop âm nhạc 120 BPM; kỹ thuật camera HUD lướt qua các mốc thành tựu; bảng lưới tiếp xúc đa ảnh (photo grid pull-back) hiển thị hành trình hoạt động dày dặn. | Cao (nền tảng chia sẻ video sáng tạo và portfolio điện ảnh quốc tế) |
| 4 | [Danh mục diễn giả TED Talks](https://www.ted.com/talks) — truy cập 2026-11-03 | Tiêu chuẩn định vị hồ sơ diễn giả và nhà tư tưởng chuyên môn: tóm tắt tiểu sử cô đọng; xác thực các chủ đề thuyết trình trọng tâm; quy tắc trình bày chức danh học thuật minh bạch và rõ ràng. | Cao (tổ chức diễn thuyết học thuật uy tín toàn cầu) |

Khảo sát thực tế các showreel giới thiệu cá nhân chuẩn quốc tế cho thấy: video hiệu quả nhất khi được trích xuất trực tiếp từ website chính chủ của nhân vật. Các video thành công luôn tôn trọng sự thật khách quan, làm nổi bật các con số thành tích có kiểm chứng và tránh dùng các mỹ từ tự xưng sáo rỗng.

---

## 2. Khuôn nội dung đo được từ video tham chiếu

Cấu trúc kịch bản chuẩn cho video showreel 30–45 giây giới thiệu một cá nhân khổ ngang 16:9 (định dạng **music-only**, hoàn toàn không lời thoại, không phụ đề):

- **0–4s (Hook định vị & Triết lý mở đầu):** 1 câu tuyên ngôn ngắn gọn thể hiện triết lý hoặc giá trị cốt lõi của nhân vật (`hook.quote ≤ 18 từ`); nền tối thanh lịch kết hợp hiệu ứng camera HUD tinh tế.
- **4–8s (Bùng nổ tên tuổi & Vai trò chính):** Tên nhân vật xuất hiện uy lực, bùng nổ chính xác tại điểm drop của bản nhạc 120 BPM (mốc 8.0s); hiển thị chức danh và lĩnh vực hoạt động chính (`name ≤ 20 ký tự`, `title ≤ 32 ký tự`).
- **8–18s (Chặng đường sự nghiệp — Journey Milestones):** Dòng thời gian lướt qua 3–4 cột mốc quan trọng nhất trong sự nghiệp (năm thành lập công ty, dự án dẫn dắt, giải thưởng ghi nhận); mỗi mốc gồm năm và mô tả ngắn (`year`, `milestone ≤ 24 ký tự`).
- **18–26s (Con số ấn tượng — Stat Slams):** 2–3 con số biết nói khẳng định quy mô và tầm ảnh hưởng (số năm kinh nghiệm, lượng khách hàng, số dự án hoàn thành, doanh thu tạo ra); hiệu ứng số nảy dứt khoát trên từng phách nhạc (`number`, `label ≤ 18 ký tự`).
- **26–33s (Huy hiệu sự kiện & Tường 60 ảnh — Badges & Photo Wall):** Huy hiệu các sự kiện/hội nghị lớn đã tham gia; camera lùi xa (pull-back) để lộ bức tường ghép 60 ảnh hoạt động thực tế dày đặc chứng minh bề dày trải nghiệm (nếu có < 8 ảnh thật thì tự động tắt tường ảnh để tránh lặp hình).
- **33–40s (Hệ sinh thái & Trích dẫn đắt giá):** Biểu đồ mạng lưới các tổ chức, dự án hoặc doanh nghiệp đang điều hành; kèm 1 câu chốt triết lý đắt giá nhất của nhân vật.
- **40–45s (Khung kết & Thông tin liên hệ):** Logo cá nhân, địa chỉ website chính thức và kênh kết nối; hiển thị watermark thương hiệu SoKinL AI trang nhã ở góc khung hình.

**Quy chuẩn hình ảnh & âm thanh:**
- **Hình:** Khổ ngang 16:9 (1920×1080 @ 30fps); 4 bộ phong cách tuyển chọn:
  - `showreel-ink` (mặc định): Nền mực navy trầm (#0c131f), hạt phim điện ảnh (film grain), giao diện camera HUD công nghệ.
  - `linen-editorial`: Nền vải linen ấm áp (#f4efe6), phông chữ serif biên tập, phù hợp tác giả và nhà giáo dục.
  - `swiss-grid`: Nền lưới kem tối giản Thụy Sĩ (#f5f5f7), điểm nhấn màu đỏ, bố cục chặt chẽ chuẩn thiết kế đồ họa.
  - `sage-ink-press`: Nền giấy ngà, mực navy đậm kết hợp điểm nhấn xanh sage dịu mát cho nhà sáng lập bền vững.
- **Nhịp:** Đổi cảnh hoặc chuyển dịch góc máy mỗi 3.0–4.5 giây; các điểm nhấn thị giác giật nảy chính xác theo beat drop âm nhạc 120 BPM; camera push-in và pan mượt mà.
- **Quy tắc chữ trên màn hình:**
  - Tên nhân vật in hoa đậm, căn giữa khung hình.
  - Mọi dòng mô tả phụ không quá 5 từ/cụm để người xem quét nhanh trong 2 giây.
  - Bộ phông chữ SIL OFL tiêu chuẩn quốc tế: Inter, Cinzel, Playfair Display; bắt buộc kiểm tra hiển thị dấu tiếng Việt đầy đủ không bị lỗi font (tofu).
- **Thời lượng:** Giới hạn chặt chẽ 30–45 giây (tối ưu nhất 36–42 giây để giữ trọn vẹn sự chú ý của người xem trên màn hình ngang hoặc máy tính).

---

## 3. Claim bị cấm & disclosure

- **Cấm:**
  - Cấm tự tiện bịa đặt danh xưng khoa trương hoặc danh hiệu tự phong ("chuyên gia hàng đầu thế giới", "bậc thầy truyền cảm hứng số 1", "triệu phú công nghệ") khi không có nguồn báo chí chính thống xác nhận độc lập.
  - Cấm lấy ảnh cá nhân từ mạng xã hội không có sự đồng ý của chủ sở hữu; cấm dùng ảnh mờ vỡ hạt hoặc ảnh chụp lén.
  - Cấm sử dụng trái phép logo của các tập đoàn, tổ chức đối tác nếu nhân vật chưa từng làm việc hoặc không có văn bản chứng minh quan hệ hợp tác.
  - Cấm đưa các con số tài chính hoặc kết quả kinh doanh ước lệ khi chưa kiểm chứng (mọi số liệu phải ghi chú "chưa kiểm" nếu chỉ là số liệu ước tính nội bộ).
- **Bắt buộc:**
  - Mọi thông tin tiểu sử, chức danh và mốc sự nghiệp phải trích xuất trực tiếp từ website chính thức của nhân vật hoặc hồ sơ công khai được xác thực.
  - Mọi con số thành tích trên màn hình bắt buộc phải có dòng nguồn tương ứng trong `data/facts.md`.
  - Phải chạy kịch bản kiểm thử dấu tiếng Việt `node scripts/qa-profile-video.mjs` để bảo đảm họ tên và danh xưng không bị mất dấu hay bể phông chữ.
- **Disclosure:**
  - Dòng ghi chú nhỏ ở cảnh kết: "Hồ sơ được tổng hợp từ thông tin và website chính thức do nhân vật công bố".

---

## 4. Luật tách (G2)

| Kit gần nhất | Khác ở đâu |
|---|---|
| `tech-brief` (#03) | `tech-brief` là video tin tức hoặc giải thích công nghệ 60–240s khổ dọc 9:16 có giọng đọc VieNeu dẫn dắt trên bảng vẽ sơ đồ; còn `profile-intro` là video showreel nghệ thuật 30–45s khổ ngang 16:9 tôn vinh hồ sơ cá nhân và hoàn toàn không có giọng đọc (music-only). |
| `footage-bum` (#16) | `footage-bum` đòi hỏi phải có video clip quay người thật nói chuyện trước ống kính dọc 9:16 kèm bóc băng lời thoại Whisper; còn `profile-intro` dựng showreel hoàn toàn từ ảnh tĩnh, văn bản và logo trích xuất từ website chính chủ khổ ngang 16:9. |
| `saas-demo` (#14) | `saas-demo` tập trung quay chụp màn hình thao tác tính năng của một ứng dụng phần mềm; còn `profile-intro` tập trung khắc họa con người, hành trình sự nghiệp và tầm ảnh hưởng của một nhà sáng lập hoặc chuyên gia. |
| `product-promo` (#07) | `product-promo` là video quảng cáo thương mại 15–25s cho sản phẩm vật lý của cửa hàng khổ dọc 9:16; còn `profile-intro` là video xây dựng thương hiệu cá nhân dài hạn khổ ngang 16:9. |

**Ranh giới cứng:** Nếu nội dung có sẵn video footage người thật tự quay nói trước ống kính -> bắt buộc chuyển sang `footage-bum`. Nếu mục tiêu là quảng bá tính năng sản phẩm công nghệ -> chuyển sang `saas-demo` hoặc `tech-brief`. Kit `profile-intro` chỉ được áp dụng khi cần làm showreel cá nhân khổ ngang 16:9 từ website chính thức của nhân vật.

---

## 5. Quyết định triển khai

- **Engine:** `agentvid-motion-profile-intro-16x9` (HTML/CSS + Remotion/HyperFrames + Chrome + ffmpeg), vận hành theo đường ống tự động trích xuất website chính chủ.
- **Visual/Style:** Mặc định `showreel-ink` (mực navy, hiệu ứng hạt phim, HUD điện ảnh); hỗ trợ chuyển đổi sang `linen-editorial`, `swiss-grid` hoặc `sage-ink-press` tùy theo lĩnh vực của nhân vật.
- **Giọng đọc:** **Hoàn toàn không dùng giọng đọc** (`voiceDefault: null`, music-only, không sinh file âm thanh voiceover và không tạo phụ đề SRT).
- **Nhạc & âm thanh:** Nhạc nền showreel độc quyền tiết tấu 120 BPM có điểm drop bùng nổ tại 8.0s (`drive`, `cinematic`, `minimal`); âm lượng được chuẩn hóa nghiêm ngặt ở mức −14 LUFS (True Peak ≤ −1.0 dBTP).
- **Tỉ lệ & Thời lượng:** Khổ ngang chuẩn 16:9 (1920×1080 @ 30fps), thời lượng khống chế trong khoảng 30–45 giây.
