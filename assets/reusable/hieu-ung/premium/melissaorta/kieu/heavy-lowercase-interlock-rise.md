# heavy-lowercase-interlock-rise

Ba đến bốn từ chữ thường siêu đậm, mỗi từ một dòng, trồi từ sau đầu người lên và khoá khít vào nhau.

**Lưu ý:** Chữ xám `this`, `worth` ở mốc 006 là chất bạc, không phải đảo màu nền.

**Họ:** Khối chữ sau đầu · **Điểm:** 5/5 · **Đã dựng nhại:** mốc 006 khớp 84/100

## Tiếng

**A Gió sáng, bật gấp + K Hút ngược (Bright Whoosh + Reverse Cymbal)** · kêu: gió khi dòng đầu trồi; hút ngược dồn vào khung chữ bị hút về đầu · vì sao: khối đậm trồi rồi bị hút. Mốc máy: `A@mo+2:1 K@ra:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Số đo từng khung (mốc 006, đo lại 29/12/2026, bản anh Long duyệt)

Đơn vị: khung gốc 59,94 hình/giây. Khi khác với mục «Công thức đã thử» hoặc «đọc mắt» ở dưới thì lấy số ở đây.

- **Font:** `KhoiThoVN-900.ttf` (vai `khoiTho`, giãn -0,053em), ghép ở `assets/reusable/fonts/khoi-tho/lam.py`.
- **Vào:** Now 5, this 15, home 26, is 57, worth 61, catching 66. Cả sáu từ đi chung một đường: bắt đầu thấp hơn 192 px, rõ hẳn sau 7 khung, còn trườn tới khung 29 (`TROI_Y`, `TROI_RO`, `TROI_NHOE` trong `dong.ts`). Từng từ còn lắc quanh tâm khối, chậm dần (`lacTroi`).
- **Cụm một ra:** bị hút về đỉnh đầu ở khung 51-54, tâm hút (546, 800) (`NAC_HUT`). Loé từ khung 55 (`LoeTruot`): cảnh cháy sáng, vọt lên rồi trượt xuống, dừng ở khung 23 sau loé.
- **Cụm hai:** catching tắt ở khung 80-81, 84-85, 88-89. Tan từng dòng: is 155-162, worth 160-167, catching 163-170.
- **Chất:** this là bạc vệt dọc (`bac`), worth là bạc vệt ngang (`bacNgang`).
- **Trong video thật:** cả câu vào một phát, giữ nhịp gốc (`nhipGoc`); khai ở `chu/dung/mot-phat.json` (anh Long 01/01/2027).
- **Câu Việt đã duyệt:** «Nay / em / khoe», rồi «nhà / em / trong xanh».
- **Dấu tiếng Việt:** dấu của dòng dưới không được chạm dòng trên, kể cả khi dòng trên là bạc, vì bạc có mảng trắng («mất» từng đọc thành «mât»). Câu có dấu mũ, sắc ở dòng dưới thì dòng tự giãn ra.
- **Lệch nhỏ còn lại:** is sáng lên chậm hơn gốc khoảng 1 khung (khung 61-62); vệt bạc của worth hơi rộng hơn gốc.

## Công thức đã thử (mốc 006)

Poppins ExtraBold, letter-spacing -0.07em, scaleX khoảng 1,04. Cụm 1 (hộp 740x550, gốc 190,480): Now 134px x234 chân186 xoay1,7; this 134px x194 chân270 xoay1,3; home 170px x133 chân358 xoay1. Cụm 2: is 130px x270 chân182; worth 130px x149 chân269; catching 145px x58 chân364. Lớp: dòng dưới đè dòng trên, tất cả sau người. Vào: y(k)=150*0,73^k px từ dưới lên, k khung 30fps; nhoè dọc stdDev=0,28*vận tốc(px/khung); mờ 0,2/0,5/0,85/1 ở khung 0-3. Khung đầu tính từ t=0,2s: Now -3, this 2, home 7, is 19 đến 22, worth 22, catching 26. catching tắt hẳn ở khung 8,10,12 sau vào. Màu #fdfdfd đục; this = gradient ngang 93deg trắng 0-22%, xám #dddcde đến #d9d8da 23-63%, trắng 64-77%, vạch #a9a8aa 80%, #cfcecf 82-87%, trắng; worth = gradient 176deg trắng, vạch #a5a4a6 ở 36%, trắng, #c0bfc2 ở 52%, trắng từ 66%, phủ xám nhạt #e0dfe3 70% ở phần rth. Đổi cụm: khung +633 bản chính mờ còn 0,72 kèm 6 bản thu nhỏ 0,96 đến 0,45 quanh đỉnh đầu; khung +667 chỉ còn 26 bản chồng tỉ lệ 0,60 xuống 0,10, mỗi bản đục 0,068; +700 loé trắng. Ra cụm 2: đứng yên, mờ từng dòng từ trên xuống, mỗi dòng khoảng 5 khung (ở +2533: is 0, worth 0,33, catching 0,78).

Còn lệch: Font không phải font gốc (r, t, e, độ rộng h khác nhẹ). Vệt phản chiếu worth vẽ bằng gradient nên mềm hơn gốc. Tia toả ở +667 ngắn và mờ hơn. Cột +967: nền gốc còn cháy sáng và mờ, bản nhại không làm. Nền nhại = khung sạch t=0,0s căn lại vị trí theo từng thời điểm, người lấy từ khung gốc bằng clip-path thô nên còn vết ghép quanh vai, mép trái và một mảnh mặt thừa ở +1550. Chớp tắt và cú loé trắng đo ở khung gốc, chưa có cột nhại.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/006-behind-head-lowercase-stack.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Sans hình học 900, chữ thường, giãn -0.03em, cỡ 114 đến 160 px, dòng dưới to và rộng nhất. Bước chân dòng khoảng 0,60 đến 0,66 cỡ chữ (87 đến 102 px), nét lên dòng dưới chọc vào thân dòng trên 10 đến 40 px. Mỗi từ trồi 150 đến 250 px, 8 đến 9 khung, quãng còn lại mỗi khung bằng khoảng 0,7 đến 0,75 khung trước, nhoè dọc 40 đến 100 px ở khung đầu, mờ 0,2 đến 1 trong 4 đến 8 khung. Lệch giờ 67 ms (bản đều) hoặc theo lời. Bản 003 dùng lò xo ít tắt: vọt 41 px, dội 31 px, nửa chu kỳ 415 ms, mỗi dòng lệch pha. Bản 049 thêm scale cả cảnh 1 đến 1,28 trong 8 khung và chùm tia sáng cho từ cuối. Mặt nạ người luôn trên cùng, đầu che 1 đến 2 chữ cái của dòng cuối.

## Khi nào dùng

Câu mở 3 đến 4 từ, người đứng giữa khung, trên đầu có trời hoặc tường.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): chưa có mặt nạ người sát mép; đầu che mất chữ có dấu; phía trên đầu không còn chỗ.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Bước 0,62 không chịu dấu chồng. Dòng có dấu trên: 0,80 đến 0,85; xen đen trắng để dấu đè dòng trên vẫn đọc được.

## Số đo từng mốc

**003-black-white-interlock-rise** · «their / brand / new / home» · video `7719893004374379807` giây 5.2 đến 6.9 · độ tin cao
- Chữ: «their» chưa rõ, giống Gilroy/Montserrat Alternates đậm nhất (e cắt… 900, cao nét lên chữ h 80, #000000; «brand» như trên 900, cao nét lên chữ b, d 112, #ffffff; «new» như trên 900, cao chữ x 67, #000000; «home» như trên 900, cao nét lên chữ h 113, #ffffff, ngả #cfcccf khi trồi đè lên brand
- Khoá: Đo ở 6,10 s: đường chân their 270, brand 362, new 390, home 478 (px trong hộp cắt), tức bước 92, 28, 88. their đè lên brand 20 px; new nằm TRÊN thân brand, đè 39 px; home chạm đáy new 25 px. Mép trái so với brand: their +20, new +164, home +16. Bề ngang their 256, brand 445, new 259, home 417.
- Chất liệu: Hai dòng trắng có bóng xám rất nhẹ, nhoè rộng (thấy viền mờ trên trời trắng); dòng đen phẳng. home có vân nền lộ qua và đổi xám khi trồi lên, giống hoà trộn đảo màu một phần (suy luận). Kèm nét vẽ trắng hình ngôi nhà và 5 ngôi sao 4 cánh, nét khoảng 6 px.
- Vào: don_vi: từ (mỗi từ một dòng) · huong: từ dưới lên · quang_px: home thấy từ chân 595 xuống còn 404 rồi về 476 (px hộp); quãng thấy được khoảng 190, phần đầu mất trong vệt nhoè · nhoe: dọc; khung đầu của brand là sọc dọc dài khoảng 230 px · mo_tu: 0,2 đến 1 trong 100 ms · co_tu: 1 (không đổi cỡ) · xoay_tu: 0 · dai_ms: tới chỗ khoảng 200, còn lắc tới khoảng 1100 · so_khung_30: 6 · giat: lò xo ít tắt. Đường chân home theo ô (nhân 2,32): +300 255, +333 220, +367 200, +400 185, +467 174 (vọt quá), +600 182, +700 196, +800 203, +900 205… · le_ms: their 0, brand 33, new 133 đến 200, home 233 · khac: vì mỗi từ một lò xo…
- Giữ: không trôi ngang, không zoom riêng; các dòng còn lắc dọc vài px tới lúc mất
- Ra: cach: cắt thẳng, mất trong 1 khung (giữa -367 và -333), thay ngay bằng Let's go trồi từ dưới · quang_px: · dai_ms: 33 · thu_tu: cả khối cùng lúc
- Không gian: sau người. Đầu che khoảng 1/4 chiều ngang chữ home (chữ m và một phần o). Mặt phẳng song song khung, nghiêng 0.

**006-behind-head-lowercase-stack** · «Now / this / home, rồi is / worth / catching» · video `7721737925557374239` giây 0.2 đến 3.2 · độ tin cao
- Chữ: «Now, this» chưa rõ, giống Gilroy/Montserrat Alternates đậm nhất 900, cao chữ hoa N khoảng 97, #ffffff; this bị phủ xám #c9c7ca phía trên; «home» như trên 900, cao nét lên h khoảng 122, #ffffff; «is» như trên 900, cao chữ x 72, #ffffff; «worth» như trên 900, cao chữ x 77, trắng chuyển #cfcdd0, thấy gân mái tôn; «catching» như trên 900, cao chữ x 86, ngang 618, #ffffff
- Khoá: Đo ở 1,75 s: chân is 185, worth 272, catching 368; bước 87 và 96 px, tức khoảng 0,62 lần cỡ chữ catching (cỡ ước 156 px). Nét lên t, h và chấm i của catching chọc vào thân worth khoảng 10 đến 30 px. Mép trái: catching 0, worth +88, is +208. Dòng dưới rộng nhất, tạo hình tam giác đứng trên đầu.
- Chất liệu: Trắng phẳng không bóng thấy rõ. Dòng giữa (this, worth) trong mờ, lộ gân mái và loang xám, giống hoà trộn đảo màu trên nền tối.
- Vào: don_vi: từ · huong: từ dưới lên · quang_px: home thấy được 60 ô = 150 px · nhoe: dọc, khung đầu khoảng 70 đến 100 px · mo_tu: 0,2 đến 1 trong khoảng 130 ms · co_tu: 1 · xoay_tu: 0 · dai_ms: 270 · so_khung_30: 8 · giat: nhanh rồi chậm dần. Chân home theo ô (nhân 2,49): 208, 195, 182, 169, 160, 157, 154, 151, 149, 148 · le_ms: cụm 1: Now sẵn, this +67, home +233; cụm 2: is +767, worth +833, catching +900 (cách 67) · khac: catching biến mất đúng 1 khung ở +1133 (và ô 1,30 s) rồi hiện lại: chớp tắt
- Giữ: is/worth lún nhẹ khoảng 20 px sau khi catching vào rồi về; catching tự nhích lên 27 px từ 1,23 đến 1,75 s, sau đó đứng yên
- Ra: cach: cụm 1: mờ 60% rồi bị hút về đỉnh đầu thành tia toả tròn, rồi loé trắng. Cụm 2: mờ tại chỗ từng dòng · huong: cụm 1 về tâm (đỉnh đầu); cụm 2 đứng yên · quang_px: cụm 2: 0 · dai_ms: cụm 1: 67; cụm 2: mỗi dòng khoảng 165 · nhoe: cụm 1 nhoè phóng xạ; cụm 2 không · thu_tu: cụm 2 từ trên xuống: is từ -633, worth từ -533, catching từ -500
- Không gian: sau người, đầu che chữ ch của catching (khoảng 1/5 bề ngang). Dây sáng bay TRƯỚC chữ. Song song khung.

**049-behind-head-stack-zoom** · «If this was / my / property» · video `7706530819501755679` giây 0.1 đến 1.7 · độ tin cao
- Chữ: «If» Poppins 800, cao chữ hoa 100 (0,71 s), #ffffff; «this» Poppins 700 đến 800, cao nét lên 66, #ffffff; «was» Poppins 700 đến 800, cao chữ x 54, #ffffff; «my» Poppins (y đuôi thẳng) 700, cao chữ x 80, #ffffff; «property» Poppins 800, cao chữ x 88, ngang 658 (0,95 s), #ffffff
- Khoá: If to chiếm chiều cao của hai từ nhỏ xếp chồng this/was bên phải. Đo ở 0,95 s: chân this 158, If 200, was 233, my 323, property 425; bước was đến my 90, my đến property 102. Đuôi y của my cắm vào chữ e của property. Khe If với this khoảng 20 px.
- Chất liệu: Trắng đặc, quầng rất nhẹ. property phát tia sáng: chùm tia trắng toả xuống dưới, phủ sương sáng lên cây cối, dài khoảng 200 đến 300 px, chỉ có khi property hiện.
- Vào: don_vi: từ · huong: từ dưới lên · quang_px: If khoảng 61 ô = 163 px · nhoe: dọc, khung đầu khoảng 40 px · mo_tu: 0,15 đến 1 trong khoảng 250 ms · co_tu: 1 · xoay_tu: 0 · dai_ms: 300 · so_khung_30: 9 · giat: nhanh rồi chậm dần. Chân If theo ô: 180, 162, 151, 142, 137, 132, 126, 123, 119 · le_ms: If 0, this +67, was +133, my +200, property +267: đều 67 ms · khac: property và tia sáng chớp tắt đúng 3 khung lẻ +533, +600, +667
- Giữ: +433 đến +700 cả cảnh lẫn chữ phóng to: bề ngang property theo ô 193, 198, 209, 232, 240, 243, 247, tức 1,28 lần trong khoảng 270 ms, có nhoè zoom ở +500 và +533
- Ra: cach: bay lên khỏi khung · huong: lên · quang_px: 100 ô = 267 rồi mất · dai_ms: 330 · nhoe: dọc tăng tới hơn 100 px · thu_tu: cả khối; dòng trên nhạt trước. Chân property theo ô: 163, 158, 153, 150, 143, 134, 125, 113, 93, 63, mất
- Không gian: trên trời, ngay trên đầu; property chạm đỉnh đầu, người ở trước. Song song khung.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/003-black-white-interlock-rise/`, `work/2026-12-24-chu-melissaorta/day/006-behind-head-lowercase-stack/`, `work/2026-12-24-chu-melissaorta/day/049-behind-head-stack-zoom/`

Luật chung: `../QUY-TAC-CHU.md`.
