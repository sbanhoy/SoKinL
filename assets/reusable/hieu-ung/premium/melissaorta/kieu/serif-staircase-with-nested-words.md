# serif-staircase-with-nested-words

Cách khoá khối: 1-2 từ to, các từ tí hon cắm vào khe chữ (sau chấm i, trước H, dưới góc trái).

**Họ:** Khoá hai, ba dòng · **Điểm:** 5/5 · **Đã dựng nhại:** rồi, đo từng khung (gốc 042)

## Tiếng

**C Hơi thở (Breath Whoosh)** · kêu: từ to hiện · vì sao: ba dáng serif so le. Mốc máy: `C@hien+2:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đo từng khung 30/12/2026, gốc 042; anh Long duyệt 30/12)

Câu mẫu: `sẽ phải|*Mua nhà*|với|*Giá cao*|_hơn_`. Số theo khung 30 hình/giây, px theo khung 1080 ngang ở cỡ gốc.

- **Chữ:** từ to Newsreader 500, giãn -0,07, cỡ 120,5 và 125,7. Từ nhỏ trên Hanken Grotesk 600 cỡ 35,7; từ nhỏ cắm mép trái là Khối Hẹp nghiêng 540 cỡ 47,5; từ viết tay Pinyon Script cỡ 65. Font nào cũng OFL, đủ dấu Việt.
- **Màu:** từ to đảo màu nền, tô `#fbfbfb` rồi `#f9fabe`, độ đục 0,96. Từ nhỏ trắng có bóng; nền sáng thì mã tự đổi từ nhỏ sang mực đen, bỏ bóng.
- **Vào:** một phát, không chờ lời. Mọi từ trượt chung một đường từ phải (59 42 31 24 18 14 10 7 5 3 2 1 px), giờ vào 0 2 4 9 13 19. Từ viết tay không trượt, chớp hai lần.
- **Ra:** lùi sang trái chung một đường, từ trước đi trước, cả khối cắt cứng ở khung 13.
- **Nền:** nền xám vừa thì chữ đảo màu chìm, kit tự bỏ kiểu này.
- **Khác gốc:** «You'll be» và «Price» dùng font gần nhất tìm được, chữ P khác dáng.
- **Chưa làm:** mốc 043, 097, 108 (cùng tên bộ) chưa đo, chưa dựng.
- **Mã:** `nhom/khoi-tram.tsx` mục 4.

## Khi nào dùng

Câu 3-7 từ có 1-2 từ khoá và nhiều từ nối.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền rối mà chữ không có bóng.

## Việt hoá

- Từ nhỏ có dấu nặng nằm trên từ to thì nới khe («bạn» trên «Mua» đọc ra «Mủa»).
- Từ to mở đầu bằng T, V, Y, P, F mà nguyên âm liền sau có dấu huyền («Tầng», «Về») thì giãn 0,03, kẻo dấu dính vào chữ hoa.
- Từ viết tay luôn nằm dưới chân dòng to cuối, không lọt lên giữa hai dòng to.
- Từ to dài («Mặt tiền đường») vẫn đọc được nhưng cả khối co nhỏ; nên một, hai tiếng.

## Số đo từng mốc

