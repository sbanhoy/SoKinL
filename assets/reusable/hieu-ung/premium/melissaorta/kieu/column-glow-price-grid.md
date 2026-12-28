# column-glow-price-grid

Lưới 3x3 ảnh nhà tách ra từ hàng giữa, mỗi cột một màu quầng, tên và giá ở đầu cột.

**Họ:** Phụ kiện và thẻ · **Điểm:** 4/5 · **Đã dựng nhại:** chưa, số đo đọc bằng mắt

## Tiếng

**A Gió sáng, bật gấp + J Lấp lánh (Bright Whoosh + Shimmer)** · kêu: gió sáng ngay trước ba cột; lấp lánh khi cột chính sáng · vì sao: bảng giá ba cột. Mốc máy: `A@bd-2:1 J@bd+22:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đọc mắt, chưa dựng thử)

Thẻ 280x263 px bo 21, cột cách 306 px, hàng cách 347 px. Quầng blur 45 px, multiply, #6EF0DE / #F2D66A / #F79C7C. Hàng giữa mờ vào 7 khung. Hai hàng kia từ sau hàng giữa đi ra ±347 px easeOutExpo 24 khung kèm nhoè dọc. Hàng tiêu đề (cao hoa 38-40 px) scale 0.55 lên 1 cùng nhịp. Ra mờ 12 khung.

## Khi nào dùng

So 3 mẫu, 3 gói, 3 mức giá.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): phụ kiện không mang thông tin.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Chữ tỷ có dấu hỏi: đường chân tên và giá từ 1.35 lần cao hoa.

## Số đo từng mốc

**052-neon-price-grid** · «Model D $260,000 / Model Pery $275,000 / Model A $300,000 + with…» · video `7706169673892498719` giây 21.1 đến 24.5 · độ tin cao
- Chữ: «Model D / Model Pery / Model A» sans hình học rộng, l thẳng, y đuôi thẳng; chưa rõ, giống… 600, cao chữ hoa 38-40 px; rộng 217 / 301 / 217 px, #FFFFFF; «$260,000 / $275,000 / $300,000» cùng họ 600, cao số 40 px, rộng 239-256 px, #FFFFFF; «under / $300,000 (phụ đề)» cùng họ 600-700, cao số khoảng 67 px, $300,000 rộng 388 px, #FFFFFF, có từ #000000
- Khoá: Tên và giá cách đường chân khoảng 47 px (1.2 lần cao hoa). Lưới 3 x 3 thẻ 280 x 263 px bo khoảng 21 px; cột cách nhau 306 px (khe 26); hàng cách nhau 315 lên 347 px. Chữ cách mép trên thẻ khoảng 10-30 px. Phụ đề under cưỡi giá, đường chân cách khoảng 70 px.
- Chất liệu: Mỗi cột một màu quầng hắt lên nền: cột 1 xanh ngọc #6EF0DE, cột 2 vàng #F2D66A, cột 3 cam đào #F79C7C. Quầng loang 45-70 px quanh thẻ, đậm khoảng 0.6-0.8, hoà kiểu nhân màu (nền trắng nhuộm màu, vẫn thấy vân). Thẻ không viền. Phụ đề có bóng xám mềm khoảng 12 px đậm 0.3.
- Vào: don_vi: hàng thẻ · huong: hàng giữa mờ hiện; hàng trên và dưới chui ra từ sau hàng giữa · quang_px: 315 lên và 315 xuống · nhoe: dọc, khoảng 25-35 px ở giữa đường · mo_tu: hàng giữa 0.2 (ô đầu đã có) ; hai hàng kia 1 · co_tu: chữ tiêu đề 0.55 · xoay_tu: · dai_ms: hàng giữa khoảng 230; tách hàng khoảng 400 cộng đuôi 600 · so_khung_30: 12 + đuôi 18 · giat: Khoảng tách hàng trên (px) từ +800: 77, 131, 181, 221, 249, 262, 276, ..., 298 ở +1067, 312 ở +1167, 347 cuối: chậm dần · le_ms: tách hàng bắt đầu +667; chữ phóng cùng lúc · khac: Tiêu đề hiện mờ từ +300 ở cỡ 0.55 rồi phóng cùng nhịp tách hàng: rộng cả hàng chữ…
- Giữ: Lưới cố định theo khung, hàng và chữ vẫn nở chậm (hàng thêm khoảng 32 px trong 0.6 s); nền là nhiều cảnh nhà cắt liên tục phía sau.
- Ra: cach: mờ tan cả lưới · quang_px: · dai_ms: khoảng 400 (12 khung, -800 đến -400), quầng màu tắt trước · thu_tu: quầng, chữ tiêu đề, thẻ
- Không gian: Lớp phẳng trên cảnh; không có người.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/052-neon-price-grid/`

Luật chung: `../QUY-TAC-CHU.md`.
