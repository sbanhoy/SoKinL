# wall-corner-stack

Khối chữ rất đậm xếp khít dán lên tường sau người, một dòng mảnh chen giữa, dòng tối thấy vân tường, từng dòng trồi lên từ dưới.

**Lưu ý:** Chữ ĐỨNG trên mặt phẳng xoay 3D, không skew, không italic. Đặt mix-blend-mode ở phần tử NGOÀI CÙNG của mỗi dòng, perspective nằm bên trong; đặt ngược lại thì chữ ra trắng, mất đảo màu.

**Họ:** Dán vào kiến trúc · **Điểm:** 5/5 · **Đã dựng nhại:** mốc 035 khớp 90/100, mốc 066 khớp 84/100

## Tiếng

**A Gió sáng, bật gấp (Bright Whoosh)** · kêu: dòng đầu trồi trên tường · vì sao: gốc trùng sóng 0,78, chưa đủ chắc. Mốc máy: `A@mo+5:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Chuyển động đo lại 29/12 (mốc 035, bám từng khung 60 hình/giây; thắng các số cũ khi khác nhau)

- **Chữ đứng yên trên màn hình**, không trôi theo tường: tường trôi khoảng 4 px lúc giữ, chữ lệch 0. Chỉ rung cùng cảnh lúc loé và phóng nhẹ cùng cảnh lúc chuyển.
- **Vào:** ba đường trong mặt tường (`TUONG_VAO` trong `kieu-mat.ts`): tường trái, tường phải, từ chốt. Đi hết trong khoảng 32 khung hình 60. «do» và «you» vào riêng, lệch 2 khung (30 hình/giây).
- **Dòng mảnh** («about», «coming up in») CÓ trồi, xuất phát cùng lúc với dòng trước nó, đồng thời sáng dần từng chữ cái từ trái sang.
- **Ra:** một dáng chung 34,7 khung, bezier (.64, 0, .8, .244); mỗi dòng một giờ và một quãng: What 208 px, you 286, know 355, about 215, that 322, house 437, coming 271, Lehigh? khoảng 900 (ra sau cùng rồi vượt dòng mảnh). Mọi dòng tắt cùng một lúc; chữ tối rõ lâu hơn chữ trắng.
- **Màu:** `#f5f9fb` trộn difference, trên tường xám 190 ra khoảng (56,55,55).
- **Tiếng Việt:** khe từ hẹp 0,13 em chỉ dùng trước chữ y, v, w; dòng cùng màu không chạm nhau («tin» chạm «có» đọc thành «çó»); dấu của dòng tối không đè lên đuôi p, g dòng trên.
- Người đứng trước tường phải là lớp riêng nằm TRÊN chữ: từ chốt trồi lên từ sau đầu.

## Công thức đã thử (mốc 035)

Hai div cùng perspective:1500px, perspective-origin = tâm khung (540,960), transform-origin tại góc tường (670,300 trong khung). Trái rotateY(-42.9deg) rotateX(.96deg) rotateZ(2.85deg); phải rotateY(8.3deg). Poppins 800 đứng: What 139 (x -428, chân -97), do 131 (-460,-3), you 132 (-286,-3), know 144 (-444,95), about 200/89 (-280,161), that 113 (19,-102), house 115 (15,-6), coming up in 200/57.6 (18,40), Lehigh? 106.6 (13,132); toạ độ so bản lề. know, house, Lehigh? tô #efefef mix-blend-mode:difference; dòng khác trắng, bóng 4px 6px 6px .28. Vào: translateY 217 về 0 trong mặt phẳng, 571ms cubic-bezier(.15,.72,.26,.985), gọi p là tiến độ: độ đục dòng tối = .96p, dòng trắng = 1-(1-p)^2, nhoè dọc .17 x vận tốc. Giờ vào: What 114, do 167, you 243, about 267, know 288, that 364, house 427, coming 440, Lehigh 766 ms. Tường loé brightness 1.2 (+300) về 1 lúc +600. Ra: translateY 0 về -250/-280 (dòng tối -335/-400), 1006ms cubic-bezier(.65,.02,.78,.34), mờ cùng đường cong, bắt đầu What 1414, do 1442, you 1474, that 1495, know 1517, house 1559, about 1571, Lehigh 1654.

