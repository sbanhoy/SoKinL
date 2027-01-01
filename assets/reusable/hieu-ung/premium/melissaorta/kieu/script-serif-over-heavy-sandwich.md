# script-serif-over-heavy-sandwich

Một dòng Poppins siêu đậm ghép với dòng viết tay hoặc serif nghiêng, hai dòng chồm lên nhau 12 đến 53 px.

**Họ:** Khối chữ sau đầu · **Điểm:** 5/5 · **Đã dựng nhại:** mốc 036 khớp 89/100 (đo lại, anh Long duyệt 29/12/2026), mốc 127 khớp 84/100

## Tiếng

**B Gió sáng êm + G Tia điện nhỏ (Soft Whoosh + Electric Zap)** · kêu: gió lúc chữ đậm rơi; tia điện theo nhịp chớp chữ tay · vì sao: chữ tay chớp rồi đè lên chữ đậm. Mốc máy: `B@nhanh:1 G@chop3:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Số đo từng khung (mốc 036, đo lại 29/12/2026, bản anh Long duyệt)

Gốc: «near / Sunshine / Boulevard», khung 60 hình/giây. Khác với mục «Công thức đã thử (mốc 036)» ở dưới thì lấy số ở đây.

- **Font:** near Inter Tight 300 cỡ 102,5, giãn -0,074em. Sunshine Poppins 800 (không phải 700) cỡ 102,5, giãn -0,065em. Boulevard Great Vibes cỡ 178,7, giãn -0,0395em. Bước chân 73,5 và 87,5 px.
- **Vào:** Boulevard trồi từ dưới lên trước, near sau 1 khung, Sunshine sau 5 khung; hai dòng trắng rơi xuống. Về chỗ trong 26 đến 33 khung, không vọt. Bảng `GAP_Y`, `GAP_RO` trong `dong.ts` (`vaoGap`).
- **Chớp:** Boulevard tắt hẳn ở khung 13-14, 17-18, 21-22 kể từ lúc vào.
- **Ra:** cả khối mờ tại chỗ trong 6 khung, chữ tay nhạt trước (`raGap`).
- **Màu:** chữ tay đảo màu nền, `damNenSang` 0,35. Nền xám dưới khoảng 150 thì chữ tay chìm, nên đổi kiểu khác.
- **Trong video thật:** cả câu vào một phát, giữ nhịp gốc (`nhipGoc`); khai ở `chu/dung/mot-phat.json` (anh Long 01/01/2027).
- **Câu Việt đã duyệt:** «gần / *Sân chơi* / Ánh Dương». Đuôi g, p, y của dòng đậm có thể che đầu chữ hoa của dòng tay («Công viên» che «D»): chọn câu không có đuôi.
- **Lệch còn lại:** lúc đứng yên khoảng 1 đến 3 px. Chưa thử trên clip người cử động.

## Công thức đã thử (mốc 036)

Khung 1080x1920, hộp gốc (65,210). near: Helvetica Neue 300 cỡ 105, -0,07em, x 220, chân 235. Sunshine: Poppins 700 cỡ 103 + viền 1 px, -0,053em, x 159,5, chân 308, lớp trên cùng. Boulevard: Great Vibes cỡ 177 + viền 1,1 px, -0,036em, x 46,3, chân 394,5, trắng + difference, lớp dưới Sunshine. Bước chân 73 và 86,5. Bóng đen 0,3 nhoè 2,5, lệch 5 6 (Boulevard 6 8), khoét phần dưới chữ. Vào từ +333 ms, k = số khung 30/giây: Boulevard dy = +246 x 0,75^k, đục 1 - 0,62 x 0,78^k; near dy = -148 x 0,715^k, đục 1 - 0,9 x 0,83^k; Sunshine bắt đầu +400, dy = -146 x 0,695^k, đục 1 - 0,87 x 0,80^k. Nhoè dọc sigma khoảng 0,2 đến 0,25 lần quãng đi mỗi khung. Boulevard tắt hẳn ở +533, +600, +667 (khung 6, 8, 10). Đứng yên từ khoảng +800 tới +1200. Ra: mờ tại chỗ, đục 0,62 rồi 0,31 rồi 0, không dời, không nhoè.

Còn lệch: Chấm i của Sunshine ở gốc bẹt hơn và to hơn Poppins; Boulevard gốc trung tính và vân tường mờ hơn một chút (bản nhại hơi nâu); nét nối o-u-l hơi khác do bản Great Vibes. Lúc ra, near và Sunshine gốc còn rõ hơn bản nhại một chút. Nền sạch là khung +1300 dùng cho mọi cột nên nét mặt và đầu khác tư thế; mặt nạ người vẽ tay.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/036-three-font-converge-stack.png`