**042-serif-staircase-micro-words** · «You'll be / Buying / At a / Higher / Price» · video `7689535909376625951` giây 24.1 đến 26 · độ tin cao
- Chữ: «You'll be» grotesk, chưa rõ, giống Helvetica 600, cao chữ hoa ~24 px, rộng 106 px, #FFFFFF; «Buying» serif đứng, g hai tầng, chưa rõ, giống Times/Source Serif 400-500, cao chữ hoa 85 px, rộng 330 px, đảo nền với chữ trắng: #16161A trên tường, #E6ECED trên…; «At a» grotesk nghiêng, giống Helvetica Oblique 600, cao chữ hoa ~32 px, rộng 77 px, #FFFFFF; «Higher» như Buying 400-500, cao chữ hoa 88 px, rộng ~320 px, đảo nền với chữ vàng chanh nhạt #F0F3BE: #201828 trên…; «Price» viết tay, P có vòng, chưa rõ, giống Pinyon Script/Petit… 400, P cao ~45 px, rộng 132 px, #FFFFFF
- Khoá: Chân Buying y 165, chân Higher y 260: cách 95 px = 1,08 lần cao chữ hoa, tức line-height ~0,72. Đuôi y, g của Buying đâm vào đỉnh H, i, h của Higher ~25 px. Higher thụt phải 20 px (x 129 so với 107). You'll be nằm trong khe giữa chấm i và đỉnh g (y 73-97), chấm i đứng ngay trước chữ Y như dấu đầu dòng. At a cắm vào mép trái chữ H, ngang đỉnh H. Price chui dưới h-e, đè lên đuôi g, lệch phải.
- Chất liệu: KHÔNG phải gradient: hai từ serif là DIFFERENCE. Buying tô trắng, Higher tô ~#F0F3BE (đo tổng nền+chữ trên tóc 240,242,186). Vân tóc, da, khuy áo thấy trong chữ. Từ nhỏ trắng thường, bóng mềm ~1,2 nhoè 4.
- Vào: don_vi: từ · huong: từ phải sang trái · quang_px: Buying ~54 px, Higher ~60 px, At a ~25 px · nhoe: ngang nhẹ ở ô đầu ~8 px · mo_tu: 0,3 · co_tu: 1 · xoay_tu: 0 · dai_ms: 300 dịch, 400-500 để đặc · so_khung_30: 10-15 · giat: chậm dần. Buying mép trái (px gốc so với đích): 54, 37, 25, 20, 17, 12, 5, 3, 0 · le_ms: You'll +67, be +133, Buying +200, At a +367, Higher +500, Price +700, theo lời · khac: khoảng cách You'll...be khép lại dần. Price không trượt, nháy: bật +700, tắt +733, bật +767, tắt +800, giữ từ +833
- Giữ: Đứng yên trên khung; người dịch bên dưới nên màu trong chữ chảy liên tục.
- Ra: cach: dòng trên trượt trái và mờ rồi cắt cảnh · huong: trái · quang_px: ~24 px tính tới lúc cắt · dai_ms: khoảng 230 trước cắt · thu_tu: You'll be và Buying đi trước (mật độ còn ~0,45), các từ khác còn đủ khi cắt cứng ở -467
- Không gian: Trước ngực, đè lên người. Mặt phẳng.

