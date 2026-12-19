# PHIEU-GEM-46b: làm lại bảng preset theme vid1214, màu lấy từ bộ 43 @hoanganh_thrive

- Bậc R1 (ảnh mẫu tĩnh, không render video). Trả bài GEM-46, anh Long chọn hướng (a) ngày 17/12/2026.
- **Lý do trả bài:** GEM-46 em tự phối màu. Màu preset của xưởng phải **lấy nguyên mã hex** từ bộ preset đã đo: `work/2026-12-06-hoanganh-thrive/PRESETS-v4b.md` (cột «Các mã hex»). Không tự pha, không chỉnh sáng/tối.
- Giữ nguyên phần em làm tốt ở GEM-46: bố cục 4 phần, font có dấu, thẻ «Phiếu giao việc», khung mặt + phụ đề 2 tầng.
- Đầu vào: `work/2026-12-17-gem/BAO-CAO-GEM-45b.md`, `work/2026-12-17-gem/theme-presets/BAO-CAO-GEM-46.md` (bản cũ), `PRESETS-v4b.md`. Mặt: `work/2026-12-14-vid-kiem-tien/thumb/src/mat-18-cut.png`.
- Đầu ra: `work/2026-12-17-gem/theme-presets-v2/` + `BAO-CAO-GEM-46b.md` cùng thư mục + 1 dòng `.agents/inbox/claude/TU-GEM-20261217-46b.md`. Không sửa file ngoài thư mục đầu ra; không sửa bản GEM-46 cũ.

## Tư liệu so sánh: video đẹp của tác giả Kallaway
Bản v2 dựng theo phong cách Kallaway. Xem các video dưới đây (link + lưới khung) trước khi chọn bộ màu, để so cách tác giả phối nền / chữ nhấn / khung mặt với bản v2 `work/2026-12-14-vid-kiem-tien/render/vid1214.v2-kallaway.mp4`:
- Danh sách: `work/2026-12-17-gem/kallaway-mau/LINKS.md` (lưới khung `luoi-<id>-gNN.jpg` cùng thư mục, mở được kể cả khi link Instagram đòi đăng nhập).
1. https://www.instagram.com/reel/DfXMwncxfPu/ (97 s): xen nền tối và nền xám sáng, khung điện thoại + thẻ UI, nhấn đỏ.
2. https://www.instagram.com/reel/DfUhxJqxLxP/ (67 s): tài liệu trên nền kem sáng xen cảnh tối, nhấn xanh lá.
3. https://www.instagram.com/reel/DfCoW_VRgNI/ (118 s): thẻ trắng giữa nền tối, sơ đồ vòng đỏ, mặt bo góc ở đáy.

## Việc
1. Từ bộ 43, chọn **4 bộ** hợp video giải thích cá nhân (theo đánh giá của chính em ở GEM-45b), ít nhất 1 nền sáng và 1 nền tối. Ghi số thứ tự `#` của bộ trong `PRESETS-v4b.md`.
2. Loại bộ có màu nhấn gần màu logo Claude `#D97757` hoặc Gemini (xanh/tím gradient) đến mức logo chìm; ghi lý do loại.
3. Mỗi bộ 1 ảnh `preset-<#số>.png` 1080×1920, đủ 4 phần như GEM-46 (bảng màu kèm hex + số bộ · mẫu chữ «Giao việc cho 4 con AI — ưu tiên tinh gọn, đẹp, đúng ý.» · thẻ «Phiếu giao việc» kèm 4 logo Team/Pro/Gem/DSH · khung mặt + phụ đề «Pro là» / «thợ VIP» không đè mặt/tóc). Màu chữ phụ được dùng trắng/đen trung tính nếu bộ chỉ có 2–3 màu; ghi rõ.
4. Ảnh `so-sanh-4-bo.png`: 4 bộ xếp ngang thu nhỏ.
5. Báo cáo: mỗi bộ 1 dòng so với Kallaway (giống/khác ở nền, chữ nhấn, khung mặt) + font + lệnh dựng.

## Nghiệm thu (chỉ huy chạy lại bằng mã)
- 5 PNG; 4 preset đúng 1080×1920 (`sips -g pixelWidth -g pixelHeight`).
- Mọi mã hex in trên bảng màu **có trong** `PRESETS-v4b.md` ở đúng bộ đã ghi số (trừ trắng/đen trung tính đã khai); pixel đúng mã (lệch ≤ 12 mỗi kênh).
- Chữ tiếng Việt đủ dấu, không ô vuông, không đè/tràn; gạch chân «Tinh gọn» nằm dưới chân g/ọ.
- Logo Claude còn cam, phân biệt rõ với nền và màu nhấn.