## Công thức đã thử (mốc 127)

Khung 1080x1920, hộp gốc (600,180). how: serif nghiêng 420 cỡ 139, giãn -0,073em, trắng, x 68,5, chân 223, bóng 3 4 nhoè 5 đậm 0,2. Big?: Poppins 700 cỡ 148, giãn -0,071em, x 57,75, chân 332 (dưới how 109), trắng + mix-blend-mode difference, lớp trên, không bóng. Chớp nền từ +67 ms bằng brightness của cảnh: 1,40 (+133) 1,33 1,27 1,24 1,20 1,17 1,14 1,12 1,10 1,09 (+433) 1,05 (+500) 1,03 (+600). Vào từ dưới lên, k = số khung 30/giây: how dy = 130 x 0,64^k từ +133; Big? dy = 180 x 0,68^k từ +167, đục = 1 - 0,8 x 0,76^k; nhoè dọc sigma khoảng 0,2 lần quãng đi mỗi khung. Big? tắt hẳn ở +333, +400, +467. Ra từ +1000: dy = -5,65 x (1,73^(t/100ms) - 1), tới -262 px ở +1700; đục Big? = 1 - (t/760)^4,3, how = 1 - (t/760)^2,7; nhoè sigma 0,25 lần vận tốc (tới khoảng 7 px).

Còn lệch: Font how không có trong Google Fonts hay máy (đã dò hơn 50 font nghiêng, khớp tốt nhất khoảng 0,74): bản nhại đậm hơn, chữ w hẹp hơn. Dấu chấm dưới dấu hỏi của gốc vuông, của Poppins tròn: font gốc là họ gần Poppins. Khung +167 và +200: lớp trắng của gốc mịn hơn, vân tường của bản nhại lộ hơn. Vị trí how ở +133 đến +200 đọc bằng mắt vì trắng trên trắng. Nền sạch là khung +1767 dùng cho mọi cột nên tóc lệch vài px so với gốc; mặt nạ đầu vẽ tay.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/127-white-serif-over-black-heavy.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Dòng đậm Poppins 800 đến 900, giãn -0.04 đến -0.05em, cao chữ hoa 72 đến 141 px. Dòng mềm: cao chữ x bằng 0,55 đến 0,88 dòng đậm, giãn 0 (viết tay) hoặc -0.05 đến -0.07em (serif nghiêng). Lớp mềm nằm trên, trừ 036 (dòng đậm đè Boulevard 45 px) và 127 (Big? trên). Chồng: đuôi Y xuống dưới chân 53 px, g phủ 45 px, k chọc 45 px. Lệch trái: viết tay chìa ra ngoài 15 đến 115 px, serif thụt vào 8 đến 41 px. Bóng (3 đến 6, 4 đến 9), nhoè 5 đến 16, đậm 0,2 đến 0,4. Vào 7 đến 13 khung, quãng 105 đến 250 px, lệch nhau 33 đến 130 ms; 036 cho hai dòng rơi xuống gặp dòng trồi lên. Ra bay lên 230 đến 280 px trong 12 đến 15 khung, hoặc mờ tại chỗ 3 khung.

## Khi nào dùng

Cụm 2 đến 3 từ có một từ tình cảm hoặc tên riêng; nền tường sáng có vân.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): chưa có mặt nạ người sát mép; đầu che mất chữ có dấu; phía trên đầu không còn chỗ.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Font viết tay thường thiếu ơ ư và dấu chồng, phải vẽ thêm. Trắng trên trắng (126) sẽ mất dấu, cần bóng riêng cho dòng trên.

## Số đo từng mốc

