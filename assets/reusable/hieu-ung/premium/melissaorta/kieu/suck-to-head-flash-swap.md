# suck-to-head-flash-swap

Đổi cụm: khối chữ bị hút về đỉnh đầu thành tia toả tròn, loé trắng, cụm mới trồi lên trong lúc sáng đang rút.

**Lưu ý:** Bản đang dùng theo mốc 073, số đo ở mục ngay trước «Công thức đã thử».

**Họ:** Khối chữ sau đầu · **Điểm:** 4/5 · **Đã dựng nhại:** mốc 073 đo lại từng khung, anh Long duyệt 29/12/2026; mốc 006 khớp 84/100

## Tiếng

**A Gió sáng, bật gấp + K Hút ngược (Bright Whoosh + Reverse Cymbal)** · kêu: gió lúc trồi; hút ngược tới khung biến mất · vì sao: hút về đỉnh đầu rồi đổi câu. Mốc máy: `A@mo+2:1 K@ra:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Số đo từng khung (mốc 073, đo lại 29/12/2026, bản anh Long duyệt)

Gốc: «esta es una / de las / propiedades más / hermosas», loé, «en todo / Lehigh», clip gốc 60 hình/giây. Khác với các mục dưới thì lấy số ở đây.

- **Font:** Khối Thỏ (`khoiTho`), từ to cỡ 146, từ nhỏ cạnh từ to 78, cột hai từ ở dòng đầu 132 và 85; giãn -0,027. Cụm sau loé 125,6 / 135,4 / 146,7, giãn -0,008.
- **Màu:** dòng đầu đen trên nền sáng, dòng giữa trắng, dòng cuối đảo màu nền. Chữ đen đậm dần, tới khung 82 (nhịp 60) mới đen hẳn.
- **Vào:** cả khối cùng lúc từ bên trái, từ to đi 317 px, từ nhỏ đi ngắn hơn theo cỡ chữ (`LUOT_X`, `vaoLuot` trong `dong.ts`).
- **Ra:** hút về đỉnh đầu trong 5 khung nhịp 60 (`HUT_073`), cần `dinhDau`.
- **Loé và cụm sau:** `LoeRoi`, `bamSauLoe` trong `LoeTrang.tsx`; cụm sau là kiểu `suck-to-head-flash-swap-sau`, trồi 176 px tới khung 44, tan trong 5 khung.
- **Khe dòng tiếng Việt:** dấu hai tầng, chữ trắng có nét cao và đuôi g, y thì giữ khe; còn lại lấn sâu như gốc.
- **Câu Việt đã duyệt:** «Đây là một / trong số / những căn nhà / đẹp nhất», loé, «ở khắp / Nhà Bè».
- **Lệch còn lại:** lúc chữ yên tối đa 2,5 px. Chưa làm nhoè nhẹ riêng chữ «las»; tia hút chỉnh bằng mắt.
- **Trong kit (30/12):** luôn đi thành cặp với `suck-to-head-flash-swap-sau`; cú loé, cảnh rơi và dội tự chạy giữa hai cụm. Luật cặp ở `chu/dung/cap-loe.mjs`, số ở `cap-loe.json`; không có cụm nói liền sau thì máy không chọn bộ này. Đã bỏ khỏi bảng giãn dòng nền sáng `nen-sang.ts`.
- **Trong video thật:** cả câu vào một phát như gốc, đúng lúc nói từ đầu, chữ hiện trước lời (anh Long 30/12: làm như gốc, không khác gốc); khai ở `chu/dung/mot-phat.json`.
- **Chưa thử** trên clip người cử động khác.

## Công thức đã thử (mốc 006)

Poppins ExtraBold, letter-spacing -0.07em, scaleX khoảng 1,04. Cụm 1 (hộp 740x550, gốc 190,480): Now 134px x234 chân186 xoay1,7; this 134px x194 chân270 xoay1,3; home 170px x133 chân358 xoay1. Cụm 2: is 130px x270 chân182; worth 130px x149 chân269; catching 145px x58 chân364. Lớp: dòng dưới đè dòng trên, tất cả sau người. Vào: y(k)=150*0,73^k px từ dưới lên, k khung 30fps; nhoè dọc stdDev=0,28*vận tốc(px/khung); mờ 0,2/0,5/0,85/1 ở khung 0-3. Khung đầu tính từ t=0,2s: Now -3, this 2, home 7, is 19 đến 22, worth 22, catching 26. catching tắt hẳn ở khung 8,10,12 sau vào. Màu #fdfdfd đục; this = gradient ngang 93deg trắng 0-22%, xám #dddcde đến #d9d8da 23-63%, trắng 64-77%, vạch #a9a8aa 80%, #cfcecf 82-87%, trắng; worth = gradient 176deg trắng, vạch #a5a4a6 ở 36%, trắng, #c0bfc2 ở 52%, trắng từ 66%, phủ xám nhạt #e0dfe3 70% ở phần rth. Đổi cụm: khung +633 bản chính mờ còn 0,72 kèm 6 bản thu nhỏ 0,96 đến 0,45 quanh đỉnh đầu; khung +667 chỉ còn 26 bản chồng tỉ lệ 0,60 xuống 0,10, mỗi bản đục 0,068; +700 loé trắng. Ra cụm 2: đứng yên, mờ từng dòng từ trên xuống, mỗi dòng khoảng 5 khung (ở +2533: is 0, worth 0,33, catching 0,78).

Còn lệch: Font không phải font gốc (r, t, e, độ rộng h khác nhẹ). Vệt phản chiếu worth vẽ bằng gradient nên mềm hơn gốc. Tia toả ở +667 ngắn và mờ hơn. Cột +967: nền gốc còn cháy sáng và mờ, bản nhại không làm. Nền nhại = khung sạch t=0,0s căn lại vị trí theo từng thời điểm, người lấy từ khung gốc bằng clip-path thô nên còn vết ghép quanh vai, mép trái và một mảnh mặt thừa ở +1550. Chớp tắt và cú loé trắng đo ở khung gốc, chưa có cột nhại.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/006-behind-head-lowercase-stack.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Khung 0: khối mờ còn 0,6. Khung 1 đến 3: scale 0,67; 0,43; 0 quanh đỉnh đầu (037: về điểm dưới giữa), nhoè phóng xạ dài bằng cả khối. Khung 4 (073 có thêm 1 khung trống): cháy trắng cả nền, người giữ một phần chi tiết, nền nhoè. Giảm sáng trong 4 đến 7 khung (100 đến 230 ms). Từ đầu của cụm mới trồi ở khung thứ 2 đến 3 sau loé.

## Khi nào dùng

Nối hai cụm trong cùng một cảnh quay mà không cắt.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): chưa có mặt nạ người sát mép; đầu che mất chữ có dấu; phía trên đầu không còn chỗ.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Không vướng dấu. Lưu ý loé trắng toàn khung, hạn chế 1 lần mỗi 2 đến 3 giây.

## Số đo từng mốc

**006-behind-head-lowercase-stack** · «Now / this / home, rồi is / worth / catching» · video `7721737925557374239` giây 0.2 đến 3.2 · độ tin cao
- Chữ: «Now, this» chưa rõ, giống Gilroy/Montserrat Alternates đậm nhất 900, cao chữ hoa N khoảng 97, #ffffff; this bị phủ xám #c9c7ca phía trên; «home» như trên 900, cao nét lên h khoảng 122, #ffffff; «is» như trên 900, cao chữ x 72, #ffffff; «worth» như trên 900, cao chữ x 77, trắng chuyển #cfcdd0, thấy gân mái tôn; «catching» như trên 900, cao chữ x 86, ngang 618, #ffffff
- Khoá: Đo ở 1,75 s: chân is 185, worth 272, catching 368; bước 87 và 96 px, tức khoảng 0,62 lần cỡ chữ catching (cỡ ước 156 px). Nét lên t, h và chấm i của catching chọc vào thân worth khoảng 10 đến 30 px. Mép trái: catching 0, worth +88, is +208. Dòng dưới rộng nhất, tạo hình tam giác đứng trên đầu.
- Chất liệu: Trắng phẳng không bóng thấy rõ. Dòng giữa (this, worth) trong mờ, lộ gân mái và loang xám, giống hoà trộn đảo màu trên nền tối.
- Vào: don_vi: từ · huong: từ dưới lên · quang_px: home thấy được 60 ô = 150 px · nhoe: dọc, khung đầu khoảng 70 đến 100 px · mo_tu: 0,2 đến 1 trong khoảng 130 ms · co_tu: 1 · xoay_tu: 0 · dai_ms: 270 · so_khung_30: 8 · giat: nhanh rồi chậm dần. Chân home theo ô (nhân 2,49): 208, 195, 182, 169, 160, 157, 154, 151, 149, 148 · le_ms: cụm 1: Now sẵn, this +67, home +233; cụm 2: is +767, worth +833, catching +900 (cách 67) · khac: catching biến mất đúng 1 khung ở +1133 (và ô 1,30 s) rồi hiện lại: chớp tắt
- Giữ: is/worth lún nhẹ khoảng 20 px sau khi catching vào rồi về; catching tự nhích lên 27 px từ 1,23 đến 1,75 s, sau đó đứng yên
- Ra: cach: cụm 1: mờ 60% rồi bị hút về đỉnh đầu thành tia toả tròn, rồi loé trắng. Cụm 2: mờ tại chỗ từng dòng · huong: cụm 1 về tâm (đỉnh đầu); cụm 2 đứng yên · quang_px: cụm 2: 0 · dai_ms: cụm 1: 67; cụm 2: mỗi dòng khoảng 165 · nhoe: cụm 1 nhoè phóng xạ; cụm 2 không · thu_tu: cụm 2 từ trên xuống: is từ -633, worth từ -533, catching từ -500
- Không gian: sau người, đầu che chữ ch của catching (khoảng 1/5 bề ngang). Dây sáng bay TRƯỚC chữ. Song song khung.

**073-brick-stack-behind-person** · «esta es / una / de las / propiedades más / hermosas» · video `7716569817007918366` giây 46.5 đến 48.8 · độ tin cao
- Chữ: «esta» chưa rõ, giống Gilroy/Montserrat Alternates đậm nhất (e cắt… 900, cao chữ x 82, ngang 303, #000000; «es» như trên 900, cao chữ x 75, #ffffff; «una» như trên 900, cao chữ x 46, #ffffff; «de las» như trên 900, cao chữ x 77, nét lên 101, #ffffff; «propiedades» như trên 900, cao chữ x 44, ngang 481, #ffffff; «más» như trên 900, cao chữ x 78, #ffffff; «hermosas» như trên 900, cao chữ x 78, nét lên 100, ngang 710, đảo nền: #2b272c trên tường trắng, #4f7ba8 trên gỗ cam,…
- Khoá: Đo ở 48,08 s (trừ gốc ô): chân es 184, una 234, esta 248, de las 331, propiedades 376, más 379, hermosas 464. Bước es đến una 50, esta đến de las 83, de las đến propiedades 45, đến hermosas 88. una nhỏ lấp chỗ trống dưới es và trên las; propiedades nhỏ ghép cạnh más to cùng một chân. d của de chọc lên đáy esta 18 px; dấu sắc của más nằm trong khe bên phải las. Mép trái: esta 195, de 305, propiedades 162, hermosas…
- Chất liệu: Trắng có quầng mềm; las bị nhoè sáng khoảng 6 px cả lúc đứng yên, trong khi de nét. hermosas là chữ trắng hoà trộn difference (gỗ cam thành xanh lam là bằng chứng). Viền trắng mảnh quanh tóc do tách nền.
- Vào: don_vi: cả khối · huong: từ trái sang phải, từ ngoài khung · quang_px: mép phải hermosas từ 236 đến khoảng 312 ô = 212 px thấy được, trước đó ngoài khung · nhoe: ngang, khoảng 150 px ở +200, hết khoảng +630 · mo_tu: 0,2 đến 1 trong khoảng 300 ms · co_tu: co nhẹ theo máy lùi, khoảng 1,05 về 1 · xoay_tu: 0 · dai_ms: 430 · so_khung_30: 13 · giat: nhanh rồi chậm dần: 236, 255, 272, 285, 291, 293, 296, 300, 303, 307, 312, 318 · le_ms: 0 giữa các dòng (dòng dưới sớm hơn khoảng 33)
- Giữ: trôi sang phải rất chậm khoảng 25 px/giây cùng máy lùi
- Ra: cach: hút về đỉnh đầu thành tia toả tròn rồi loé trắng · huong: về tâm là đỉnh đầu · quang_px: cả khối về một điểm · dai_ms: 100 (hai khung tia ở -533 và -500, sạch ở -467) · nhoe: phóng xạ · thu_tu: cả khối
- Không gian: sau người, đầu che chữ m của hermosas. Song song khung.

**037-interlocked-caps-grid** · «WHERE ARE / MY KEYS?» · video `7690573140879101215` giây 3.6 đến 6.7 · độ tin cao
- Chữ: «WHERE» Poppins (chưa chắc, M vách đứng, R chân xiên, dấu hỏi chấm… 900, cao chữ hoa 90, ngang 425, #fbfaf8; «ARE» như trên 900, cao chữ hoa 71, ngang 187, #fbfaf8; «MY» như trên 900, cao chữ hoa 80, ngang 178, #fbfaf8; «KEYS?» như trên 900, cao chữ hoa 98, ngang 410, đổi theo nền: #8f8f97 trên tường, #c9cad2 trên cửa tối
- Khoá: Đo ở 5,74 s: chân WHERE 160, ARE 166, MY 255, KEYS? 272. Hàng một và hai cách nhau 95 đến 106 px. Từ cùng hàng cách nhau chỉ 16 và 20 px, lệch chân 6 và 17 px. Hai góc nhỏ nằm chéo nhau (ARE phải trên, MY trái dưới), hai từ to chéo còn lại.
- Chất liệu: KEYS? là chữ trắng hoà trộn difference: nền tối thành sáng, nền xám thành xám, chỗ đè lên chữ trắng ARE/WHERE thành ĐEN (thấy rõ ở 5,20 s). Có bóng mềm xám dưới KEYS?. Ba từ kia trắng đặc.
- Vào: don_vi: từ · huong: từ dưới lên, từ sau người · quang_px: WHERE 105 ô = 282 px; KEYS? 111 ô = 299 px · nhoe: gần như không, chỉ hơi mềm · mo_tu: 0,2 lên 1 rất chậm, khoảng 800 đến 900 ms · co_tu: 1 · xoay_tu: 0 · dai_ms: khoảng 900 · so_khung_30: 27 · giat: chậm đều rồi hãm, có vọt quá: chân WHERE theo ô 163, 154, 148, 142, 133, 125, 116, 105, 95, 84, 76, 69, 62, 58 (ở +1000), về 67 ở 5,20 s rồi 59 ở… · le_ms: WHERE +133, ARE +200, MY +267, KEYS? +367 · khac: bản chậm hiếm thấy, hợp cảnh chạy chậm
- Giữ: lắc dọc khoảng 20 px tắt dần trong 0,8 s rồi đứng yên
- Ra: cach: cả khối bị hút xuống, co nhỏ và nhoè phóng xạ thành quạt sọc trắng · huong: xuống giữa, về phía cửa · quang_px: khoảng 400 · dai_ms: 100 (3 khung) · nhoe: phóng xạ, sọc dài cả chiều cao khối · thu_tu: cả khối; bề rộng theo ô 280, 195, 125, tức scale 1; 0,67; 0,43
- Không gian: lúc đầu người đứng trước chữ, sau đó người chạy vào nhà, chữ nằm trên cửa. Song song khung, đứng yên theo nhà.

**059-stack-split-around-head** · «this one is / located / with quick access / to … Fort Myers» · video `7698364012689427743` giây 28.4 đến 31.4 · độ tin cao
- Chữ: «this» Poppins 900, cao nét lên 74, ngang 196, #000000; «one» Poppins 900, cao chữ x 42, #ffffff; «is» Poppins 900, cao chữ x 58, #ffffff; «located» Poppins (a một tầng, e cắt ngang) 900, cao nét lên 75, ngang 383, trên trời xanh #d4aaa4, trên mái tối #cfcdcf; «with» Poppins 900, cao nét lên 72, ngang 220, #ffffff; «quick / access» Poppins 900, cao chữ x 36 và 37, #ffffff; «to» Poppins 900, cao t 65, #ffffff; «Fort / Myers» Poppins 900, cao chữ hoa 69 và 57, #eceaec trên cửa tối, #a89fa3 trên cột sáng
- Khoá: Đo ở 30,47 s (trừ gốc ô): chân this 172, one 120, is 188, located 254, with 340, quick 304, access 347, to 419, Fort 429, Myers 494. Từ to bên trái ăn chiều cao của hai từ nhỏ bên phải (this với one/is, with với quick/access). Chân chữ n của one chạm chấm i của is. Dòng cuối bị chẻ đôi: to bên trái đầu, Fort/Myers bên phải, khe 135 px chừa đầu người.
- Chất liệu: located, Fort, Myers dùng đảo màu: trời xanh thành hồng đất, cột sáng thành xám, cửa tối thành trắng. Bóng lệch khoảng (4,5), nhoè 5, đậm 0,35.
- Vào: don_vi: từ · huong: từ dưới lên · quang_px: with 71 ô = 178 px; this hơn 200 px (lẫn chuyển động máy) · nhoe: dọc khoảng 40 px khung đầu · mo_tu: 0,2 đến 1; chữ đen this rất chậm, khoảng 500 ms · co_tu: 1 · xoay_tu: 0 · dai_ms: 470 · so_khung_30: 14 · giat: nhanh rồi chậm dần, đuôi dài. Chân with theo ô: 209, 196, 186, 174, 169, 160, 156, 148, 144, 138 · le_ms: is, one, this +133 đến +167; located +200; with +700; quick +900; access +933; to khoảng +1470; Fort khoảng +1600; Myers khoảng +1700 · khac: located chớp tắt 3 khung lẻ +600, +667, +733; Myers mất ở -1000 (30,30 s)
- Giữ: ghim theo khung, người đi tới, nhà lớn dần sau chữ; khung rung tay nhẹ 3 đến 8 px
- Ra: cach: không có hoạt cảnh ra riêng: máy quét chéo cuốn cả cảnh và chữ · huong: sang trái và xuống · quang_px: cả khung · dai_ms: 133 · nhoe: theo hướng quét, tới hơn 200 px · thu_tu: cả khối
- Không gian: sau người; ba dòng đầu trên mái và tường, dòng cuối bọc hai bên đầu ngang vai. Song song khung.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/006-behind-head-lowercase-stack/`, `work/2026-12-24-chu-melissaorta/day/073-brick-stack-behind-person/`, `work/2026-12-24-chu-melissaorta/day/037-interlocked-caps-grid/`, `work/2026-12-24-chu-melissaorta/day/059-stack-split-around-head/`

Luật chung: `../QUY-TAC-CHU.md`.
