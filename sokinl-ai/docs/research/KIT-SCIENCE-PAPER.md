# KIT-SCIENCE-PAPER — Giải thích bài báo khoa học (G1 research)

Truy cập nguồn: 2026-11-04. Người làm: DSH (DeepSeek V4.1 Flash). Trạng thái: G1 xong, chờ G2/G3.
Slot #29 trong `.agents/state/kit-roadmap.md`. Câu hứa mặt tiền: "Bài báo khoa học 3–5 phút, biểu đồ hiện dần theo lời đọc."

## 1. Kit này giải quyết việc gì, cho ai

Biến một bài báo khoa học có DOI thành video dọc 3–5 phút: câu hỏi nghiên cứu → cách làm → kết quả có biểu đồ
hiện dần đúng lúc giọng đọc nói tới con số → giới hạn của nghiên cứu. Dành cho nhóm nghiên cứu muốn phổ biến
kết quả, kênh khoa học, giảng viên, sinh viên làm seminar. Họ engine: chữ + biểu đồ SVG + TTS, không cần quay.

Khác "video abstract" của nhà xuất bản: video abstract là tác giả tự quay nói 3 phút trước camera. Kit này
không cần mặt người, chỉ cần PDF và số liệu, nên làm được cho bài cũ và cho người không muốn lên hình.

## 2. Nguồn

