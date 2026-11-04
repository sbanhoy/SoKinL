# D92 Studio — bản đọc hiểu toàn bộ artifact (22/10/2026)

**Nguồn:** <https://claude.ai/artifact/6LJSk5C6prCaZUVgiQmRvi>
**Đọc ngày:** 22/10/2026 · **Trang ghi:** “Cập nhật 19/10/2026”
**Bản chất:** Claude Artifact dạng single-page app — một **catalogue bán “quy trình dựng video AI”**, thương hiệu trình bày là **D92 Studio** (bạn xác nhận đây là sản phẩm bên AgentVid).
**Đã trích xuất:** toàn bộ JSON dữ liệu của 4 artifact, 31 poster, 2 video mẫu (ffprobe), 3 screenshot trang.

---

## 1. Tóm tắt trong 60 giây

- Đây **không phải video, cũng không phải app chạy được**. Đây là **showcase/portfolio bán công thức**: mỗi “quy trình” là một **sơ đồ node (graph)** + một **video thành phẩm** làm bằng chứng.
- Có **4 thư viện**, dùng chung 1 template, cross-link với nhau:

| Thư viện | Số quy trình | Số video mẫu | Tổng thời lượng | Kênh nhắm tới |
|---|---|---|---|---|
| **Affiliate** (chính) | 31 (QT01–QT31) | 31 | 11 phút 06 giây | TikTok / Reels / Shorts 9:16 |
| **Kids** | 2 (K1, K2) | 5 phim | 6 phút 22 giây | YouTube thiếu nhi 16:9 |
| **NotebookLM** | 2 (N1, N2) | 6 | 14 phút 08 giây | YouTube 16:9 + Shorts |
| **Code Video** | 12 (C1–C12) | 41 | 34 phút 10 giây | B2B/YouTube + Shorts |
| **Tổng** | **47 quy trình** | **83 video** | **~65,8 phút** | |

- Thông điệp bán duy nhất: *“31 quy trình dựng sẵn. Đổi KOL, đổi sản phẩm, giữ nguyên công thức.”* + 3 bước: **Gửi ảnh, clip, sản phẩm → Duyệt bảng → Một lệnh ra video**.
- **Không có giá, không có form liên hệ, không có điều khoản license, không có case study.** Vì vậy đây là **tài liệu demo (top-of-funnel)**, không phải trang bán hàng hoàn chỉnh — nó tồn tại để mở màn cho một cuộc trao đổi/báo giá chứ không tự chốt đơn.
- Điểm đáng học nhất: cách **đóng gói know-how thành thư viện quy trình có mã (QT01…), có bằng chứng (video + graph), có nhịp cắt theo nhạc** — biến dịch vụ thành sản phẩm nhìn thấy được.

---

## 2. Mình đã đọc bằng cách nào (để sau này đọc lại)

Artifact render client-side trong iframe nên HTML tĩnh gần như rỗng. Cách đọc đầy đủ:

1. Mở trang bằng Chromium headless (Playwright), chờ iframe `*.frame.claudeusercontent.com` load.
2. Toàn bộ nội dung nằm trong **`<script type="application/json" id="data">`** của frame:
   - Affiliate: **190 KB JSON** → `data/affiliate.data.json`
   - Kids: 105 KB → `data/kids.data.json`
   - NotebookLM: 104 KB → `data/nlm.data.json`
   - Code Video: 117 KB → `data/cv.data.json`
3. Từ JSON lấy được: hero, nav, sections → items (`code`, `title`, `desc`, `nodes`, `edges`, `m{v,p,dur,w,h}`) → **toàn bộ 47 quy trình + 83 video + đồ thị node**.
4. Ảnh/video thật nằm trên asset host dạng `…/_f/1792458702-2917/{p|v|n|i}/…`, tải bằng `curl` kèm header `X-Frame-CP: go`.
5. Kiểm chứng chéo: `innerText` của frame, screenshot 1440px, click node, `ffprobe` 2 video mẫu.

Script tái sử dụng: xem `sources.md` (mục “Cách đọc lại”).

---

## 3. Sản phẩm là gì — đọc vị định vị

**Câu định vị:** “Video Affiliate cho shop thời trang — 31 quy trình dựng sẵn. Đổi KOL, đổi sản phẩm, giữ nguyên công thức.”
→ Bán **hệ thống sản xuất**, không bán video lẻ, không bán footage.