**033-script-over-heavy-behind-head** · «Your / Friend» · video `7693539684869344542` giây 0 đến 1.5 · độ tin cao
- Chữ: «Your» viết tay nối nét, chưa rõ, giống Great Vibes nhưng nét đều… 400, Y từ đỉnh tới chân khoảng 122, tới đáy đuôi 175; cao chữ x…, #ffffff; «Friend» Poppins (e cắt ngang, chấm i hình bầu dục dẹt, r cụt) 900, cao chữ hoa F 108, cao chữ x 87, ngang 464, #000000
- Khoá: Your nằm TRÊN góc trái dưới của Friend: mép trái chìa ra ngoài 86 px, chân chữ thấp hơn chân Friend 21 px, đuôi Y xuống thêm 53 px. Phần our phủ lên chân F, r, i.
- Chất liệu: Your có bóng xám nhỏ lệch khoảng (3,4) nhoè 6, đậm khoảng 0,4 nên đọc được cả trên tường trắng. Friend đen phẳng.
- Vào: don_vi: từ · huong: từ trên xuống · quang_px: Your thấy 87 ô = 170 px; Friend 79 ô = 154 px · nhoe: dọc, khoảng 30 đến 40 px khung đầu · mo_tu: Friend theo khung: 0,1; 0,35; 0,65; 0,75; 0,85; 0,95; 1 · co_tu: 1 · xoay_tu: 0 · dai_ms: 270 đến 300 · so_khung_30: 9 · giat: nhanh rồi chậm dần. Chân Friend theo ô: 20, 54, 74, 84, 91, 96, 98, 99 · le_ms: Friend trễ 100 so với Your
- Giữ: đứng yên 330 ms
- Ra: cach: rơi xuống sau đầu và mờ dần · huong: xuống · quang_px: 96 ô = 187 px · dai_ms: 330 · nhoe: dọc tăng tới khoảng 40 px · thu_tu: hai từ cùng lúc. Chân Friend theo ô: 99, 101, 104, 110, 114, 124, 135, 150, 172, 195; độ đục 0,9 xuống 0,2
- Không gian: sau người, đỉnh đầu chạm đáy chữ en. Khi rơi, chữ khuất sau đầu nên người ăn chữ.

**036-three-font-converge-stack** · «near / Sunshine / Boulevard» · video `7693159412562791710` giây 9.1 đến 10.5 · độ tin cao
- Chữ: «near» grotesk mảnh, a hai tầng; chưa rõ, giống Helvetica Neue… 300, cao chữ x 54, nét dày khoảng 6, ngang 170, #ffffff; «Sunshine» Poppins (e cắt ngang, chấm i bầu dục) 800 đến 900, cao chữ hoa 72, cao chữ x 57, ngang 447, #ffffff; «Boulevard» viết tay nối nét, B có vòng móc trái lớn; chưa rõ, giống… 400 đậm, cao chữ hoa B 143, cao chữ x khoảng 55, ngang 603, #2f2d2f, lộ vân tường
- Khoá: Chân near 237, Sunshine 310, Boulevard 402 (px hộp): bước 73 và 92. near gần chạm đỉnh Sunshine (chồng khoảng 4 px với nét lên h). Sunshine nằm TRÊN Boulevard, đè lên phần trên B và l khoảng 45 px. Mép trái: Boulevard 0, Sunshine +115, near +175.
- Chất liệu: Bóng lệch khoảng (6,8), nhoè khoảng 5, đậm khoảng 0,3, như chữ gắn nổi khỏi tường. Vân tường thô thấy qua Boulevard.
- Vào: don_vi: từ · huong: hai chiều gặp nhau: near và Sunshine từ trên xuống, Boulevard từ dưới lên · quang_px: Boulevard 102 ô = 248 px; near khoảng 29 ô = 70 px thấy được; Sunshine 43 ô = 105 px · nhoe: dọc, khung đầu Boulevard khoảng 60 px · mo_tu: 0,15 đến 1 trong khoảng 300 ms · co_tu: 1 · xoay_tu: 0 · dai_ms: 430 · so_khung_30: 13 · giat: nhanh rồi chậm dần. Chân Boulevard theo ô: 268, 240, 220, 208, 198, 191, (tắt), 181, (tắt), 173, (tắt), 169, 166 · le_ms: Boulevard 0, near +50, Sunshine +100 · khac: Boulevard chớp tắt đúng 3 khung lẻ +533, +600, +667 trong khi hai dòng kia vẫn còn
- Giữ: đứng yên khoảng 0,6 s, máy khoá
- Ra: cach: mờ tại chỗ · quang_px: · dai_ms: 100 (đục khoảng 0,6 ở -167, 0,3 ở -133, 0 ở -100) · thu_tu: cùng lúc, Boulevard nhạt trước một chút
- Không gian: dán trên tường, sau đầu người trái (đầu che e v), đuôi d chạm người phải. Tường gần song song khung, không nghiêng.

