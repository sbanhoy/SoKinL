# KIT-SYSTEM-DECODE — Giải mã hệ thống (G1 research)

Truy cập nguồn: 2026-11-04. Người làm: DSH (DeepSeek V4.1 Flash). Trạng thái: G1 xong, chờ G2/G3.
Slot #34 trong `.agents/state/kit-roadmap.md`. Câu hứa mặt tiền: "Hai chế độ: băng chuyền hệ thống hoặc cỗ máy cơ chế."

## 1. Kit này giải quyết việc gì, cho ai

Mổ một hệ thống đang chạy thành các bộ phận và cho thấy chúng ăn khớp ra sao: một dây chuyền sản xuất, một
quy trình phê duyệt, một cỗ máy, một hệ thống giao thông. Hai chế độ: **băng chuyền** (các trạm nối tiếp, có
đầu vào và đầu ra) và **cỗ máy** (các bộ phận chuyển động, có lực truyền). Dành cho kênh giải thích kỹ thuật,
nhà máy muốn đào tạo nội bộ, giáo viên công nghệ. Họ engine: đồ hoạ vectơ + motion, không cần footage.

Khác video "how it works" của nước ngoài: bản Việt, chữ Việt, dọc 9:16, và bắt buộc có **một chỗ hỏng** để
người xem hiểu vì sao hệ thống cần đúng thứ tự.

## 2. Nguồn

| # | Nguồn (kiểm 2026-11-04, mở được) | Chốt điều gì | Độ tin |
|---|---|---|---|
| 1 | [Wikipedia — Systems thinking](https://en.wikipedia.org/wiki/Systems_thinking) | Chốt **cách kể**: hệ thống là quan hệ giữa các phần, không phải danh sách bộ phận; phải nói được vòng phản hồi và điểm nghẽn. Dùng để chốt cấu trúc 4 nhịp | Trung bình: bách khoa, tổng hợp đúng tài liệu hệ thống |
| 2 | [Wikipedia — Systems engineering](https://en.wikipedia.org/wiki/Systems_engineering) | Chốt **thuật ngữ chuẩn**: đầu vào, đầu ra, ràng buộc, giao diện giữa các khối; đặt tên bộ phận theo thuật ngữ này để người xem kỹ thuật không thấy sai | Trung bình: bách khoa |
| 3 | [Wikipedia — Exploded view](https://en.wikipedia.org/wiki/Exploded_view) | Chốt **thủ pháp hình**: bung rời các bộ phận theo trục, giữ đúng thứ tự lắp; đây là hiệu ứng chính của chế độ "cỗ máy" | Trung bình: bách khoa, nhưng mô tả đúng kỹ thuật vẽ |
| 4 | [Wikipedia — Cutaway drawing](https://en.wikipedia.org/wiki/Cutaway_drawing) | Chốt **thủ pháp cắt**: cắt một phần vỏ để thấy bên trong, dùng cho hệ thống không thể bung rời (đường ống, động cơ kín) | Trung bình: bách khoa |

Ba nguồn cuối đều là bách khoa; chấp nhận vì đây là kit về **thủ pháp hình**, không phải kit nêu số liệu thị trường.
Mọi con số trong video (công suất, thời gian chu kỳ) phải lấy từ tài liệu của chính hệ thống đó, không lấy từ nguồn này.

## 3. Khuôn nội dung chốt cho kit

- **Tỉ lệ và dài:** 9:16 (1080×1920), **60–150 giây**. Một hệ thống một video.
- **Bốn nhịp:** (1) 0–6s đầu vào và đầu ra bằng hình, chưa nói cơ chế; (2) 6–25s bung hệ thống thành 3–5 khối,
  mỗi khối một nhãn; (3) 25–90s chạy thử: một sản phẩm đi qua các khối, dừng ở mỗi khối đúng lúc giọng đọc nói;
  (4) 90–150s một chỗ hỏng: tháo một khối, cho thấy cả dây chuyền tắc, rồi lắp lại.
- **Chế độ băng chuyền:** các khối xếp dọc, sản phẩm di chuyển từ trên xuống, mỗi trạm có đồng hồ thời gian.
- **Chế độ cỗ máy:** exploded view theo trục, bộ phận chuyển động theo đúng chiều lực, có mũi tên truyền lực.
- **Chữ trên hình:** mỗi nhãn ≤ 4 từ; thuật ngữ kỹ thuật giữ tiếng Việt + tiếng Anh trong ngoặc ở lần đầu.
- **Tiếng:** giọng đọc tempo 1,0–1,05; tiếng cơ khí nhẹ ở cảnh chuyển động, cấm nhạc hùng tráng.

## 4. Số liệu

- 60–150 giây; 3–5 khối; 1 sản phẩm chạy xuyên suốt; 1 chỗ hỏng có chủ đích.
- Mỗi khối: 1 nhãn ≤ 4 từ, 1 câu chức năng, 1 thông số (nếu có).
- Chuyển cảnh 0,3–0,45s; bung khối 0,6–0,9s.
- Không quá 2 lớp chuyển động cùng lúc trên một khung.

## 5. Claim cấm

- Cấm bịa thông số kỹ thuật (công suất, tốc độ, nhiệt độ) khi không có tài liệu.
- Cấm nói "hệ thống này hoàn hảo"; phải có phần chỗ hỏng.
- Cấm vẽ bộ phận không tồn tại hoặc sai thứ tự lắp.
- Cấm dùng hình của hãng khác khi chưa có phép; tự vẽ lại theo mô tả kỹ thuật.
- Cấm gọi một quy trình giấy tờ là "dây chuyền" nếu không có đầu vào/đầu ra rõ ràng.

## 6. Luật tách

- Với **documentary**: documentary kể chuyện đã xảy ra theo thời gian. System-decode mổ một hệ thống **đang
  chạy ở hiện tại**, không có nhân vật, không có mốc lịch sử.
- Với **math-formula**: math-formula nói về biểu thức trừu tượng. System-decode nói về bộ phận vật lý có
  chuyển động và có lực.
- Với **cinematic-explain**: cinematic-explain giải thích một hiện tượng trong 30 giây, không có cấu trúc khối.
  System-decode bắt buộc có sơ đồ khối và một lần chạy thử.
- Với **animated-lecture**: lecture dạy khái niệm theo giáo trình. System-decode chỉ mổ **một** hệ thống cụ thể.
- Với **niche-explainer**: niche-explainer giải thích theo ngách nội dung, không có sơ đồ khối.

## 7. Lỗi thường gặp

- Liệt kê bộ phận mà không cho thấy quan hệ: người xem nhớ tên nhưng không hiểu hệ thống.
- Bung quá nhiều khối (8–10) trong 90 giây, không khối nào đọng lại.
- Không có cảnh chạy thử, nên video thành bài đọc danh mục.
- Chỗ hỏng quá rõ ngay từ đầu, mất bất ngờ.
- Dùng ảnh chụp máy thật rồi vẽ mũi tên lên, trông như slide chứ không phải motion.

## 8. Việc còn lại của kit này

- G2: đã có Luật tách; cần soát lại với `cinematic-explain` khi kit đó lên bản cuối.
- G3: chưa có video mẫu. Đề bài mẫu: "Dây chuyền đóng gói cà phê: 5 trạm và chỗ hay kẹt tem", 100 giây.
- Cần bộ hình vectơ dùng lại (băng tải, con lăn, tem, thùng) để không phải vẽ lại mỗi video.