**Sản phẩm bán ra (suy ra từ cách trình bày):**
- Một **thư viện quy trình** đã được chứng minh bằng video mẫu.
- Kèm **dịch vụ**: khách gửi ảnh/clip/sản phẩm → bảng duyệt → hệ thống ra video.
- **Giá trị cốt lõi**: giữ nguyên “công thức”, chỉ thay **KOL (Lucy)** và **sản phẩm** → ra vô số video cùng chất.

**Khách mục tiêu:** shop thời trang, KOL/affiliate, agency sản xuất content bán hàng; nhánh B2B mở rộng qua 2 thư viện NotebookLM + Code Video (nhà máy, nội thất, kỹ thuật).

**Phễu:** Hero (khẳng định) → 3 bước (quy trình làm việc) → 3 số liệu (proof) → 3 card thư viện khác (mở rộng) → 31 card quy trình (proof sâu) → footer (bản cập nhật). Tất cả CTA dồn về **“Xem video mẫu”** (anchor `#qt`), **không có nút mua**.

**Điểm “meta” rất đáng chú ý:** sản phẩm tự quảng cáo chính nó — Code Video có **C1 “31 quy trình trong 60 giây”** (tóm tắt cả thư viện Affiliate), **C2 hướng dẫn QT20**, và **C5 “Video giải thích kiểu AgentVid”**. Tức là họ dùng chính sản phẩm để làm nội dung bán sản phẩm.

---

## 4. Kiến trúc trang (template dùng chung cho cả 4 artifact)

```
[Sticky header]  D92 Studio | Affiliate · Kids · NotebookLM · Code Video
[Hero]           kicker badge → H1 (1 từ nhấn bằng serif italic) → sub 1 câu
                 → CTA “Xem video mẫu” → 3 chip “3 bước” → 3 số liệu lớn
                 → mosaic 5 poster nghiêng (có nút play)
[Explore]        3 card thư viện còn lại
[Section]        “Quy trình QT01 – QT31” + hint “Bấm từng bước để xem ảnh của bước đó”
                 + hàng chip 31 thumbnail
[Workflow card]  ×31: tag QTxx + H2 + 1 câu mô tả
                 trái: đồ thị node | phải: player 9:16 + “XX giây · 1080p”
[Footer]         “D92 Studio · video mẫu AI” · “Cập nhật 19/10/2026”
```

**Chất liệu thiết kế:**
- Font: **Be Vietnam Pro** (sans, 400–800) + **Playfair Display italic** cho từ nhấn.
- Màu chủ đạo: hồng **#ec4c84** (Affiliate), cam #ff7a45 (Kids), tím #8b63f2 (NotebookLM), xanh #14a88a (Code Video); nền gradient trắng → hồng nhạt.
- Card trắng bo **28px**, chip pill, badge bo tròn, bóng rất nhẹ; toàn bộ tiếng Việt, dùng “→” làm mũi tên.
- Ấn tượng: sạch, nữ tính, “fashion editorial”, không giật tít; trang **rất dài (22.152 px ở 1440px)** nhưng nhịp đọc tốt nhờ card + chip.

**Microcopy đáng học:**
- “31 quy trình dựng sẵn. Đổi KOL, đổi sản phẩm, giữ nguyên công thức.”
- “Bấm từng bước để xem ảnh của bước đó.” (biến đồ thị thành nội dung tương tác)
- “Không tốn lượt tạo video, chạy lại trong vài phút.” (Code Video)
- “Chi phí tạo video bằng 0.” (NotebookLM)

---

## 5. D92 Affiliate — giải phẫu 31 quy trình

### 5.1 Con số

- 31 quy trình · 31 video · **665,6 giây = 11 phút 06 giây** · trung bình **21,5 giây/video**.
- Ngắn nhất **12,1s** (QT28), dài nhất **29,6s** (QT01, QT03, QT26).
- **28 video 9:16 (1080×1920)** + **3 video 16:9 (1920×1080)**: QT12 (hoạt hình), QT28 (POV biến hình), QT30 (lookbook cô dâu) — điểm lệch chuẩn trong một thư viện dọc.
- Tổng đồ thị: **105 node đầu vào, 129 node ảnh AI, 110 node video AI, 41 node AI xử lý, 18 node kịch bản, 11 node tách khung, 31 node thành phẩm, 670 cạnh**.
- Nguyên liệu thị giác: **315 ảnh node** (250 ảnh ở thư mục n/ + 65 ảnh đầu vào ở i/) + 31 poster + 31 file MP4.
- Graph dày nhất: QT04 (22 node / 49 cạnh), QT29 (21/47), QT26 (24/30), QT19 (29/42).

