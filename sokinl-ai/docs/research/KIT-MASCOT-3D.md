# KIT-MASCOT-3D — Linh vật 3D cho thương hiệu (G1 research)

Truy cập nguồn: 2026-11-04. Người làm: DSH (DeepSeek V4.1 Flash). Trạng thái: G1 xong, chờ G2/G3.
Slot #38 trong `.agents/state/kit-roadmap.md`. Câu hứa mặt tiền:
"Linh vật 3D từ ảnh hoặc GLB, promo 16:9 / 9:16, hero loop."

## 1. Kit này giải quyết việc gì, cho ai

Nhận một ảnh linh vật hoặc file GLB có sẵn, dựng thành promo ngắn 10–20 giây cho thương hiệu: linh vật xoay,
nảy, chạm sản phẩm, chốt logo. Xuất cả 9:16 và 16:9 từ cùng một scene. Dành cho thương hiệu nhỏ đã có mascot,
studio muốn làm hero loop cho website, shop cần video mở đầu kênh. Họ engine: three.js/GLB + motion, không cần quay.

Khác kit "product-promo": promo bán một sản phẩm thật. Mascot-3D bán **nhận diện**: chỉ linh vật, logo, một câu định vị.

## 2. Nguồn

| # | Nguồn (kiểm 2026-11-04, mở được) | Chốt điều gì | Độ tin |
|---|---|---|---|
| 1 | [Wikipedia — Mascot](https://en.wikipedia.org/wiki/Mascot) | Chốt **vai trò**: linh vật là đại diện có tính cách cho một nhóm/thương hiệu, hoạt động tốt khi hình dáng đọc được ở kích thước nhỏ và có 1–2 đặc điểm nhận dạng mạnh | Trung bình: bách khoa |
| 2 | [Wikipedia — 3D modeling](https://en.wikipedia.org/wiki/3D_modeling) | Chốt **ràng buộc kỹ thuật**: mesh, vật liệu, UV, rig; linh vật cần rig nếu muốn chuyển động tự nhiên, nếu không thì chỉ xoay/tịnh tiến cả khối | Trung bình: bách khoa |
| 3 | [Sketchfab](https://sketchfab.com/) | Chốt **nguồn GLB và giấy phép**: kho model 3D có lọc giấy phép (CC, thương mại); dùng để chốt luật "chỉ nhận GLB có giấy phép rõ, ghi credit" | Cao: nền tảng lưu trữ model lớn, có metadata giấy phép |
| 4 | [Wikipedia — Cutout animation](https://en.wikipedia.org/wiki/Cutout_animation) | Chốt **phương án dự phòng**: nếu chỉ có ảnh 2D của linh vật, dựng chuyển động bằng tách lớp (cutout) thay vì model 3D thật | Trung bình: bách khoa |

## 3. Khuôn nội dung chốt cho kit

- **Tỉ lệ và dài:** 9:16 (1080×1920) và 16:9 (1920×1080), **10–20 giây**. Cùng một scene, hai khung hình.
- **Bốn nhịp:** (1) 0–2s linh vật vào khung từ ngoài, chưa có chữ; (2) 2–8s một động tác đặc trưng (nảy, chỉ tay,
  cầm sản phẩm) + một câu định vị ≤ 7 từ; (3) 8–15s xoay 180° hoặc đổi góc để khoe khối; (4) 15–20s lùi về
  giữa khung, logo + tagline hiện, giữ tĩnh 1,5s.
- **Ánh sáng:** 3 đèn (key, fill, rim), nền gradient nhẹ cùng hệ màu thương hiệu; bóng đổ mềm dưới chân.
- **Chuyển động:** xoay ≤ 180° trong 1 cảnh, nảy dùng ease out-back nhẹ, không squash quá 10%.
- **Tiếng:** nhạc 1 track, không giọng đọc (hoặc 1 câu tagline nếu thương hiệu có sẵn giọng).
- **Hiệu năng:** GLB ≤ 8 MB, ≤ 60k triangle, texture ≤ 2048px để render kịp trên máy 16 GB.

## 4. Số liệu

- 10–20 giây; 2 tỉ lệ; 1 linh vật; 1 tagline.
- 1 động tác đặc trưng + 1 lần xoay; ≤ 180° mỗi cảnh.
- GLB ≤ 8 MB, ≤ 60k tri, texture ≤ 2048px; 30fps.
- Giữ khung cuối 1,5s để làm ảnh cover.

## 5. Claim cấm

- Cấm dùng GLB không rõ giấy phép, kể cả "tải trên mạng".
- Cấm nhận diện giống nhân vật có bản quyền (chuột, gấu, linh vật hãng khác).
- Cấm hứa "tăng nhận diện X%" khi không có đo lường.
- Cấm squash/stretch quá đà làm linh vật méo mó, mất chất liệu.
- Cấm nhồi 3 động tác trong 12 giây.

## 6. Luật tách

- Với **niche-explainer**: niche-explainer dùng mascot 2D để **dẫn nội dung giải thích**, có widget số. Mascot-3D
  chỉ trình diễn nhận diện, không giải thích gì.
- Với **product-promo**: promo bán sản phẩm thật, có giá, có lợi ích. Mascot-3D bán nhận diện, không giá.
- Với **stickman-meme**: stickman là 2D, giải trí, 8 giây. Mascot-3D là 3D, thương hiệu, 10–20 giây.
- Với **profile-intro** (16:9): profile-intro giới thiệu con người/kênh bằng ảnh và chữ. Mascot-3D giới thiệu linh vật 3D.
- Với **app-teardown**: teardown bung máy thiết bị. Mascot-3D không bung, chỉ xoay và tương tác.

## 7. Lỗi thường gặp

- Nhận GLB nặng 40 MB, render treo máy.
- Ánh sáng phẳng, linh vật trông như sticker dán lên nền.
- Xoay 360° liên tục, không có điểm dừng cho mắt.
- Tagline dài 15 từ, không đọc kịp trong 6 giây.
- Xuất 16:9 bằng cách crop từ 9:16, mất tay/chân linh vật.

## 8. Việc còn lại của kit này

- G2: đã có Luật tách; cần soát với `niche-explainer` và `product-promo`.
- G3: chưa có video mẫu. Đề bài mẫu: linh vật "hạt cà phê có tay" xoay, nảy, chốt logo, 14 giây, cả 2 tỉ lệ.
- Cần bước tối ưu GLB tự động (giảm tri, nén texture) trước khi render.