**126-heavy-over-serif-italic** · «Who's / asking» · video `7693159412562791710` giây 4.1 đến 6 · độ tin cao
- Chữ: «Who's» Poppins (chưa chắc; o tròn, s cắt ngang, dấu lược hình… 800, cao chữ hoa W 141, cao chữ x khoảng 113, ngang 550, #ffffff; «asking» serif nghiêng tương phản cao, g hai tầng có tai tròn; chưa… 500, cao chữ x 100, ngang 481, #ffffff
- Khoá: Đo ở 5,10 s: chân Who's 328, asking 433, bước 105 px (0,52 cỡ chữ Who's ước 201). Nét lên k chọc vào Who's 45 px, chấm i nằm lọt giữa h và o, tai g chạm đáy s. Mép trái asking +41, mép phải lùi 28 px. asking nằm TRÊN.
- Chất liệu: Trắng trên trắng, tách nhau chỉ nhờ bóng của asking đổ lên Who's (xám rất nhạt) và bóng cả khối lên tường: lệch khoảng (5,9), nhoè khoảng 16, đậm khoảng 0,3.
- Vào: don_vi: từ · huong: từ dưới lên, từ sau đầu · quang_px: Who's hơn 66 ô = 143 px thấy rõ, cả vệt khoảng 190 · nhoe: dọc khoảng 40 px · mo_tu: 0,2 đến 1 trong khoảng 130 ms · co_tu: 1 · xoay_tu: 0 · dai_ms: 270 · so_khung_30: 8 · giat: nhanh rồi chậm dần, không vọt. Chân Who's theo ô: 218, 193, 178, 170, 161, 157, 154, 152 · le_ms: asking trễ 100 đến 133
- Giữ: đứng yên khoảng 0,35 s, trôi lên không đáng kể
- Ra: cach: bay lên khỏi khung, mờ và nhoè · huong: lên · quang_px: 148 ô = 266 px rồi mất · dai_ms: 430 · nhoe: dọc tăng tới khoảng 50 px · thu_tu: cả khối. Chân Who's theo ô: 182, 174, 164, 155, 145, 135, 120, 101, 77, 36, mất; độ đục còn khoảng 0,5 ở khung cuối
- Không gian: dán tường, sau đầu người; đầu che k, i, n phần dưới khoảng 30 px. Tường gần song song.

**127-white-serif-over-black-heavy** · «how / Big?» · video `7693159412562791710` giây 11.5 đến 13.9 · độ tin cao
- Chữ: «how» serif nghiêng tương phản cao; chưa rõ, giống Noto Serif… 500, nét lên h 108, cao chữ x 68, ngang 234, #ffffff; «Big?» Poppins (g một tầng, chấm i bầu dục, dấu hỏi chấm vuông) 900, cao chữ hoa 108, cao chữ x 83, ngang 278, #3a3334, lộ vân tường
- Khoá: Đo ở 12,75 s: chân how 211 trùng đỉnh B 211; chân Big? 319, bước 108 px đúng bằng chiều cao chữ hoa. Chấm i nhô lên đè vào đáy chữ o của how 12 px. Mép trái how +8.
- Chất liệu: Big? là chữ TRẮNG hoà trộn difference: tường khoảng #c4cccb đảo ra #3b3334, đúng màu đo; chỗ chấm i đè lên chữ trắng how thành ĐEN tuyệt đối. Vân tường hiện ngược trong chữ. how có bóng nhẹ (3,4,8,0.2), Big? không bóng.
- Vào: don_vi: từ · huong: từ dưới lên · quang_px: how 67 ô = 104 px; Big? hơn 53 ô = 82 px, bắt đầu khuất sau đầu · nhoe: dọc khoảng 25 px · mo_tu: how chìm trong nền trắng loé; Big? 0,5 đến 1 · co_tu: 1 · xoay_tu: 0 · dai_ms: 270 đến 300 · so_khung_30: 9 · giat: nhanh rồi chậm dần. Chân how theo ô: 212, 206, 185, 168, 161, 153, 151, 149, 148, 145 · le_ms: Big? trễ 67 · khac: Big? chớp tắt 3 khung lẻ +333, +400, +467, bắt đầu 133 ms sau khi nó vào
- Giữ: đứng yên khoảng 0,65 s
- Ra: cach: bay lên khỏi khung, mờ · huong: lên · quang_px: 200 ô = 278 px · dai_ms: 400 · nhoe: dọc tăng tới khoảng 40 px · thu_tu: cả khối. Chân Big? theo ô: 207, 199, 190, 179, 165, 150, 130, 110, 83, 52, 7; difference nhạt về xám nền
- Không gian: dán tường trên đầu người phải; đầu che đuôi g khoảng 25 px. Song song khung.