### 5.2 Node — “từ vựng” của hệ thống

| Loại node | Nhãn trên hình | Màu | Vai trò |
|---|---|---|---|
| `k-in` | ĐẦU VÀO | hồng đậm | ảnh mẫu, trang phục, bối cảnh, clip tham chiếu, sản phẩm |
| `k-img` | ẢNH AI | xanh lá | tách nền, ghép đồ, tạo dáng/góc máy, tạo bối cảnh |
| `k-vid` | VIDEO AI | cam | image→video, motion transfer, đổi bối cảnh |
| `k-ai` | AI XỬ LÝ | tím | kịch bản, phân tích sản phẩm, phân cảnh, chọn cảnh |
| `k-txt` | KỊCH BẢN | nâu hồng | text/prompt/kịch bản đưa vào |
| `k-ext` | TÁCH KHUNG | tím nhạt | cắt frame từ clip tham chiếu (tool ngoài) |
| `k-aud` | ÂM THANH | xanh dương | voice/nhạc (chủ yếu ở Kids/NotebookLM/Code) |
| `k-out` | THÀNH PHẨM | hồng | luôn là “Dựng & cắt theo nhịp” |

Mọi quy trình đều kết thúc bằng **“Dựng & cắt theo nhịp”** → khác biệt nằm ở **khâu dựng/cắt**, không chỉ ở AI generation.

### 5.3 Công thức chung (3 kiểu đầu vào)

1. **Ảnh mẫu + trang phục** → tách nền → “mặc đồ” → tạo nhiều dáng/góc → video từng cảnh → cắt theo nhịp.
2. **Clip tham chiếu chuyển động** → tách khung → ảnh AI → video giữ nguyên động tác, đổi bối cảnh/trang phục.
3. **Sản phẩm/ảnh thật** → AI phân tích → kịch bản phân cảnh → ảnh/video minh hoạ → review có lời thoại.

**8 “viên gạch” lặp lại:** tách nền trang phục · mặc đồ lên người mẫu · tạo dáng (HIGH/LOW/BACK/MEDIUM/CLOSE) · full-body + close-up · motion transfer từ clip thật · đổi bối cảnh · xoay 360 / ghost mannequin · cắt theo phách nhạc.

### 5.4 Nhóm chủ đề

| Nhóm | Quy trình | Ghi chú |
|---|---|---|
| Lookbook / fashion film | QT01 | “một chiếc váy = một thước phim”, 10 cảnh ảnh→video |
| Bất động sản / kiến trúc | QT02, QT07 | nhà mọc từ đất trống; tour nhà phố biển có Lucy dẫn |
| Try-on / đổi đồ | QT03, QT04, QT05, QT08, QT10, QT11, QT13, QT14, QT15, QT16, QT19, QT20, QT25, QT26, QT27, QT28 | nhóm lớn nhất, ~1/2 thư viện |
| Lucy nói (talking head) | QT06, QT07 | podcast, dẫn tour |
| Review sản phẩm | QT09 (xoài), QT21 (giày), QT22 (túi) | có lời thoại, cận sản phẩm |
| Hoạt hình | QT12 | Cáo và Vịt con, phụ đề Anh–Việt |
| Trẻ em | QT17 | POV “chú chụp một tấm nhé” |
| Văn hoá / cổ phục | QT18, QT29 | áo dài, nhật bình, tứ thân; xuyên không cung điện |
| Cưới | QT30, QT31 | lookbook cô dâu studio + vườn hồng |
| Thể thao / nhảy | QT10, QT23, QT24, QT26 | motion transfer từ clip thật |

### 5.5 Bảng đầy đủ 31 quy trình

