# difference-word-flicker-lockup

Trong khối chữ trắng có một từ khoá đảo màu nền, và sau khi vào thì chớp tắt 3 khung xen kẽ.

**Họ:** Khối chữ sau đầu · **Điểm:** 5/5 · **Đã dựng nhại:** mốc 127 khớp 84/100 (đo lại, anh Long duyệt 29/12/2026), mốc 036 khớp 89/100, mốc 050 khớp 85/100

## Tiếng

**B Gió sáng êm + G Tia điện nhỏ (Soft Whoosh + Electric Zap)** · kêu: gió lúc trồi; 3 tia điện đúng 3 nhịp chớp · vì sao: từ chốt chớp ba cái. Mốc máy: `B@mo+2:1 G@chop3:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Số đo từng khung (mốc 127, đo lại 29/12/2026, bản anh Long duyệt)

Gốc: «how / Big?», rồi người kia đáp «I don't / know» (kiểu `thin-over-bold-reply`). Khác với mục «Công thức đã thử» ở dưới thì lấy số ở đây.

- **Font:** «how» Poltawski Nowy nghiêng 400 cỡ 149,5, giãn -0,09em (gần nhất trong 449 kiểu nghiêng của Google, khớp 0,84, chưa phải đúng font gốc). «Big?» Poppins 700 cỡ 149,5, giãn -0,076em, bước 108 px. «I don't» Poppins 300 cỡ 104, «know» Poppins 700 cỡ 115, cùng giãn -0,102em, bước 68 px.
- **Vào:** trồi từ dưới, bảng `CHOP_Y` và `CHOP_RO` trong `dong.ts`; từ đảo màu vào sau 2 khung (60 hình/giây), đi xa hơn và rõ chậm hơn.
- **Chớp:** từ đảo màu tắt hẳn ở khung 10-11, 14-15, 18-19 kể từ lúc vào.
- **Ra:** cả khối nhích êm rồi vút lên trong 48 khung; cụm đáp đi sau, 27 khung, tắt gần cùng lúc (`raChop`).
- **Màu:** gốc đảo thuần, tường #c4cccb ra #3b3334; bản này sẫm hơn một chút (0,35 trong `damNenSang`). Nền xám dưới khoảng 150 thì từ đảo màu vẫn kém nổi, nên đổi kiểu khác; chỗ đè lên chữ trắng thì đen.
- **Trong video thật:** cả câu vào một phát, giữ nhịp gốc (`nhipGoc`); khai ở `chu/dung/mot-phat.json` (anh Long 01/01/2027).
- **Câu Việt đã duyệt:** «bao / *Lớn?*», «tôi đâu / *hay*». Dòng dưới của cụm đáp tránh dấu trên thì hai dòng mới khít.
- **Lệch còn lại:** lúc đứng yên lệch tối đa 6 px, đỉnh chữ «h» cao hơn 10 px.

## Công thức đã thử (mốc 127)

Khung 1080x1920, hộp gốc (600,180). how: serif nghiêng 420 cỡ 139, giãn -0,073em, trắng, x 68,5, chân 223, bóng 3 4 nhoè 5 đậm 0,2. Big?: Poppins 700 cỡ 148, giãn -0,071em, x 57,75, chân 332 (dưới how 109), trắng + mix-blend-mode difference, lớp trên, không bóng. Chớp nền từ +67 ms bằng brightness của cảnh: 1,40 (+133) 1,33 1,27 1,24 1,20 1,17 1,14 1,12 1,10 1,09 (+433) 1,05 (+500) 1,03 (+600). Vào từ dưới lên, k = số khung 30/giây: how dy = 130 x 0,64^k từ +133; Big? dy = 180 x 0,68^k từ +167, đục = 1 - 0,8 x 0,76^k; nhoè dọc sigma khoảng 0,2 lần quãng đi mỗi khung. Big? tắt hẳn ở +333, +400, +467. Ra từ +1000: dy = -5,65 x (1,73^(t/100ms) - 1), tới -262 px ở +1700; đục Big? = 1 - (t/760)^4,3, how = 1 - (t/760)^2,7; nhoè sigma 0,25 lần vận tốc (tới khoảng 7 px).

Còn lệch: Font how không có trong Google Fonts hay máy (đã dò hơn 50 font nghiêng, khớp tốt nhất khoảng 0,74): bản nhại đậm hơn, chữ w hẹp hơn. Dấu chấm dưới dấu hỏi của gốc vuông, của Poppins tròn: font gốc là họ gần Poppins. Khung +167 và +200: lớp trắng của gốc mịn hơn, vân tường của bản nhại lộ hơn. Vị trí how ở +133 đến +200 đọc bằng mắt vì trắng trên trắng. Nền sạch là khung +1767 dùng cho mọi cột nên tóc lệch vài px so với gốc; mặt nạ đầu vẽ tay.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/127-white-serif-over-black-heavy.png`