**128-script-heavy-script-stack** · «Some girl / Melissa / named» · video `7693159412562791710` giây 35 đến 37.3 · độ tin cao
- Chữ: «Some girl» viết tay nối nét, S có vòng móc trái; chưa rõ, giống Great… 400, S cao 115, cao chữ x khoảng 42, ngang cả dòng khoảng 420, #ffffff; «Melissa» Poppins (e cắt ngang, a một tầng, M vách đứng) 900, cao chữ hoa 88, cao chữ x khoảng 70, ngang 467, #030304; «named» nghiêng tương phản, chữ rời; chưa rõ (serif nghiêng hoặc… 500, cao chữ x 48, ngang khoảng 215, #ffffff
- Khoá: Đo ở 35,82 s: chân Some 265, girl 273 (lệch 8), Melissa 358, named 398; bước 88 và 40 px. Đuôi g của girl phủ xuống Melissa 45 px; đỉnh d của named chọc lên Melissa 20 px. Mép trái so với Melissa: Some -15, named -32. Hai dòng trắng kẹp và đè lên dòng đen ở giữa.
- Chất liệu: Chữ trắng bóng nhẹ khoảng (3,5,8,0.25). Melissa đen phẳng, bóng xám mềm quanh chân.
- Vào: don_vi: từ · huong: từ dưới lên · quang_px: Melissa hơn 73 ô = 158 px; named 31 ô = 67; Some 14 ô = 30 thấy được · nhoe: dọc khoảng 35 px · mo_tu: 0,3 đến 1 trong khoảng 170 ms · co_tu: 1 · xoay_tu: 0 · dai_ms: 200 rồi lắc tới khoảng 450 · so_khung_30: 7 · giat: Melissa lò xo: 230, 219, 204, 186, 171, 161, 158, 157, 159, 163, 166, 168, 168, 165, 164; vọt quá 7 ô = 15 px rồi dội 9 px. Hai dòng viết tay chậm… · le_ms: Some sẵn ở ô đầu, girl 0 đến +33, named và Melissa +33
- Giữ: đứng yên khoảng 0,3 s rồi đã bắt đầu trôi lên
- Ra: cach: bay lên, mờ, nhoè dọc · huong: lên · quang_px: khoảng 230 · dai_ms: khoảng 500 · nhoe: dọc tăng tới khoảng 50 px · thu_tu: Some girl nhạt trước, named trễ và đi chậm hơn nên khối giãn ra, Melissa còn sau cùng
- Không gian: dán tường, sau đầu người trái; đầu che d của named và chân li của Melissa. Song song khung.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/033-script-over-heavy-behind-head/`, `work/2026-12-24-chu-melissaorta/day/036-three-font-converge-stack/`, `work/2026-12-24-chu-melissaorta/day/126-heavy-over-serif-italic/`, `work/2026-12-24-chu-melissaorta/day/127-white-serif-over-black-heavy/`, `work/2026-12-24-chu-melissaorta/day/128-script-heavy-script-stack/`

Luật chung: `../QUY-TAC-CHU.md`.
