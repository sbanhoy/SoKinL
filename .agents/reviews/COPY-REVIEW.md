# Đánh giá biên tập nội dung giao diện SoKinL Studio (2026-10-27)

Báo cáo chi tiết quá trình rà soát và viết lại toàn bộ chuỗi văn bản trên giao diện web SoKinL Studio (`sokinl-ai/web/index.html`, `advanced.html`, `simple.js`, `app.js`). Toàn bộ câu chữ được chuyển đổi từ dạng văn phong máy móc sang giọng văn biên tập viên tiếng Việt: ngắn gọn, thực tế, nói đúng việc người dựng cần làm, loại bỏ 100% từ đệm sáo rỗng.

## 1. Bảng đối chiếu chi tiết Trước → Sau (20 vị trí chính)

| STT | Vị trí giao diện | Văn bản cũ (dạng AI/kỹ thuật) | Văn bản mới (chuẩn biên tập viên) | Lý do điều chỉnh ngắn |
|---|---|---|---|---|
| 01 | Tiêu đề trang (`index.html`) | SoKinL Studio — video dọc từ chất liệu của bạn | SoKinL Studio — Dựng video dọc từ ảnh và clip của bạn | Thay từ trừu tượng "chất liệu" bằng nguồn liệu cụ thể "ảnh và clip". |
| 02 | Thanh điều hướng chính | Chọn loại video · Dự án · Workspace · Flow | Bộ dựng · Dự án đã làm · Bản chuyên sâu · SoKinL Flow | Thống nhất thuật ngữ "bộ dựng", gọi tên bản nâng cao là "Bản chuyên sâu". |
| 03 | Tiêu đề chính Hero (H1) | Từ ảnh, clip và một câu mô tả đến bản dựng 1080×1920. | Từ ảnh, clip và một câu mô tả thành video dọc 1080×1920 hoàn chỉnh. | Cấu trúc câu tự nhiên, nêu bật thành phẩm đầu ra là video hoàn chỉnh. |
| 04 | Đoạn dẫn Hero | Chọn một kit, đưa nguyên liệu, duyệt bản nháp rồi xuất. Mỗi video là một dự án có lưu vết: kịch bản, gate kiểm tra... | Chọn bộ dựng, nạp nguồn liệu, xem nháp rồi xuất file. Mỗi video là một thư mục riêng: có kịch bản, kiểm tra từng cảnh... | Chuẩn hoá thuật ngữ "nguồn liệu", "bản nháp", bỏ từ "lưu vết", "gate". |
| 05 | Quy trình 3 bước (Hero) | 01 Chọn đúng loại video · 02 Đưa nguyên liệu · 03 Duyệt rồi xuất | 01 Chọn bộ dựng phù hợp · 02 Nạp nguồn liệu · 03 Xem nháp rồi xuất file | Động từ hành động dứt khoát, hướng dẫn người làm theo từng thao tác. |
| 06 | Phân nhóm kit 1 (Bán hàng) | Thương mại (2 kit · 9:16 · có voice) | Bán hàng & sản phẩm (2 kit · khổ dọc 9:16 · lồng tiếng) | Gọi đúng nhu cầu sử dụng thực tế, thay từ tiếng Anh "voice" bằng "lồng tiếng". |
| 07 | Bộ dựng Farm market | Nông sản · đặc sản · làm tay; thứ tự cảnh cố định từ hook đến giá | Nông sản · đặc sản · đồ thủ công; thứ tự từ câu mở đầu, quy trình làm đến giá tiền | Bỏ thuật ngữ kỹ thuật "hook", diễn giải thứ tự cảnh rõ ràng và đời thường. |
| 08 | Bộ dựng Product promo | Video 15–25s cho shop. Không voice, nhạc dẫn nhịp; năm look... | Dựng nhanh 15–25 giây cho shop thời trang... Tiết tấu theo nhịp trống dứt khoát, không lồng tiếng | Bỏ từ mượn "voice", "look", miêu tả nhịp dựng ăn khớp với tiếng trống. |
| 09 | Phân nhóm kit 2 (Kiến thức) | Giải thích & giáo dục (4 kit · có nguồn) | Kiến thức & hướng dẫn (4 kit · khổ dọc 9:16 · dẫn nguồn) | Phân loại tự nhiên, nhấn mạnh yếu tố kiểm chứng số liệu. |
| 10 | Bộ dựng Tech brief | Mỗi cảnh một ý, mọi con số phải dẫn được nguồn... | Nêu tin mới, giải thích thuật ngữ hoặc phân tích thiết bị. Mỗi cảnh một thông điệp ngắn, mọi số liệu đều có tài liệu đối chiếu | Viết thành câu văn hoàn chỉnh, chỉ rõ việc cần làm của người dựng tin. |
| 11 | Bộ dựng Explainer AI | Giải thích một việc đang làm tay và cách một agent làm thay... | Mô tả việc thủ công đang tốn sức và cách dùng phần mềm làm thay... | Bỏ từ trừu tượng "agent", nói thẳng vào giải pháp phần mềm tự động hoá. |
| 12 | Bộ dựng Option compare | Đặt 3–4 lựa chọn dễ nhầm cạnh nhau rồi chốt. Màu tín hiệu... | Đặt 3–4 phương án cạnh nhau để người xem dễ cân nhắc điểm mạnh yếu... Mỗi lựa chọn có màu nhận diện riêng... | Giọng văn tư vấn khách quan, thay "màu tín hiệu" bằng "màu nhận diện". |
| 13 | Bộ dựng Comic hype | Kể bằng khung truyện tranh: cover, số liệu, cao trào, câu chốt... | Khung truyện tranh manga với hiệu ứng chấm mực và nhịp giật dồn dập. Dùng khi công bố tính năng mới... | Tả rõ phong cách thị giác (chấm mực, dồn dập) thay cho từ khô khan. |
| 14 | Khu vực chọn Flow (Flow band) | Footage AI; Flow — ảnh tham chiếu và Veo; Dựng theo storyboard... | Cảnh quay tạo bằng AI; SoKinL Flow — giữ đồng nhất nhân vật và góc máy... | Bỏ hoàn toàn thuật ngữ ngoại lai "Footage AI", "storyboard", "credit". |
| 15 | Ô nạp nguồn liệu | Nguyên liệu · Kéo ảnh hoặc clip vào đây · Link Drive | Nguồn liệu · Kéo thả ảnh hoặc clip vào ô này · Đường liên kết Google Drive | Đồng bộ danh từ "nguồn liệu", câu lệnh chỉ dẫn thao tác chính xác. |
| 16 | Ô mô tả yêu cầu | Bạn muốn giới thiệu điều gì? (ví dụ chung chung) | Nội dung bạn muốn truyền tải trong video (ví dụ chanh đào mật ong chi tiết) | Câu hỏi trang trọng, ví dụ mô tả cụ thể về mặt hàng, thời lượng và giá. |
| 17 | Nút hành động chính | Bắt đầu | Tạo bản nháp | Nói đúng kết quả hành động: tạo bản nháp để xem trước thay vì nói chung chung. |
| 18 | Trạng thái kiểm định (Gates) | Gate A/B/C · pass / fail / stale / missing | Chặng A/B/C · đạt / cần sửa / chờ duyệt lại / chưa duyệt | Việt hoá hoàn toàn bảng trạng thái kiểm duyệt nội bộ. |
| 19 | Dựng nháp (Phase Build) | Dựng phim · Bản dựng · Tôi đã xem — duyệt bản dựng | Dựng bản nháp · Khung hình bản nháp · Tôi đã xem kỹ — Duyệt bản dựng này | Nhấn mạnh trách nhiệm của người duyệt xác nhận bằng mắt trước khi render. |
| 20 | Bàn giao (Phase Publish) | Xuất bản · Duyệt bản cuối · Lưu người duyệt | Bàn giao file xuất · Nghiệm thu bản cuối · Lưu biên bản nghiệm thu | Chuẩn hoá theo thuật ngữ quy trình xuất bản và bàn giao sản phẩm media. |