| Mã | Tên | Dài | Tỉ lệ | Node | Đầu vào chính | Cơ chế (theo mô tả gốc) |
|---|---|---|---|---|---|---|
| QT01 | Một chiếc váy hồng, cả một thước phim | 29,6s | 9:16 | 13 | Nguồn Media | Từ storyboard, Lucy bước qua từng khung hình như phim thời trang |
| QT02 | Từ bãi đất trống thành biệt thự trong mơ | 27,3s | 9:16 | 12 | 6 ảnh | Móng → khung → tường → mái → hoàn thiện, cùng góc máy |
| QT03 | Chàng trai mặc đẹp dưới mọi góc máy | 29,6s | 9:16 | 18 | Mẫu, Váy | Nhiều góc máy, cắt theo nhịp nhạc |
| QT04 | Vừa ngủ dậy đã có outfit xinh | 29,1s | 9:16 | 22 | Mẫu, Váy | Thức dậy → chớp mắt → lên đồ đi chơi |
| QT05 | Hai cô bạn thân đổi đồ trong chớp mắt | 13,2s | 9:16 | 14 | 2 bộ đồ, ảnh 2 cô gái | Hai người cùng khoe đồ + tự giới thiệu chất liệu |
| QT06 | Lucy mách nhỏ cách phối đồ đi làm | 21,8s | 9:16 | 10 | Lucy | Podcast, nói thẳng vào ống kính |
| QT07 | Đi xem nhà phố biển cùng Lucy | 29,4s | 9:16 | 15 | Lucy, bối cảnh | Dẫn khách đi tour biệt thự, nói suốt video |
| QT08 | Đạp xe dạo phố cực chill | 12,7s | 9:16 | 7 | Trang phục, mẫu, clip | Đạp xe theo đúng chuyển động clip mẫu |
| QT09 | Xoài cát Chu ngọt lịm từ vườn | 23,4s | 9:16 | 14 | Sản phẩm | Review nông sản, cận cảnh, có lời thoại |
| QT10 | Lucy nhảy TikTok, đổi váy liền tay | 14,6s | 9:16 | 12 | Trang phục, mẫu, 2 clip | Giữ nguyên động tác, đổi váy |
| QT11 | Ba cô nàng, một phong cách | 12,9s | 9:16 | 8 | Trang phục, mẫu | 3 mẫu cùng mặt Lucy, mỗi người một set |
| QT12 | Phim hoạt hình: Cáo và Vịt con | 29,2s | **16:9** | 11 | Kịch bản | Hoạt hình từ kịch bản, phụ đề Anh–Việt |
| QT13 | Thử đồ cùng ma-nơ-canh trong boutique | 26,6s | 9:16 | 19 | 6 nguồn media | Ma-nơ-canh hoá thành Lucy mặc từng bộ |
| QT14 | Chạm là đổi đồ – kiểu thử đồ mới | 13,2s | 9:16 | 15 | ảnh tham chiếu, 3 trang phục, mặt | Chọn món đồ trên giao diện, Lucy mặc ngay |
| QT15 | Xoay 360 độ, phối đồ cực mượt | 12,9s | 9:16 | 17 | 2 trang phục, mẫu | Xoay 360°, mỗi vòng một cách phối |
| QT16 | Từ xưởng may đến sàn diễn | 18,9s | 9:16 | 17 | Trang phục, mẫu | Bộ đồ thành hình trên người Lucy |
| QT17 | Bé xinh dạo phố: chú chụp một tấm nhé | 28,3s | 9:16 | 13 | Ảnh thời trang bé | Thời trang trẻ em góc POV |
| QT18 | Lucy hóa thân cổ phục Việt | 23,6s | 9:16 | 22 | 5 trang phục, mẫu | Áo dài, nhật bình, tứ thân, giao lĩnh |
| QT19 | Bảng màu thời trang biết chuyển động | 12,9s | 9:16 | 29 | 4 trang phục, mẫu, tham chiếu | Mỗi mã màu = một bộ đồ, chuyển cảnh theo chuyển động |
| QT20 | Quạt trần quay, váy mới hiện ra | 13,6s | 9:16 | 9 | 5 trạng thái Lucy nằm | Quạt 3 cánh quét qua, mỗi cánh đổi một bộ |
| QT21 | Review đôi slingback hồng gắn nơ | 21,7s | 9:16 | 13 | sản phẩm, mẫu | Review trên chân mẫu, từng góc cận |
| QT22 | Đập hộp chiếc túi hồng chần bông | 24,8s | 9:16 | 11 | sản phẩm | Review túi góc nhìn thứ nhất |
| QT23 | Lucy đánh cầu lông cực ngầu | 20,2s | 9:16 | 14 | 3 clip 8s, mẫu | Đánh cầu lông theo chuyển động clip thật |
| QT24 | Nhảy giữa vườn hoa giấy | 14,8s | 9:16 | 9 | clip, mẫu, bối cảnh | Giữ nguyên động tác, đổi hẳn bối cảnh |
| QT25 | Dạo bước qua 4 bộ váy cho 4 dịp | 26,3s | 9:16 | 14 | 4 outfit, mẫu | Mỗi bước chân đổi một bộ đồ |
| QT26 | Vừa nhảy vừa thay 5 bộ đồ | 29,6s | 9:16 | 24 | 5 trang phục, mẫu, 2 clip | Thay đồ khớp từng phách |
| QT27 | Váy tự bay – thời trang không người mẫu | 20,8s | 9:16 | 13 | 3 trang phục | Ghost mannequin: đồ tự chuyển động |
| QT28 | Biến hình đổi đồ chỉ trong một cú xoay | 12,1s | **16:9** | 8 | 2 trang phục, mẫu | POV: biến hình + thay đồ trong một cú máy |
| QT29 | Từ quán cà phê bước vào cung điện | 26,9s | 9:16 | 21 | mẫu nam/nữ, bối cảnh, 2 trang phục | Xuyên không từ quán cà phê vào cung điện cổ phục |
| QT30 | Lucy thử váy cưới – khoảnh khắc cô dâu | 24,7s | **16:9** | 10 | người mẫu, váy cưới | Lookbook cô dâu trong studio |
| QT31 | Cô dâu Lucy giữa vườn hồng cổ tích | 20,9s | 9:16 | 11 | mẫu, váy cưới, REF_FACE/ANGLE | Váy cưới ngoại cảnh giữa vườn hồng |

