# BÁO CÁO NÂNG CẤP & VIRAL HOÁ TOÀN BỘ 40 BỘ KIT STUDIO (`studio.kimminso.com`)

## 1. Tầm Nhìn & Tiêu Chuẩn Nâng Cấp (Chuẩn `kids-story` Nhân Rộng Toàn Hệ Thống)
Từ thành công của bộ kit **Kể chuyện thiếu nhi (`kids-story`)**, toàn bộ **40/40 bộ kit** trên trang Studio đã được tái cấu trúc từ gốc. Trước đây, ngoài `kids-story`, 39 bộ kit còn lại khi nhận prompt từ người dùng chỉ cắt câu cơ học 14 từ (`splitPromptIntoBeats`) và giữ nguyên các trường tĩnh (`kicker`, `points`, `rumor`, `evidence`, `stations`, `cues`) của template mẫu.

Bản nâng cấp này đưa **cả 40 bộ kit** lên cùng một chuẩn kiến trúc 5 tầng:
1. **Viral DNA Riêng Biệt (`KIT_VIRAL_DNA[kitId]`)**: Mỗi bộ kit có định hướng tâm lý người xem Việt riêng (`audience`, `hookRule` 3 giây đầu cấm sáo rỗng, `progression` mạch nhân quả `Vì... nên...`, `doubtRemover` gỡ nghi ngờ ngầm bằng con số/bằng chứng thật, `payoffRule` kết mở kích thích bình luận/lưu video, và `voiceRate` tối ưu).
2. **Kho Kịch Bản Viral Chuẩn Broadcast (`SPECIALIZED_KIT_PRESETS` & `KIDS_STORY_PRESETS`)**: 53 kịch bản mẫu viết tay sắc bén phủ kín 40/40 bộ kit, khớp trực tiếp với các chip gợi ý (`ideas[]`) trên giao diện Studio để bấm 1 chạm là ra ngay kịch bản đạt chuẩn viral.
3. **Trình Biên Kịch AI Đa Kit (`draftViralKitWithLlm`)**: Khi người dùng nhập bất kỳ chủ đề mới nào, hệ thống tự động gọi LLM (Gemini / Anthropic / OpenAI) với **System Prompt chứa đúng Viral DNA của bộ kit đó** để viết mới hoàn toàn cả lời thoại `scenes[].text`, `caption`, `kicker`, `points[]`, `rumor`, `evidence`, và `parentQuestion`.
4. **Cơ Chế Fallback Nhân Quả Thông Minh (`craftViralSceneLinesFromPrompt`)**: Ngay cả khi chạy offline hoặc tắt LLM (`DRAFT_LLM_DISABLE=1`), hệ thống tự động dựng kịch bản 5 cảnh theo cấu trúc Viral DNA của từng kit thay vì cắt câu vô hồn, đồng thời cập nhật đồng bộ `data/script.json`, `data/storyboard.json`, `data/cues.json` (dùng `{"sfx", "scene", "at", "vol"}` an toàn tuyệt đối cho `resolve-sfx-cues.mjs`) và `data/facts.md`.
5. **Đồng Bộ 100% Giao Diện Studio UI (`studio-3d-live.js`)**: Bổ sung đầy đủ 5 bộ kit còn thiếu trong `GUIDE` (`life-problem`, `footage-bum`, `unboxing`, `news-reel`, `documentary`), nâng độ phủ `TYPES` và `GUIDE` lên **40/40 bộ kit**.