**043-gradient-two-depth-layers** · «Whether Your / Buying / Or Investing» · video `7689535909376625951` giây 33.2 đến 35 · độ tin cao
- Chữ: «Whether Your» grotesk, chưa rõ, giống Helvetica 600, cao chữ hoa ~38 px, rộng 278 px, #FFFFFF; «Buying» grotesk nghiêng ~12 độ, g một tầng, giống Helvetica/Neue… 600, cao chữ hoa 218 px, cao chữ x 161 px, rộng 830 px, đảo nền với chữ #CFFCF6: #1C4848 trên tường xám, #ABC5BF…; «Or» cùng họ, nghiêng 500, cao chữ hoa ~50 px, rộng ~75 px, #FFFFFF; «Investing» như Buying 600, cao chữ hoa 119 px, rộng 577 px, đảo nền với chữ #FBFEB8: #D7E49A trên tóc, #404B0F trên…
- Khoá: Whether Your nằm trong khe giữa chấm i và đỉnh g, chân nó ngang đúng đỉnh chữ x của n, g (hở 5 px), mép phải trùng mép phải g. Buying và Investing cách nhau 265 px giữa hai chân, chừa mặt người ở giữa. Investing thụt phải 140 px so với B. Or đứng ngay trước I, dùng chung chân, hở ~8 px.
- Chất liệu: KHÔNG phải gradient. Hai từ to là DIFFERENCE với màu tô nhạt, đã kiểm: tổng nền+chữ của Buying ~ (202-211, 248-259, 241-251), Investing ~ (249-258, 250-262, 183-198) trên 6 bậc sáng nền. Số nhà 207 mờ hiện âm bản trong chữ B. Chữ trắng có bóng 2,4 nhoè 6 đậm 35%.
- Vào: don_vi: từ · huong: từ to: không dịch, nháy; từ nhỏ: trượt từ phải · quang_px: Whether Your ~21 px, Or ~60 px · mo_tu: từ to 0 hoặc 1; từ nhỏ 0 lên 1 · co_tu: 1 · xoay_tu: 0 · dai_ms: nháy 200 (Buying), 133 (Investing); trượt 300-500 · so_khung_30: 4-6 · giat: Buying: bật +233, tắt +267, bật +300, tắt +333, bật +367, tắt +400, giữ từ +433. Investing: bật +500, tắt +533, bật +567, tắt +600, giữ từ +633 · le_ms: 267 giữa hai từ to · khac: Whether Your đã hiện sẵn ~0,7 ở ô đầu (cắt hơi trễ)
- Giữ: Chữ đứng yên; máy lia phải, cột đen trôi nên mảng sáng chạy trong chữ, trông như gradient chuyển động.
- Ra: cach: nháy tắt; từ nhỏ mờ · quang_px: 0 · dai_ms: 133-267 · thu_tu: Investing tắt trước (-767 tắt, -733 bật, -700 tắt, -667 bật, mất ở -633); Buying tắt -633, bật -600, tắt -567, bật -533, mất -500; Whether Your mờ 5…
- Không gian: Hai lớp sâu: Buying SAU đầu (che y và nửa u, i, ~25%), Or Investing TRƯỚC ngực. Mặt phẳng.

**097-serif-gradient-behind-head** · «Buyers / everyday» · video `7636017743141145887` giây 4.5 đến 6.4 · độ tin cao
- Chữ: «Buyers» serif nghiêng nét vừa, u có móc vào kiểu bút, chưa rõ,… 500, cao chữ hoa 180 px, cao chữ x 124 px, rộng 735 px, đảo nền với chữ #9AAFF8: #556CBA trên tủ lạnh tối, #0B1A68…; «everyday» grotesk, chưa rõ, giống Helvetica/Instrument Sans 600, cao chữ x ~34 px, rộng 251 px, #FCFDF8
- Khoá: everyday khoá dưới góc trái: đỉnh thân d chạm chân Buyers (hở ~3 px), đỉnh chữ x cách chân Buyers 13 px, mép trái thụt vào 5-14 px. Rộng 0,34 lần từ to, dừng trước đuôi y.
- Chất liệu: KHÔNG phải gradient trái sang phải: là DIFFERENCE với màu tô xanh nhạt #9AAFF8, đo tổng nền+chữ (150-157, 172-176, 244-251) hằng số ở 6 bậc nền. Bên trái sáng vì nền là tủ lạnh tối, bên phải navy vì tường sáng. everyday trắng thường, bóng ~1,2 nhoè 4.
- Vào: don_vi: từ · huong: Buyers từ dưới lên; everyday từ phải sang trái · quang_px: Buyers ~195 px; everyday ~51 px · nhoe: gần như không · mo_tu: Buyers ~0,3, everyday ~0,4 · co_tu: 1 · xoay_tu: 0 · dai_ms: Buyers 700-800; everyday 270 · so_khung_30: 21-24; 8 · giat: hàm mũ, mỗi khung còn ~0,86. Buyers còn cách đích (px gốc) từ +367: 195, -, 113, 93, 78, 62, 53, 42, 36, 31, 24, 18, 13, 11, rồi ~0 ở +1167 · le_ms: 433 giữa hai từ · khac: khung +400 bị tắt hẳn (nháy 1 khung). Mật độ đạt 1 ở ~+930, chậm hơn vị trí
- Giữ: Đứng yên hẳn sau +1170; máy đẩy rất nhẹ.
- Ra: cach: mờ tại chỗ · quang_px: 0 · dai_ms: 133 (4 khung: 0,75 / 0,5 / 0,25 / 0) · thu_tu: cả hai cùng lúc
- Không gian: Sau đầu, trước bếp mờ. Đầu che nửa dưới y và e, ~20% từ. Mặt phẳng.