### 5.6 Năm quy trình đáng mổ xẻ nhất

- **QT02 — “xây nhà trong 27 giây”:** 6 ảnh trạng thái (đất trống → móng → khung → tường → mái → hoàn thiện) + **5 clip chuyển tiếp**, mỗi clip nhận 2 ảnh liền kề để morph từ giai đoạn này sang giai đoạn kia, cùng góc máy. Đây là công thức **“before → after theo giai đoạn”** rất dễ nhân bản cho BĐS/xây dựng/nội thất.
- **QT19 — “bảng màu” (29 node, 42 cạnh):** 4 trang phục + 2 tham chiếu + nhiều node AI xử lý → video chuyển động theo bảng màu. Đây là graph **nhiều node nhất** thư viện (QT04 nhiều cạnh nhất: 49), phù hợp làm “hero case” khi trình bày năng lực.
- **QT20 — mẹo dựng kinh điển:** Lucy nằm nhìn từ trên xuống, **cánh quạt 3 cánh quét qua khung hình**; mỗi lần cánh quạt đi qua là một bộ đồ mới. Graph ghi: 5 ảnh “Lucy nằm” theo 5 bộ, 1 ảnh “quạt 3 cánh trên nền xanh”, 1 node AI xử lý “cánh quét qua, đổi một bộ”, 1 node video “Omni: 5 clip 4 giây, Lucy cử động nhẹ”. Bài học: dùng **vật thể tiền cảnh làm wipe** vừa che chỗ nối cảnh AI vừa tạo nhịp.
- **QT26/QT25 — thay đồ theo nhịp:** 5 bộ, 2 clip tham chiếu, cắt khớp phách; bước chân/nhảy là “điểm cắt” tự nhiên. Rất giống cách TikTok edit hiện nay.
- **QT29 — xuyên không (21 node, 47 cạnh):** phân tích bối cảnh cung điện + trang phục nam/nữ, 2 luồng ảnh→video song song rồi cắt chéo. Graph cho thấy **cách tổ chức pipeline đa nhân vật** (mẫu nam + mẫu nữ).

---

## 6. Ba thư viện anh em

### 6.1 Kids — “Hoạt hình dạy tiếng Anh”
- Hero: *“Nhân vật dễ thương, giọng đọc chậm, phụ đề Anh–Việt. Hai cách làm: tạo sinh trọn clip, hoặc ghép từ hình ảnh.”* → 5 phim · 6 phút · 2 quy trình K1·K2.
- **K2 — Hoạt hình tạo sinh:** kịch bản thoại tiếng Anh → bảng phân cảnh → clip có thoại + âm thanh sinh sẵn; nhân vật tự nói. 1 phim “Cáo và Vịt con” 29,2s (16:9). Ghi chú: *“Cùng công thức QT12 ở D92 Affiliate →”*.
- **K1 — Hoạt hình từ hình ảnh:** thiết kế nhân vật 1 lần, dùng lại cho mọi bài; 4 phim 73–99s (Mimi & Toby: màu sắc, con vật nông trại, đồ vật trong nhà, chào hỏi), phụ đề Anh–Việt.
- Điểm hay: **tái dùng tài sản nhân vật** (một lần thiết kế, 4 phim), **song ngữ có chủ đích** (dạy tiếng Anh cho bé Việt).

