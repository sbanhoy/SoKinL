# difference-white-behind-head

Chữ trắng đảo màu nền, sau đầu, đứng yên trong khi máy lia nên ranh sáng tối chạy trong chữ. Vào êm hoặc nháy.

**Họ:** Đảo màu nền · **Điểm:** 5/5 · **Đã dựng nhại:** rồi, bản 020 đo từng khung 01/01/2027, anh Long duyệt 01/01

## Tiếng

**B Gió sáng êm (Soft Whoosh)** · kêu: lúc chữ trắng hiện sau đầu · vì sao: hiện theo máy lia. Mốc máy: `B@hien+1:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Số đo đã dựng (mã: `nhom/dao-mau.tsx`, hàm `nhayDen`)

- Câu mẫu đã duyệt: «Kiểu|*như thật*». Dòng đầu chữ đứng, dòng khoá nghiêng, hai dòng canh giữa, chân cách chân 249 px. Chữ dài hoặc nhiều dấu thì cả khối tự thu nhỏ.
- Font Khối Đảo (`KhoiDaoVN-600`, `KhoiDaoVN-Italic-620`): thân Inter Tight, từng chữ cái đo theo gốc 020. Cỡ 322,9 và 307,3, giãn -0,045em.
- Màu: đảo thuần `#F8F9F8`, bóng rơi thẳng 5,4 px, nhoè 2,4, đậm 26%.
- Nhịp: cả câu vào một phát (`mot-phat.json`). Mỗi dòng nháy bật tắt hai lần rồi đứng, dòng dưới sau dòng trên 10 khung (30 hình/giây). Ra: 6 khung cuối hai dòng nháy tắt so le, đứng hai khung rồi mất hẳn.
- Nới trong font cho chữ Việt: «đ» trước chữ có mũ (đây, đến), «Ơ Ư» hoa trước chữ hoa (ĐỜI, ĐƯỜNG). Câu mẫu không đổi.
- Câu có dòng `_viết tay_` (120 «Easy / For you») vẫn dựng theo đường cũ, chưa đo lại.

## Công thức cũ (đọc mắt, chỉ để tham khảo)

Chữ #FFFFFF, difference, dưới lớp người. Sans đậm 700-800, cao chữ hoa 92-279 px, rộng 480-1000 px, giãn 0 đến -0,05em. Chữ đứng yên trên khung, để nền trôi. Vào: nháy [1,0,1,0,1]; hoặc translateY 130-160 về 0 trong 4-13 khung (còn 0,45-0,76 mỗi khung) kèm nhoè dọc 25-30 px và mờ 0,15-0,3 lên 1; hoặc rotateY về phẳng trong 8 khung. Ra: nháy tắt, mờ 3 khung, translateY -220 ease-in 11 khung, hoặc theo cắt cảnh/quất máy. Có thể vắt một dòng viết tay thường (trắng, hoặc vàng #FAFF2A có quầng 40-60 px) đè 17-60 px lên mép từ to.

## Khi nào dùng

Cảnh có ranh giới sáng tối rõ (cửa kính và tường, lò đen và tủ trắng) và máy lia chậm. Hợp nhất cho video nhà cửa.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền sáng 45-55% hoặc nhiều mảng màu vụn; công cụ dựng không trộn lớp được.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Dòng viết tay đè lên đỉnh từ to sẽ che dấu mũ/hỏi: từ to nên ít dấu trên, hoặc cho dòng viết tay xuống chân. Montserrat, Inter Tight có đủ dấu.

## Số đo từng mốc