## 2. Danh Sách Các Tệp Đã Nâng Cấp & Kiểm Chứng
- `sokinl-ai/app/tools/viral-kits-engine.mjs` *(MỚI — 147.8 KB)*: Trái tim Viral Engine chứa trọn bộ 40 `KIT_VIRAL_DNA`, `SPECIALIZED_KIT_PRESETS`, `KIDS_STORY_PRESETS`, `draftViralKitWithLlm`, và `buildViralKitDraft`.
- `sokinl-ai/app/tools/framejam-bridge.mjs`: Tích hợp `buildViralKitDraft` vào `adaptKitTemplateDraft` để mọi bộ kit đều chạy qua pipeline viral hoá.
- `sokinl-ai/app/tools/simple-draft.mjs`: Tiêm `getKitViralPromptBlock(kit)` trực tiếp vào `getDraftSystemPrompt(kit)` để bước nháp đầu tiên của mọi kit đều mang bản sắc riêng.
- `sokinl-ai/app/server.mjs`: Chuyển `adaptKitTemplateDraft` sang `await` bất đồng bộ tại cả `/api/quickstart` và `/api/projects/:id/draft`.
- `sokinl-ai/web/studio-3d-live.js` & `sokinl-ai/web/studio-3d-live.html`: Hoàn thiện `40/40` `GUIDE` + cập nhật cache-busting hash.

## 3. Lệnh Áp Dụng Nhanh (1 Giây Trên Máy Mac)
Toàn bộ các tệp đã qua kiểm tra `node --check` và vượt qua bài test tự động `80/80` kịch bản (`40 preset` + `40 custom prompt`) được đóng gói sẵn tại `/private/tmp/viral-studio-upgrade`. Anh chỉ cần chạy 1 dòng lệnh sau trong Terminal (hoặc nhắn DSH chạy giúp):

```bash
bash /private/tmp/apply-viral-all-kits.sh
```

## 4. Bảng Tổng Hợp 40/40 Bộ Kit & Kịch Bản Viral Mẫu Đã Kiểm Chứng