## 2. Tự đánh giá chất lượng biên tập

1. **Tính cụ thể và hữu dụng**: Toàn bộ các câu chữ mô tả kit và form nhập liệu đã chuyển thành hướng dẫn thực tế, giúp người dựng biết chính xác cần chuẩn bị bao nhiêu ảnh, clip dài bao nhiêu giây và cấu trúc video sẽ diễn ra như thế nào.
2. **Loại bỏ triệt để từ đệm sáo rỗng**: Bộ lọc tự động xác nhận 0 hit đối với danh sách các từ AI-generic ("giải pháp", "tối ưu hoá", "đột phá", "nâng tầm", "hành trình", "trải nghiệm", "liền mạch", "hệ sinh thái").
3. **Thuật ngữ thống nhất**: Các khái niệm cốt lõi được cố định xuyên suốt 4 file: "bộ dựng" (kit), "nguồn liệu" (inputs), "kịch bản" (script), "bản nháp" (draft), "chặng kiểm duyệt" (gates), "nghiệm thu bản cuối" (publish).
4. **Điểm cần lưu ý thêm**: Một số tên riêng kỹ thuật như định dạng file (MP4, MOV, SRT, JPG, PNG, HEIC), mã màu kiểu giao diện (kraft, night-teal) hoặc chuẩn khung hình (1080×1920, 16:9, 9:16) được giữ nguyên vì đây là thông số kỹ thuật tiêu chuẩn của ngành dựng phim mà người làm nghề bắt buộc phải biết.