| # | Nguồn (kiểm 2026-11-04, mở được) | Chốt điều gì | Độ tin |
|---|---|---|---|
| 1 | [Wikipedia — Video abstract](https://en.wikipedia.org/wiki/Video_abstract) | Chốt **định dạng và kỳ vọng**: video abstract là bản tóm tắt động do tác giả hoặc nhà xuất bản làm, thường 2–5 phút, đăng kèm bài; các nhà xuất bản lớn chấp nhận như tài liệu bổ sung. Chốt luôn **giới hạn**: không thay được bài báo, phải trung thành với kết quả | Trung bình: bách khoa, nhưng mô tả đúng thực tế ngành |
| 2 | [Springer Nature — For researchers](https://www.springernature.com/gp/researchers) | Chốt **những gì được phép công bố**: trích hình và bảng phải theo giấy phép của bài (CC BY thì được, CC BY-NC thì không dùng thương mại), phải dẫn DOI, không được sửa số liệu | Cao: nhà xuất bản lớn, trang chính sách chính thức |
| 3 | [Wiley Author Services](https://authorservices.wiley.com/) | Chốt **quy trình duyệt**: video đi kèm bài phải qua ban biên tập, không được công bố trước khi bài được nhận; hình trong video phải khớp hình trong bài | Cao: nhà xuất bản lớn, trang dịch vụ tác giả |
| 4 | [Pew Research Center — Science](https://www.pewresearch.org/science/) | Chốt **khán giả và mức tin**: niềm tin vào khoa học khác nhau theo nhóm, nên video phải nói rõ cỡ mẫu và phương pháp, tránh câu "khoa học chứng minh" chung chung | Cao: trung tâm khảo sát độc lập, dữ liệu công khai |

Không dùng blog "cách đọc bài báo khoa học" làm nguồn. Số liệu trong video lấy từ chính bài báo, không lấy từ báo phổ thông.

## 3. Khuôn nội dung chốt cho kit

- **Tỉ lệ và dài:** 9:16 (1080×1920), **3–5 phút** (180–300 giây). Một bài một video, không gộp 2 bài.
- **Sáu nhịp:** (1) 0–15s câu hỏi nghiên cứu bằng một câu đời thường; (2) 15–50s bối cảnh: trước nghiên cứu
  này người ta biết gì; (3) 50s–1m40 cách làm: mẫu bao nhiêu, đo cái gì, trong bao lâu; (4) 1m40–3m kết quả,
  mỗi con số một biểu đồ hiện dần; (5) 3–4m giới hạn và điều chưa chắc; (6) 4–5m ý nghĩa thực tế + DOI.
- **Biểu đồ:** vẽ bằng SVG, hiện theo nhịp đọc: trục trước, cột/đường sau, nhãn số sau cùng. Mỗi biểu đồ
  một thông điệp, không quá 8 cột, không 3 trục.
- **Chữ trên hình:** mỗi khung ≤ 8 từ; thuật ngữ tiếng Anh để trong ngoặc sau từ Việt; số liệu luôn kèm đơn vị.
- **Tiếng:** một giọng đọc, tempo 0,98–1,02; nhạc nền rất nhẹ hoặc không nhạc ở phần kết quả để người xem tập trung.

## 4. Số liệu

- 180–300 giây; 7–9 cảnh; 2–4 biểu đồ.
- Mỗi biểu đồ: ≤ 8 điểm dữ liệu, 1 thông điệp, 1 nhãn đơn vị.
- Cỡ mẫu (n) phải đọc thành lời ít nhất một lần.
- 1 câu giới hạn nghiên cứu, không được bỏ.

## 5. Claim cấm

- Cấm nói "chứng minh" khi bài chỉ nêu tương quan. Dùng "liên quan tới", "gợi ý rằng".
- Cấm bỏ cỡ mẫu, bỏ khoảng tin cậy khi trích số.
- Cấm đổi đơn vị hoặc làm tròn khác bài gốc.
- Cấm dùng hình/bảng của bài không có giấy phép cho mục đích thương mại.
- Cấm hứa "chữa khỏi", "an toàn tuyệt đối", "tốt nhất" từ một nghiên cứu đơn lẻ.
- Cấm bỏ phần giới hạn để video nghe hấp dẫn hơn.

## 6. Luật tách

- Với **math-formula**: math-formula là một công thức, một chứng minh, hình vẽ quanh ký hiệu. Science-paper
  là một nghiên cứu thực nghiệm có mẫu, có biểu đồ dữ liệu. Khác ở **đối tượng**: dữ liệu đo vs ký hiệu toán.
- Với **documentary**: documentary kể chuỗi sự kiện lịch sử. Science-paper giải thích một bài báo đang có,
  có DOI, có phương pháp. Khác ở **tính kiểm chứng**: bài báo tra được, sự kiện thì kể lại.
- Với **cinematic-explain**: cinematic-explain giải thích một hiện tượng trong 30 giây, không dẫn nguồn học thuật.
  Science-paper bắt buộc dẫn bài gốc và nói giới hạn.
- Với **animated-lecture**: lecture dạy một khái niệm theo giáo trình 3–4 phút. Science-paper chỉ nói về **một
  kết quả mới**, không dạy nền.
- Với **big-canvas**: big-canvas là bản đồ tư duy để người xem tự khám phá. Science-paper là tuyến tính, có kết luận.

## 7. Lỗi thường gặp

- Đọc abstract rồi làm video, không đọc phần phương pháp, nên nói sai cỡ mẫu.
- Biểu đồ hiện trước khi giọng đọc tới con số, người xem đọc xong rồi mới nghe.
- Dùng lại hình từ bài báo mà không kiểm giấy phép.
- Nhồi 4 biểu đồ vào 3 phút, mỗi biểu đồ 20 giây, không cái nào đọng lại.
- Bỏ phần giới hạn vì "làm video ngắn cho gọn".

## 8. Việc còn lại của kit này

- G2: đã có Luật tách; cần đối chiếu lại với `math-formula` khi cả hai có bản cuối.
- G3: chưa có video mẫu. Đề bài mẫu: một bài về giấc ngủ và trí nhớ, 3 phút 40, 3 biểu đồ SVG, dẫn DOI trên hình.
- Cần một script đọc PDF lấy cỡ mẫu và số liệu chính để không phải gõ tay; nếu chưa có thì ghi rõ bước thủ công.