## Công thức đã thử (mốc 036)

Khung 1080x1920, hộp gốc (65,210). near: Helvetica Neue 300 cỡ 105, -0,07em, x 220, chân 235. Sunshine: Poppins 700 cỡ 103 + viền 1 px, -0,053em, x 159,5, chân 308, lớp trên cùng. Boulevard: Great Vibes cỡ 177 + viền 1,1 px, -0,036em, x 46,3, chân 394,5, trắng + difference, lớp dưới Sunshine. Bước chân 73 và 86,5. Bóng đen 0,3 nhoè 2,5, lệch 5 6 (Boulevard 6 8), khoét phần dưới chữ. Vào từ +333 ms, k = số khung 30/giây: Boulevard dy = +246 x 0,75^k, đục 1 - 0,62 x 0,78^k; near dy = -148 x 0,715^k, đục 1 - 0,9 x 0,83^k; Sunshine bắt đầu +400, dy = -146 x 0,695^k, đục 1 - 0,87 x 0,80^k. Nhoè dọc sigma khoảng 0,2 đến 0,25 lần quãng đi mỗi khung. Boulevard tắt hẳn ở +533, +600, +667 (khung 6, 8, 10). Đứng yên từ khoảng +800 tới +1200. Ra: mờ tại chỗ, đục 0,62 rồi 0,31 rồi 0, không dời, không nhoè.

