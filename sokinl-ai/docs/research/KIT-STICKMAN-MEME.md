# KIT-STICKMAN-MEME — Meme động người que (G1 research)

Truy cập nguồn: 2026-11-04. Người làm: DSH (DeepSeek V4.1 Flash). Trạng thái: G1 xong, chờ G2/G3.
Slot #37 trong `.agents/state/kit-roadmap.md`. Câu hứa mặt tiền: "Meme vuông 8 giây lặp vòng: người que tự vẽ, tiền bay, chữ z."

## 1. Kit này giải quyết việc gì, cho ai

Làm meme động 8 giây, tỉ lệ 1:1, lặp vòng: người que vẽ tay, một tình huống đời thường, chữ ngắn kiểu "z"
hoặc chữ nghiêng, kết bằng cú twist nhỏ. Dành cho kênh giải trí, cộng đồng, admin page, người làm content
giữ nhịp đăng bài. Họ engine: nét vẽ tay + motion đơn giản + chữ, không cần giọng đọc.

Chủ đích khác mọi kit khác: đây là **nội dung giải trí lặp**, không phải video giải thích. Không có TTS,
không có credit ảnh, và được phép "xấu" có chủ ý.

## 2. Nguồn

| # | Nguồn (kiểm 2026-11-04, mở được) | Chốt điều gì | Độ tin |
|---|---|---|---|
| 1 | [Wikipedia — Stick figure](https://en.wikipedia.org/wiki/Stick_figure) | Chốt **ngôn ngữ hình**: người que là hình tối giản (đầu tròn, thân và tay chân là nét), đọc được ở kích thước rất nhỏ, biểu cảm dồn vào tư thế chứ không vào mặt. Đây là luật vẽ của kit | Trung bình: bách khoa |
| 2 | [Wikipedia — Internet meme](https://en.wikipedia.org/wiki/Internet_meme) | Chốt **cơ chế lan truyền**: meme sống bằng biến thể và tái sử dụng, hiệu quả khi một khuôn được lặp lại với chi tiết đổi; nội dung phải đọc được trong < 2 giây | Trung bình: bách khoa |
| 3 | [Pew Research Center — Internet & Tech](https://www.pewresearch.org/internet/) | Chốt **hành vi chia sẻ**: người dùng mạng chia sẻ nội dung ngắn, dễ hiểu, có yếu tố hài hoặc bất ngờ; dùng để chốt "một twist, không hai" | Cao: trung tâm khảo sát độc lập |
| 4 | [Wikipedia — Cutout animation](https://en.wikipedia.org/wiki/Cutout_animation) | Chốt **cách làm động tối giản**: tách bộ phận rời rồi tịnh tiến/xoay, phù hợp người que vì thân thể vốn là các nét rời | Trung bình: bách khoa |

Không dùng knowyourmeme (chặn truy cập tự động). Nếu cần dẫn một meme cụ thể thì dẫn bài báo hoặc bài phân tích có tên tác giả.

## 3. Khuôn nội dung chốt cho kit

- **Tỉ lệ và dài:** **1:1 (1080×1080)**, đúng **8 giây**, lặp vòng liền mạch (frame cuối khớp frame đầu).
- **Bốn nhịp trong 8 giây:** (1) 0–2s dựng tình huống, chữ 2–3 từ; (2) 2–5s hành động chính, người que làm
  động tác; (3) 5–6,5s twist (đổi hướng, đổi màu, thêm vật thể); (4) 6,5–8s trở về trạng thái đầu để lặp.
- **Nét:** đen 8–10px trên nền trắng ngà, không đổ bóng, không gradient; tay chân 3–4 khung hình là đủ.
- **Chữ:** 1 dòng, ≤ 4 từ, đặt nửa dưới; kiểu chữ viết tay hoặc in hoa; không dùng font mặc định của máy.
- **Tiếng:** không giọng đọc; 1 tiếng động ngắn ở twist (pop, whoosh), hoặc im lặng hoàn toàn.
- **Màu:** trắng + đen + đúng 1 màu nhấn (đỏ hoặc vàng) dùng cho vật thể gây twist.

## 4. Số liệu

- 8 giây; 1:1; 24 hoặc 30fps; lặp vô hạn.
- 1 tình huống, 1 twist, ≤ 4 từ chữ.
- ≤ 3 đối tượng trên khung (người que, vật thể, chữ).
- File ≤ 4 MB để gửi được trong chat.

## 5. Claim cấm

- Cấm dùng hình ảnh thương hiệu/logo người khác làm twist.
- Cấm nội dung phân biệt, miệt thị, hoặc lấy nỗi đau của nhóm người làm trò đùa.
- Cấm meme về tiền/đầu tư có ngụ ý "kiếm nhanh", "chắc thắng".
- Cấm nhại người thật đang sống theo cách bôi nhọ.
- Cấm nhồi 2 twist trong 8 giây (không ai kịp hiểu).

## 6. Luật tách

- Với **beat-motion**: beat-motion là bố cục hình theo nhạc, không nhân vật. Stickman có nhân vật người que và tình huống hài.
- Với **niche-explainer**: niche-explainer dạy một việc trong ngách, có mascot và widget số. Stickman không dạy, không số liệu.
- Với **whiteboard-draw**: whiteboard là bài giảng 25–35s/cảnh, có TTS và phụ đề. Stickman 8 giây, không lời.
- Với **mascot-3d**: mascot-3d là linh vật thương hiệu 3D, promo. Stickman là nét vẽ tay 2D, giải trí, không thương hiệu.
- Với **kinetic-type**: kinetic-type lấy chữ làm nhân vật. Stickman lấy hình người que làm nhân vật.

## 7. Lỗi thường gặp

- Vẽ người que quá nhiều chi tiết, mất chất meme.
- Twist đến ở giây thứ 7, không kịp đọc.
- Chữ dài 8–10 từ, phải đọc hai lần.
- Vòng lặp bị giật vì frame cuối khác frame đầu.
- Dùng nhạc có bản quyền cho một video sẽ được chia sẻ rộng.

## 8. Việc còn lại của kit này

- G2: đã có Luật tách; cần soát với `beat-motion` (cùng ngắn, khác ở nhân vật).
- G3: chưa có video mẫu. Đề bài mẫu: người que mở ví, tiền bay ra rồi bay ngược vào, chữ "lương về rồi".
- Cần bộ 12 tư thế người que (SVG) và 3 vật thể twist để tái dùng.
