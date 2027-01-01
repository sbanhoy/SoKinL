# serif-script-speech-lockup

Didone trắng đậm và một từ viết tay vàng luồn qua, từng từ trồi lên từ vệt nhoè dọc trong lúc nền tối đi rồi sáng lại.

**Họ:** Khoá hai, ba dòng · **Điểm:** 5/5 · **Đã dựng nhại:** rồi, đo từng khung 01/01/2027, anh Long duyệt 01/01

## Tiếng

**C Hơi thở + N Nét bút, giấy (Breath Whoosh + Paper Flip)** · kêu: hơi thở dòng đầu; nét bút khi chữ tay vàng luồn vào · vì sao: chữ tay viết qua serif. Mốc máy: `C@mo+3:1 N@bd+5:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Số đo đã dựng (mã: `serif-tay.ts`, bảng chuyển động `serif-tay.json`)

- Câu mẫu đã duyệt: «Đã _Tìm ra_ nhà|cho em|*Quang*». Chữ tay vàng đứng trong hàng đầu, hoặc riêng một dòng «Hôm nay|_Giao xe_|cho|*ba mẹ*».
- Font: Playfair Display 680 / 715 / 430 / 700 và Allura (chữ tay). Cỡ: hàng đầu 135,8; chữ tay 167,2; hàng giữa 97,2, từ cuối nét mảnh 86,9; dòng cuối 118,3.
- Bậc thang: từ sau chữ tay hạ 34 px; bước chân chữ tay 66,9, hàng giữa 61,3, dòng cuối 54,9. Câu ba hàng (dòng cuối đứng ngay dưới chữ tay) hạ thêm khoảng 15 px để chữ tay không che đầu chữ; phần này thêm sau khi duyệt, bản gốc không có.
- Chuyển động: mỗi từ trồi từ dưới lên theo bảng đo 60 hình/giây, đuôi dài, nhoè dọc theo tốc độ; cả khối mờ tại chỗ trong 21 khung 60. Đã khai vào `mot-phat.json`.
- Bóng nhạt dần từ trên xuống, nằm dưới mọi chữ, chỉ đậm lên khi chữ gần yên (`bongLuc`).
- Bản chữ Anh lúc yên lệch gốc không quá 0,5 px ngang, 1 px dọc; lúc chạy khoảng 1 px, vài khung đầu chữ gần trong suốt nên số đo chưa chắc.

## Công thức cũ (mốc 001, chỉ để tham khảo)

Toạ độ trong khung 1080x1920, t tính từ 0,70 s. Playfair Display trắng: It's 137px/700 trái 378 chân 576; day 136px/700 trái 555 chân 612; for 103px/700 trái 347 chân 700; my 88px/400 trái 479 chân 700; Buyers 119px/700 trái 306 chân 758; giãn -0,043..-0,055 em. Closing: Allura 155px, trái 290, chân 643, chuyển sắc ngang #FBEE9A -> #EBC566 45% -> #DDAA4C, z trên khối serif. Mỗi từ (k = số khung 30fps từ giờ vào): y = Q*R^k; It's t20 Q248 R.885 mờ 11 khung; Closing t20 Q215 R.88 mờ 10; day t375 Q185 R.865 mờ 4; for t560 Q165 R.86 mờ 4; my t690 Q140 R.83 mờ 4; Buyers t765 Q200 R.82 mờ 3; opacity=(k+0,3)/số khung mờ; nhoè dọc stdDev = min(20, 0,5*vận tốc px/khung). Bóng 6 6 blur 7 đen 0,42 (Closing 0,15). Lớp phủ #203226 giữa nền và chữ, độ đục trên/dưới theo ms: 100 .165/.01; 200 .33/.07; 300 .475/.17; 433 .645/.31; 633 .825/.48; 833 .93/.55; 1000 .79/.465; 1167 .665/.34; 1400 .335/.08. Móc khoá: vòng tâm (720,690) r69 nét 7, vào từ phải trong 140 ms, lố trái 50 px rồi x=-52*cos(2pi(t-210)/720)*exp(-(t-210)/300); chìa quay quanh điểm (740,752): góc=45*exp(-3,4u)*cos(2pi(u-0,14)/0,5)-7 độ, u=(t-60)/1000 giây. Người cắt lớp đặt trên cùng.

Còn lệch: Khối chữ lúc đứng lệch 0-4 px. Lệch thấy được: (1) chìa khoá vẽ SVG thô, hai chìa chập vào nhau và to hơn, bản gốc hai chìa tách rõ; ở +100 bản gốc móc khoá đã vào xa và đậm hơn; (2) It's ở +300 bản gốc đậm và nét hơn chút; (3) for ở +633 bản gốc đã rõ hơn khoảng 1 khung; (4) nền dùng khung sạch +0 nên nhà không trôi theo máy, còn bóng ma bàn tay (lỗi nền, không phải chữ). Lối ra (mờ dần) không dựng.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/001-serif-script-gold-lockup.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Phủ #1F3B2C opacity 0 lên 0.8 trong 750 ms, về 0 trong 950 ms, dưới người. Didone 700 trắng cao hoa 98 px (dòng phụ 0.72-0.84), dòng cuối chồng dòng trên 18 px, bậc lệch 35 px. Viết tay chuyển sắc #FBEE9A sang #DDAA4C cao C 107 px, rộng 385, z trên cùng, đè chân dòng 1. Mỗi từ translateY 200 về 0 expo-out 600 ms, opacity 170 ms, nhoè dọc 60-90 px hết sau 200 ms, lệch 70-330 ms theo lời. Bóng 6/6/12 đen 0.45. Ra mờ cả khối 270 ms không dịch.

## Khi nào dùng

Câu mừng, cột mốc, 4-6 từ, cần sang và có vật thể kèm (chìa khoá).

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền rối mà chữ không có bóng.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Từ có dấu mũ hoặc hỏi ở dòng dưới cần nới 0.25 cao chữ hoa. Font viết tay phải có ư ơ và dấu chồng.

## Số đo từng mốc

**001-serif-script-gold-lockup** · «It's / Closing / day / for my / Buyers» · video `7719893004374379807` giây 0.7 đến 2.6 · độ tin cao
- Chữ: «It's» chưa rõ, giống Noto Serif Display hoặc DM Serif Display… 700, 98 (cao chữ hoa), #FFFFFF; «Closing» chưa rõ, bút sắt mảnh nghiêng, C mở có móc, giống Allura /… 400, 107 (cao chữ C), rộng cả từ 385, chuyển sắc trái sang phải #FBEE9A -> #DDAA4C; «day» cùng họ với It's 700, 72 (cao chữ x), 105 (cao nét d), #FFFFFF; «for» cùng họ, đậm 700, 56 (cao chữ x), #FFFFFF; «my» cùng họ, nét thường 400, 50 (cao chữ x), #FFFFFF; «Buyers» cùng họ, đậm 700, 83 (cao chữ hoa), 58 (cao chữ x), rộng 350, #FFFFFF
- Khoá: Chân chữ trong khung gốc: It's y 577, day y 612 (thấp hơn It's 35 px, nằm bên phải), for my y 700, Buyers y 765. Đỉnh chữ hoa Buyers cao hơn chân dòng for my khoảng 18 px nên hai dòng dính nhau, dòng dưới đè dòng trên. Closing vàng đè lên chân It's và chân day, chân chữ y khoảng 760-795 trong hộp ảnh = y 655-660 gốc, đuôi g thò xuống tới y 718 chui giữa my và vòng khoá. Mép trái: Closing x 295, Buyers x 308, for x…
- Chất liệu: Chữ đặc, không thấy nền. Bóng đen mềm lệch phải xuống khoảng 6,6 nhoè 12, đậm khoảng 0.45, rõ nhất quanh It's và day. Closing chỉ chuyển sắc phẳng, không khối 3D. Móc khoá: vòng trắng đường kính 145 px nét 7, hai chìa vàng #F5C10E có khối.
- Vào: don_vi: từ (It's và Closing vào cùng lúc) · huong: từ dưới lên · quang_px: It's khoảng 200, day khoảng 180, Buyers khoảng 200 · nhoe: trục dọc, khoảng 60-90 px ở khung đầu, hết sau 5-7 khung · mo_tu: 0 lên 1 trong khoảng 5 khung (It's chậm hơn, khoảng 8 khung) · co_tu: 1 (không đo được thay đổi cỡ) · xoay_tu: 0 · dai_ms: 500-700 kể cả đuôi trôi chậm · so_khung_30: 15-21 · giat: nhanh rồi chậm dần rất dài, không nảy. Buyers chân chữ từng khung (px gốc còn thiếu so với đích): 200, 153, 119, 85, 73, 62, 41, 34 ... 14 ở khung 11 · le_ms: theo lời: It's 33, day 367, for 567, my 700, Buyers 767 (hở 70 đến 330) · khac:…
- Giữ: Đứng yên sau khi về chỗ, chỉ còn đuôi trôi dưới 10 px. Bám khung hình, không bám cảnh.
- Ra: cach: mờ dần cả khối · quang_px: 0 · dai_ms: 270 (từ -533 tới -267) · nhoe: không trên chữ; chìa khoá văng xuống phải có nhoè · thu_tu: cùng lúc
- Không gian: Chữ sau người, trước nền. Buyers lúc bay lên bị đầu người che phần giữa; về chỗ thì đáy chữ nằm ngay trên đỉnh đầu, không che.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/001-serif-script-gold-lockup/`

Luật chung: `../QUY-TAC-CHU.md`.
