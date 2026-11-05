# KIT-WHITEBOARD-DRAW — Video vẽ tay bảng trắng (G1 research)

Truy cập nguồn: 2026-11-04. Người làm: DSH (DeepSeek V4.1 Flash). Trạng thái: G1 xong, chờ G2/G3.
Slot #40 trong `.agents/state/kit-roadmap.md`. Câu hứa mặt tiền: "Vẽ tay bảng trắng từ SRT, mỗi cảnh 25–35 giây."

## 1. Kit này giải quyết việc gì, cho ai

Nhận một file phụ đề (SRT) hoặc một script đã có, rồi dựng thành video bảng trắng: nền trắng, nét bút vẽ dần
hình minh hoạ, chữ viết tay hiện theo lời đọc, mỗi cảnh 25–35 giây. Dành cho giáo viên, người làm khoá học,
doanh nghiệp đào tạo nội bộ, kênh kiến thức. Họ engine: nét vẽ SVG stroke-dash + TTS, không cần quay.

Khác "animated-lecture": lecture có nhân vật hoạt hình và bối cảnh. Whiteboard chỉ có bảng trắng và bút, không
có nhân vật, nên làm được với nội dung khô nhất (quy trình, luật, công thức quản trị).

## 2. Nguồn

| # | Nguồn (kiểm 2026-11-04, mở được) | Chốt điều gì | Độ tin |
|---|---|---|---|
| 1 | [Wikipedia — Whiteboard animation](https://en.wikipedia.org/wiki/Whiteboard_animation) | Chốt **định nghĩa và cách làm**: video ghi lại quá trình vẽ trên bảng trắng, thường tua nhanh có giọng thuyết minh; nêu ưu điểm giữ chú ý và nhược điểm: dễ thành "danh sách" nếu không có cấu trúc | Trung bình: bách khoa |
| 2 | [3Play Media Blog](https://www.3playmedia.com/blog/) | Chốt **vai trò phụ đề**: người xem đọc phụ đề cả khi bật tiếng; phụ đề phải khớp từng cụm và không che hình đang vẽ. Dùng để chốt vị trí phụ đề và nhịp hiện chữ | Cao: nhà cung cấp phụ đề/transcript lâu năm |
| 3 | [School of Motion Blog](https://www.schoolofmotion.com/blog) | Chốt **nhịp vẽ**: nét vẽ phải có tốc độ không đều (nhanh ở nét dài, chậm ở chỗ cần nhấn), có khoảng dừng; vẽ đều tăm tắp trông máy móc. Dùng để chốt easing cho stroke | Cao: trường dạy motion design |
| 4 | [Wikipedia — Cutaway drawing](https://en.wikipedia.org/wiki/Cutaway_drawing) | Chốt **cách đơn giản hoá hình**: cắt bỏ chi tiết không cần, chỉ giữ đường nét mang nghĩa; đây là luật để không vẽ quá nhiều nét | Trung bình: bách khoa |

## 3. Khuôn nội dung chốt cho kit

- **Tỉ lệ và dài:** 9:16 (1080×1920), mỗi cảnh **25–35 giây**, tổng 2–6 phút tuỳ số cảnh.
- **Bố cục:** vùng vẽ chiếm 60% trên, dòng chữ viết tay 15%, phụ đề đáy 25% (chừa 420px cho UI TikTok).
- **Nét vẽ:** stroke 8–10px, màu than `#1f2328`, một màu nhấn duy nhất; mỗi nét vẽ 0,8–2,5 giây tuỳ độ dài;
  khoảng dừng 0,3–0,6s giữa các cụm hình để mắt theo kịp.
- **Chữ viết tay:** mỗi cảnh ≤ 12 từ viết tay; không viết lại điều phụ đề đã nói.
- **Nhịp cảnh:** mỗi cảnh một ý, kết cảnh bằng hình đã hoàn chỉnh giữ 2–3 giây để người xem chụp lại.
- **Tiếng:** giọng đọc tempo 0,98–1,04; tiếng bút sột soạt rất nhỏ (−28 dB) chỉ ở lúc có nét vẽ; không nhạc ở cảnh giải thích.

## 4. Số liệu

- 25–35 giây/cảnh; 4–12 cảnh; 2–6 phút tổng.
- ≤ 12 từ viết tay/cảnh; ≤ 6 từ/cụm phụ đề.
- Mỗi cảnh ≤ 5 đối tượng vẽ; mỗi video ≤ 2 màu (than + 1 nhấn).
- Giữ hình hoàn chỉnh 2–3 giây cuối cảnh.

## 5. Claim cấm

- Cấm nói "dễ như ăn kẹo", "ai cũng làm được" với nội dung chuyên môn.
- Cấm vẽ biểu đồ không có số liệu thật đứng sau.
- Cấm dùng nét vẽ tay giả (font) cho số liệu; số phải rõ, không cách điệu.
- Cấm bỏ phụ đề: kit này bắt buộc có phụ đề vì người xem thường tắt tiếng.
- Cấm nhồi 8 ý vào một cảnh 30 giây.

## 6. Luật tách

- Với **animated-lecture**: lecture có nhân vật, bối cảnh, câu chuyện. Whiteboard chỉ có bảng trắng và nét bút,
  không nhân vật. Khác ở **sự hiện diện của người dạy**.
- Với **math-formula**: math-formula là nền tối, công thức render vectơ, bóc từng ký hiệu. Whiteboard là
  nền trắng, viết tay, giải thích bằng hình minh hoạ chứ không bóc ký hiệu.
- Với **niche-explainer**: niche-explainer có mascot và widget số. Whiteboard không có mascot, không widget.
- Với **stickman-meme**: stickman là meme người que 8 giây lặp, giải trí. Whiteboard là bài giảng có phụ đề.
- Với **system-decode**: system-decode có sơ đồ khối chuyển động. Whiteboard vẽ tĩnh dần, không mô phỏng chuyển động.

## 7. Lỗi thường gặp

- Vẽ đều tay bằng tốc độ hằng số, trông như máy chạy.
- Viết tay lại y nguyên lời thoại, người xem vừa đọc vừa nghe trùng.
- Hình vẽ quá nhiều chi tiết, không đọc được ở màn hình 6 inch.
- Nét vẽ chạy sau lời nói (nói xong mới vẽ), mất tác dụng dẫn dắt.
- Không giữ khung cuối, người xem không kịp chụp lại.

## 8. Việc còn lại của kit này

- G2: đã có Luật tách; cần soát lại với `animated-lecture`.
- G3: chưa có video mẫu. Đề bài mẫu: "Quy trình 5 bước xử lý khiếu nại khách hàng", 2 phút 30, 5 cảnh.
- Cần bộ hình vẽ tay dùng lại (mũi tên, khung, người, bánh răng) dạng SVG path để chạy stroke-dash.
