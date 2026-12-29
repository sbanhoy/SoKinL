# column-glow-price-grid

Lưới 3x3 ảnh nhà tách ra từ hàng giữa, mỗi cột một màu quầng, tên và giá ở đầu cột.

**Họ:** Phụ kiện và thẻ · **Điểm:** 4/5 · **Đã dựng nhại:** v3 29/12/2026, anh Long duyệt

## Tiếng

**A Gió sáng, bật gấp + J Lấp lánh (Bright Whoosh + Shimmer)** · kêu: gió sáng ngay trước ba cột; lấp lánh khi cột chính sáng · vì sao: bảng giá ba cột. Mốc máy: `A@bd-2:1 J@bd+22:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Số đo từng khung (29/12/2026, thay phần đọc mắt khi hai bên lệch nhau)

Mã: `ma/nhom/the-ket-a.tsx`, component `LuoiGia`. Khung rộng 1080; số khung tính ở 60 hình/giây, khung 0 là lúc hàng giữa bắt đầu hiện. Bảng đầy đủ nằm trong mã.

- **Font:** gốc là font thương mại, chưa nhận ra tên (đã so với 1018 font mở). Dùng `LexendGiaVN-600`: thân chữ Lexend Exa nâng cao, nét đứng hạ bằng chữ hoa, đuôi ngắn; chữ số Manrope (số 3 đỉnh phẳng, số 0 hẹp cạnh thẳng). Cách ghép: `assets/reusable/fonts/lexend-gia/lam.py`.
- **Cỡ:** nhãn 55,5 (cao hoa 39 px), hai dòng cách chân 49,6 px; phụ đề 94,3 (cao hoa 66 px), chân dòng cách 69,5 px, chữ chạm chữ.
- **Lưới:** thẻ 280x263 bo 21, cột cách 305,5, hàng cách 347, tâm (541; 959,5).
- **Hàng giữa vào:** khung 0 tới 21, trồi 120 px, cỡ 0,88 lên 1, rõ dần tới 0,6 rồi rõ hẳn trong 3 khung.
- **Tách hàng:** từ khung 42. Hàng trên và dưới chui ra từ sau hàng giữa, nhanh nhất 28 px mỗi khung ở khung 53, còn 28 px ở khung 74, đứng yên ở khung 102. Ba cột cùng nhịp. Nhoè dọc theo tốc độ.
- **Nhãn:** hiện từ khung 20 ở cỡ 0,55, phóng lên 1 quanh một điểm cố định dưới đỉnh lưới 137 px, cùng nhịp tách hàng.
- **Quầng:** bóng màu đậm phủ thường quanh từng thẻ (#00E1DC, #FACD14, #FF6E14, đậm 0,52, loang 100 px), không phải nhân màu và không có lớp lót trắng. Hiện từ khung 10 tới 38.
- **Phụ đề (`phuDe`):** từng dòng trồi 205 px (câu đầu, 23 khung) hoặc 175 px (câu sau, 31 khung), nhoè dọc; cắt thẳng khi hết câu. `*từ*` ra chữ đen. Gốc có năm câu: «to / choose / from» (khung -29 tới 18, vào TRƯỚC lưới, còn đứng khi hàng giữa hiện), «with / several / options» (17 tới 70), «under / $300,000» (70 tới 142), «These / deals» (142 tới 186), «deserve / your / attention» (186 tới 260, sau khi lưới tắt). `nhip`: câu đầu «gon» (dòng trồi 145, 131, 124 px trong 21, 17, 14 khung), câu cuối «keo» (170, 136, 172 px trong 24 tới 30 khung), «under» là «cham», còn lại «vua». Dòng dưới tự nhích ngang tối đa 50 px cho dấu lọt khe, nên «dưới / 3 tỷ» khít 69,5 px như gốc.
- **Ra:** ảnh mờ 20 khung kể từ `kt`; nhãn nhạt từ 32 khung trước đó, quầng từ 18 khung trước đó.

## Khi nào dùng

So 3 mẫu, 3 gói, 3 mức giá.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): phụ kiện không mang thông tin.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Dòng tự hở ra vừa đủ ở chỗ có dấu (`cach67`); chữ không dấu chồng thì giữ khít như gốc. Dòng trên tránh g, y, p và dấu nặng; dòng dưới tránh dấu chồng (ẫ, ế, ề) nếu muốn khít hẳn.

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
