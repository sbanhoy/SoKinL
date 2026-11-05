# KIT-BEAT-MOTION — Video motion theo nhịp nhạc (G1 research)

Truy cập nguồn: 2026-11-04. Người làm: DSH (DeepSeek V4.1 Flash). Trạng thái: G1 xong, chờ G2/G3.
Slot #36 trong `.agents/state/kit-roadmap.md`. Câu hứa mặt tiền: "Motion graphics cắt theo nhịp nhạc, 10 phong cách."

## 1. Kit này giải quyết việc gì, cho ai

Dựng motion graphics cắt đúng nhịp một bản nhạc: mỗi cú cắt, mỗi chữ nảy, mỗi khối trượt rơi vào beat hoặc
half-beat. Không cần footage, không cần giọng đọc. Dành cho kênh nhạc, nhãn hàng làm teaser, DJ, người bán
khoá học dùng đoạn mở, và làm video "flex" cho portfolio. Họ engine: hình vectơ + timeline theo BPM, 10 phong
cách hình (từ brutalist tới soft-gradient).

Khác công cụ "audio visualizer": kit này không vẽ sóng nhạc, mà dựng **bố cục hình** rồi cắt theo nhịp. Nhạc là
xương sống thời gian, không phải nội dung.

## 2. Nguồn

| # | Nguồn (kiểm 2026-11-04, mở được) | Chốt điều gì | Độ tin |
|---|---|---|---|
| 1 | [Wikipedia — Motion graphics](https://en.wikipedia.org/wiki/Motion_graphics) | Chốt **định nghĩa và thành phần**: motion graphics là hình động có chủ đích truyền tải, khác animation kể chuyện; dùng chữ, hình khối, chuyển động làm phương tiện. Chốt luôn: nhịp là yếu tố cảm xúc chính | Trung bình: bách khoa |
| 2 | [PremiumBeat Blog](https://www.premiumbeat.com/blog/) | Chốt **luật cắt theo beat**: xác định BPM trước, đặt cắt ở beat mạnh, chừa half-beat cho chi tiết nhỏ; cắt mọi thứ ở mọi beat thì mất nhấn. Có hướng dẫn đếm beat cho người mới | Cao: blog của kho nhạc có giấy phép |
| 3 | [School of Motion Blog](https://www.schoolofmotion.com/blog) | Chốt **kỹ thuật làm mượt**: ease không đối xứng, overshoot nhẹ, không dùng linear cho chuyển động có khối lượng; nhịp nhanh cần ít phần tử hơn để mắt bắt kịp | Cao: trường dạy motion design |
| 4 | [Wikipedia — Explainer video](https://en.wikipedia.org/wiki/Explainer_video) | Chốt **giới hạn độ dài**: video nhịp nhanh chỉ giữ được 30–60 giây nếu không có nội dung; dùng để chốt trần 60 giây cho kit này | Trung bình: bách khoa |

## 3. Khuôn nội dung chốt cho kit

- **Tỉ lệ và dài:** 9:16 (1080×1920), **15–60 giây**, đúng 1 bản nhạc hoặc 1 đoạn nhạc.
- **Nhịp:** đọc BPM từ file hoặc nhập tay; beat lưới = 60/BPM. Cắt chính ở beat mạnh (mỗi 4 beat), chi tiết
  ở half-beat. Cấm cắt ở mọi beat suốt video.
- **Cấu trúc 4 đoạn theo nhạc:** intro (4–8 beat, chỉ 1 phần tử), build (8–16 beat, thêm dần), drop (8–16 beat,
  dày nhất, có chữ chính), outro (4–8 beat, lùi về 1 phần tử + logo).
- **10 phong cách** chia 3 nhóm: tối/brutalist (đen trắng, chữ to, lệch lưới), màu/soft-gradient (gradient chậm,
  khối mềm), in ấn (halftone, giấy, chữ serif). Mỗi video chọn 1 phong cách, không trộn.
- **Tiếng:** chỉ nhạc, không giọng đọc. Nhạc phải có giấy phép; ghi credit ở cuối 2 giây.
- **Chữ:** ≤ 4 từ mỗi khung, mỗi video ≤ 6 khung chữ; chữ vào đúng beat, không fade dài.

## 4. Số liệu

- 15–60 giây; 1 BPM; 4 đoạn nhạc; ≥ 1 cắt mạnh mỗi 4 beat.
- ≤ 4 từ/khung chữ; ≤ 6 khung chữ/video; ≤ 3 loại chuyển động/video.
- Mỗi phần tử có 1 chuyển động vào, tối đa 1 chuyển động nhấn.
- Xuất 30fps; nếu nhịp > 140 BPM thì 60fps.

## 5. Claim cấm

- Cấm dùng nhạc không có giấy phép, kể cả "chỉ 15 giây".
- Cấm cắt theo beat nhưng nội dung không khớp nhịp cảm xúc (drop mà hình tĩnh).
- Cấm nhồi 10 hiệu ứng một video.
- Cấm chữ nhấp nháy nhanh hơn 3 lần/giây (nguy cơ động kinh nhạy sáng).
- Cấm dùng nhịp để che nội dung rỗng: nếu bỏ nhạc mà video vô nghĩa thì phải viết lại.

## 6. Luật tách

- Với **kinetic-type** (kit cũ): kinetic-type lấy chữ làm nhân vật chính, nhịp theo câu chữ. Beat-motion lấy
  **bố cục hình** làm chính, chữ chỉ là một phần tử; nhịp theo nhạc, không theo câu.
- Với **cinematic-explain**: cinematic-explain có giọng đọc giải thích. Beat-motion không có giọng, không giải thích.
- Với **mascot-3d**: mascot-3d có linh vật 3D và promo thương hiệu. Beat-motion không có nhân vật, không có CTA bán hàng.
- Với **stickman-meme**: stickman là meme 8 giây lặp, có tình huống hài. Beat-motion là bố cục hình theo nhạc, không có nhân vật.
- Với **product-launch**: product-launch bán một sản phẩm có giá. Beat-motion không bán gì, chỉ trình diễn hình và nhịp.

## 7. Lỗi thường gặp

- Đếm sai BPM (dùng 120 cho track 92), cả video lệch dần.
- Cắt ở mọi beat, mắt mỏi, không còn nhấn.
- Dùng linear cho khối có khối lượng, cảm giác đồ chơi.
- Chữ to hơn khung, bị UI TikTok che.
- Nhạc to, không có headroom: xuất ra bị clip.

## 8. Việc còn lại của kit này

- G2: đã có Luật tách, cần soát lại với `kinetic-type` vì cùng "chữ động".
- G3: chưa có video mẫu. Đề bài mẫu: track 92 BPM, 30 giây, phong cách brutalist, 5 khung chữ về "làm video từ
  những gì bạn có".
- Cần bước đọc BPM tự động; nếu chưa có thì nhập tay và ghi rõ trong playbook.
