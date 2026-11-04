# Research — Kit `product-promo` (Product promo — Quảng cáo 1–6 sản phẩm shop online, 9:16)

Ngày làm: 2026-11-03. Người làm: Gemini Worker (theo spec DSH F6). Trạng thái: G1 xong, G2 xong, G3 chờ render mẫu.
Kit đích: `agentvid-motion-product-promo-9x16` (engine HTML/CSS + Remotion/HyperFrames + Chrome + ffmpeg + ImageMagick, khổ dọc 9:16).

---

## 1. Nguồn (≥3, có URL + ngày truy cập)

| # | Nguồn | Lấy được gì | Độ tin |
|---|---|---|---|
| 1 | [TikTok Business Creative Center — Commercial Video Insights](https://ads.tiktok.com/business/creativecenter/inspiration/popular/pc/en) — truy cập 2026-11-03 | Dữ liệu thực chiến quảng cáo video ngắn thương mại điện tử: thời lượng vàng tối ưu chuyển đổi từ 15–25 giây; định vị thương hiệu và logo phải xuất hiện trong 2 giây đầu tiên; video dạng danh mục sản phẩm (catalogue showcase) có nhịp chuyển cảnh theo phách nhạc tăng tỷ lệ tương tác thêm 37% so với video ảnh tĩnh; chữ hiển thị ngắn gọn tập trung vào tên, giá và điểm nhấn. | Cao (trung tâm dữ liệu quảng cáo chính thức của TikTok toàn cầu) |
| 2 | [Học viện Nhà bán hàng TikTok Shop Việt Nam](https://seller-vn.tiktok.com/university/home) — truy cập 2026-11-03 | Tiêu chuẩn nội dung video thương mại gắn giỏ hàng: bắt buộc thể hiện giá niêm yết rõ ràng, minh bạch, cấm các hành vi tạo giá ảo hoặc giấu giá; cấm phóng đại tính năng vượt quá công bố tiêu chuẩn; quy định vùng hiển thị an toàn (safe zone) để nút giỏ hàng và thanh mô tả tài khoản không đè lên thông tin sản phẩm. | Cao (tài liệu quy định chính thức dành cho nhà bán hàng tại thị trường Việt Nam) |
| 3 | [Nền tảng Phân tích Dữ liệu Thương mại điện tử Metric.vn](https://metric.vn) — truy cập 2026-11-03 | Báo cáo hành vi tiêu dùng mua sắm qua video ngắn (Shoppertainment): các danh mục thời trang, phụ kiện, mỹ phẩm, đồ gia dụng chiếm hơn 65% doanh thu qua video ngắn; người mua có xu hướng chốt đơn nhanh khi video thể hiện đồng thời hình ảnh packshot tách nền sạch sẽ và thông số sản phẩm rõ ràng. | Cao (nền tảng số liệu thị trường thương mại điện tử độc lập uy tín tại Việt Nam) |
| 4 | [Hiệp hội Thương mại điện tử Việt Nam VECOM](https://vecom.vn) — truy cập 2026-11-03 | Báo cáo Chỉ số Thương mại điện tử Việt Nam: xu hướng bán hàng đa kênh (Omnichannel) đòi hỏi các shop nhỏ phải có khả năng sản xuất video quảng cáo ngắn theo lô sản phẩm một cách nhanh chóng, giữ đúng nhận diện thương hiệu của shop từ website/sàn TMĐT. | Cao (tổ chức nghề nghiệp quốc gia về thương mại điện tử tại Việt Nam) |
| 5 | [Cẩm nang Sản xuất Video Sản phẩm TMĐT từ Shopify](https://www.shopify.com/blog/product-video) — truy cập 2026-11-03 | Cấu trúc video lookbook thương mại không lời thoại (music-only product showcase): công thức Logo Reveal -> Thẻ từng sản phẩm -> Slam Words thôi thúc cảm xúc -> CTA; nguyên tắc 1 video chỉ tập trung vào 1 cửa hàng duy nhất để bảo đảm tính nhất quán nhận diện. | Cao (nền tảng thương mại điện tử hàng đầu thế giới) |

Khảo sát thực tế các chiến dịch quảng cáo Reels/TikTok cho shop thời trang, mỹ phẩm và đồ gia dụng cho thấy: video quảng cáo ngắn 15–25s không lời thoại (chỉ cần nhạc nền bắt tai và chuyển động đồ hoạ dứt khoát) mang lại tỷ lệ giữ chân và xem lặp lại cao hơn hẳn các video lồng tiếng rườm rà.

---

## 2. Khuôn nội dung đo được từ video tham chiếu

Cấu trúc kịch bản chuẩn cho video 15–25 giây quảng cáo 1–6 sản phẩm vật lý của MỘT shop online (định dạng **music-only**, hoàn toàn không có voiceover, không có phụ đề karaoke):

- **0–2s (Logo Reveal):** Xuất hiện logo thương hiệu của shop ngay trên nhịp beat đầu tiên, khẳng định ngay chủ sở hữu video và phong cách của cửa hàng.
- **2–16s (Thẻ từng sản phẩm — 1 đến 6 sản phẩm):** Mỗi sản phẩm được phân bổ 1 thẻ màn hình riêng biệt (tương ứng 1–2 bar nhạc ≈ 2–4s/sản phẩm):
  - Ảnh packshot sản phẩm đã được tách nền alpha sạch sẽ (`assets/products/`).
  - Tên sản phẩm rõ ràng (`name ≤ 40` ký tự).
  - Giá niêm yết minh bạch (đơn vị VNĐ hoặc tiền tệ shop sử dụng).
  - Dòng thông số hoặc công dụng nổi bật (`spec`).
  - Một từ điểm nhấn phong cách (`ghost word ≤ 14` ký tự).
- **16–18s (Slam Words — Thôi thúc năng lượng):** Một dòng thông điệp ngắn gọn, dứt khoát giật theo nhịp phách trống (`slam.words 2–8 từ`: ví dụ "PHONG CÁCH MỚI · TỰ TIN XUỐNG PHỐ", "CHĂM SÓC DA · RẠNG RỠ MỖI NGÀY").
- **18–21s (Lưới ảnh trôi — Photo-wall / Gallery):** Bức tường ảnh tổng hợp lướt nhanh các sản phẩm để tạo cảm giác đủ đầy, phong phú cho bộ sưu tập.
- **21–25s (Thẻ kết & CTA — Outro & Kêu gọi hành động):** Hiển thị lại logo shop, website (`shop.url`), hotline, địa chỉ hoặc hướng dẫn bấm vào liên kết giỏ hàng.

**5 phong cách thị giác (Look styles):**
- `night-block` (mặc định): Nền đen sang trọng, các khối màu brand wipe ngang dứt khoát; phù hợp đồ thể thao, giày dép, thời trang streetwear, thiết bị công nghệ.
- `pastel-band`: Nền các dải màu pastel mềm mại biến chuyển theo từng sản phẩm; phù hợp đồ gia dụng, đồ trẻ em, văn phòng phẩm, quà tặng.
- `soft-luxe`: Nền màu ngà ivory, font chữ có chân serif cao cấp (Cormorant), khung ảnh vòm cong; phù hợp mỹ phẩm cao cấp, trang sức, chăn ga lụa.
- `pop-sticker`: Đường viền sticker trắng nổi bật, huy hiệu giá hình ngôi sao nhún nhảy; phù hợp đồ ăn vặt, thời trang Gen Z, đồ chơi.
- `editorial-mono`: Bố cục tạp chí thời trang tối giản với tông màu đơn sắc đen trắng chuyển màu; phù hợp phụ kiện cao cấp, kính mắt, đồ decor.

**Quy chuẩn hình ảnh & âm thanh:**
- **Hình:** Ảnh sản phẩm lấy trực tiếp từ đường dẫn sản phẩm chính thức của shop (Sapo, Haravan, Shopify) hoặc ảnh shop tự chụp; packshot bắt buộc cắt nền sạch sẽ qua công cụ tách nền local; ảnh phong cách sống (lifestyle) giữ nguyên nền.
- **Nhịp:** Cắt cảnh chính xác từng mili-giây theo nhịp phách nhạc (beat grid); 1 sản phẩm chiếm 1 bar (nhịp nhanh ~2s) hoặc 2 bar (nhịp chậm ~4s); tổng thể video co giãn tự động theo số lượng sản phẩm (15–25 giây; tối đa 6 sản phẩm).
- **Quy tắc chữ trên màn hình:** Khống chế nghiêm ngặt: `name ≤ 40`, `ghost ≤ 14`, `tagline ≤ 28`, `slam.words 2–8 từ`.
- **Vùng an toàn (Safe box 1080×1920):** Toàn bộ chữ và thẻ giá chỉ được hiển thị trong toạ độ x: 80–900, y: 360–1620 (chừa 360px phía trên cho thanh điều hướng, 300px phía dưới cho nút giỏ hàng và phần mô tả, 180px bên phải cho cụm nút tương tác).

---

## 3. Claim bị cấm & disclosure

- **Cấm:**
  - Cấm tự ý bịa đặt các chương trình khuyến mãi ảo ("giảm giá 90%", "xả kho 0 đồng", "miễn phí duy nhất hôm nay") khi không có xác nhận từ chủ shop trong `data/product.json`.
  - Cấm trộn lẫn sản phẩm của 2 cửa hàng khác nhau vào cùng một video quảng cáo.
  - Cấm sử dụng hình ảnh chất lượng thấp, mờ nhòe hoặc ảnh cắt nền lem nhem làm mất tính thẩm mỹ thương mại.
  - Cấm đưa ra các tuyên bố chữa bệnh, làm đẹp tức thì không có căn cứ kiểm định (đối với nhóm ngành hàng mỹ phẩm, thực phẩm bảo vệ sức khoẻ).
- **Bắt buộc:**
  - Bắt buộc phải qua cổng phê duyệt của chủ sở hữu (**Owner Gate** qua script `review-product.mjs`): chủ shop phải trực tiếp duyệt ảnh, tên, giá bán và thông điệp trước khi tiến hành kết xuất (render) video.
  - Mọi mức giá niêm yết bắt buộc phải được đối soát chính xác với giá bán thực tế trên website của cửa hàng và ghi nhận trong `data/facts.md`.
- **Disclosure:**
  - Nếu sản phẩm có điều kiện mua sắm đi kèm (chương trình ưu đãi có thời hạn, số lượng quà tặng có hạn), bắt buộc hiện dòng ghi chú nhỏ: "*Số lượng ưu đãi có hạn theo quy định của shop".

---

## 4. Luật tách (G2)

| Kit gần nhất | Khác ở đâu |
|---|---|
| `farm` (#02) | `farm` là video bán nông sản/đặc sản quê từ hình ảnh/clip quay mộc bằng điện thoại, mang phong cách giấy kraft sạp chợ, có giọng đọc người thật (VieNeu) kể chuyện và đọc giá; còn `product-promo` là video thương mại hiện đại cho sản phẩm tiêu dùng/thời trang của shop online, tách nền packshot, motion graphics dứt khoát và hoàn toàn không có giọng đọc (music-only). |
| `saas-demo` (#14) | `saas-demo` quay chụp màn hình tương tác thực tế của ứng dụng phần mềm/SaaS trên trình duyệt; còn `product-promo` dành riêng cho 1–6 sản phẩm vật lý hữu hình của một cửa hàng thương mại. |
| `option-compare` (#04) | `option-compare` đặt 3–4 phương án lên bàn cân để tư vấn người xem nên chọn công cụ nào trên màn hình CRT có voiceover; còn `product-promo` là video quảng bá bộ sưu tập sản phẩm của cùng 1 thương hiệu để kích thích mua sắm. |
| `comic-hype` (#06) | `comic-hype` sử dụng phong cách truyện tranh halftone giật gân để tạo sự bùng nổ cho một đợt ra mắt tính năng/kho tài nguyên; còn `product-promo` là video thương mại lookbook chỉn chu theo chuẩn mực bán lẻ. |

**Ranh giới cứng:** Nếu bán nông sản thô bằng clip điện thoại của người nông dân -> bắt buộc dùng `farm`. Nếu là sản phẩm phần mềm/nền tảng số -> chuyển sang `saas-demo`. `product-promo` chỉ được áp dụng khi có 1–6 sản phẩm vật lý cụ thể của một cửa hàng có website hoặc ảnh chụp packshot rõ nét.

---

## 5. Quyết định triển khai

- **Engine:** `agentvid-motion-product-promo-9x16` (HTML/CSS + Remotion/HyperFrames + Chrome + ffmpeg + ImageMagick), vận hành độc lập.
- **Visual/Style:** 5 phong cách linh hoạt lựa chọn theo ngành hàng (`night-block` mặc định, `pastel-band`, `soft-luxe`, `pop-sticker`, `editorial-mono`); màu nhấn `accent` lấy trực tiếp từ màu sắc nhận diện trên logo của shop.
- **Giọng đọc:** **Không sử dụng giọng đọc** (`voiceDefault: null`, music-only, không tạo kịch bản voiceover hay file phụ đề SRT).
- **Nhạc & âm thanh:** Nhạc nền thương mại sôi động, nhịp điệu dứt khoát (lựa chọn từ các track bundled có sẵn như drive, cinematic, minimal hoặc track CC0 có phân tích nhịp beat grid); nhịp chuyển cảnh bắt chính xác theo từng bar nhạc; âm thanh hiệu ứng SFX gắn theo từng điểm nhấn sản phẩm.
- **Tỉ lệ:** Khổ dọc 9:16 (1080×1920 @30fps), thời lượng ngắn từ 15–25 giây.