| # | Kit ID | Tên Kit | Số Preset | Preset Mẫu & Hook 3 Giây Đầu |
|---|---|---|---|---|
| 1 | `farm` | **Farm market** | 1 | **Chôm Chôm Nhãn Long Khánh Vừa Hái Sáng Nay — Giòn Tróc Hạt 45k/kg** — *"Sáng nay nhà vườn Long Khánh vừa cắt mẻ chôm chôm nhãn chín đỏ cành, bóc vỏ ra cùi dày trắng trong, cắn một miến..."* |
| 2 | `tech` | **Tech brief** | 1 | **Wi-Fi 7 Khác Wi-Fi 6 Ở Đâu Mà Nhanh Gấp 2,4 Lần & Không Nghẽn Mạng?** — *"Vì sao cùng một gói cước mạng ở nhà, đổi sang chuẩn Wi-Fi 7 lại tải file nhanh gấp hai phẩy bốn lần và chơi game..."* |
| 3 | `comic` | **Comic hype** | 1 | **BÙM! Chính Thức Ra Mắt Bộ Sưu Tập 12 Mẫu Mới Tuần Này** — *"Suốt ba tuần qua hộp thư của shop nổ tung vì câu hỏi: bao giờ bộ sưu tập mới mới chính thức lên kệ?"* |
| 4 | `option-compare` | **Option compare** | 1 | **So Sánh CapCut, Premiere Và AI Editor — Người Mới Nên Chọn Cái Nào?** — *"Mới bắt đầu làm video ngắn năm nay thì nên chọn CapCut, Premiere hay công cụ AI tự dựng để không bỏ cuộc sau ba ..."* |
| 5 | `explainer` | **Explainer AI** | 1 | **Từ Ghi Sổ Tay 2 Tiếng Mỗi Tối Sang Quy Trình Tự Động 3 Bước** — *"Mỗi tối đóng cửa hàng lại phải ngồi còng lưng hai tiếng cộng sổ tay, dò từng tin nhắn xem khách nào chưa chuyển ..."* |
| 6 | `product-promo` | **Product promo** | 1 | **Lên Kệ 5 Mẫu Mới Về Tại Shop — Phom Đẹp Giá Chỉ Từ 199K** — *"Vừa khui kiện năm mẫu mới đẹp xuất sắc tại shop sáng nay, mức giá mở bán đồng giá chỉ một trăm chín mươi chín ng..."* |
| 7 | `profile-intro` | **Profile intro** | 1 | **Hồ Sơ Năng Lực Chuyên Gia — 12 Năm Thực Chiến & 40 Công Trình** — *"Mười hai năm đồng hành cùng các công trình dân dụng và thương mại, tập trung vào giải pháp tối ưu ánh sáng và gi..."* |
| 8 | `english-learning` | **English lesson** | 1 | **3 Lỗi Tiếng Anh Người Việt Nói Sai Mỗi Ngày: I'm Agree · I Very Like** — *"Chín mươi phần trăm người Việt vẫn buột miệng nói I am agree mỗi ngày vì dịch từng chữ từ tiếng Việt sang!"* |
| 9 | `big-canvas` | **Big canvas mind map** | 1 | **Bản Đồ Tư Duy: Vì Sao Lạm Phát Âm Thầm Bào Mòn Ví Tiền Của Bạn?** — *"Vì sao lương của bạn năm nay vẫn giữ nguyên nhưng cuối tháng lại thấy thiếu hụt? Hãy nhìn toàn cảnh bốn nhánh tr..."* |
| 10 | `life-problem` | **Giải thích vấn đề cuộc sống** | 1 | **Metro Số 1 Dài 19,7 Km: Vì Sao Đặt Tới 14 Nhà Ga?** — *"Tuyến Metro số một Bến Thành Suối Tiên dài chưa đầy hai mươi cây số nhưng có tới mười bốn nhà ga — trung bình cứ..."* |
| 11 | `property` | **Vị trí BĐS** | 1 | **Thực Tế Đường Đi Từ Dự Án Tới Ga Metro & Khu Trung Tâm Mất Bao Nhiêu Phút?** — *"Đừng nghe quảng cáo đường chim bay: đây là lộ trình thực tế đo bằng số cây số và số phút di chuyển từ cổng dự án."* |
| 12 | `review` | **Review nhà** | 1 | **Review Khách Quan Căn Hộ — Quy Mô, Tiện Ích & Giá Tham Khảo/m²** — *"Ở tầm tài chính trên dưới hai tỷ đồng tại Thủ Đức, mức giá tham khảo ba mươi hai triệu một mét vuông tại dự án n..."* |
| 13 | `kinetic-type` | **Chữ động theo nhạc** | 2 | **BẬN RỘN** — *"BẬN RỘN — Bận cả ngày chưa chắc ra việc"* |
| 14 | `saas-demo` | **Chạy thử phần mềm** | 1 | **Demo Phần Mềm Quản Lý Bán Hàng & Tồn Kho Trên 1 Màn Hình Duy Nhất** — *"Bán hàng trên ba kênh mà vẫn phải mở từng tab cộng tay khiến shop liên tục báo nhầm hàng còn hàng hết?"* |
| 15 | `app-teardown` | **Bung máy** | 1 | **Bung Máy Soi Linh Kiện Bên Trong — 4 Lớp Cấu Tạo & 3 Thông Số Thật** — *"Cùng bung mở toàn bộ các lớp cấu tạo bên trong để xem thiết bị này được gia công phần cứng như thế nào."* |
| 16 | `footage-bum` | **Video tự quay** | 1 | **3 Sai Lầm Đốt Tiền Khi Mới Bắt Đầu & Cách Khắc Phục Thực Tế** — *"Ba sai lầm âm thầm đốt sạch ngân sách trong tháng đầu tiên mà hầu như người mới nào cũng từng vấp phải."* |
| 17 | `unboxing` | **Mở hộp sản phẩm** | 1 | **Mở Hộp Thực Tế Tại Shop — Soi Tận Tay Từng Phụ Kiện & Thông Số** — *"Vừa cập bến tại shop sáng nay, cùng mình rạch seal mở hộp ngay xem bên trong có đầy đủ như công bố không nhé!"* |
| 18 | `kids-story` | **Kể chuyện thiếu nhi** | 5 | **Củ Cải Trắng** — *"Lộp bộp, lộp bộp! Giữa đêm đông tuyết rơi trắng xóa, ai vừa rón rén đặt một củ cải trắng tròn trĩnh trước cửa nh..."* |
| 19 | `food-recipe` | **Món ăn 30 giây** | 2 | **Thịt Kho Trứng Mềm Rục Đậm Đà Trong 15 Phút** — *"Đĩa thịt kho trứng lên màu nâu hổ phách bóng mượt, thơm nức mũi mà chỉ mất đúng mười lăm phút đứng bếp!"* |
| 20 | `book-summary` | **Tóm tắt sách 90 giây** | 2 | **Trầm Tưởng (Marcus Aurelius) — 3 Ý Giữ Tâm Bình An Giữa Áp Lực** — *"“Hạnh phúc của cuộc đời bạn phụ thuộc vào phẩm chất những suy nghĩ của chính bạn.” — Trích Trầm Tưởng của Hoàng ..."* |
| 21 | `travel-spot` | **Điểm đến du lịch** | 2 | **Ninh Bình 2 Ngày 1 Đêm — Đi 4 Điểm Đẹp Nhất Không Bị Đuối Sức** — *"Đi Ninh Bình hai ngày một đêm sao cho chụp ảnh đẹp mà không bị mỏi nhừ chân? Đây là lịch trình bốn điểm vừa sức ..."* |
| 22 | `hiring` | **Tuyển dụng** | 2 | **Tuyển Thủ Kho Xưởng Cà Phê — 9 Đến 12 Triệu** — *"Tuyển thủ kho xưởng cà phê, thu nhập từ chín đến mười hai triệu một tháng, đi làm ngay tuần này."* |
| 23 | `learning-path` | **Lộ trình học** | 2 | **Từ 0 Đến Chạy Liên Tục 5km Trong 8 Tuần** — *"Từ một người chạy hai trăm mét đã thở dốc, đây là lộ trình tám tuần giúp bạn chạy liền mạch năm cây số."* |
| 24 | `myth-busting` | **Gỡ hiểu lầm** | 2 | **Nhiệt Độ Cao Trên 35°C Mới Là Kẻ Thù Của Pin Điện Thoại** — *"Kẻ thù lớn nhất làm chai pin điện thoại là nhiệt độ cao trên ba mươi lăm độ C, chứ không phải việc cắm sạc qua đêm."* |
| 25 | `product-launch` | **Ra mắt sản phẩm** | 1 | **Ra Mắt Nồi Chiên Không Dầu 5 Lít — Chiên Giòn Không Ám Khói** — *"Mỗi lần chiên cá hay cánh gà là dầu bắn khắp bếp, mở cửa hai tiếng quần áo vẫn ám mùi?"* |
| 26 | `english-listening` | **Luyện nghe tiếng Anh** | 1 | **Listening A2 — A Saturday Morning Market (5 Sentences + Quiz)** — *"Listening practice, Level A2. Listen to five short sentences about a Saturday market."* |
| 27 | `system-decode` | **Giải mã hệ thống** | 1 | **Một Đơn Hàng Online Đi Qua 5 Trạm Nào & Vì Sao Hay Kẹt Ở Trạm Số 4?** — *"Một đơn hàng bạn bấm đặt lúc nửa đêm phải chạy qua đúng năm trạm nào, và vì sao tám mươi phần trăm đơn trễ đều n..."* |
| 28 | `whiteboard-draw` | **Vẽ tay bảng trắng** | 1 | **Cách Tính Giá Vốn Một Món Ăn Gồm Đủ 3 Phần Để Không Lỗ Ngầm** — *"Tính giá vốn một ly nước hay một bát phở mà chỉ cộng tiền nguyên liệu là lý do khiến nhiều quán đông khách mà cu..."* |
| 29 | `beat-motion` | **Motion theo nhịp nhạc** | 1 | **Beat Motion Typography** — *"Beat Motion Typography"* |
| 30 | `math-formula` | **Giải thích công thức toán** | 1 | **Công Thức Lãi Kép: Vì Sao Tiền Sinh Lời Vọt Gấp Bội Sau Năm Thứ 10?** — *"Vì sao khi tích lũy lãi kép, năm năm đầu số tiền nhích lên rất chậm nhưng từ năm thứ mười trở đi lại tăng dựng đ..."* |
| 31 | `niche-explainer` | **Video giải thích ngắn theo ngách** | 1 | **Chạy 5km Lần Đầu: 3 Cách Giữ Sức Không Bao Giờ Hụt Hơi Ở Cây Thứ 2** — *"Chạy năm cây số lần đầu, sao ai cũng hụt hơi ở ngay cây số thứ hai? Không phải vì phổi bạn yếu, mà vì bạn xuất p..."* |
| 32 | `stickman-meme` | **Meme động người que** | 3 | **LƯƠNG VỀ RỒI** — *"LƯƠNG VỀ RỒI: Tiền vừa bay vào ví 3 giây đã bị hóa đơn điện, nước, tiền nhà hút ngược sạch trơn"* |
| 33 | `science-paper` | **Giải thích bài báo khoa học** | 1 | **Nghiên Cứu Walker (2002): Ngủ Đủ Giấc Giúp Tăng 20% Tốc Độ Ghi Nhớ Kỹ Năng** — *"Thức trắng đêm để ôn bài hay đi ngủ đúng giờ mới giúp não bộ ghi nhớ nhanh hơn vào sáng hôm sau?"* |
| 34 | `cinematic-explain` | **Clip giải thích điện ảnh** | 1 | **Vì Sao Bầu Trời Lúc Hoàng Hôn Lại Chuyển Sang Màu Đỏ Cam Rực Rỡ?** — *"Vì sao cùng một mặt trời ấy, buổi trưa bầu trời xanh ngắt nhưng lúc hoàng hôn lại nhuộm đỏ cam rực rỡ?"* |
| 35 | `paper-collage` | **Tư liệu cắt dán giấy** | 1 | **Một Vỏ Chai Nhựa Đi Về Đâu Sau Khi Rời Khỏi Tay Bạn?** — *"Chiếc vỏ chai nước suối bạn uống hết trong năm phút sẽ đi qua tám mắt xích nào sau khi rơi vào thùng rác?"* |
| 36 | `woodcut-film` | **Phim tranh khắc biên tập** | 1 | **Lửa — Thứ Đầu Tiên Dạy Con Người Biết Ngồi Lại Và Chờ Đợi** — *"Điều gì đã dạy loài người bài học đầu tiên về sự kiên nhẫn? Không phải một cuốn kinh, mà là một đốm lửa."* |
| 37 | `animated-lecture` | **Bài giảng hoạt hình** | 1 | **Vì Sao Học Kỹ Năng Mới Hay Bỏ Dở Giữa Đường? Chia Nhỏ · Đo · Rồi Sửa** — *"Bạn mua sách, đăng ký khóa học đầy hào hứng nhưng chỉ sau một tuần lại bỏ dở? Không phải vì bạn lười, mà vì mục ..."* |
| 38 | `mascot-3d` | **Linh vật 3D cho thương hiệu** | 1 | **Ra Mắt Linh Vật 3D Thương Hiệu — Biểu Cảm Sống Động Chuẩn Studio** — *"Linh vật 3D thương hiệu bước vào khung hình dưới hệ thống ánh sáng ba đèn làm nổi bật từng đường nét chất liệu."* |
| 39 | `news-reel` | **Bản tin ảnh dọc** | 1 | **Bản Tin Nhanh 45 Giây: 4 Mốc Diễn Biến Chính & Tác Động Thực Tế** — *"Điểm lại bốn mốc diễn biến quan trọng nhất vừa diễn ra và tác động trực tiếp tới túi tiền cũng như lịch trình củ..."* |
| 40 | `documentary` | **Phim tư liệu** | 1 | **Cầu Long Biên — Hơn Một Thế Kỷ Đứng Giữa Những Mùa Gió Sông Hồng** — *"Dưới chân những nhịp dầm thép xám, lớp gỉ thời gian đã dày hơn lớp sơn bảo vệ qua hơn một trăm hai mươi mùa mưa ..."* |
