# PHIEU-GEM-46: in bộ preset theme (bảng mẫu) cho vid1214 để anh Long chọn

- Bậc R1 (dựng ảnh mẫu tĩnh, không render video). Anh Long giao 17/12/2026: «gửi bộ preset cho Gem in ra».
- Đầu vào: `work/2026-12-17-gem/BAO-CAO-GEM-45b.md` (3 hướng của chính em) + ghi chú chỉ huy bên dưới.
- Mặt: `work/2026-12-14-vid-kiem-tien/thumb/src/mat-18-cut.png` (không vẽ lại mặt).
- Đầu ra: `work/2026-12-17-gem/theme-presets/` + `BAO-CAO-GEM-46.md` cùng thư mục + 1 dòng `.agents/inbox/claude/TU-GEM-20261217-46.md`.
- Không sửa file nào ngoài thư mục đầu ra; không render video; không đụng skill.

## Ghi chú chỉ huy (phải theo)
- **H1 Sổ tay ấm:** màu nhấn `#D97757` trùng logo Claude → logo chìm. In **2 bản**: `H1a` giữ `#D97757`, `H1b` đổi nhấn sang màu khác không trùng logo Claude/Gemini (em tự chọn, ghi mã hex + lý do).
- **H2 Tối dịu** và **H3 Vlog mộc:** in như em đề xuất. H3 vẫn giữ khung mặt + đồ hoạ (không chuyển sang mặt toàn màn hình).
- Font phải có đủ dấu tiếng Việt (Be Vietnam Pro, Lora, Fraunces, Inter, JetBrains Mono, Montserrat — lấy bản Google Fonts có subset vietnamese). Màu chỉ dùng hex (không hsl).

## Việc: mỗi hướng (H1a, H1b, H2, H3) 1 ảnh `preset-<hướng>.png` 1080×1920, gồm 4 phần từ trên xuống
1. **Tên hướng + bảng màu:** các ô màu kèm mã hex in dưới mỗi ô.
2. **Mẫu chữ:** font chữ nhấn và font phụ đề, mỗi font 1 dòng câu thật: «Giao việc cho 4 con AI — ưu tiên tinh gọn, đẹp, đúng ý.» (đủ ư ơ ạ ẹ ọ ỹ).
3. **Thẻ «Phiếu giao việc»** đúng nội dung video: tiêu đề, ngày `16/12/2026`, «Anh Long giao cho đội AI», 3 dòng `01 Đội hình` (đã tích) · `02 Video chất lượng` (đã tích) · `03 Tinh gọn` (đang làm, gạch chân màu nhấn **nằm dưới** chân chữ g/ọ, không cắt chữ), chữ «ký: Long». Kèm 4 ô logo thật Team/Pro/Gem/DSH đặt cạnh thẻ.
4. **Khung mặt + phụ đề 2 tầng:** mặt trong khung theo kiểu của hướng; phụ đề thường «Pro là» + chữ nhấn lớn «thợ VIP», không đè mặt/tóc.

Thêm 1 ảnh `so-sanh-4-huong.png`: 4 preset xếp ngang, thu nhỏ (để anh xem trên điện thoại).

## Nghiệm thu (chỉ huy chạy lại bằng mã)
- 5 file PNG, 4 preset đúng 1080×1920: `sips -g pixelWidth -g pixelHeight work/2026-12-17-gem/theme-presets/*.png`.
- Mỗi preset có pixel đúng các mã hex đã in trên bảng màu (sai lệch ≤ 12 mỗi kênh).
- Chữ tiếng Việt đủ dấu, không ô vuông thay chữ; không chữ nào đè lên chữ khác hoặc tràn khỏi thẻ.
- Logo Claude còn cam (khác màu nền), H1b nhấn khác `#D97757` rõ bằng mắt.
- Báo cáo ghi font + mã hex từng hướng và lệnh đã dùng để dựng (chỉ huy chạy lại được).
