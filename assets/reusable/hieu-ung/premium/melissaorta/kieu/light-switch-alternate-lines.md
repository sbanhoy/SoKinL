# light-switch-alternate-lines

Bốn dòng dán lên tường, dòng 1 và 4 trừ nền, dòng 2 và 3 trắng thường; bật đèn là nửa khối tự lật màu.

**Họ:** Đảo màu nền · **Điểm:** 5/5 · **Đã dựng nhại:** rồi, đo lại theo gốc 039 ngày 02/01/2027, anh Long duyệt 02/01/2027

## Đo lại 02/01/2027 theo 039 (thắng mọi số ở dưới)

- **Nhịp:** gốc 59,94 hình/giây, cả cụm vào một phát (`nhipGoc`, `mot-phat.json`). Hai dòng trên vào cùng lúc; từ đầu dòng ba sau 16 + 2,5 khung (30 hình/giây), các từ sau thêm 2,5 khung, dòng chốt sau 16 + 4,5 khung. Đọc đủ câu sau 1,05 giây (`mot-phat-xong.json`).
- **Dòng chốt chớp tắt ba lần**, mỗi lần 1/30 giây: có thật trong gốc, không phải lỗi dựng.
- **Lối ra:** bốn dòng trôi lên dọc tường, chậm rồi nhanh dần, bắt đầu khoảng 1,1 giây TRƯỚC `kt` và hết đúng ở `kt`. Cụm nên giữ từ 2,5 giây trở lên.
- **Font:** Poppins. Dòng 1 nét 800, dòng 2 nét 300, dòng 3 và 4 nét 700 (vai `denTo`, `denManh`, `denVua`, `denChot`).
- **Màu:** dòng 1 và 4 đảo thuần (252 trừ nền), dòng 2 và 3 trắng cố định có bóng. Nền xám giữa thì hai dòng đảo bị chìm.
- **Mặt tường:** truyền `dan` (bốn góc) thì bốn dòng nằm chung một mặt tường và trượt dọc theo tường, mỗi dòng loe riêng (`loe` trong `xep.ts`, gộp vào ma trận ở `ChuMo.tsx`; đừng lồng thêm lớp, chữ mềm đi 12%). Không có `dan` thì chữ thẳng, vẫn chạy được.
- **Chữ Việt:** bước dòng tự nới khi có dấu, đã thử Ẳ, Ở, Ể, Ỗ, Ặ, Ợ, Ỹ, Ệ. Câu không dấu giữ số đo gốc, đuôi y đè dòng mảnh. Hai dòng thì lấy vai của cụm dưới, ba dòng thì bỏ dòng chốt. Viết hoa dòng 3, 4 ngay trong `cau`.
- **Chọn tự động:** kho khai `goi` là `BatDen` nên `lap-khung.mjs` chưa tự chọn kiểu này; muốn dùng thì gọi tay `<ChuMo>` hoặc `<BatDen>`.
- **Khác gốc:** đúng một khung lúc đèn bật, chữ đảo gần chìm trong 1/60 giây.

## Tiếng

