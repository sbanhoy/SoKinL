# KIT-MATH-FORMULA — Giải thích công thức toán (G1 research)

Truy cập nguồn: 2026-11-04. Người làm: DSH (DeepSeek V4.1 Flash). Trạng thái: G1 xong, chờ G2/G3.
Slot #30 trong `.agents/state/kit-roadmap.md`. Câu hứa mặt tiền: "Nền đen, công thức toán, hình vẽ dần quanh công thức gốc."

## 1. Kit này giải quyết việc gì, cho ai

Biến một công thức hoặc một chứng minh ngắn thành video dọc 45–120 giây: công thức gốc hiện ra từng ký hiệu,
mỗi ký hiệu được khoanh và gọi tên, rồi hình vẽ (đồ thị, tam giác, vectơ) mọc ra quanh nó để ký hiệu có nghĩa.
Dành cho giáo viên, kênh học tập, sinh viên ôn thi, người làm khoá học số. Họ engine: SVG + chữ + TTS trên nền tối.

Khác "bài giảng hoạt hình": lecture dạy cả một chương theo giáo trình. Kit này chỉ xử lý **một công thức**,
và mọi thứ trên hình đều là ký hiệu toán, không có nhân vật, không có bối cảnh.

## 2. Nguồn

| # | Nguồn (kiểm 2026-11-04, mở được) | Chốt điều gì | Độ tin |
|---|---|---|---|
| 1 | [3Blue1Brown](https://www.3blue1brown.com/) | Chốt **chuẩn thị giác và nhịp**: nền tối gần đen, một màu nhấn, mỗi video giải thích đúng một ý, hình vẽ mọc ra theo lời giảng. Đây là mẫu tham chiếu để đo "đủ đẹp" cho kit này | Cao: kênh toán hoạt hình lớn nhất, tác giả có nền toán |
| 2 | [Manim Community](https://www.manim.community/) | Chốt **cách dựng**: công cụ mã nguồn mở chuyên vẽ hoạt hình toán, có `MathTex`, `Transform`, `Create`; nghĩa là công thức phải là **vectơ/LaTeX render**, không phải ảnh chụp công thức. Chốt luôn giới hạn: mỗi cảnh nên ngắn để render kịp | Cao: tài liệu chính thức của thư viện |
| 3 | [GeoGebra](https://www.geogebra.org/) | Chốt **đối chiếu hình học**: hình vẽ trong video phải khớp hình động cùng công thức dựng bằng GeoGebra, tránh vẽ sai tỉ lệ hay sai góc | Cao: nền tảng hình học động dùng trong trường học |
| 4 | [Wikipedia — Mathematics](https://en.wikipedia.org/wiki/Mathematics) | Chốt **ngôn ngữ ký hiệu**: thứ tự giới thiệu ký hiệu (định nghĩa trước, dùng sau), phân biệt ký hiệu và giá trị; dùng để soát lại lời thoại cho đúng chuẩn | Trung bình: bách khoa, chỉ dùng làm chuẩn tham khảo |

## 3. Khuôn nội dung chốt cho kit

- **Tỉ lệ và dài:** 9:16 (1080×1920), **45–120 giây**. Một video một công thức. Chứng minh dài hơn 2 phút thì cắt thành 2 video.
- **Năm nhịp:** (1) 0–8s câu hỏi hoặc bài toán khiến công thức này xuất hiện; (2) 8–20s công thức gốc hiện
  từng ký hiệu; (3) 20–60s bóc từng ký hiệu, mỗi ký hiệu khoanh + gọi tên + một câu nghĩa; (4) 60–100s
  hình vẽ mọc ra và một ví dụ số thay vào; (5) 100–120s chốt: công thức dùng khi nào, khi nào không.
- **Nền và màu:** nền `#0b0d10`, chữ trắng ngà, đúng **một** màu nhấn cho ký hiệu đang nói; ký hiệu chưa nói để xám.
- **Cỡ chữ:** công thức là phần lớn nhất khung (≥ 120px chiều cao chữ), không đặt công thức ở nửa dưới khung.
- **Nhịp vẽ:** mỗi ký hiệu hiện 0,25–0,4s, không hiện cả công thức cùng lúc; hình vẽ dùng nét 6–8px, vẽ từ gốc ra.
- **Tiếng:** giọng đọc tempo 0,96–1,0; không nhạc ở đoạn bóc ký hiệu, chỉ tiếng bút khi nét vẽ xuất hiện.

## 4. Số liệu

- 45–120 giây; 1 công thức; 3–7 ký hiệu được bóc.
- 1 ví dụ số thay vào; 1 hình vẽ hình học hoặc đồ thị.
- Mỗi khung ≤ 7 từ thoại; công thức chiếm ≥ 45% chiều cao khung ở cảnh chính.
- Chỉ 1 màu nhấn; tối đa 2 cỡ chữ trên một khung.

## 5. Claim cấm

- Cấm nói "công thức này chứng minh tất cả", cấm phóng đại phạm vi áp dụng.
- Cấm bỏ điều kiện của công thức (miền xác định, mẫu khác 0, góc nhọn...).
- Cấm vẽ hình sai tỉ lệ để "trông đẹp hơn"; hình phải dựng từ cùng tham số.
- Cấm đọc sai tên ký hiệu Việt hoá; thuật ngữ giữ nguyên tiếng Anh trong ngoặc khi cần.
- Cấm dùng công thức không kiểm với ít nhất một ví dụ số.

## 6. Luật tách

- Với **science-paper**: science-paper nói về một nghiên cứu thực nghiệm (mẫu, biểu đồ dữ liệu). Math-formula
  nói về một ký hiệu toán, không có mẫu, không có dữ liệu đo. Khác ở **chất liệu**: dữ liệu vs ký hiệu.
- Với **animated-lecture**: lecture là một chương giáo trình 3–4 phút có nhiều khái niệm. Math-formula là
  **một** công thức, và mọi thứ trên hình là ký hiệu của công thức đó.
- Với **whiteboard-draw**: whiteboard là nét vẽ tay trên nền trắng, giọng giảng, dùng cho mọi môn. Math-formula
  là nền tối, công thức render vectơ, không có bàn tay, không có nền trắng.
- Với **system-decode**: system-decode mổ một hệ thống vật lý (băng chuyền, cỗ máy). Math-formula mổ một
  biểu thức trừu tượng, không có bộ phận chuyển động.
- Với **big-canvas**: big-canvas là bản đồ nhiều nhánh. Math-formula là một dòng suy luận duy nhất.

## 7. Lỗi thường gặp

- Hiện cả công thức ngay từ giây đầu, hết bất ngờ, người xem không theo được ký hiệu nào đang được nói.
- Dùng 4 màu nhấn, mắt không biết bám vào đâu.
- Vẽ hình học bằng tay (hoặc ảnh chụp) thay vì dựng từ tham số, dẫn tới góc và tỉ lệ sai.
- Công thức đặt thấp, bị UI của TikTok che mất.
- Giải thích ký hiệu bằng ký hiệu khác mà không có ví dụ số.

## 8. Việc còn lại của kit này

- G2: đã có Luật tách; cần soát lại với `whiteboard-draw` vì cùng "dạy học", khác ở nền và chất liệu nét.
- G3: chưa có video mẫu. Đề bài mẫu: "Vì sao e^πi + 1 = 0", 90 giây, 4 ký hiệu, 1 đường tròn đơn vị vẽ dần.
- Cần chốt thư viện render công thức: MathJax/KaTeX ra SVG tĩnh hay Manim; nếu dùng SVG tĩnh thì phải có
  bước tách ký hiệu thành từng path để vẽ dần.