Còn lệch: Chấm i của Sunshine ở gốc bẹt hơn và to hơn Poppins; Boulevard gốc trung tính và vân tường mờ hơn một chút (bản nhại hơi nâu); nét nối o-u-l hơi khác do bản Great Vibes. Lúc ra, near và Sunshine gốc còn rõ hơn bản nhại một chút. Nền sạch là khung +1300 dùng cho mọi cột nên nét mặt và đầu khác tư thế; mặt nạ người vẽ tay.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/036-three-font-converge-stack.png`

## Công thức đã thử (mốc 050)

Poppins 800, giãn -0,04em. Trồi 198 px, còn lại nhân 0,83 mỗi khung 30/giây; đục 0,2 + 0,08 mỗi khung; nhoè dọc sigma 0,42 lần quãng đi mỗi khung, tối đa 18. Chân chữ trong hộp (200,190): Let 281, me 289, show 362, you 370, what 432, everybody's 496, fighting 579, over 585. Từ trái xoay -2,5 độ, từ phải +0,5. Giờ vào ms: 133, 200, 267, 333, 467, 633, 967, 1067. show và fighting đen thật; everybody's trắng + difference, tắt hẳn ở khung 8, 10, 12. Bóng 5 6 5 đen 0,35 cho chữ thường.

Còn lệch: Chữ nhại to hơn gốc khoảng 8-10%; everybody's nhạt hơn gốc; chưa nhại lối ra.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/050-word-drop-lock-lift-out.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Từ khoá là chữ TRẮNG với mix-blend-mode: difference đặt trên nền video (dưới mặt nạ người). Bằng chứng: tường #c4cccb cho ra #3b3334, gỗ cam ra xanh lam #4f7ba8, trời xanh ra hồng đất #d4aaa4, chồng lên chữ trắng ra đen. Poppins 900, cao chữ hoa 70 đến 108 px. Vào như mọi từ khác: trồi 130 đến 250 px từ dưới, 9 đến 14 khung, ease-out, nhoè dọc 25 đến 60 px về 0. Sau khi vào 130 đến 400 ms thì opacity = 0 ở 3 khung xen kẽ (khung n, n+2, n+4 ở 30 fps), các dòng khác không tắt. Ở 127, bước chân hai dòng bằng đúng cao chữ hoa 108 px, chấm i đè lên chữ trắng 12 px để lộ mảng đen.

## Khi nào dùng

Nền có vân hoặc đổi màu dưới chữ (tường, mái, gỗ, trời), cần nhấn một từ mà không thêm màu mới.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): chưa có mặt nạ người sát mép; đầu che mất chữ có dấu; phía trên đầu không còn chỗ.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Dấu chọc lên dòng trắng tự thành đen nên vẫn đọc được: kiểu dễ Việt hoá nhất. Nền xám giữa (khoảng 50%) thì difference mất tương phản, phải đổi sang trắng hoặc đen đặc.

## Số đo từng mốc

**127-white-serif-over-black-heavy** · «how / Big?» · video `7693159412562791710` giây 11.5 đến 13.9 · độ tin cao
- Chữ: «how» serif nghiêng tương phản cao; chưa rõ, giống Noto Serif… 500, nét lên h 108, cao chữ x 68, ngang 234, #ffffff; «Big?» Poppins (g một tầng, chấm i bầu dục, dấu hỏi chấm vuông) 900, cao chữ hoa 108, cao chữ x 83, ngang 278, #3a3334, lộ vân tường
- Khoá: Đo ở 12,75 s: chân how 211 trùng đỉnh B 211; chân Big? 319, bước 108 px đúng bằng chiều cao chữ hoa. Chấm i nhô lên đè vào đáy chữ o của how 12 px. Mép trái how +8.
- Chất liệu: Big? là chữ TRẮNG hoà trộn difference: tường khoảng #c4cccb đảo ra #3b3334, đúng màu đo; chỗ chấm i đè lên chữ trắng how thành ĐEN tuyệt đối. Vân tường hiện ngược trong chữ. how có bóng nhẹ (3,4,8,0.2), Big? không bóng.
- Vào: don_vi: từ · huong: từ dưới lên · quang_px: how 67 ô = 104 px; Big? hơn 53 ô = 82 px, bắt đầu khuất sau đầu · nhoe: dọc khoảng 25 px · mo_tu: how chìm trong nền trắng loé; Big? 0,5 đến 1 · co_tu: 1 · xoay_tu: 0 · dai_ms: 270 đến 300 · so_khung_30: 9 · giat: nhanh rồi chậm dần. Chân how theo ô: 212, 206, 185, 168, 161, 153, 151, 149, 148, 145 · le_ms: Big? trễ 67 · khac: Big? chớp tắt 3 khung lẻ +333, +400, +467, bắt đầu 133 ms sau khi nó vào
- Giữ: đứng yên khoảng 0,65 s
- Ra: cach: bay lên khỏi khung, mờ · huong: lên · quang_px: 200 ô = 278 px · dai_ms: 400 · nhoe: dọc tăng tới khoảng 40 px · thu_tu: cả khối. Chân Big? theo ô: 207, 199, 190, 179, 165, 150, 130, 110, 83, 52, 7; difference nhạt về xám nền
- Không gian: dán tường trên đầu người phải; đầu che đuôi g khoảng 25 px. Song song khung.

**036-three-font-converge-stack** · «near / Sunshine / Boulevard» · video `7693159412562791710` giây 9.1 đến 10.5 · độ tin cao
- Chữ: «near» grotesk mảnh, a hai tầng; chưa rõ, giống Helvetica Neue… 300, cao chữ x 54, nét dày khoảng 6, ngang 170, #ffffff; «Sunshine» Poppins (e cắt ngang, chấm i bầu dục) 800 đến 900, cao chữ hoa 72, cao chữ x 57, ngang 447, #ffffff; «Boulevard» viết tay nối nét, B có vòng móc trái lớn; chưa rõ, giống… 400 đậm, cao chữ hoa B 143, cao chữ x khoảng 55, ngang 603, #2f2d2f, lộ vân tường
- Khoá: Chân near 237, Sunshine 310, Boulevard 402 (px hộp): bước 73 và 92. near gần chạm đỉnh Sunshine (chồng khoảng 4 px với nét lên h). Sunshine nằm TRÊN Boulevard, đè lên phần trên B và l khoảng 45 px. Mép trái: Boulevard 0, Sunshine +115, near +175.
- Chất liệu: Bóng lệch khoảng (6,8), nhoè khoảng 5, đậm khoảng 0,3, như chữ gắn nổi khỏi tường. Vân tường thô thấy qua Boulevard.
- Vào: don_vi: từ · huong: hai chiều gặp nhau: near và Sunshine từ trên xuống, Boulevard từ dưới lên · quang_px: Boulevard 102 ô = 248 px; near khoảng 29 ô = 70 px thấy được; Sunshine 43 ô = 105 px · nhoe: dọc, khung đầu Boulevard khoảng 60 px · mo_tu: 0,15 đến 1 trong khoảng 300 ms · co_tu: 1 · xoay_tu: 0 · dai_ms: 430 · so_khung_30: 13 · giat: nhanh rồi chậm dần. Chân Boulevard theo ô: 268, 240, 220, 208, 198, 191, (tắt), 181, (tắt), 173, (tắt), 169, 166 · le_ms: Boulevard 0, near +50, Sunshine +100 · khac: Boulevard chớp tắt đúng 3 khung lẻ +533, +600, +667 trong khi hai dòng kia vẫn còn
- Giữ: đứng yên khoảng 0,6 s, máy khoá
- Ra: cach: mờ tại chỗ · quang_px: · dai_ms: 100 (đục khoảng 0,6 ở -167, 0,3 ở -133, 0 ở -100) · thu_tu: cùng lúc, Boulevard nhạt trước một chút
- Không gian: dán trên tường, sau đầu người trái (đầu che e v), đuôi d chạm người phải. Tường gần song song khung, không nghiêng.

**059-stack-split-around-head** · «this one is / located / with quick access / to … Fort Myers» · video `7698364012689427743` giây 28.4 đến 31.4 · độ tin cao
- Chữ: «this» Poppins 900, cao nét lên 74, ngang 196, #000000; «one» Poppins 900, cao chữ x 42, #ffffff; «is» Poppins 900, cao chữ x 58, #ffffff; «located» Poppins (a một tầng, e cắt ngang) 900, cao nét lên 75, ngang 383, trên trời xanh #d4aaa4, trên mái tối #cfcdcf; «with» Poppins 900, cao nét lên 72, ngang 220, #ffffff; «quick / access» Poppins 900, cao chữ x 36 và 37, #ffffff; «to» Poppins 900, cao t 65, #ffffff; «Fort / Myers» Poppins 900, cao chữ hoa 69 và 57, #eceaec trên cửa tối, #a89fa3 trên cột sáng
- Khoá: Đo ở 30,47 s (trừ gốc ô): chân this 172, one 120, is 188, located 254, with 340, quick 304, access 347, to 419, Fort 429, Myers 494. Từ to bên trái ăn chiều cao của hai từ nhỏ bên phải (this với one/is, with với quick/access). Chân chữ n của one chạm chấm i của is. Dòng cuối bị chẻ đôi: to bên trái đầu, Fort/Myers bên phải, khe 135 px chừa đầu người.
- Chất liệu: located, Fort, Myers dùng đảo màu: trời xanh thành hồng đất, cột sáng thành xám, cửa tối thành trắng. Bóng lệch khoảng (4,5), nhoè 5, đậm 0,35.
- Vào: don_vi: từ · huong: từ dưới lên · quang_px: with 71 ô = 178 px; this hơn 200 px (lẫn chuyển động máy) · nhoe: dọc khoảng 40 px khung đầu · mo_tu: 0,2 đến 1; chữ đen this rất chậm, khoảng 500 ms · co_tu: 1 · xoay_tu: 0 · dai_ms: 470 · so_khung_30: 14 · giat: nhanh rồi chậm dần, đuôi dài. Chân with theo ô: 209, 196, 186, 174, 169, 160, 156, 148, 144, 138 · le_ms: is, one, this +133 đến +167; located +200; with +700; quick +900; access +933; to khoảng +1470; Fort khoảng +1600; Myers khoảng +1700 · khac: located chớp tắt 3 khung lẻ +600, +667, +733; Myers mất ở -1000 (30,30 s)
- Giữ: ghim theo khung, người đi tới, nhà lớn dần sau chữ; khung rung tay nhẹ 3 đến 8 px
- Ra: cach: không có hoạt cảnh ra riêng: máy quét chéo cuốn cả cảnh và chữ · huong: sang trái và xuống · quang_px: cả khung · dai_ms: 133 · nhoe: theo hướng quét, tới hơn 200 px · thu_tu: cả khối
- Không gian: sau người; ba dòng đầu trên mái và tường, dòng cuối bọc hai bên đầu ngang vai. Song song khung.

**050-word-drop-lock-lift-out** · «Let me / show you / what / everybody's / fighting over» · video `7703575355646381342` giây 13.2 đến 15.6 · độ tin cao
- Chữ: «Let» Poppins (e cắt ngang, t chữ thập, y đuôi thẳng) 800, cao chữ hoa 84, #ffffff; «me» Poppins 800, cao chữ x 63, #ffffff; «show» Poppins 800, cao nét lên 79, ngang 288, #0a0d08; «you, what» Poppins 800, cao chữ x khoảng 60, nét lên what 78, #ffffff; «everybody's» Poppins 800, cao chữ x khoảng 55, ngang 580, #2a0f1c trên tường xanh, #15201f trên đá: tối và ngả màu bù…; «fighting» Poppins 800, cao nét lên 73, #0b1113; «over» Poppins 800, cao chữ x 60, #ffffff
- Khoá: Đo ở 14,45 s: chân 281, 362, 432, 496, 579; bước 81, 70, 64, 83 px, tức 0,53 đến 0,69 cỡ chữ (cỡ ước 120). Đuôi y của you xuyên vào what thành nét của chữ a; nét lên b, d của everybody's chạm đáy what. Hai từ cùng dòng lệch chân 7 đến 10 px, khe khoảng 20 px. Từ trái (Let, show) xoay khoảng -2 đến -3 độ, từ phải gần 0 hoặc +1. Canh giữa, mép trái so le 0 đến 155 px.
- Chất liệu: Bóng lệch khoảng (5,6), nhoè khoảng 8, đậm khoảng 0,35. everybody's là lớp hoà trộn (màu bù của tường xanh là đỏ mận).
- Vào: don_vi: từ · huong: từ dưới lên · quang_px: Let 77 ô = 198 px · nhoe: dọc, khung đầu khoảng 40 px · mo_tu: 0,2 đến 1 trong khoảng 330 ms · co_tu: 1 · xoay_tu: giữ góc nghỉ · dai_ms: 300 tới 80%, đuôi mềm kéo tới khoảng 650 · so_khung_30: 20 · giat: nhanh rồi chậm rất dài. Chân Let theo ô: 187, 175, 163, 152, 145, 141, 137, 133, 130, 127, 124, 121, 119, 115, 112, 110 · le_ms: Let +133, me +200, show +267, you +333, what +467, everybody's +633, fighting +967, over +1067: theo lời, nhỏ nhất 67 · khac: everybody's chớp tắt 3 khung lẻ +900, +967, +1033
- Giữ: gần như không có lúc đứng yên: vừa hết đuôi vào là bắt đầu trôi lên ra
- Ra: cach: trôi lên và mờ · huong: lên · quang_px: khoảng 50 ô = 111 px · dai_ms: khoảng 430 rồi bị máy quét chéo cuốn đi · nhoe: không tới khi máy quét · thu_tu: dòng trên trước (show, Let nhạt trước), fighting over sau cùng
- Không gian: sau người, đỉnh đầu che chữ in của fighting khoảng 60 px. Chữ cong nhẹ như vòng quạt, song song tường.

**037-interlocked-caps-grid** · «WHERE ARE / MY KEYS?» · video `7690573140879101215` giây 3.6 đến 6.7 · độ tin cao
- Chữ: «WHERE» Poppins (chưa chắc, M vách đứng, R chân xiên, dấu hỏi chấm… 900, cao chữ hoa 90, ngang 425, #fbfaf8; «ARE» như trên 900, cao chữ hoa 71, ngang 187, #fbfaf8; «MY» như trên 900, cao chữ hoa 80, ngang 178, #fbfaf8; «KEYS?» như trên 900, cao chữ hoa 98, ngang 410, đổi theo nền: #8f8f97 trên tường, #c9cad2 trên cửa tối
- Khoá: Đo ở 5,74 s: chân WHERE 160, ARE 166, MY 255, KEYS? 272. Hàng một và hai cách nhau 95 đến 106 px. Từ cùng hàng cách nhau chỉ 16 và 20 px, lệch chân 6 và 17 px. Hai góc nhỏ nằm chéo nhau (ARE phải trên, MY trái dưới), hai từ to chéo còn lại.
- Chất liệu: KEYS? là chữ trắng hoà trộn difference: nền tối thành sáng, nền xám thành xám, chỗ đè lên chữ trắng ARE/WHERE thành ĐEN (thấy rõ ở 5,20 s). Có bóng mềm xám dưới KEYS?. Ba từ kia trắng đặc.
- Vào: don_vi: từ · huong: từ dưới lên, từ sau người · quang_px: WHERE 105 ô = 282 px; KEYS? 111 ô = 299 px · nhoe: gần như không, chỉ hơi mềm · mo_tu: 0,2 lên 1 rất chậm, khoảng 800 đến 900 ms · co_tu: 1 · xoay_tu: 0 · dai_ms: khoảng 900 · so_khung_30: 27 · giat: chậm đều rồi hãm, có vọt quá: chân WHERE theo ô 163, 154, 148, 142, 133, 125, 116, 105, 95, 84, 76, 69, 62, 58 (ở +1000), về 67 ở 5,20 s rồi 59 ở… · le_ms: WHERE +133, ARE +200, MY +267, KEYS? +367 · khac: bản chậm hiếm thấy, hợp cảnh chạy chậm
- Giữ: lắc dọc khoảng 20 px tắt dần trong 0,8 s rồi đứng yên
- Ra: cach: cả khối bị hút xuống, co nhỏ và nhoè phóng xạ thành quạt sọc trắng · huong: xuống giữa, về phía cửa · quang_px: khoảng 400 · dai_ms: 100 (3 khung) · nhoe: phóng xạ, sọc dài cả chiều cao khối · thu_tu: cả khối; bề rộng theo ô 280, 195, 125, tức scale 1; 0,67; 0,43
- Không gian: lúc đầu người đứng trước chữ, sau đó người chạy vào nhà, chữ nằm trên cửa. Song song khung, đứng yên theo nhà.

**073-brick-stack-behind-person** · «esta es / una / de las / propiedades más / hermosas» · video `7716569817007918366` giây 46.5 đến 48.8 · độ tin cao
- Chữ: «esta» chưa rõ, giống Gilroy/Montserrat Alternates đậm nhất (e cắt… 900, cao chữ x 82, ngang 303, #000000; «es» như trên 900, cao chữ x 75, #ffffff; «una» như trên 900, cao chữ x 46, #ffffff; «de las» như trên 900, cao chữ x 77, nét lên 101, #ffffff; «propiedades» như trên 900, cao chữ x 44, ngang 481, #ffffff; «más» như trên 900, cao chữ x 78, #ffffff; «hermosas» như trên 900, cao chữ x 78, nét lên 100, ngang 710, đảo nền: #2b272c trên tường trắng, #4f7ba8 trên gỗ cam,…
- Khoá: Đo ở 48,08 s (trừ gốc ô): chân es 184, una 234, esta 248, de las 331, propiedades 376, más 379, hermosas 464. Bước es đến una 50, esta đến de las 83, de las đến propiedades 45, đến hermosas 88. una nhỏ lấp chỗ trống dưới es và trên las; propiedades nhỏ ghép cạnh más to cùng một chân. d của de chọc lên đáy esta 18 px; dấu sắc của más nằm trong khe bên phải las. Mép trái: esta 195, de 305, propiedades 162, hermosas…
- Chất liệu: Trắng có quầng mềm; las bị nhoè sáng khoảng 6 px cả lúc đứng yên, trong khi de nét. hermosas là chữ trắng hoà trộn difference (gỗ cam thành xanh lam là bằng chứng). Viền trắng mảnh quanh tóc do tách nền.
- Vào: don_vi: cả khối · huong: từ trái sang phải, từ ngoài khung · quang_px: mép phải hermosas từ 236 đến khoảng 312 ô = 212 px thấy được, trước đó ngoài khung · nhoe: ngang, khoảng 150 px ở +200, hết khoảng +630 · mo_tu: 0,2 đến 1 trong khoảng 300 ms · co_tu: co nhẹ theo máy lùi, khoảng 1,05 về 1 · xoay_tu: 0 · dai_ms: 430 · so_khung_30: 13 · giat: nhanh rồi chậm dần: 236, 255, 272, 285, 291, 293, 296, 300, 303, 307, 312, 318 · le_ms: 0 giữa các dòng (dòng dưới sớm hơn khoảng 33)
- Giữ: trôi sang phải rất chậm khoảng 25 px/giây cùng máy lùi
- Ra: cach: hút về đỉnh đầu thành tia toả tròn rồi loé trắng · huong: về tâm là đỉnh đầu · quang_px: cả khối về một điểm · dai_ms: 100 (hai khung tia ở -533 và -500, sạch ở -467) · nhoe: phóng xạ · thu_tu: cả khối
- Không gian: sau người, đầu che chữ m của hermosas. Song song khung.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/127-white-serif-over-black-heavy/`, `work/2026-12-24-chu-melissaorta/day/036-three-font-converge-stack/`, `work/2026-12-24-chu-melissaorta/day/059-stack-split-around-head/`, `work/2026-12-24-chu-melissaorta/day/050-word-drop-lock-lift-out/`, `work/2026-12-24-chu-melissaorta/day/037-interlocked-caps-grid/`, `work/2026-12-24-chu-melissaorta/day/073-brick-stack-behind-person/`

Luật chung: `../QUY-TAC-CHU.md`.
