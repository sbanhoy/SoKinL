# Prompt AI: Khớp B-Roll Theo Nhịp Thoại (B-Roll Matcher)

## Mục đích
Tự động phân tích câu thoại và sinh ra **danh sách cảnh B-roll trực quan (Visual Anchors)**, kèm prompt sinh ảnh (Midjourney/Flux) hoặc từ khoá tìm stock (Pexels/Envato/Storyblocks) cứ mỗi 2.5–4 giây đổi cảnh 1 lần.

---

## 1. Prompt Master (Copy & Paste vào AI)

```markdown
Bạn là Giám đốc Sáng tạo (Creative Visual Director) cho video dạng ngắn 9:16.
Tôi sẽ cung cấp danh sách các câu thoại (đã cắt tinh gọn) của video.

NHIỆM VỤ CỦA BẠN:
1. Chia nhỏ câu thoại thành từng nhịp thị giác (cứ 2.5s đến 4s là một cảnh B-roll mới).
2. Tạo B-roll đa dạng theo nguyên tắc 3 lớp:
   - Lớp 1 (Metaphor/Ẩn dụ): Biểu đạt khái niệm trừu tượng (ví dụ: "áp lực" -> hình ảnh quả bóng nước căng phồng sắp nổ).
   - Lớp 2 (Literal/Thực tế): Quay màn hình làm việc, ngón tay gõ phím, thao tác app.
   - Lớp 3 (Emotional/Cảm xúc): Biểu cảm gương mặt, nhịp thở, ánh mắt tập trung.
3. Xuất bảng markdown theo định dạng chi tiết sau:

| Timecode | Câu thoại chính | Thể loại B-roll | Mô tả hành động / Góc máy | Từ khoá tìm Stock (Tiếng Anh) | Prompt tạo ảnh Midjourney / Flux |
|---|---|---|---|---|---|
| 00:00 - 00:03 | "Bạn đã mất bao nhiêu giờ mỗi tuần cho việc này?" | Ẩn dụ | Đồng hồ cát chảy xiết, góc cận cực gần (macro), ánh sáng kịch tính | hourglass sand fast macro dramatic lighting | A cinematic macro shot of an hourglass with golden sand flowing down rapidly, dark aesthetic, dramatic side rim light, 8k, vertical 9:16 --ar 9:16 |
| 00:03 - 00:06 | "Tôi từng ngồi gõ phím đến 2 giờ sáng..." | Thực tế | Đôi bàn tay gõ phím cơ trong phòng tối, ánh màn hình xanh hắt lên mặt | typing keyboard dark room screen glow | POV hands typing intensely on a backlit mechanical keyboard, dark studio environment, neon cyan accent, 9:16 vertical --ar 9:16 |

Dưới đây là kịch bản thoại của tôi:
[DÁN KỊCH BẢN THOẠI VÀO ĐÂY]
```

---

## 2. Quy Tắc Vàng Khi Chèn B-Roll 9:16

1. **Quy tắc 3 giây**: Não người xem lướt qua video nếu không có kích thích thị giác mới sau mỗi 3 giây. Luôn đổi góc máy, zoom in/out hoặc chèn B-roll.
2. **Khung nhìn dọc 9:16**: Trọng tâm vật thể phải nằm ở trung tâm (center-weighted), không để chi tiết quan trọng ở sát mép trên (trùng thanh tiêu đề) hoặc mép dưới (trùng caption và mô tả).
3. **Motion Matching**: Nếu câu thoại có động từ mạnh ("tăng vọt", "cắt bỏ", "lao dốc"), chuyển động của B-roll phải đồng hướng (ví dụ camera pan up khi nói "tăng vọt").
