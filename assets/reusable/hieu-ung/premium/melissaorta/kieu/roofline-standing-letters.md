# roofline-standing-letters

Sans hẹp HOA dán hoặc đứng trên mặt kiến trúc (mái, gờ mái, hai mặt tường), co giãn y hệt cảnh.

**Họ:** Dán vào kiến trúc · **Điểm:** 5/5 · **Đã dựng nhại:** mốc 101 khớp 86/100

## Tiếng

**B Gió sáng êm (Soft Whoosh)** · kêu: chữ cuối đứng lên · vì sao: chữ đứng trên mái. Mốc máy: `B@cuoi-3:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức đã thử (mốc 101)

Toạ độ trong khung cắt 720x800 (gốc y=200) tại +800 ms, cỡ font gốc 200 px, gốc toạ độ ở chân chữ đầu. 1,800: Inter Tight 700 matrix(1.017,-.103,.073,1.203,90,523.3). SQFT: Inter Tight 700 matrix(.821,-.110,.040,.925,216.5,653.3). UNDER: Oswald 400 matrix(.537,-.044,.024,.602,349.9,333.4), lớp trên cùng. Trắng #fff, drop-shadow 3px 5px 4px đen 0,32 (UNDER 0,40). Khối số: opacity=(t-248)/300. UNDER mỗi ký tự scaleX=cos(g+p)/cos(p), g=133*(1-cos(2pi(t-119)/610))/2 độ, p=[-14,-10,-6,-3,0] độ; mặt trước trắng, opacity (t-100)/270; mặt sau #b4b7b6, opacity nhân 0,1+0,6*min(1,|cos|/0,68). Bám cảnh (tỉ lệ so với +800): 0,915 ở +333; 0,936 ở +433; 0,953 ở +533; 0,963 ở +600; 1 ở +800; 1,044 ở +1000; 1,10 ở +1200; 1,18 ở +1333; 1,24 ở +1367. Ra: 11 lát tỉ lệ rộng 6,2% quanh (640,710). Mái nhà: cắt đa giác từ khung gốc đè lên trên.

Còn lệch: Hình chữ khớp trong vài px lúc đứng. +233: UNDER của bản nhại rộng và nét hơn gốc (gốc còn nhoè theo máy). +567: chữ U, N rộng hơn và R hẹp chưa đúng hẳn vì phối cảnh từng ký tự chỉ xấp xỉ bằng scaleX. +1367: nhoè hướng tâm gần đúng, UNDER nhoè nhiều hơn gốc. Không có khung nền sạch: nền tách từ khung +300 (gỡ lớp chữ mờ 0,19) nên hơi nhoè và còn bóng mờ của số quanh chữ; mái và mép khung lấy từ khung gốc cùng thời điểm. Số độ đục vì vậy sai số khoảng 0,05-0,1.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/101-stat-block-behind-roof.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Mỗi mặt phẳng một lớp matrix3d track 4 điểm; chân chữ song song mép vật (6-18 độ), cách mép 3-10 px hoặc bị mái che 25-30% chân. Font hẹp 600-700 cao chữ hoa 90-175 px, #FFFFFF trên trời/cây có bóng mềm nhoè 8-12 px đậm 0,25-0,35, hoặc #050505 không bóng trên ngói/tường sáng. Vào: có sẵn từ khung cắt (099), bật 1-2 khung kèm blur ngang 25 px (109), hoặc mờ 6 khung khi máy phanh (100). Từ phụ lật rotateY từng ký tự 14 khung (101). Giữ: theo cảnh 7-42%/giây. Ra: lật rotateY từng ký tự 4 khung (109), tắt 1 khung (100), hoặc bị cú lao nhoè nuốt 7-8 khung. Tuỳ chọn: vệt sáng rộng 290 px quét mặt mái SAU chữ trong 13 khung tuyến tính.

## Khi nào dùng

Nêu đặc điểm nhà: mái mới, diện tích, nội thất.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): không bám được máy quay; mặt phẳng quá nhỏ.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Barlow Condensed, Saira Condensed, Oswald 600-700; chừa 25-30% cao chữ phía trên, dấu nặng nâng dòng 15-25 px khỏi mép vật.

## Số đo từng mốc

**109-text-standing-on-roofline** · «BETTER / IN PERSON» · video `7581490307640937759` giây 24 đến 25.6 · độ tin cao
- Chữ: «BETTER» chưa rõ, giống DIN Condensed / Oswald (sans hẹp, R chân… 600, cao chữ hoa 103 px ở B, 85 px ở R; dài 337 px (24,61 s), #FFFFFF; «IN PERSON» cùng font 600, cao chữ hoa 146 px ở I, 107 px ở N cuối; dài 492 px, #FFFFFF
- Khoá: Hai từ trên hai đoạn mái so le: khe ngang giữa R và I là 183 px, chân IN PERSON cao hơn chân BETTER khoảng 65-95 px ở chỗ gần nhau. Chân IN PERSON chạm mép mái và lấn xuống diềm 0-12 px; BETTER đứng trên mặt ngói cách diềm 5-10 px.
- Chất liệu: Trắng đặc, bóng xám mềm sát chữ khoảng dx 0-3, dy 3, nhoè 10-12 px, đậm khoảng 0,25 (rõ trên nền trời). Vệt loé nắng của máy quay đè nhẹ lên vùng chân chữ. Không dày 3D.
- Vào: don_vi: cả hai từ cùng lúc · huong: bật tại chỗ trên cảnh đang phanh · quang_px: 0 riêng; theo cảnh khoảng 3 px ô mỗi khung · nhoe: nhoè/bóng ma ngang ở nửa phải: ERSON nhoè khoảng 20-30 px ở +400, +433 và +467 thấy hai ảnh lệch khoảng 15 px, rõ ở +500 · mo_tu: 0 ở +367; ở +400 BETTER khoảng 0,5-0,7 (đậm dần từ trái sang phải), IN PERSON đã 1 bên trái và mờ bên phải; 1 ở +433 · co_tu: 1 · xoay_tu: 0 · dai_ms: 33-67 (mờ), 100 (hết nhoè) · so_khung_30: 1-2 (mờ), 3-4 (hết nhoè) · giat: gần như bật · le_ms: 0
- Giữ: Dính mép mái khi máy lùi: BETTER 337 -> 287 px (-15%), IN PERSON 492 -> 393 px (-20%) trong 480 ms, tức khoảng -31 đến -42%/giây, chậm dần. Mép trái BETTER đi vào phải 70 px, mép phải IN PERSON đi vào trái 89 px.
- Ra: cach: mỗi ký tự lật rotateY quanh trục dọc của chính nó rồi tan · huong: tại chỗ · quang_px: 0 · dai_ms: khoảng 130 (từ -367 tới -233) · nhoe: 0 · thu_tu: IN PERSON đi trước BETTER khoảng 1 khung: ở -333 PERSON còn hẹp khoảng 0,5 bề ngang, ở -300 đã ngược gương và mờ 0,3, ở -267 còn vệt 0,1; BETTER ở…
- Không gian: Hai mặt phẳng theo hai mép mái: BETTER chân dốc xuống phải 6 độ, đỉnh 9 độ; IN PERSON chân dốc 11 độ, đỉnh 16 độ. Nét dọc ngả phải khoảng 6 độ ở đầu trái, gần 0 ở cuối phải. Chữ nằm trước trời, mây và mặt trời.

**101-stat-block-behind-roof** · «UNDER / 1,800 / SQFT» · video `7617841189844290846` giây 24.7 đến 26.5 · độ tin cao
- Chữ: «UNDER» chưa rõ, giống DIN Condensed / Barlow Condensed (sans hẹp,… 600, cao chữ hoa 96 px, dài 258 px (25,37 s), #FFFFFF; «1,800» chưa rõ, giống Helvetica / Inter đậm (1 có cờ xiên, không… 700, cao số 165-175 px, dài 526 px, #FFFFFF; «SQFT» cùng font với 1,800 700, cao chữ hoa 135 px, dài 405 px, #FFFFFF
- Khoá: Căn phải: ba dòng cùng kết thúc quanh x=618-635 (hộp cắt). Chân UNDER chồng lên đỉnh hai số 0 khoảng 15-20 px và nằm TRƯỚC. Đỉnh SQFT chạm chân số 0 (hở 0-5 px). Dấu phẩy thò xuống 35 px chui vào vai trái chữ S. Bước dòng khoảng 1,0 lần cao chữ, không có khoảng thở.
- Chất liệu: Trắng đặc. Bóng đen mềm khoảng dx 4, dy 6, nhoè 8-10 px, đậm khoảng 0,35, thấy rõ dưới UNDER đổ lên số 0. Không viền, không dày 3D.
- Vào: don_vi: UNDER: ký tự; 1,800 SQFT: cả khối · huong: đứng tại chỗ; UNDER mỗi ký tự lật quanh trục dọc của nó · quang_px: 0 (chỉ theo cảnh) · nhoe: 0 trên chữ, cảnh nhoè chéo rồi rõ ở +400 · mo_tu: UNDER hiện mờ từ +200, giữ khoảng 0,3-0,6 trong lúc quay, 1 ở +600. Khối 1,800 SQFT: 0 ở +233, 0,1 +267, 0,2 +300, 0,35 +367, 0,55 +400, giữ khoảng… · co_tu: 1 · xoay_tu: rotateY từng ký tự: gần chính diện hẹp ở +233, cạnh đứng ở khoảng +350, NGƯỢC GƯƠNG ở +400 đến +533 (đọc thành ЯƎDИU), cạnh đứng lần hai khoảng +575,… · dai_ms: UNDER 467 (từ +200 tới +667); khối 300 · so_khung_30: UNDER 14; khối 9 · giat: quay chậm dần…
- Giữ: Bám cảnh bay: 1,800 rộng 526 px (25,37 s) -> 600 px (25,93 s), +14% trong 0,56 s, khoảng 25%/giây, tâm phóng gần nóc nhà nên mép trái đi 87 px, mép phải gần đứng.
- Ra: cach: máy lao vào cửa nhà, chữ bị kéo nhoè hướng tâm rồi cắt · huong: trái và lên · quang_px: ra khỏi khung · dai_ms: khoảng 270 (từ -500 tới -233) · nhoe: hướng tâm: 10 px ở -467, khoảng 40 px ở -400, hơn 100 px ở -333 · thu_tu: cả khung
- Không gian: Khối phẳng đứng SAU mái nhà: mái che chân F T khoảng 25-30% (35-40 px) và phần dưới Q; S không bị che. Dòng dốc lên phải khoảng 5-7 độ, nét dọc nghiêng trái khoảng 3 độ. Người/nhà phía sau bị chữ che.

**100-wall-corner-perspective** · «UPDATED / FINISHES» · video `7626744749579439391` giây 16.6 đến 18 · độ tin cao
- Chữ: «UPDATED» chưa rõ, giống Teko / Rajdhani đậm (cùng font với BRAND NEW… 700, cao chữ hoa 90 px ở U trái, 60 px ở D phải; dài 328 px…, #050505; «FINISHES» cùng font 600-700, cao chữ hoa 48 px ở F, 53 px ở S cuối; dài 220 px, #050505
- Khoá: Hai từ tách nhau hai bên góc tường: khe ngang giữa D và F khoảng 183 px; FINISHES cao hơn chân UPDATED khoảng 100-155 px. Chân mỗi từ đặt sát mép tựa lưng ghế, hở 3-8 px, như chữ khối đứng trên ghế. UPDATED đè lên góc dưới tranh khoảng 50 px.
- Chất liệu: Đen đặc, không bóng, không viền; mép hơi sáng do nén.
- Vào: don_vi: hai từ cùng lúc · huong: mờ hiện tại chỗ trên cảnh đang lao vào và phanh lại · quang_px: theo cảnh: mép trái UPDATED ở ô +233: 56, +267: 38, +300: 35, +333: 30, +367: 29, +400: 27, +433: 26 (nhân 2,27; tổng khoảng 68 px sang trái) · nhoe: nhoè theo hướng lao, khoảng 10-15 px ở +267, hết ở +433 · mo_tu: 0,1 ở +233; 0,3 ở +267; 0,45 ở +300; 0,6 ở +333; 0,9 ở +367; 1 ở +400 · co_tu: UPDATED dài 103 px ô ở +233 lên 141 px ô ở +433 (0,73 -> 1) do máy lao, không phải hiệu ứng riêng · xoay_tu: cả khung nghiêng dần theo máy · dai_ms: 200 · so_khung_30: 6 · giat: mờ gần tuyến tính; vị trí nhanh rồi phanh · le_ms:…
- Giữ: Dính mặt tường. Máy tiếp tục đẩy vào: UPDATED 328 -> 348 px, FINISHES 220 -> 240 px trong 400 ms, tức khoảng 15-23%/giây.
- Ra: cach: tắt đột ngột một khung khi cú zoom nhoè bắt đầu · quang_px: 0 · dai_ms: 33 · nhoe: FINISHES nhoè dọc khoảng 15 px ở +1067, rõ lại ở +1100, mất ở +1133 · thu_tu: cùng lúc
- Không gian: Hai mặt phẳng: UPDATED theo tường trái, chân dốc lên phải 17,5 độ, đỉnh dốc 13 độ; FINISHES theo tường phải, chân dốc lên 11,6 độ. Trái to dần về phía máy, phải to nhẹ về phải. Cả khung máy nghiêng khoảng 10 độ.

**099-text-on-roof-plane** · «BRAND NEW ROOF» · video `7626744749579439391` giây 15.5 đến 16.7 · độ tin cao
- Chữ: «BRAND NEW ROOF» chưa rõ, giống Teko / Rajdhani đậm (sans hẹp, thân O và D… 600-700 (nét dọc 32…, cao chữ hoa 137 px ở B trái, 100 px ở F phải; dài 905 px, #050505
- Khoá: Một dòng, chiếm 86% bề ngang khung, nằm gọn trong dải mái: mép trên chữ cách sống mái khoảng 50 px, mép dưới cách diềm mái 8-10 px.
- Chất liệu: Đen đặc, mép nét, không bóng, không viền, không thấy vân ngói xuyên qua chữ. Ánh sáng chỉ quét trên mặt ngói SAU chữ.
- Vào: don_vi: cả khối · huong: có sẵn khi cắt cảnh · quang_px: 0 · nhoe: 0 · mo_tu: 1 · co_tu: 1 · xoay_tu: 0 · dai_ms: 0 · so_khung_30: 0 · giat: không có chuyển động vào; ô +0 còn cảnh trước, ô +33 chữ đủ · le_ms: 0 · khac: vệt sáng trắng quét trái -> phải trên mái: ló ở +233, tâm ở B-R +333, ở N-D +433, ở NEW +500, ở ROOF +567, ra hết +667 (13 khung). Vệt rộng khoảng…
- Giữ: Dính mái: trong 600 ms trái đi +28 px, phải đi -14 px, xuống +28 px; bề dài co khoảng 4,5% (khoảng -7,5%/giây) vì máy lùi.
- Ra: cach: máy lao vào người, nhoè hướng tâm rồi cắt · huong: chữ trượt lên khỏi khung cùng cảnh · quang_px: khoảng 200 px lên ở 4 khung cuối · dai_ms: khoảng 230 (từ -367 tới -133) · nhoe: nhoè dọc và toả tâm, vệt khoảng 60-90 px ở -267 · thu_tu: cả khung cùng lúc
- Không gian: Dán trên mặt mái: chân chữ dốc xuống phải 8,5 độ, đỉnh chữ dốc 10,4 độ, nét dọc gần như giữ thẳng đứng. Người ở trước dưới mái, không che chữ.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/109-text-standing-on-roofline/`, `work/2026-12-24-chu-melissaorta/day/101-stat-block-behind-roof/`, `work/2026-12-24-chu-melissaorta/day/100-wall-corner-perspective/`, `work/2026-12-24-chu-melissaorta/day/099-text-on-roof-plane/`

Luật chung: `../QUY-TAC-CHU.md`.