**020-background-adaptive-color** · «Like / Actually» · video `7667188735661919518` giây 16.6 đến 18.2 · độ tin cao
- Chữ: «Like» grotesk kiểu Helvetica, chưa rõ, giống Helvetica Now/Inter… 600-700, cao chữ hoa 234 px, cao chữ x 179 px, rộng 477 px, đảo nền: #B49B97 trên kính xanh mòng két, #303133 trên…; «Actually» cùng họ, nghiêng ~12 độ, a hai tầng 700, cao chữ hoa 223 px, rộng 996 px, đảo nền như trên
- Khoá: Chân Like tới đỉnh A của Actually hở 25 px (y 283 sang 306 trong ảnh, nhân 1,11). Hai chân dòng cách 249 px = 1,06 lần cao chữ hoa. Like canh giữa Actually, lệch trái so với tâm khung ~50 px. Không dòng nào đè dòng nào.
- Chất liệu: Hoà trộn DIFFERENCE với chữ trắng, đã kiểm bằng số: cộng màu điểm ảnh khi chữ tắt và khi chữ bật ở hai khung kề nhau ra 248-252 ở mọi vùng nền (nền 39,58,56 thành 203,183,181; nền 203,204,199 thành 49,49,51). Vân nền thấy qua chữ: thanh ngang đen hoá trắng trong chữ y, tạo ô bàn cờ. Có bóng đổ rất nhẹ (~2,4, nhoè ~6, đậm ~20%) dưới chân chữ.
- Vào: don_vi: từ · huong: không di chuyển · quang_px: 0 · mo_tu: 0 hoặc 1, không có mức giữa · co_tu: 1 · xoay_tu: 0 · dai_ms: 133 mỗi từ · so_khung_30: 4-5 · giat: nháy bật tắt từng khung. Like: bật +200, tắt +233, bật +267, tắt +300, bật giữ từ +333. Actually: bật +533, +567, tắt +600, bật +633, tắt +667, bật… · le_ms: 333 giữa hai từ, theo lời nói · khac: nháy như đèn, 2 lần tắt rồi ở lại
- Giữ: Đứng yên tuyệt đối theo khung hình; nền trôi trái-phải nhẹ dưới chữ nên ranh giới màu tự chạy.
- Ra: cach: nháy tắt ngược lại, hai từ lệch pha · quang_px: 0 · dai_ms: 200 · thu_tu: Like tắt -467, bật -433, tắt -400, bật -367, -333, -300, mất ở -267. Actually bật -467, tắt -433, bật -400, tắt -367, bật -333, -300, mất ở -267
- Không gian: Sau người: đầu che c-t-u giữa Actually (~30% từ) và chân k. Tay chỉ đi trước chữ A. Mặt phẳng thẳng góc máy.

**034-background-adaptive-color** · «While being / Uncomfortable» · video `7693539684869344542` giây 13.6 đến 15 · độ tin cao
- Chữ: «While being» viết tay nét bút, W có vòng lớn bên trái, chưa rõ, giống… 400, cao chữ x ~45 px, thân h ~90 px, W cao 133 px, rộng 580 px, #F9FDFE; «Uncomfortable» sans hình học, a một tầng, giống Poppins Bold 700, cao chữ hoa ~92 px, cao chữ x ~70 px, rộng 862 px, đảo nền: #E1E2DD trên tối, #131110 trên tường trắng, xám…
- Khoá: Dòng viết tay nằm TRÊN và đè lên dòng dưới: chân viết tay y~212, đỉnh U y~195, chồng ~17 px; đuôi g thòng tới y~255, đè 60 px vào chữ f-o. Lệch trái: W bắt đầu trước U 38 px, kết thúc ở 62% bề ngang dòng dưới.
- Chất liệu: Uncomfortable là chữ trắng DIFFERENCE: tổng màu nền+chữ đo được 239-244 lúc còn chưa đặc hẳn, vân nền (tay nắm cửa, mép tường) lộ âm bản trong chữ c. Dòng viết tay trắng thường, bóng đổ ~2,3 nhoè 5 đậm ~35%.
- Vào: don_vi: cả khối · huong: từ dưới lên · quang_px: ít nhất 160 px từ ô đầu còn đọc được (+233) · nhoe: nhoè dọc, ~25 px ở ô đầu, hết ở +433 · mo_tu: 0 · co_tu: 1 · xoay_tu: 0 · dai_ms: 430 · so_khung_30: 13 · giat: hàm mũ, còn lại mỗi khung nhân ~0,76. Khoảng cách tới đích (px gốc) từ +233: 160, 128, 99, 72, 54, 40, 31, 22, 16, 9, 4, 2, 0 · le_ms: 0, hai dòng đi cùng; dòng viết tay có vẻ sớm hơn ~1 khung · khac: mật độ: 0,15 / 0,3 / 0,45 / 0,55 / 0,65 / 0,8 / 0,85 rồi 1 ở +600
- Giữ: Đứng yên khoảng 230 ms rồi trượt lên rất chậm ngay trước khi ra (15 px trong 200 ms).
- Ra: cach: tiếp tục bay lên, mờ dần · huong: lên · quang_px: khoảng 220 px nhìn thấy, tính từ -467 đến -100 · dai_ms: 370 · nhoe: dọc, tăng dần tới ~25 px · thu_tu: cả khối; chậm rồi nhanh dần (px mỗi khung: 4, 5, 7, 9, 7, 25, 20, 25, 27, 52, 38)
- Không gian: Sau đầu người, đỉnh đầu che phần dưới m-f-o khoảng 25 px. Mặt phẳng thẳng góc máy, nằm trước tường.