**I Công tắc đèn (Light Switch Click)** · kêu: khung đèn bật, chữ lật màu · vì sao: bật công tắc đèn. Mốc máy: `I@tin:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đọc mắt, chưa dựng thử)

Poppins 800/250/700/600, mỗi dòng ép rộng 300-347 px (cao chữ hoa 72/55/82/47 px). Dòng 1 và 4 trắng difference; dòng 2, 3 trắng thường có bóng 3px 4px 6px đậm 30%. Phối cảnh tường: dòng trên nghiêng 7 độ, dòng dưới 2 độ. Vào từ dưới 130-220 px, còn 0,84 mỗi khung, 13-15 khung; dòng 1 đi xa hơn nên vượt qua dòng 2; cụm dưới lệch 67 ms mỗi từ. Đèn bật trong 1-2 khung. Ra trượt lên 200 px, ease-in, từ trên xuống trong ~450 ms.

## Khi nào dùng

Cảnh có đổi sáng thật: bật đèn, mở rèm, đi từ tối ra sáng, hoặc giả bằng tăng sáng nền trong 1-2 khung.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền sáng 45-55% hoặc nhiều mảng màu vụn; công cụ dựng không trộn lớp được.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Dòng mảnh dùng nét 300 để dấu không mất. PoppinsVN (`assets/reusable/fonts/poppins-vn/`).

## Số đo từng mốc

**039-light-switch-recolor** · «Maybe / I left them / IN THE / BATHROOM» · video `7690573140879101215` giây 26.1 đến 29 · độ tin cao
- Chữ: «Maybe» Poppins (a một tầng, y đuôi thẳng, M chân thẳng trùng mẫu… 800, cao chữ hoa ~72 px, rộng 347 px, đảo nền: #E6E6E6 khi phòng tối, ~#4A4A4A khi bật đèn; «I left them» Poppins (t cắt vuông, f thanh ngang nối t) 200-300, thân l ~55 px, rộng 345 px, #F8F8F8 cố định; «IN THE» Poppins 700, cao chữ hoa ~82 px, rộng 300 px, #F7F7F9 cố định; «BATHROOM» Poppins 600-700, cao chữ hoa ~47 px, rộng 338 px, đảo nền: ~#D8D8D8 khi tối, ~#1D1D1B khi sáng
- Khoá: Bốn dòng, mỗi dòng ép gần cùng bề ngang (300-347 px) bằng cách đổi cỡ. 'I left them' đè lên đuôi y của Maybe, đỉnh l chạm chân Maybe (chồng ~5 px). IN THE và BATHROOM hở ~18 px. Giữa hai cụm hở ~100 px. Mép trái dịch dần sang trái khi xuống: 97, 93, 70, 58 px.
- Chất liệu: Hai dòng (Maybe, BATHROOM) là chữ trắng DIFFERENCE nên tự đổi màu khi đèn bật; hai dòng xen giữa trắng thường, bóng đổ ~3,4 nhoè 6 đậm 30% (thấy khi tường sáng). Đo Maybe tối: nền 29 + chữ 207 = 236.
- Vào: don_vi: dòng ở cụm trên, từ ở cụm dưới · huong: từ dưới lên · quang_px: Maybe ~220 px, I left them ~130 px, IN ~170 px, THE ~160 px · nhoe: dọc ~20 px ô đầu · mo_tu: 0,2 · co_tu: 1 · xoay_tu: 0 · dai_ms: 430-500 mỗi đơn vị · so_khung_30: 13-15 · giat: hàm mũ. Maybe còn cách đích (px gốc): 221, 174, 146, 122, 103, 71, 56, 47, 40, 33, 26, 16, 12, 0 · le_ms: cụm dưới: IN +633, THE +700, BATHROOM +767, lệch 67 ms · khac: Maybe xuất phát thấp hơn 'I left them' rồi VƯỢT qua nó đi lên, vì quãng dài hơn. BATHROOM còn nháy tắt ở +967, +1033, +1100
- Giữ: Đứng yên, bám mặt tường.
- Ra: cach: trôi lên, mờ dần · huong: lên · quang_px: Maybe ~200 px, BATHROOM ~110 px · dai_ms: khoảng 450 · nhoe: dọc nhẹ, tăng cuối · thu_tu: từ trên xuống: Maybe chạy trước ở -900, BATHROOM bắt đầu ở -800; tất cả mất quanh -467; chậm rồi nhanh dần
- Không gian: Dán lên tường trong phối cảnh: Maybe nghiêng lên phải ~7 độ, IN THE ~3 độ, BATHROOM ~2 độ (các dòng hội tụ về cửa). Sau người khi cô bước qua.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/039-light-switch-recolor/`

Luật chung: `../QUY-TAC-CHU.md`.