### 6.2 NotebookLM — “Video giải thích, chi phí 0”
- Hero: *“Từ tài liệu, bài viết và ảnh thật thành video giải thích có giọng đọc, nhạc nền và Shorts. Chi phí tạo video bằng 0.”* → 6 video · 2 quy trình N1·N2 · 16:9 + 9:16.
- **N1 — Giải thích quy trình:** tài liệu 31 quy trình + ảnh trang phục thật vào NotebookLM → Video Overview → bóc lời, khớp cảnh → phủ chính thành phẩm các QT → che watermark, thẻ kết. Ra **bản gọn 88s** và **bản đầy đủ 296,9s (720p)**.
- **N2 — Bài blog thành video + Shorts:** 1 bài viết + ảnh nhà máy thật → video YouTube 16:9 (344,5s) + **3 Shorts 9:16** (41,3s / 41,7s / 35,8s) + ảnh bìa + mô tả; “một lệnh, khoảng 17 phút”.
- Điểm hay: bán được **“chi phí 0”** bằng cách dùng NotebookLM làm lớp TTS/kể chuyện, chỉ “phủ” hình ảnh thật/thành phẩm lên — đúng bài cho B2B cần explainer nhanh.

### 6.3 Code Video — “Dựng hoàn toàn bằng code”
- Hero: *“Chữ động, giọng đọc AI, phụ đề khớp từng chữ, cắt theo nhịp nhạc. Không tốn lượt tạo video, chạy lại trong vài phút.”* → 41 video · 12 quy trình · **100 khuôn cảnh**.
- 12 quy trình: C1 tóm tắt 31 QT trong 60s · C2 hướng dẫn QT20 (giọng Gemini TTS, STT lấy mốc từng chữ, phụ đề karaoke) · C3 explainer kỹ thuật B2B (bảng, mặt cắt, so sánh, chứng từ; 1 kịch bản ra cả 16:9 + 9:16) · C4 video kiểu landing page (hero, thẻ, so sánh, số liệu, checklist, form báo giá) · **C5 “Video giải thích kiểu AgentVid”** (Gemini Flash TTS + prompt đạo diễn, ClearerVoice 48kHz, EQ khớp màu âm, nhạc tự hạ, −14 LUFS) · C6 giới thiệu thương hiệu từ trang HTML · C7 clip nhà máy gắn brand · C8 “hệ hình WebOS” 9 phong cách (Atelier, Cine, Dossier, Editorial, Field, Ledger, Manual, Studio, Signal) · C9 thư viện 100 khuôn cảnh · C10 bản tin + quảng cáo + highlight + showreel · C11 phim giải thích/tư liệu (điện ảnh, tranh khắc, cắt dán, isometric) · C12 giáo dục (bài giảng hoạt hình, luyện nghe, toán 3Blue1Brown, BĐS).
- Điểm hay: **định vị bằng chi phí** (“không tốn lượt tạo video”), **tái sử dụng khuôn cảnh**, **cùng 1 kịch bản xuất nhiều khổ**, và **tự làm video hướng dẫn chính quy trình của mình**.

> Ghi chú: đây là **chỗ duy nhất** trong toàn bộ artifact nhắc tới tên **AgentVid** — ở tên quy trình C5.

---

## 7. Hệ sinh thái & cross-link

- **Kids K2 → Affiliate QT12** (link “Cùng công thức QT12 ở D92 Affiliate”); Affiliate QT12 cũng link ngược sang Kids.
- **NotebookLM N1** dùng **chính thành phẩm 31 QT** làm cảnh minh hoạ → thư viện Affiliate trở thành “nguyên liệu” cho video giải thích.
- **Code Video C1** tóm tắt 31 QT trong 60 giây; **C2** hướng dẫn QT20; **C5** mang tên AgentVid.
- Cả 4 trang dùng **1 nav chung 4 thư viện** + cùng footer “Cập nhật 19/10/2026”.
→ Sản phẩm được bán như **một hệ 4 lớp** (short-form bán hàng / kids / explainer giá rẻ / video code), không phải 4 món rời. Cross-link cũng là **SEO/giữ chân trong 1 phiên đọc**.