**108-serif-shimmer-sandwich** · «is on / RADAR / everyone's» · video `7581490307640937759` giây 2.6 đến 4.4 · độ tin cao
- Chữ: «is on» grotesk nghiêng, giống Helvetica Oblique 500, cao chữ x ~35 px, rộng 112 px, #FFFFFF; «RADAR» serif nghiêng hoa, chưa rõ, giống Noto Serif/Source Serif… 500, cao chữ hoa 111 px, rộng 533 px, đảo nền với chữ #96FF9B: #113E2D trên áo xanh, #96FF9A trên…; «everyone's» như is on 500, cao chữ x ~35 px, rộng 273 px, #FFFFFF
- Khoá: Kẹp bánh: chân is on y 123, đỉnh RADAR y 130 (hở 7 px); chân RADAR y 241, đỉnh chữ x everyone's y ~247 (hở ~6 px). Hai dòng nhỏ canh giữa quanh x 355, dòng dưới rộng 0,51 từ to, dòng trên 0,21. Không chồng.
- Chất liệu: KHÔNG có dải sáng quét: phần lục sáng là chỗ chữ đè lên tóc đen, chạy vì người đi. DIFFERENCE với màu tô ~#96FF9B (tóc 2,3,6 thành 150,255,154; áo 179,198,204 thành 17,62,45). Micro cài áo hoá đốm lục trong chữ. Từ nhỏ trắng, bóng ~2,3 nhoè 4 đậm 45%.
- Vào: don_vi: RADAR cả từ; dòng nhỏ từng từ · huong: RADAR phóng tại chỗ; dòng nhỏ từ phải · quang_px: dòng nhỏ ~54 px · nhoe: không thấy · mo_tu: RADAR 1 ngay; dòng nhỏ 0,3 · co_tu: RADAR 0,58 lên 1,0 · xoay_tu: 0 · dai_ms: RADAR ~400 (67 ms đầu gần đứng); dòng nhỏ ~270 · so_khung_30: 12; 8 · giat: S lệch: rộng RADAR theo khung từ +133 (px gốc): 307, 320, 337, 366, 405, 454, 478, 491, 504, 508, 515, 520, 523, tới 533 ở +800 · le_ms: is +200, on +267, everyone's +300 · khac: RADAR cắt thẳng vào chỗ từ 'Why?' của cụm trước, không khoảng trống
- Giữ: Đứng yên trên khung; người bước tới nên màu trong chữ đổi liên tục.
- Ra: cach: RADAR cắt cứng; dòng nhỏ trượt trái, mờ, nhoè ngang · huong: trái · quang_px: ~50 px · dai_ms: RADAR 33 (mất ở -433); dòng nhỏ ~300 (-600 đến -300) · nhoe: ngang ~8 px · thu_tu: dòng nhỏ bắt đầu trôi trước, RADAR mất trước, ký tự đầu của dòng nhỏ mờ trước ký tự cuối
- Không gian: Trước bụng, đè lên người, không mặt nạ.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/042-serif-staircase-micro-words/`, `work/2026-12-24-chu-melissaorta/day/043-gradient-two-depth-layers/`, `work/2026-12-24-chu-melissaorta/day/097-serif-gradient-behind-head/`, `work/2026-12-24-chu-melissaorta/day/108-serif-shimmer-sandwich/`

Luật chung: `../QUY-TAC-CHU.md`.
