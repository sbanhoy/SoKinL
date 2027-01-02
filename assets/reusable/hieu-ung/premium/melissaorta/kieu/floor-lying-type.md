# floor-lying-type

Chữ nằm bẹp trên sàn hoặc mặt đất, xoay và co đúng theo máy.

**Họ:** Dán vào kiến trúc · **Điểm:** 4/5 · **Đã dựng nhại:** rồi, đo lại theo gốc 066 ngày 02/01/2027, anh Long duyệt 02/01/2027

## Đo lại 02/01/2027 theo 066 (thắng mọi số của mốc 066 ở dưới)

- **Dùng khi:** có mảng sàn trống và đo được bốn góc sàn theo từng khung (truyền `dan`). Hai dòng, dòng dưới là từ khoá: `khu dân cư|*đáng sống nhất*`. Mốc 031 (neon) và 048 (nhìn từ trên) chưa đo lại.
- **Font:** Khối Sàn (`KhoiSanVN-900`, từ Kumbh Sans 900 làm đậm thêm, G và S dáng Montserrat, dấu Montserrat, đều OFL), viết hoa hết. Không phải Lexend.
- **Bố cục:** mỗi dòng chụm phối cảnh riêng. Dòng trên cỡ 1,45 lần dòng dưới, cao 1,89 lần, chụm thêm 0,2816 mỗi em, khe chữ 0,14 em; dòng dưới theo đúng mặt sàn, khe chữ 0,014.
- **Màu:** dòng trên #F4FBFB, từ khoá #030405, đặc, không bóng.
- **Nhịp:** cả cụm vào một phát (`nhipGoc`, `mot-phat.json`). Hai dòng cùng ló, sáng dần trái sang phải, rõ hẳn sau 20 khung (30 hình/giây); cả dòng thu từ 1,14 về 1 và trượt về phía người xem. Không nhoè.
- **Ra:** loé trắng xoá, tắt hẳn trong 4 khung (30 hình/giây).
- **Chữ Việt:** đã xem hình «mặt sàn» (một dòng), «sảnh lớn / nền đá / bóng loáng» (ba dòng), «sân / rộng», «chỉ từ 2,5 tỷ / ở ngay», «một mặt bằng / hộ gia đình», «khu vườn nhiệt đới / ngay dưới chân nhà». Hai mép nghiêng mạnh: dấu huyền ở mép trái trông như dấu sắc, dấu sắc ở mép phải ngả ngược lại, nên chọn câu có dấu khó nằm gần giữa. Ba dòng thì hai dòng trên nhỏ và nhạt, nên ưu tiên hai dòng.
- **Trong kit:** `TuDong` chưa truyền `dan` và chưa có bước đo mặt sàn, nên máy chưa tự chọn kiểu này. Thiếu `dan` thì chữ đứng thẳng, không nằm sàn.
- **Khác gốc:** lúc loé, gốc cháy chữ từ hai mép vào và ngả nâu, bản này mờ đều, xám.

## Tiếng

