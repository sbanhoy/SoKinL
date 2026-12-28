# glow-rays-keyword

Dòng nhỏ đi trước, từ chốt to phát quầng và chùm tia rọi xuống.

**Họ:** Khoá hai, ba dòng · **Điểm:** 4/5 · **Đã dựng nhại:** mốc 081 khớp 84/100

## Tiếng

**J Lấp lánh (Shimmer)** · kêu: từ chốt phát quầng · vì sao: quầng và tia sáng. Mốc máy: `J@cham:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức đã thử (mốc 081)

Khung 1080x1920, t từ 0 s. Dòng 1 Helvetica Neue 400 107px giãn -0,06em trắng, chân 1107: I've trái 374 vào 133 ms, lost trái 552 vào 200 ms; y còn lại -45, -5, 0 px ở khung 0,1,2; khung 0 = 7 bản cộng dồn trải thêm 65 px lên trên, opacity 0,5; khung 1 0,97. Bóng 3 4 blur 6 đen 0,28. Dòng 2 'listings' 700 152px viền 2,5px giãn -13px, trái 344 chân 1210: x = -95*0,6^k kể từ 283 ms, nhoè ngang 34 px ở khung đầu, 7 px ở hai khung sau, opacity 0,75+0,2k; từ 400 ms trôi trái 50 px/giây. Quầng: bản sao blur 11px, sáng x1,4, screen, 0,19 -> 0,52 -> 0,75. Tia: canvas float16, cộng dồn ('lighter') 420 bản ảnh chữ không viền phóng từ tâm (532,740), hệ số s=1+1,6*i/420, alpha mỗi bản = (0,033*(1-i/420)^1,5 + 0,05*exp(-(i/420)/0,035))*130/420, đặt screen; độ đục cả lớp: 0 trước 367 ms, 0,12 ở 367, 0,75 ở 433, 1 từ 500 đến 600, hạ còn 0,55 ở 770, giữ. Ra: dòng 1 mờ 840->900 ms; cả khối mất quanh 900 ms (đọc từ khung gốc, chưa dựng cho dòng 2).

Còn lệch: (1) Tia: đúng hướng, đúng số vạch và khe tối, nhưng nhại sáng hơn ở cột 500 và 867 và lan rộng hơn trên tường trái; gốc có vệt loé mạnh sát chân n-g mà nhại chưa đủ. (2) listings ở 300 ms: gốc là vài bản ma tách rời còn đọc được, nhại nhoè thành mảng đặc hơn; các chữ l-i-s-t-i dính hơn gốc chút. (3) I've lệch phải khoảng 3-5 px, dấu nháy của gốc sát chữ v hơn. (4) Nền: không có khung sạch cùng lúc; dùng khung 100 ms (cho 200, 233), khung 267 ms xoá chữ bằng khuếch tán (cho 267 đến 500), khung…
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/081-two-line-lockup-light-rays.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

081: sans 400 cỡ 107 trên 800 cỡ 152 giãn -0.08 em, chân cách 105 px, đè 5 px. 087: Montserrat 700 cỡ 67 đặt trên đầu, 600 cỡ 64 cách 171 px, 800 cỡ 110 cách khoảng 81 px. Từ chốt vào ngang 60 px (5 khung) hoặc từ dưới 330 px lò xo vọt 16 px. Tia bật khoảng 3-7 khung sau, lên trong 3-4 khung, dài 330-550 px, xoè 20-25 độ, hoà screen 0.4-0.45, rồi dịu một nửa. 081 còn trôi trái 55 px/giây.

## Khi nào dùng

Từ khoá quan trọng nhất video, nền áo tối; tối đa một lần mỗi đoạn.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền rối mà chữ không có bóng.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Khoảng chân 0.82-0.90 em; giãn chữ -0.05 thay -0.08 để ư ơ không dính.

## Số đo từng mốc

**081-two-line-lockup-light-rays** · «I've lost / listings» · video `7683888674718731551` giây 0 đến 1.2 · độ tin cao
- Chữ: «I've lost» chưa rõ, giống Helvetica/Neue Haas (t cắt vát đầu, s và e… 400, cao chữ hoa 77 px (cỡ chữ khoảng 107 px); khoảng trống giữa…, #FFFFFF; «listings» như trên 800, cao thân l 110 px (cỡ chữ khoảng 152 px), rộng 415 px, #FFFFFF
- Khoá: Khoảng chân 105 px = 0.69 lần cỡ dòng to. Đỉnh l đè lên chân dòng 1 khoảng 5 px. Mép trái 110 và 75 lúc đầu (thò trái 35 px, phải 53 px); về cuối dòng 2 trôi trái nên thò trái 53, phải 35 px.
- Chất liệu: 'listings' có quầng sáng trắng sát chữ khoảng 12-20 px, mạnh nhất ở mép dưới; từ chân chữ xoè tia sáng trắng xuống dài khoảng 500-550 px, xoè như quạt khoảng 20-25 độ mỗi bên, độ sáng khoảng 0.45 ở gốc và tắt dần, hoà kiểu Screen/Add, có vạch tối đúng theo khe chữ. Dòng 1 chỉ có bóng rất nhẹ, không quầng
- Vào: don_vi: dòng 1 theo từ, dòng 2 cả từ · huong: dòng 1 rơi từ trên xuống; 'listings' trượt từ trái sang · quang_px: dòng 1 ít nhất 70 px (khung đầu bị hộp cắt); dòng 2 khoảng 60 px kể từ khung thấy rõ · nhoe: dòng 1 trục dọc khoảng 60 px khung đầu (thấy bóng ma nhiều nấc); dòng 2 trục ngang khoảng 40 px · mo_tu: dòng 1 0.35, 0.95, 1; dòng 2 0.05, 0.8, 1 · co_tu: 1.0 · xoay_tu: 0 · dai_ms: dòng 1 khoảng 100; dòng 2 khoảng 130-170 · so_khung_30: 3-4 và 4-5 · giat: dòng 1: 'lost' còn cách đích 50, 3, 0 px (rất gắt); dòng 2: còn 58, 32, 20, 7, 0 px · le_ms: I've +167, lost +233, listings +300 · khac: Tia sáng tắt ở…
- Giữ: Dòng 1 đứng yên; 'listings' cùng tia trôi trái khoảng 18 px trong 0.32 s (khoảng 55 px/giây)
- Ra: cach: mờ tắt tại chỗ · quang_px: 0 · dai_ms: 67-100 · thu_tu: dòng 1 còn 0.5 ở +900, cả khối còn 0.05 ở +933, 'because' hiện thẳng ở +967
- Không gian: Phẳng, trước ngực, chân chữ gốc y 1107 và 1212; tia chiếu lên áo, tay, đùi nhưng cũng nằm trước mọi vật

**087-vertical-blur-rise-into-lockup** · «Everywhere / in my new / Listings» · video `7677579629233769758` giây 4.5 đến 6.5 · độ tin cao
- Chữ: «Everywhere» Montserrat (E ngắn rộng, y đuôi thẳng, w nhọn, e cắt ngang) 700, cao chữ hoa 47 px (cỡ khoảng 67 px), rộng 366 px, #FFFFFF; «in my new» Montserrat 600, cao chữ x 34 px, đỉnh chấm i 47 px (cỡ khoảng 64 px), rộng…, #FFFFFF; «Listings» chưa rõ, giống Montserrat/Poppins đậm (g một bụng, o và g… 800, cao chữ hoa 77 px (cỡ khoảng 110 px), rộng 358 px, #FFFFFF
- Khoá: Dòng 1 tách riêng trên đầu người, cách dòng 2 là 171 px để chừa mặt. Dòng 2 đến dòng 3: 71 px lúc vọt cao, 87 px lúc rơi lại, khoảng 81 px lúc yên (0.65-0.79 lần). Đỉnh L và chấm i của Listings đè lên chân 'in my' 6-14 px, cắt mất đuôi y của my.
- Chất liệu: Bóng cứng sát chữ: lệch (5,5) px, nhoè khoảng 2-3 px, màu xám đen #333 đậm khoảng 0.75, nhìn như dày 3D nhẹ. Listings có thêm chùm tia trắng Screen toả xuống khoảng 330 px, sáng quần đen thành xám.
- Vào: don_vi: dòng 2 từng từ, dòng 3 cả từ · huong: dòng 2 từ trái sang; dòng 3 từ dưới lên · quang_px: dòng 2 khoảng 20-30 px; dòng 3 ít nhất 324 px · nhoe: dòng 2 trục ngang khoảng 15 px; dòng 3 trục dọc khoảng 130 px khung đầu, 100, 40, 12, 0 · mo_tu: dòng 2 0.2, 0.5, 0.8, 1; dòng 3 0.15, 0.4, 0.85, 1 · co_tu: 1.0 · xoay_tu: 0 · dai_ms: dòng 2 khoảng 130 mỗi từ; dòng 3 khoảng 170 tới nơi, 500 nữa để yên · so_khung_30: 4-5 · giat: dòng 3 nảy nhẹ kiểu lò xo: còn 324, 148, 61, 16, -2, -12, -16 (vọt quá 16 px ở +650), rồi hạ xuống quá khoảng 6-10 px quanh +1000, rồi yên · le_ms: in +233, my +300, new +367, Listings…
- Giữ: Đứng yên theo khung (máy tĩnh), chỉ dòng 3 nhún
- Ra: cach: trượt ngang kèm mờ, từng dòng theo thứ tự đọc · huong: sang phải · quang_px: khoảng 40-45 px · dai_ms: khoảng 100-130 mỗi dòng · nhoe: trục ngang khoảng 20 px · thu_tu: Everywhere -867 đến -767, in my new -700 đến -533, Listings giữ đến cắt cảnh ở -500
- Không gian: Trước người toàn bộ; dòng 1 nằm ngay trên đỉnh đầu, dòng 2-3 ngang ngực và hông

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/081-two-line-lockup-light-rays/`, `work/2026-12-24-chu-melissaorta/day/087-vertical-blur-rise-into-lockup/`

Luật chung: `../QUY-TAC-CHU.md`.