Còn lệch: Nền sạch lấy khung +2667 dịch ngang bù máy quay trôi (khoảng 28px), nên vân tường không trùng từng hạt; +300 chữ know và you nhạt hơn gốc (công thức difference trên nền loé); coming up in: gốc hiện dần theo ký tự lúc +533, bản nhại hiện cả dòng, giờ ra và quãng ra của nó ước lượng; vài dòng lúc ra lệch 5-15px. Chưa nhại đoạn loé trắng kín +100 đến +267. Giờ vào của What, do ngoại suy vì bị loé che.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/035-wall-corner-perspective.png`

## Công thức đã thử (mốc 066)

Tường 2D sau mặt nạ người, Kumbh Sans: One of 600/88-92px chân y=704, Lehigh's 900/120.6 tracking -.014 màu rgba(8,5,7,.96) chân 789, MOST 900/153.7 tracking -.02 chân 907, trắng bóng 3px 5px 6px .28 (y theo khung 1920). Vào translateY 200 về 0, độ đục 0 lên 1 cùng đường cong, 930ms cubic-bezier(.11,.65,.32,.93), nhoè dọc .27 x vận tốc, trễ 150/351/351ms. Sàn: mỗi dòng một div riêng, rotateX(90deg), transform-origin ở chân chữ. NEIGHBORHOODS 900/120.3px tracking -.005 #060406, perspective 176.6px, tâm nhìn (546, chân chữ - 260). SOUGHT - AFTER 900/110.4 tracking .015-.045 trắng .86, perspective 152px, tâm nhìn cao hơn chân chữ 204px; chân hai dòng cách 113px. Vào theo ký tự i=0..12: trễ 410+13i ms, dài 230+17i ms, p=1-(1-u)^1.6, trượt trên mặt sàn -45*(1-p)^1.3 đơn vị về 0, độ đục p, nhoè 4 về 0. Cả khối sàn bám máy quay lùi: tỉ lệ 1.055 (+500), 1.02 (+1000), 1 (+1300), .948 (+2467), chân y 1114, 1087, 1081, 1023 (cộng 560 ra khung). Ra tường: -250px, 900ms cubic-bezier(.65,.02,.78,.34), bắt đầu One of 1650, MOST 1730, Lehigh's 1745.

Còn lệch: Font thay thế nên nét e, g, s, S khác khi phóng to; ký tự cuối dòng sàn hơi đậm sớm, N đầu lúc +600 hơi nhạt; giờ ra tường và giờ vào One of ước lượng bằng mắt; chưa nhại đoạn loé trắng tẩy chữ sàn (+2533 trở đi), người phát sáng, sắc đỏ trong chữ Lehigh's. Cột đỏ và người lấy nguyên từ khung gốc; nền sau chữ vá từ khung +200 căn theo khung cửa sổ; cột cuối tay giơ bị mất vì clip-path thô.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/066-floor-perspective-arc.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Poppins 800-900, cỡ khoảng 112 px (chữ hoa 77-80 px); line-height 0.69-0.77; tracking khoảng -0.04em. Dòng mảnh nét 200-300, cỡ 0.5-0.65. Góc tường: xoay 3D thật như bản đã thử (không skew); cột phải +4.5 độ, hai cột hở 40 px. Dòng tối: chữ #f0f0f0 với mix-blend-mode difference, ra khoảng #322d2c trên tường xám sáng. Dòng trắng: bóng 5px 6px 12px đen 0.25. Vào theo dòng: translateY 100-170 px về 0, nhoè dọc 20-30 px về 0, độ đục 0.1 lên 1, 10-17 khung (30 fps), ease-out mũ, không nảy, lệch 1-3 khung; dòng chốt chờ lời. Lớp người đã tách nằm trên chữ. Ra: bay lên khoảng 245 px, nhoè dọc tăng, mờ dần, 12-15 khung ease-in, dòng trên đi trước 1-2 khung. Biến thể 068: dòng 1 trượt từ trái hơn 430 px, dòng 2 từ phải khoảng 97 px, dòng 3 chỉ mờ 4 khung.

## Khi nào dùng

Câu hook hoặc câu hỏi dài 5-10 từ khi người đứng trước tường trống, máy đứng.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): không bám được máy quay; mặt phẳng quá nhỏ.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Nâng line-height lên 0.95-1.0 vì dấu mũ, hỏi, nặng đụng dòng kề. Poppins thiếu dấu Việt: dùng bản Việt hoá (chưa làm), trong lúc chờ dùng Montserrat. Chỗ dấu giao dòng difference sẽ hoá đen.

## Số đo từng mốc

**035-wall-corner-perspective** · «What / do you / know / about / that / house / coming up in / Lehigh?» · video `7693159412562791710` giây 1.3 đến 4 · độ tin cao
- Chữ: «What» Poppins nghiêng (a một tầng, t gạch ngang thẳng, W nhọn) 800, cao chữ hoa W khoảng 80, #ffffff; «do you» Poppins nghiêng 800, cao chữ x khoảng 62, #ffffff; «know» Poppins nghiêng 800, cao k 92, #322d2c; «about» Poppins nghiêng 200-300, cao b khoảng 62, #ffffff; «that» Poppins 800, cao h khoảng 85, #ffffff; «house» Poppins 800, cao h 85 (cỡ chữ khoảng 115), #322d2c; «coming up in» Poppins 200-300, cao chữ x 32 (cỡ chữ khoảng 58), #ffffff; «Lehigh?» Poppins (g một tầng, ? chấm vuông) 800, cao chữ hoa L 77 (cỡ chữ khoảng 110), #322d2c
- Khoá: Khoảng chân dòng mép trái cột phải: that tới house 88 px (0.77 cỡ chữ), house tới coming 57, coming tới Lehigh 92. Chân house cách đỉnh coming khoảng 5 px. Đuôi g của coming chạm chấm i của Lehigh. Đuôi y của do you đâm vào know khoảng 20 px. about canh phải với cột trái, thụt 95 px. Hai cột cách nhau 40 px, kẹp góc tường ở giữa.
- Chất liệu: Trắng có bóng mềm (khoảng 5,6, nhoè 12, đậm 0.25). Chữ tối không bóng, thấy vân tường. Chỗ chấm i và đỉnh k giao với chữ trắng thì thành đen tuyền: đúng như chữ gần trắng trộn difference trên tường xám sáng.
- Vào: don_vi: dòng (từ trong cột trái: do rồi you) · huong: từ dưới lên · quang_px: Lehigh khoảng 100 từ +833 tới lúc yên, khoảng 170 nếu tính ô +800; that khoảng 100 · nhoe: dọc, khoảng 20 px ở khung đầu, hết ở khung thứ 4-5 · mo_tu: 0.15 rồi 0.5, 0.7, 0.85, 1 · co_tu: 1 · xoay_tu: 0 · dai_ms: 330 · so_khung_30: 10 · giat: Nhanh rồi chậm dần: đỉnh L ở toạ độ ô 178, 168, 158, 152, 148, 146 rồi 138 ở +1167; đuôi trượt rất dài, không nảy. · le_ms: What +200, do +233, you +250, know +300, about +367, that +400, house +433, coming +533, Lehigh +800 · khac: Loé trắng +100 tới +167 giấu lúc chữ cũ Hey biến mất, tan dần tới…
- Giữ: Đứng yên khoảng 2 s; khung 2,70 và 3,16 lệch dưới 5 px.
- Ra: cach: trượt lên và mờ dần · huong: lên · quang_px: khoảng 245 (dòng know) · dai_ms: 500 · nhoe: dọc, tăng dần tới khoảng 25 px · thu_tu: trên xuống dưới, lệch 33-67 ms mỗi dòng nên khe giữa house và coming toác ra; tăng tốc dần
- Không gian: Hai mặt tường gặp nhau. Cột trái dốc lên phải 20 độ, cột phải dốc xuống phải 4-5 độ. Sau người: lúc +800 tới +833 Lehigh chui lên từ sau đầu cô gái.

**066-floor-perspective-arc** · «SOUGHT AFTER / NEIGHBORHOODS (kèm One of / Lehigh's / MOST sau đầu)» · video `7708779047785975071` giây 42.5 đến 45.7 · độ tin cao
- Chữ: «One of» giống Poppins (e ngang, f móc ngắn), chưa chắc 500, cao chữ hoa 62, #ffffff; «Lehigh's» Poppins (g một tầng, dấu phẩy trên thẳng) 800, cao chữ hoa 75, #0d0709; «MOST» Poppins 800-900, cao chữ hoa 112, #ffffff; «SOUGHT - AFTER» sans hình học đậm, chưa rõ vì bị bẹp 700, cao trên màn hình 71, #ffffff; «NEIGHBORHOODS» như trên 800, cao trên màn hình 89, #050305
- Khoá: Tường: chân One of đè đỉnh Lehigh's khoảng 5-8 px, chân Lehigh's sát đỉnh MOST (0-5 px), Lehigh's và MOST cùng bề rộng khoảng 440 px. Sàn: hai dòng hở 25-30 px, canh giữa, phủ gần hết khung.
- Chất liệu: Chữ trắng trên tường có bóng mềm (khoảng 3,6, nhoè 12, đậm 0.25). Chữ sàn không bóng. Dòng trắng trên sàn trắng cố ý tương phản thấp.
- Vào: don_vi: tường theo dòng; sàn theo ký tự trái sang phải · huong: tường từ dưới lên; sàn tại chỗ · quang_px: One of khoảng 129, Lehigh's khoảng 168 · nhoe: tường nhoè dọc khoảng 30 px ở khung đầu, hết sau khoảng 8 khung · mo_tu: 0.1 lên 1 trong khoảng 10 khung · co_tu: 1 · xoay_tu: 0 · dai_ms: tường khoảng 570-600; sàn 470 cả dòng · so_khung_30: 17-18 / 14 · giat: Tâm Lehigh's ở toạ độ ô: 94, 85, 80, 75, 70, 67 (+367 tới +567), 61, 57, 54, 51 ở +967: nhanh rồi chậm rất dài. · le_ms: One of +233, Lehigh's +333, MOST +400, hai dòng sàn cùng +433; ký tự sàn cách khoảng 36 · khac: Sàn: mép độ đục mềm rộng 4-5 ký tự…
- Giữ: Dán cảnh; máy lùi rất nhẹ: NEIGHBORHOODS từ rộng 1074 px còn 1020 px trong 1,1 s (khoảng 5%/giây). Chữ tường gần đứng yên.
- Ra: cach: tường trượt lên mờ dần; sàn bị loé trắng tẩy · huong: lên · quang_px: Lehigh's khoảng 75 tới -700 · dai_ms: tường khoảng 400, sàn khoảng 170 · nhoe: dọc tăng dần · thu_tu: trên trước dưới sau, One of mất trước
- Không gian: Tường sau người: đầu che phần g-h của Lehigh's và phần lớn O của MOST. Sàn: giày che chữ T và dấu gạch của SOUGHT - AFTER, dòng đen nằm trước chân. Chữ sàn là hình thang: chân và đỉnh đều là đường thẳng ngang, chỉ các ký tự ngả ra hai bên (mép trái khoảng 60 độ so với trục đứng, giữa 0).

**068-wall-attached-texture** · «This / accent / wall» · video `7711347471389150494` giây 24.3 đến 26.5 · độ tin cao
- Chữ: «This» giống Poppins (t thân thẳng chân phẳng, a một tầng ở dòng… 900, cao chữ hoa 143 (25,09 s), 105 (25,81 s), #d6d2d3; «accent» giống Poppins (a một tầng, c hở chéo, t chân phẳng) 900, cao chữ x 108 (25,09 s), #cfd1d0; «wall» như trên 900, cao chữ l 138, #dedcdc
- Khoá: Chân dòng 238, 378, 518: cách đều 140 px, bằng 0.69 cỡ chữ (cỡ khoảng 204 px). Đỉnh ll của wall chạm đúng chân n của accent (0-2 px). Rộng 410 / 672 / 392 px; This lệch trái 33 px, wall lệch trái 6 px so với tâm accent.
- Chất liệu: Xám rất sáng, sọc dọc của tường hằn qua mặt chữ thành dải sáng tối chu kỳ khoảng 17 px. Không bóng, không viền, không dày.
- Vào: don_vi: dòng · huong: This từ trái vào; accent từ phải vào; wall tại chỗ · quang_px: This hơn 430 (từ ngoài khung), accent khoảng 97 còn thấy, wall 0 · nhoe: This nhoè ngang khoảng 40 px ở +400, 25 ở +467, hết ở +600; accent nhoè ngang khoảng 15 px ở +533 · mo_tu: This 0.3 rồi 0.7, 1 trong 3 khung; accent 0.3 ở +533, 0.6 ở +667, 0.9 ở +833; wall 0.35 ở +533, 0.8 ở +633, 1 ở +667 · co_tu: 1 · xoay_tu: 0 · dai_ms: This 400, accent 330, wall 133 · so_khung_30: 12 / 10 / 4 · giat: Mép phải This ở toạ độ ô: 48, 90, 118, 140, 155, 167, 178, 183, 190, 194, 198, 200, 203: nhanh rồi chậm dần, không vượt đích. accent mép…
- Giữ: Dính tường, co theo máy lùi: accent rộng 672 px ở 25,09, 555 ở 25,45, 484 ở 25,81. Cú lùi chính nằm trong +1033 tới +1300, sau đó gần đứng.
- Ra: cach: méo cong cùng tường rồi cắt · huong: xoáy, các dòng uốn võng xuống · quang_px: không đo · dai_ms: 200 · nhoe: theo cú xoay · thu_tu: cả khối; chữ mất giữa -67 và -33
- Không gian: Phẳng mặt tường chính diện, trên đầu người, sau người (tóc không chạm chữ). Phụ đề từng từ nằm ngang hông, tách riêng.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/035-wall-corner-perspective/`, `work/2026-12-24-chu-melissaorta/day/066-floor-perspective-arc/`, `work/2026-12-24-chu-melissaorta/day/068-wall-attached-texture/`

Luật chung: `../QUY-TAC-CHU.md`.