**O Tích đếm (UI Tick)** · kêu: chữ cái đầu và cuối nằm xuống · vì sao: từng chữ nằm xuống sàn. Mốc máy: `O@dau:1 O@cuoi:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức đã thử (mốc 066)

Tường 2D sau mặt nạ người, Kumbh Sans: One of 600/88-92px chân y=704, Lehigh's 900/120.6 tracking -.014 màu rgba(8,5,7,.96) chân 789, MOST 900/153.7 tracking -.02 chân 907, trắng bóng 3px 5px 6px .28 (y theo khung 1920). Vào translateY 200 về 0, độ đục 0 lên 1 cùng đường cong, 930ms cubic-bezier(.11,.65,.32,.93), nhoè dọc .27 x vận tốc, trễ 150/351/351ms. Sàn: mỗi dòng một div riêng, rotateX(90deg), transform-origin ở chân chữ. NEIGHBORHOODS 900/120.3px tracking -.005 #060406, perspective 176.6px, tâm nhìn (546, chân chữ - 260). SOUGHT - AFTER 900/110.4 tracking .015-.045 trắng .86, perspective 152px, tâm nhìn cao hơn chân chữ 204px; chân hai dòng cách 113px. Vào theo ký tự i=0..12: trễ 410+13i ms, dài 230+17i ms, p=1-(1-u)^1.6, trượt trên mặt sàn -45*(1-p)^1.3 đơn vị về 0, độ đục p, nhoè 4 về 0. Cả khối sàn bám máy quay lùi: tỉ lệ 1.055 (+500), 1.02 (+1000), 1 (+1300), .948 (+2467), chân y 1114, 1087, 1081, 1023 (cộng 560 ra khung). Ra tường: -250px, 900ms cubic-bezier(.65,.02,.78,.34), bắt đầu One of 1650, MOST 1730, Lehigh's 1745.

Còn lệch: Font thay thế nên nét e, g, s, S khác khi phóng to; ký tự cuối dòng sàn hơi đậm sớm, N đầu lúc +600 hơi nhạt; giờ ra tường và giờ vào One of ước lượng bằng mắt; chưa nhại đoạn loé trắng tẩy chữ sàn (+2533 trở đi), người phát sáng, sắc đỏ trong chữ Lehigh's. Cột đỏ và người lấy nguyên từ khung gốc; nền sau chữ vá từ khung +200 căn theo khung cửa sổ; cột cuối tay giơ bị mất vì clip-path thô.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/066-floor-perspective-arc.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Sàn hình thang (066): chân và đỉnh đều thẳng, hai dòng rộng 987 và 1074 px, cao trên màn hình 71 và 89 px, hở 25-30 px, dòng xa trắng 0.8, dòng gần đen; hiện bằng mặt nạ mềm quét trái sang phải 14 khung. Neon (031): #e010f5, viền trong #9a10f5, quầng 15 px; vào từ phải khoảng 760 px, 8 khung ease-out, xoay -20 về 0; dòng đậm vào từng ký tự với tracking +0.35em khép về -0.05em trong 12 khung; dòng sau trượt theo chiều sâu, tỉ lệ 1.5 về 1 trong 5-7 khung; đặt lớp phản sáng sàn lên trên chữ. Từ trên xuống (048): chữ là con của lớp đất, xoay -85 về 0 trong 22 khung, cách mép mái 10-25 px, số cuối nháy tắt 1 khung ba lần.

## Khi nào dùng

Phòng trống sàn bóng, sân lát gạch, cảnh drone thẳng đứng.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): không bám được máy quay; mặt phẳng quá nhỏ.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Dấu bị bẹp: nét 700 trở lên, khoảng dòng thêm 0.2em, tránh chữ hai tầng dấu ở dòng xa hoặc hai mép.

## Số đo từng mốc

**031-floor-lying-neon** · «Large / kitchen / For / entertaining» · video `7659399011006287134` giây 24.1 đến 26.7 · độ tin cao
- Chữ: «Large» chưa rõ, sans rộng kiểu Helvetica (a hai tầng, g một tầng) 400, cao chữ hoa L 68 ở 25,01 s, 52 ở 25,89 s (đã bẹp theo sàn), #b010f0; «kitchen» cùng họ, đậm 800, cao k 70, cao chữ n cuối 90 ở 25,01 s; 55 và 75 ở 25,89 s, #e010f5 giữa nét, viền #9a10f5; «For» cùng họ, đậm 800, cao chữ hoa F 105 ở 25,01 s, 57 ở 25,89 s, #ffffff; «entertaining» cùng họ, đậm 800, cao chữ x khoảng 40 ở 25,89 s, #b810f5
- Khoá: Ở 25,89 s: Large rộng 485 px, kitchen rộng 580 px, lệch trái 85 px. Đuôi g của Large chạm và chui vào giữa h và e của kitchen. entertaining rộng 525 px, đỉnh sát chân For (0-5 px). Hai cụm cách nhau khoảng 60 px.
- Chất liệu: Tím hồng có viền tím xanh phía trong nét và quầng tím cùng màu nhoè khoảng 15 px. For có quầng trắng nhoè khoảng 25 px. Đốm đèn phản chiếu trên sàn vẫn sáng xuyên qua chữ n, cửa sổ phản chiếu ánh nhạt trên Large: chữ nằm dưới lớp bóng sàn. Không bóng đổ.
- Vào: don_vi: dòng; riêng kitchen theo ký tự · huong: Large và kitchen từ mép phải vào trái; For và entertaining từ đáy, tức từ phía người xem lùi vào sâu · quang_px: L của Large đi khoảng 760 px ngang (+133 tới +400); For đi lên khoảng 175 px còn thấy (+800 tới +967) · nhoe: không thấy nhoè trên chữ · mo_tu: 1 · co_tu: For cao 1.5 lần lúc +833 so với +1167; Large khoảng 1.3 lần · xoay_tu: Large nghiêng khoảng -20 độ ở +167, về tư thế nằm ở +300; entertaining -20 độ về -8 độ · dai_ms: Large khoảng 270, kitchen khoảng 400, For khoảng 170, entertaining khoảng 230 · so_khung_30: 8 / 12 / 5 / 7 · giat: Nhanh rồi chậm dần.…
- Giữ: Dán sàn, máy lùi: bề rộng kitchen 693, 632, 580 px ở 25,01, 25,45, 25,89 s, co khoảng 20%/giây.
- Ra: cach: mờ dần cả khối tại chỗ · huong: theo máy · quang_px: · dai_ms: 230 · nhoe: nhẹ ở 2 khung cuối · thu_tu: đồng thời
- Không gian: Nằm trên sàn. kitchen dốc xuống phải 9 độ, entertaining dốc lên phải 3 độ: hai cụm không cùng một phương trên sàn. Ký tự gần máy to hơn. Không có người.

**066-floor-perspective-arc** · «SOUGHT AFTER / NEIGHBORHOODS (kèm One of / Lehigh's / MOST sau đầu)» · video `7708779047785975071` giây 42.5 đến 45.7 · độ tin cao
- Chữ: «One of» giống Poppins (e ngang, f móc ngắn), chưa chắc 500, cao chữ hoa 62, #ffffff; «Lehigh's» Poppins (g một tầng, dấu phẩy trên thẳng) 800, cao chữ hoa 75, #0d0709; «MOST» Poppins 800-900, cao chữ hoa 112, #ffffff; «SOUGHT - AFTER» sans hình học đậm, chưa rõ vì bị bẹp 700, cao trên màn hình 71, #ffffff; «NEIGHBORHOODS» như trên 800, cao trên màn hình 89, #050305
- Khoá: Tường: chân One of đè đỉnh Lehigh's khoảng 5-8 px, chân Lehigh's sát đỉnh MOST (0-5 px), Lehigh's và MOST cùng bề rộng khoảng 440 px. Sàn: hai dòng hở 25-30 px, canh giữa, phủ gần hết khung.
- Chất liệu: Chữ trắng trên tường có bóng mềm (khoảng 3,6, nhoè 12, đậm 0.25). Chữ sàn không bóng. Dòng trắng trên sàn trắng cố ý tương phản thấp.
- Vào: don_vi: tường theo dòng; sàn theo ký tự trái sang phải · huong: tường từ dưới lên; sàn tại chỗ · quang_px: One of khoảng 129, Lehigh's khoảng 168 · nhoe: tường nhoè dọc khoảng 30 px ở khung đầu, hết sau khoảng 8 khung · mo_tu: 0.1 lên 1 trong khoảng 10 khung · co_tu: 1 · xoay_tu: 0 · dai_ms: tường khoảng 570-600; sàn 470 cả dòng · so_khung_30: 17-18 / 14 · giat: Tâm Lehigh's ở toạ độ ô: 94, 85, 80, 75, 70, 67 (+367 tới +567), 61, 57, 54, 51 ở +967: nhanh rồi chậm rất dài. · le_ms: One of +233, Lehigh's +333, MOST +400, hai dòng sàn cùng +433; ký tự sàn cách khoảng 36 · khac: Sàn: mép độ đục mềm rộng 4-5 ký tự…
- Giữ: Dán cảnh; máy lùi rất nhẹ: NEIGHBORHOODS từ rộng 1074 px còn 1020 px trong 1,1 s (khoảng 5%/giây). Chữ tường gần đứng yên.
- Ra: cach: tường trượt lên mờ dần; sàn bị loé trắng tẩy · huong: lên · quang_px: Lehigh's khoảng 75 tới -700 · dai_ms: tường khoảng 400, sàn khoảng 170 · nhoe: dọc tăng dần · thu_tu: trên trước dưới sau, One of mất trước
- Không gian: Tường sau người: đầu che phần g-h của Lehigh's và phần lớn O của MOST. Sàn: giày che chữ T và dấu gạch của SOUGHT - AFTER, dòng đen nằm trước chân. Chữ sàn là hình thang: chân và đỉnh đều là đường thẳng ngang, chỉ các ký tự ngả ra hai bên (mép trái khoảng 60 độ so với trục đứng, giữa 0).

**048-ground-tracked-roof-hug** · «1700+ sq.ft / NEAR STATE ROAD 82» · video `7687965359449640222` giây 31.7 đến 34 · độ tin cao
- Chữ: «1700+» chưa rõ, giống Raleway (chữ số kiểu cổ: 7 tụt dưới chân… 800, cao số 1 và 0 khoảng 70, #ffffff; «sq.ft» chưa rõ, sans nét nhẹ 300-400, cao f khoảng 72, #ffffff; «NEAR» chưa rõ, sans hẹp đậm 700, cao chữ hoa khoảng 85, #f0f0f0, đáy ngả xám nhẹ; «STATE / ROAD» chưa rõ, sans nhân văn 500, cao chữ hoa khoảng 30, #ffffff; «82» như 1700, giống Raleway (số 2 thấp hơn số 8) 800, cao số 8 khoảng 80, #ffffff
- Khoá: Hai dòng ôm hai cạnh dài của mái, cách mép mái 10-25 px. Dòng trên rộng khoảng 485 px, dòng dưới khoảng 520 px, lệch phải khoảng 110 px. STATE và ROAD chồng 2 tầng giữa NEAR và 82, cao hai tầng bằng 82.
- Chất liệu: Trắng đặc, không bóng rõ. Mái nhà tự loé sáng hai lần (chỉ trong mặt nạ mái), chữ không đổi.
- Vào: don_vi: cả khối · huong: xoay cùng mặt đất · quang_px: · nhoe: xoay tròn theo máy, vệt khoảng 15-20 px ở +267 · mo_tu: 0.35 ở +267, 0.8 ở +300, 1 ở +333 · co_tu: 1 · xoay_tu: khoảng -85 độ ở +267 · dai_ms: mờ 100, xoay 730 · so_khung_30: 3 mờ, 22 xoay · giat: Góc chữ: -85, -78, -70, -58, -47, -42, -38, -35, -32, -29, -26 (từ +267 tới +600), -15 ở +733, -7 ở +867, 0 ở +1000: nhanh rồi chậm dần dài. · le_ms: 0 · khac: Riêng 82 nháy tắt đúng 1 khung ở +433, +500, +567.
- Giữ: Dính đất, máy xoay về 0 độ ở 32,7 s rồi quay ngược: -10 độ ở 32,90, -40 ở 33,28, -85 ở 33,43.
- Ra: cach: mờ 2 khung khi máy xoay tăng tốc · huong: theo máy · quang_px: · dai_ms: 67 · nhoe: ít · thu_tu: cả khối; 82 lại nháy tắt 1 khung ở -767, -700, -633 (đối xứng lúc vào)
- Không gian: Nằm phẳng trên cỏ nhìn từ trên xuống, không phối cảnh, không bị mái che.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/031-floor-lying-neon/`, `work/2026-12-24-chu-melissaorta/day/066-floor-perspective-arc/`, `work/2026-12-24-chu-melissaorta/day/048-ground-tracked-roof-hug/`

Luật chung: `../QUY-TAC-CHU.md`.
