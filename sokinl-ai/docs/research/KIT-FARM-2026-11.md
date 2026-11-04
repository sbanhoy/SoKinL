# Research — Kit `farm` (Farm market — Bán nông sản & đặc sản, 9:16)

Ngày làm: 2026-11-03. Người làm: Gemini Worker (theo spec DSH F6). Trạng thái: G1 xong, G2 xong, G3 chờ render mẫu.
Kit đích: `agentvid-motion-farm-market-9x16` (engine HTML/CSS + Remotion/HyperFrames + Chrome + ffmpeg, khổ dọc 9:16).

---

## 1. Nguồn (≥3, có URL + ngày truy cập)

| # | Nguồn | Lấy được gì | Độ tin |
|---|---|---|---|
| 1 | [Học viện TikTok Shop Việt Nam](https://seller-vn.tiktok.com/university/home) — truy cập 2026-11-03 | Quy định vận hành giỏ hàng nông sản: bắt buộc rõ xuất xứ vùng trồng, hạn dùng, nhãn mác; cấm tuyệt đối quảng cáo công dụng chữa bệnh hoặc nói quá chất lượng; tiêu chuẩn video ngắn gắn thẻ sản phẩm trực tiếp. | Cao (tài liệu chính thức từ TikTok Shop Việt Nam) |
| 2 | [Kênh YouTube HOA BAN FOOD](https://www.youtube.com/@hoabanfood) — truy cập 2026-11-03 | Video bán đặc sản thực tế (thịt gác bếp, mật ong rừng, măng khô): khung hình mộc mạc từ khâu hái lượm/sơ chế, câu chuyện người thật việc thật tạo độ tin cậy cao hơn hẳn hình ảnh dựng sẵn; giá niêm yết công khai. | Cao (kênh thực tế hơn 1,2 triệu người theo dõi, bán nông sản uy tín lâu năm) |
| 3 | [en.wikipedia — One Town, One Product](https://en.wikipedia.org/wiki/One_Town,_One_Product) — truy cập 2026-11-03 | Chuẩn hóa mô hình OCOP (Mỗi xã một sản phẩm): cơ chế phân hạng sao (3–5 sao), tiêu chí nguồn gốc bản địa, quy trình đóng gói và giá trị gia tăng của nông sản địa phương. | Cao (tổng quan chuẩn quốc tế về phân loại nông sản đặc sản) |
| 4 | [TikTok Creative Center — Commercial Video Insights](https://ads.tiktok.com/business/creativecenter/inspiration/popular/pc/en) — truy cập 2026-11-03 | Thống kê hiệu suất video thương mại 9:16: thời lượng tối ưu chuyển đổi từ 21–34 giây; hook 3 giây đầu quyết định tỷ lệ giữ chân; text-on-screen ngắn gọn (≤12 từ) tránh che lấp khu vực giỏ hàng. | Cao (dữ liệu đo lường hành vi người dùng thực tế từ TikTok) |

Khảo sát thực tế các video bán nông sản chuyển đổi cao trên TikTok Shop và Reels cho thấy: người mua không cần kỹ xảo 3D phức tạp mà cần **chất liệu thật** (ảnh/clip chụp tại vườn bằng điện thoại) kết hợp **giá minh bạch** và **câu chuyện nguồn gốc**.

---

## 2. Khuôn nội dung đo được từ video tham chiếu

Cấu trúc kịch bản chuẩn cho video 25–45 giây bán 1 sản phẩm nông sản/đặc sản:

- **0–3s (Hook trực diện):** Đập ngay vào mắt sản phẩm tươi mọng hoặc thành phẩm hấp dẫn kèm câu chào khẳng định xuất xứ ("Mận hậu Mộc Châu hái sáng nay tại vườn", "Thịt trâu gác bếp chuẩn khói bản Tây Bắc").
- **3–15s (Chất liệu thật & Quy trình):** Cảnh quay/ảnh chụp người bán tự tay thu hái, sơ chế, phơi sấy hoặc đóng gói; nhấn mạnh độ tươi sạch, không chất bảo quản.
- **15–28s (Cam kết & Quy cách):** Trọng lượng, quy cách đóng gói (hút chân không, thùng xốp chống sốc), tiêu chuẩn VietGAP/OCOP hoặc chứng nhận an toàn thực phẩm.
- **28–40s (Báo giá & CTA):** Đọc rõ giá bằng chữ tiếng Việt (ví dụ: "hai trăm năm mươi nghìn một cân"), ưu đãi combo và kêu gọi bấm vào giỏ hàng góc trái dưới.

**Quy chuẩn hình ảnh & âm thanh:**
- **Hình:** 3–8 ảnh thật + tối đa 1 clip 5–15s từ điện thoại của người bán; bố cục thẻ giấy ấm, hairline mỏng, con dấu tem chứng nhận (kraft style v2); poster trích từ frame sản phẩm đẹp nhất (~6.8s).
- **Nhịp:** Đổi cảnh mỗi 2.5–3.5 giây; chuyển cảnh dứt khoát, không dùng hiệu ứng lóa mắt làm mất chất mộc.
- **Quy tắc chữ trên màn hình:** 2–5 từ/cụm, chữ in hoa đậm có viền mảnh; chừa safe box đáy tối thiểu 300px để không bị che bởi giỏ hàng và thanh tiêu đề TikTok/Reels.
- **Thời lượng:** 25–45 giây; câu thoại voiceover ≤ 12 từ/câu; giá đọc rõ ràng bằng lời.

---

## 3. Claim bị cấm & disclosure

- **Cấm:**
  - Cấm bịa đặt công dụng chữa bệnh, điều trị y tế (đặc biệt với mật ong, thảo dược, sâm, nấm linh chi).
  - Cấm bịa chứng nhận OCOP, VietGAP, hữu cơ khi không có chứng chỉ xác thực (ghi "chưa kiểm" nếu người bán chưa cung cấp giấy tờ).
  - Cấm dùng ảnh tải trên mạng giả làm hàng nhà vườn; cấm dùng nhạc có bản quyền thương mại chưa thanh toán.
  - Cấm giấu giá, nói mập mờ về cước vận chuyển hoặc cân nặng thiếu hụt.
- **Bắt buộc:**
  - Ghi rõ nguồn gốc xuất xứ địa lý (xã/huyện/tỉnh) của nông sản.
  - Mọi con số về khối lượng, giá tiền, ngày thu hoạch phải khớp chính xác với `data/facts.md`.
  - Cam kết đổi trả/hoàn tiền rõ ràng nếu hàng hỏng, dập nát do quá trình vận chuyển.
- **Disclosure:**
  - Với sản phẩm thủ công đóng gói nhỏ lẻ, bắt buộc có nhãn phụ ghi ngày sản xuất và hạn sử dụng.
  - Nếu có ảnh minh họa quy cách đóng gói chưa phải ảnh thực tế đợt hàng này, phải hiện chip disclaimer "Ảnh minh họa quy cách đóng gói".

---

## 4. Luật tách (G2)

| Kit gần nhất | Khác ở đâu |
|---|---|
| `product-promo` (#07) | `product-promo` là video thương mại 15–25s cho hàng tiêu dùng công nghiệp/thời trang, tách nền packshot, motion graphics hiện đại, không có voice (music-only); còn `farm` dùng chất liệu mộc (ảnh/clip điện thoại), phong cách sạp chợ/kraft, có giọng đọc người thật (VieNeu) kể chuyện nhà vườn và chốt giá. |
| `tech-brief` (#03) | `tech-brief` giải thích công nghệ/tin dev trên bảng vẽ sơ đồ, không bán hàng vật lý; còn `farm` bán sản phẩm nông sản vật lý trực tiếp với giá và nút mua. |
| `option-compare` (#04) | `option-compare` đặt 3–4 phương án lên bàn cân để chọn 1; còn `farm` tập trung 100% vào 1 sản phẩm nông sản duy nhất từ đầu đến cuối video. |
| `footage-bum` (#16) | `footage-bum` dựng từ video footage người nói có sẵn toàn thân/bán thân (Whisper karaoke + thẻ bum); còn `farm` dựng từ tập hợp ảnh tĩnh + clip ngắn rời rạc ghép với voiceover một take. |

**Ranh giới cứng:** Nếu sản phẩm là hàng công nghiệp tách nền, không có nguồn gốc nông sản/nhà vườn → dùng `product-promo`. Nếu không có ảnh/clip sản phẩm thật từ người bán → dừng, không làm video bán nông sản dạng farm market.

---

## 5. Quyết định triển khai

- **Engine:** `agentvid-motion-farm-market-9x16` (HTML/CSS + Remotion/HyperFrames + Chrome + ffmpeg), chạy độc lập không phụ thuộc kit khác.
- **Visual/Style:** Mặc định `kraft` (v2 phong cách sạp chợ quê, giấy ấm #f4ede2, hairline, tem cao su); tuỳ chọn `gift` (quà biếu đặc sản cao cấp, serif + gold) hoặc `fresh` (tươi sạch chung cư, sticker mint).
- **Giọng đọc:** VieNeu một take toàn bài, mặc định `Ngọc Huyền` (nữ miền Bắc dịu dàng, tin cậy) hoặc chuyển đổi linh hoạt theo vùng miền đặc sản (`Thanh Bình`, `Thiện Minh`, `Trúc Ly`).
- **Nhạc & âm thanh:** Track nhạc acoustic/dân dã mộc mạc có license rõ ràng ghi trong `MUSIC-LICENSE.md`, xếp bed theo beat grid; âm lượng nhạc nhỏ hơn voice 4–6 dB; không dùng âm thanh AI trôi nổi.
- **Tỉ lệ:** 9:16 (1080×1920 @30fps), căn chuẩn safe box tránh che lấp nút giỏ hàng và giao diện nền tảng.