---

## 8. Đọc vị: mạnh — thiếu — rủi ro

### 8.1 Điểm mạnh (nên học)
1. **Bằng chứng nhìn thấy được:** mỗi quy trình có graph + video thật, không phải lời hứa.
2. **Ngôn ngữ sản phẩm hoá:** đặt mã QT01…QT31 → khách hình dung được “gói 31 công thức”, dễ nâng cấp/bán lẻ.
3. **Một câu định vị + 3 bước + 3 số liệu** — cấu trúc landing page chuẩn, đọc 10 giây là hiểu.
4. **Thiết kế nhất quán, thẩm mỹ thời trang**, không giật tít; màu riêng cho từng thư viện.
5. **Meta-content:** dùng sản phẩm làm nội dung (C1, C2) — vừa demo vừa bán.
6. **Kỹ thuật dựng đáng mượn:** cắt theo phách, wipe bằng vật thể (quạt), motion transfer, ghost mannequin, bảng màu, POV.
7. **Tái sử dụng tài sản:** 1 nhân vật Lucy cho 31 video; 1 bộ nhân vật cho 4 phim Kids; 100 khuôn cảnh cho 41 video code.

### 8.2 Điểm thiếu (kẽ hở để mình làm tốt hơn)
1. **Không có giá / offer / CTA mua** — người xem thích nhưng không biết bước tiếp theo; thiếu form, thiếu lịch hẹn, thiếu link group.
2. **Không có case study định lượng:** không view, không CTR, không đơn, không thời gian tiết kiệm, không chi phí/video thực tế.
3. **Không có điều khoản:** license nhạc/ảnh/font, quyền thương mại, chính sách AI, bảo mật ảnh khách gửi.
4. **Không nói rõ “quy trình” chạy bằng gì:** node graph chỉ là nhãn (không prompt, không model, không thời lượng từng bước) → không thể tự tái lập nếu không mua dịch vụ. (Có thể là chủ ý, nhưng người mua kỹ thuật sẽ thấy thiếu.)
5. **Chất lượng không đều:** vài frame AI lỗi (tỉ lệ cơ thể, tay, vật thể), mặt Lucy thay đổi giữa các quy trình; 3 video 16:9 nằm trong thư viện 9:16; NotebookLM/Code Video có nhiều bản 720p trong khi Affiliate quảng cáo “1080p”.
6. **Không có phụ đề/caption mẫu, không có nút tải**, không có hướng dẫn dùng.
7. **Chrome của Claude hiện “Content is user-generated and unverified” + “Sign in”** → nếu gửi cho khách lạ, độ tin cậy giảm; không kiểm soát được branding xung quanh.

### 8.3 Rủi ro nếu dùng nguyên xi làm trang bán
- Trang là **artifact công khai** (ai có link cũng xem), không có phân quyền/lead capture.
- Không có disclaimer “video tạo bởi AI” → rủi ro truyền thông nếu khách hiểu nhầm là quay thật.
- Nội dung “shop thời trang” khá hẹp; dùng cho ngành khác phải viết lại toàn bộ copy.

---

## 9. Áp dụng cho xưởng nội dung của mình

**Việc nên copy ngay (format):**
1. **Card 3 lớp:** 1 câu mô tả → graph node → video thành phẩm + badge “thời lượng · phân giải”. Đây là format thuyết phục nhất để bán năng lực.
2. **Mã hoá quy trình** (QT/K/N/C) + “3 bước làm việc” + “3 số liệu proof” ở hero.
3. **Cross-link 4 thư viện** nếu mình có nhiều dòng sản phẩm.
4. **Meta-video:** tổng hợp “N quy trình trong 60 giây” để làm trailer bán hàng.

**Kỹ thuật nên mượn (làm được bằng stack hiện có: Remotion/FFmpeg/hyperframes):**
- Cắt theo BPM/phách, đồng bộ chuyển cảnh với nhạc.
- Wipe bằng vật thể tiền cảnh (quạt, tay, tóc, cột) để che chỗ nối cảnh AI.
- Motion transfer từ clip thật (giữ động tác, đổi bối cảnh/trang phục).
- Ghost mannequin (đồ tự chuyển động, không cần mẫu).
- “Bảng màu”/“mỗi màu một outfit” làm series dễ nhận diện.
- Try-on: tách nền → mặc → nhiều góc (HIGH/LOW/BACK/MEDIUM/CLOSE).

