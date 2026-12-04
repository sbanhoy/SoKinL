LUẬT B0b — MỘT LUẬT DUY NHẤT, KHÔNG LUẬT NÀO KHÁC

L1. Ô nào KHÔNG phải mặt người nói?

- "nguoi-noi": trong ô nhìn thấy MẶT một người đang nói. Kể cả cận mặt, nửa người, người nói bị chữ caption/logo đè lên, người nói hơi nghiêng.
- "khac": trong ô KHÔNG có mặt người nói. Ví dụ: B-roll cảnh vật, hành động, bàn tay, sản phẩm; thẻ đồ hoạ, chữ, sơ đồ, biểu đồ; màn hình, slide, giao diện; nền trơn.

CÁCH TRẢ LỜI (bắt buộc):
- Với MỖI ô là "khac", thêm đúng MỘT mục vào mảng "luat":
  id = "khac", o = nhãn thời gian in dưới ô đó (ví dụ "7.5s"), ket_qua = "truot",
  bang_chung = mô tả ngắn cái đang thấy (tối đa 15 từ), chac = "cao"|"vua"|"thap".
- KHÔNG thêm mục nào cho ô là "nguoi-noi". Không nêu ô nào mà bạn không thấy rõ.
- tong = "TRUOT" nếu có ít nhất một ô "khac", "DAT" nếu mọi ô đều là mặt người nói, "KHONG_CHAC" nếu ảnh không đủ rõ.
- sua = [] (bỏ trống).
- Chỉ dùng đúng nhãn in trong ảnh, không tự đếm ô, không bịa nhãn không có trong ảnh.