**067-background-invert-type** · «INSIDE rồi SPEAKS» · video `7708779047785975071` giây 21.5 đến 24 · độ tin cao
- Chữ: «INSIDE» sans hình học rất đậm, giống Montserrat ExtraBold (chưa rõ,… 800, cao chữ hoa ~141 px, rộng ~607 px, đảo nền: #FBFAF5 trên lò, #26191A trên tường, #5A5153 trên…; «SPEAKS» như trên 800, cao chữ hoa 110 px, rộng 580 px, đảo nền, ngả hồng trên kính xanh mòng két
- Khoá: Mỗi lần một từ, một dòng, chữ hoa. Không chồng.
- Chất liệu: Chữ trắng DIFFERENCE: tổng nền+chữ đo ở INSIDE (hai khung cách 100 ms) khoảng 256-290, gần hằng số ở mọi độ sáng nền; dư ra do cảnh đang được đẩy sáng. Ranh giới sắc theo đúng mép lò, không phải mặt nạ. SPEAKS có bóng mềm ~3,4 nhoè 8 đậm 30%.
- Vào: don_vi: cả từ · huong: từ dưới lên · quang_px: INSIDE ít nhất ~120 px, SPEAKS ~150 px (từ ô +1133) · nhoe: dọc ~30 px ở hai ô đầu · mo_tu: 0,3 · co_tu: 1 · xoay_tu: INSIDE nghiêng, phối cảnh lật nhẹ: đầu phải cao hơn ~2 độ ở +333, phẳng ở +500 · dai_ms: 130 tới nơi, 300 để đặc và phẳng · so_khung_30: 4 rồi 9 · giat: rất nhanh rồi chậm dần; INSIDE lên quá ~10 px ở +233 rồi hạ lại theo máy · khac: cảnh nền loé sáng cháy ở +0 và tối dần về thường trong ~600 ms
- Giữ: Chữ đứng yên trên khung, máy trôi nên ranh giới đen trắng chạy qua SPEAKS từ chữ K sang hết từ trong ~700 ms.
- Ra: cach: INSIDE mờ nhanh tại chỗ; SPEAKS đi theo cú quất máy · huong: SPEAKS chéo lên trái · quang_px: SPEAKS ra khỏi hộp trong 3 khung · dai_ms: INSIDE 100 (mật độ 0,5 rồi 0,1 rồi 0); SPEAKS 100 · nhoe: SPEAKS chéo ~80 px · thu_tu: một từ
- Không gian: Sau đầu người, đỉnh đầu che chân chữ giữa ~50 px. Mặt phẳng.

**120-black-gloss-with-script** · «Easy / For you» · video `7650116040768113951` giây 17.5 đến 18.9 · độ tin cao
- Chữ: «Easy» grotesk rất đậm, a hai tầng, giống Helvetica Bold 700-800, cao chữ hoa 180 px, cao chữ x 134 px, rộng 482 px, đảo nền: #211D1E trên tường, tím xám ~#55536E trên lá cây; «For you» viết tay nét đều có vòng F lớn, chưa rõ, gần Lavishly/Great… 500, F cao ~133 px, cao chữ x ~75 px, rộng 644 px, #FCFF47 (lõi ~#FAFF2A)
- Khoá: Dòng viết tay vắt chéo lên chân Easy: đỉnh F y 255 so với chân E y 284, chồng 29 px ở 18,05 s; tăng tới ~59 px ở 18,25 s vì còn đang dâng. Thò ra hai bên: trái 94 px, phải 68 px. Viết tay đè lên trên.
- Chất liệu: Easy là chữ trắng DIFFERENCE chứ không phải đen bóng: tổng nền+chữ 250,253,251 trên tường; ánh tím chính là lá xanh âm bản. For you vàng chanh, viền mép tối mảnh ~1 px, quầng vàng bán kính ~40-60 px, làm chân chữ E ngả ô liu (#575719).
- Vào: don_vi: từ/dòng · huong: Easy không dịch; For you từ dưới lên · quang_px: For you ~132 px · nhoe: không thấy · mo_tu: For you 1 ngay ô đầu; Easy 0/1 · co_tu: 1 · xoay_tu: 0 · dai_ms: Easy nháy 67; For you ~600 · so_khung_30: 3; 18 · giat: Easy: bật +300, tắt +333, giữ từ +367. For you còn cách đích (px gốc) từ +500: 132, 53, 38, 25, 18, 10, 5, 0: một bước nhảy lớn rồi trườn rất chậm · le_ms: 200 giữa hai dòng · khac: trước đó Should, Feel đổi từng từ cứng tại cùng chỗ
- Giữ: For you còn trườn lên ~10 px trong nửa giây sau; Easy đứng. Nền lia nhẹ trái.
- Ra: cach: cắt cứng cùng cắt cảnh · quang_px: 0 · dai_ms: 33 · thu_tu: cùng lúc
- Không gian: Cả hai SAU đầu, đầu che s và khoảng trống giữa For và you. Quầng vàng cũng sau người.

**122-background-invert-behind-person** · «HOME (sau người) + people / regret / missing (trước ngực)» · video `7641214707663129887` giây 30.6 đến 32.4 · độ tin cao
- Chữ: «HOME» grotesk đậm, chưa rõ, giống Helvetica Bold 700, cao chữ hoa 279 px, rộng 1000 px, đảo nền: #E3DFDC trên lò đen, #2F2E2A trên tủ trắng; «people» grotesk, giống Helvetica 700, cao chữ x ~47 px (đo ô nhỏ), rộng ~265 px, #FFFFFF; «regret» serif nghiêng, g hai tầng, chưa rõ, giống Source… 600, cao chữ x ~58 px, rộng 258 px, #FFFFFF; «missing» như regret 600, cao chữ x ~56 px, rộng 320 px, #FFFFFF
- Khoá: HOME gần tràn bề ngang (48 đến 1048 trên 1080). Phụ đề canh giữa x~545, chân cách chân HOME ~97 px, thay nhau tại một chỗ.
- Chất liệu: HOME chữ trắng DIFFERENCE: nền 16,25,24 thành 227,223,220; nền 216,225,224 thành 47,46,42 (tổng ~243-271). Tay nắm vàng hoá vệt xanh dương trong M, E; bảng nút lò thấy âm bản. Phụ đề trắng, bóng nhẹ.
- Vào: don_vi: HOME cả từ; phụ đề từng từ · huong: HOME xoay 3D về phẳng tại chỗ; regret, missing rơi từ TRÊN xuống · quang_px: regret ~320 px · nhoe: phụ đề dọc rất mạnh ~150 px ở ô đầu, tách thành vệt lặp; hết sau 3 ô · mo_tu: HOME ~0,45 ở ô đầu còn thấy · co_tu: HOME ~0,95 lên 1 · xoay_tu: HOME: thân chữ xô nghiêng ~8 độ, phối cảnh, phẳng ở +233 · dai_ms: HOME ~250 phẳng, ~450 đặc; phụ đề 170 · so_khung_30: 8; 5 · giat: phụ đề: cách đích (px gốc) ~320, 94, 47, 21, 9, 0, hàm mũ rất nhanh · le_ms: people +400, regret +600, missing +867, theo lời · khac: từ cũ và từ mới chồng nhau 3 khung: missing rơi xuống đẩy regret…
- Giữ: HOME đứng yên ~700 ms trong khi máy lia; sau đó dính vào cảnh, co 1000 px xuống ~583 px (0,58) trong ~330 ms khi máy lùi, thân xô nghiêng dần.
- Ra: cach: HOME ngả ra sau như tấm biển đổ và mờ; phụ đề rơi xuống · huong: rotateX, đỉnh lùi; phụ đề xuống · quang_px: phụ đề ~100 px thấy được · dai_ms: HOME ~200 (từ -433 tới -233); phụ đề 67 · nhoe: phụ đề dọc · thu_tu: missing trước, HOME sau, cụm Message me lên cùng lúc
- Không gian: HOME sau người, đầu che nửa O và nửa M (~30%). Phụ đề trước ngực. HOME bám tường khi máy lùi (tỉ lệ 0,58), phụ đề giữ cỡ theo khung.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/020-background-adaptive-color/`, `work/2026-12-24-chu-melissaorta/day/034-background-adaptive-color/`, `work/2026-12-24-chu-melissaorta/day/067-background-invert-type/`, `work/2026-12-24-chu-melissaorta/day/120-black-gloss-with-script/`, `work/2026-12-24-chu-melissaorta/day/122-background-invert-behind-person/`

Luật chung: `../QUY-TAC-CHU.md`.