**Ba hướng hành động khả thi ngay:**
1. **Làm artifact showcase cho 2 kit AgentVid đang có** (`agentvid-motion-comic-hype-9x16`, `explainer-ai-for-business-music`): 2 thư viện, 5–8 video mẫu, cùng format D92. Có sẵn skill + quy trình duyệt, chỉ cần sản phẩm đã render.
2. **Làm “trailer” kiểu C1** cho thư viện của mình: 31 cảnh/60 giây, cắt theo phách — rất hợp làm video mở màn cuộc gọi bán hàng.
3. **Bổ sung phần D92 thiếu:** bảng giá/offer + 3 case study có số + license + AI disclaimer → thành trang bán hàng thật, không chỉ portfolio.

---

## 10. Phụ lục

### 10.1 File trong thư mục này

```
d92-studio-readout/
├── README.md                     # tài liệu này
├── sources.md                    # link, cách đọc lại, công cụ
├── data/
│   ├── affiliate.data.json       # toàn bộ JSON gốc thư viện Affiliate (đã bỏ base64 thumb)
│   ├── kids.data.json
│   ├── nlm.data.json
│   ├── cv.data.json
│   ├── workflows.csv             # 47 quy trình × 83 video (bảng phẳng)
│   └── affiliate-qt-summary.json # 31 QT: inputs, ops, duration, poster, video path
└── assets/
    ├── contact-sheet-affiliate.jpg   # 31 poster (bằng chứng thị giác)
    ├── page-hero.png                 # screenshot hero
    ├── page-workflow-card.png        # screenshot card QT01
    ├── page-node-click.png           # screenshot khi bấm node video
    ├── posters/qt01…qt31.jpg         # poster gốc
    └── samples/
        ├── qt01.mp4, qt20.mp4        # 2 video mẫu tải từ artifact
        └── frames/*_sheet.jpg        # 6 frame/video làm contact sheet
```

### 10.2 Thông số 2 video mẫu (ffprobe)

| File | Thời lượng | Khung hình | Codec | Bitrate | Dung lượng |
|---|---|---|---|---|---|
| qt01.mp4 | 29,57s | 1080×1920 @30fps | H.264 + AAC 48kHz stereo | ~2,2 Mbps | 8,15 MB |
| qt20.mp4 | 13,63s | 1080×1920 @30fps | H.264 + AAC 48kHz stereo | ~4,1 Mbps | 6,97 MB |

### 10.3 Bảng link 4 artifact

| Thư viện | Link |
|---|---|
| Affiliate (31 QT) | https://claude.ai/artifact/6LJSk5C6prCaZUVgiQmRvi |
| Kids (5 phim) | https://claude.ai/artifact/3oQrJuC8r8GKoKjGY7awbt |
| NotebookLM (6 video) | https://claude.ai/artifact/TseqpXwD1izrYDpEcgzdpJ |
| Code Video (41 video) | https://claude.ai/artifact/NTFoLoDTXVqZHxVYj2fhfz |

---

## 11. Quan hệ với 4 kit AgentVid đang nạp

D92 Studio là **lớp bổ trợ**, không phải sản phẩm cạnh tranh với các kit trong `~/.claude/skills/`:

- 4 kit hiện có: `agentvid-motion-comic-hype-9x16`, `agentvid-motion-farm-market-9x16`, `agentvid-motion-tech-brief-9x16`, `explainer-ai-for-business-music` — đều là **lớp dựng bằng HTML/motion + voice + nhạc, render HyperFrames**.
- D92 phủ thêm **lớp nguyên liệu AI (ảnh AI → video AI) + edit + đóng gói thành thư viện quy trình**.
- Phần dùng được ngay: **format showcase**, **47 công thức nội dung**, **ngữ pháp cắt/wipe**, **ngôn ngữ bán hàng**; phần cần thêm năng lực: try-on/kids/talking-head (cần API gen ảnh/video).

→ Bảng map chi tiết (kit nào làm được quy trình nào, 8 kỹ thuật port được, 3 việc nên làm tiếp): [`../agentvid-kits-2026-10/D92-REFERENCE.md`](../agentvid-kits-2026-10/D92-REFERENCE.md)
