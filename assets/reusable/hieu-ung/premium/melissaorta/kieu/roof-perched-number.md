# roof-perched-number

Con số lớn đứng sau mái nhà, mái che chân chữ, xuất hiện đúng lúc máy lùi hãm lại.

**Họ:** Dán vào kiến trúc · **Điểm:** 5/5 · **Đã dựng nhại:** mốc 065 khớp 76/100

## Tiếng

**E Đập trầm điện ảnh (Cinematic Impact)** · kêu: số 3D đặt xuống sau mái · vì sao: vật nặng đặt xuống. Mốc máy: `E@cham+4:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức đã thử (mốc 065)

three.js, máy quay f=1400 px (fov dọc 68,9 độ), 1 đơn vị = 100 px ở z=-14. ExtrudeGeometry không vát. Dãy số Barlow Bold cỡ 2,18, sâu 0,38, giãn 0,03em, scaleX 0,84, đặt (-5,10; 4,77; -14,70), rotateY -8,9 độ. WHY Montserrat ExtraBold cỡ 1,06 tại (-3,56; -1,50; -13,9), SPEND cỡ 1,04 tại (-3,73; -2,34; -13,0), rotateY +19 độ, giãn -0,04 đến -0,07em. MIAMI cỡ 1,61 tại (0,60; -2,65; -15,1), in cỡ 1,17 tại (1,56; -1,37; -14), rotateY -28,6 độ, sâu 0,2. Màu theo pháp tuyến: mặt đá xám 0,85 (đất 0,98) vân nhiễu 5 tầng, mặt úp xuống 0,27, mặt bên 0,93, mặt ngửa 1. Lật: góc = 180*(1-smooth((t-(560-32i-180))/360)), smooth(u)=(1-cos(pi u))/2, i từ 0 ở $. Máy lùi: camera z -3,1 (+467), -2,4 (+533), -2,1 (+600), -1,8 (+800), 0 (+1790), +0,7 (+2100). MIAMI: y = 2,2*(1-u^3), u=(t-800-trễ)/130, trễ [20,8,0,20,28] ms, mờ vào 42 ms, nhoè cửa trập 18 ms. in: đục 0,12 tới 0,92 trong 190 ms từ +775, ba kênh màu lệch ngang 13 px về 0. Bụi: 26 chấm mờ bán kính 40-90 px, đục 0,22. Ra: nhoè tỉ lệ 0,62 tới 1 quanh (545,690), 60 lát, đục 0,72; chữ dưới đất 0,5. Mái che: chỉ vẽ dãy số trong đa giác bầu trời.

Còn lệch: Vân đá và phản chiếu mặt bên là tự vẽ, bản gốc có vệt sáng gương và vân mịn hơn; font chỉ gần giống ($, 2, dấu phẩy khác nét); dãy số và MIAMI lệch vị trí tới khoảng 8-12 px ở vài thời điểm, đường chân MIAMI ở +1100 thoải hơn gốc; MIAMI lúc rơi ít nhoè hơn và ở +800 mờ hơn gốc; bụi ít hơn. Nền: trời tô lại, đất vá từ khung +2283 và +767, còn thấy vài mép vá. Chưa thử đoạn +133 tới +433 (WHY, SPEND hiện ra) và chưa đo lại các số của đoạn đó.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/065-3d-block-on-ground-and-roof.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Số rộng 690-990 px, cao 164-270 px, đặt dưới mặt nạ mái; mái che từ 5-15 px (023) tới 15-25% chiều cao (093). Ba da: A) đen #050505, sans hẹp 400-500, đỉnh dốc 10 độ, chân dốc 4 độ. B) khối đá đùn 18 px, mặt #c9c6c6, cạnh #4a4848. C) neon viền ống 28 px #f04fc8, lòng trong 0.25-0.3, quầng 20 px. Vào A/B: từng ký tự rotateY, tổng 9-12 khung, lệch khoảng 1 khung mỗi ký tự (B từ 180 độ, sóng phải sang trái; A sóng trái sang phải). Vào C: đứng yên, lộ ra trong 3 khung cuối của loé cháy 9 khung. Ra: cắt cứng; B tan thành vệt tia trong 3 khung.

## Khi nào dùng

Giá, diện tích, con số chốt trên cảnh ngoài trời thấy rõ đường mái và trời trống.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): không bám được máy quay; mặt phẳng quá nhỏ.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Số không vỡ. Chữ đơn vị như TỶ, TRIỆU có dấu nặng sẽ chìm sau mái: đặt đơn vị ở góc trên phải kiểu sqft.

## Số đo từng mốc

**023-digit-flip-behind-roof** · «$280,000» · video `7664592463520156958` giây 16.9 đến 18.6 · độ tin vừa
- Chữ: «$280,000» chưa rõ, giống Oswald (sans hẹp, 0 hình viên thuốc cạnh… 400-500, cao chữ số: số 2 bên trái 270, số 0 cuối bên phải 194…, #050505
- Khoá: Một dòng. Rộng 950 px (x khoảng 49 tới 999) ở 18,06 s. Chân chữ dốc xuống phải 4 độ, đỉnh chữ dốc xuống phải 10 độ, tức chữ đứng trong phối cảnh của mép mái.
- Chất liệu: Đen đặc, không bóng đổ nhìn thấy, không viền, không thấy mây qua nét chữ. Chân số ló một vệt xám 2-4 px sát mép mái.
- Vào: don_vi: ký tự · huong: xoay quanh trục đứng của từng ký tự, sóng chạy trái sang phải · quang_px: không trượt riêng; dịch theo máy · nhoe: khung đầu (+400) nhoè theo máy hất dọc, vệt cỡ 20-30 px, độ đục khoảng 0.15 · mo_tu: 0.15 ở +400, 0.35 ở +433, 0.6 ở +467, 1 từ +533 · co_tu: 1 · xoay_tu: mỗi ký tự có lúc đúng cạnh (90 độ): số 2 ở +533 tới +600, số 8 ở +633 tới +667, số 0 đầu nhóm sau ở +700, số 0 cuối ở +733 · dai_ms: 400 (từ +400 tới +800) · so_khung_30: 12 · giat: Khung +400 tới +467 thấy gần chính diện rồi hẹp dần; +533 tới +600 gần như khựng; +633 tới +767 sóng mở quét rất nhanh; +800 cả 8 ký tự chính…
- Giữ: Bám mái. Máy lùi: bề rộng cụm 1031 px ở 17,80 còn 950 px ở 18,06 (khoảng 30%/giây), sau đó 18,0 tới 18,4 còn giảm khoảng 17%/giây.
- Ra: cach: không có ra riêng, cắt cảnh khi chữ còn đủ nét · quang_px: · dai_ms: · thu_tu: cả khối
- Không gian: Sau mái, trước trời. Mái che đáy số 8 trở đi khoảng 5-15 px; $ và 2 nằm ngoài khối mái nhô nên lộ đủ chân. Dấu phẩy bị che gần hết, chỉ còn một chấm. Chữ co cùng tỉ lệ với nhà.

**065-3d-block-on-ground-and-roof** · «$2,000,000 / WHY SPEND / in MIAMI» · video `7708779047785975071` giây 0 đến 2.6 · độ tin cao
- Chữ: «$2,000,000» chưa rõ, sans hẹp vừa, số 0 cạnh thẳng góc bo 700, cao chữ số 164 (1,79 s), mặt #c9c6c6 vân đá, cạnh dưới #4a4848; «WHY / SPEND» chưa rõ, sans hình học rất đậm 800-900, cao chữ hoa WHY 76, SPEND 82, #f1f1ee vân đá nhạt, cạnh phải trắng hơn; «in» như trên, mảnh hơn 600, cao cả chấm i khoảng 98, #e4e6e2; «MIAMI» như WHY SPEND 800-900, cao chữ hoa 109 bên trái, 127 bên phải, #e8e8e6 vân đá
- Khoá: WHY nằm trên SPEND, hở khoảng 20 px, lệch trong 45 px. in đứng trên khe I-A của MIAMI, chân in chạm đỉnh MIAMI. Hai khối đất kẹp người ở giữa, mỗi bên hở 50-60 px. Dãy số trên trời rộng 986 px.
- Chất liệu: Khối đùn thật: dãy số thấy cạnh dưới và cạnh phải dày khoảng 18 px, tối hơn mặt; chữ dưới đất thấy cạnh phải khoảng 5-8 px, sáng hơn mặt. Vân đá trắng xám. Không thấy bóng rõ trên gạch; MIAMI có khói bụi trắng dưới chân và sau lưng.
- Vào: don_vi: dãy số: ký tự; SPEND: ký tự; MIAMI và in: cả từ · huong: dãy số xoay quanh trục đứng từ mặt sau; MIAMI rơi từ trên xuống · quang_px: MIAMI rơi khoảng 277 · nhoe: MIAMI nhoè dọc khoảng 100 px ở +933; dãy số nhoè theo máy tới +433 · mo_tu: MIAMI 0.2 ở +800, 0.9 ở +867; in 0 lên 1 trong khoảng 170 ms có tách màu RGB · co_tu: theo máy · xoay_tu: 180 độ (số 2 còn soi gương ở +400 tới +467) · dai_ms: dãy số khoảng 300; MIAMI khoảng 170; SPEND khoảng 170 · so_khung_30: 9 / 5 / 5 · giat: Dãy số: số 0 thứ hai và ba đúng cạnh ở +433 tới +467, số 0 đầu ở +500, số 2 ở +500 tới +533, $ ở +533 tới +567, đủ mặt ở +667.…
- Giữ: Đứng vững theo cảnh; máy lùi rất chậm: dãy số còn co khoảng 4%/giây sau 1,0 s.
- Ra: cach: tan thành vệt · huong: toé ra theo tia từ tâm cụm · quang_px: vệt dài khoảng 150-250 · dai_ms: 100 · nhoe: theo tia · thu_tu: cả ba cụm cùng lúc: -400 còn 0.5 độ đục, -367 thành vệt, -333 gần hết
- Không gian: Dãy số sau mái: mái che chân số 0 thứ sáu và bảy khoảng 15-40 px, $ và 2 lơ lửng. Khối đất đứng trên gạch, ngang tầm chân người, trước bồn cây. MIAMI to dần về phải theo phối cảnh.

**093-neon-number-behind-roof** · «over / 1500 / sqft» · video `7674975722078735646` giây 13 đến 14.6 · độ tin cao
- Chữ: «over» chưa rõ, giống Helvetica Bold 700, cao chữ x 58, rộng 177, #ffffff; «1500» chưa rõ, số tròn béo kiểu bong bóng, viền ống viền ống dày khoảng…, phần thấy của số 0 khoảng 265 (đáy bị mái che), rộng 690, ống #f04fc8, mép trong #e02ab0, quầng hồng cùng màu; «sqft» chưa rõ, giống Helvetica Oblique 500, cao chữ x khoảng 38, rộng 132, #ffffff
- Khoá: over ngồi trên khe 1-5, chân hở quầng số khoảng 10 px, thụt phải 115 px so với mép trái số. sqft ở góc trên phải, cách mép số 20 px, chân ngang khoảng 1/4 chiều cao số tính từ đỉnh.
- Chất liệu: Số là hai đường viền ống (ngoài và lòng trong), giữa rỗng mờ; quầng nhoè khoảng 20 px ra hai phía. over có bóng khoảng (2,4) nhoè 5 đậm 0.35; sqft bóng nhẹ.
- Vào: don_vi: từ · huong: tại chỗ, lộ ra từ loé sáng · quang_px: dưới 15, theo máy hãm · mo_tu: 1500: 0.2 ở +233, 0.6 ở +267, 1 ở +333; sqft thấy từ +200; over 0.15 ở +300, 0.4 ở +367, 1 ở +533 (nền trắng làm khó tách) · co_tu: 1 · xoay_tu: 0 · dai_ms: 1500 khoảng 100, over khoảng 230 · so_khung_30: 3 / 7 · giat: tuyến tính theo loé tan · le_ms: không tách được khỏi loé · khac: Loé cháy màu: +33 vàng trắng, +67 tới +267 lục rực, +300 về màu thật.
- Giữ: Chữ đứng yên trên màn hình (mép trái và phải trùng nhau ở 13,61 và 13,85) trong khi mái dịch khoảng 20 px vì máy còn lùi. Tức không bám, chỉ được mái che.
- Ra: cach: cắt cứng cùng cảnh ở +1000 · quang_px: · dai_ms: · thu_tu: cả khối
- Không gian: 1500 sau mái, trước trời và trước cây; mái che khoảng 15-25% đáy, nhiều nhất ở số 5. over và sqft nằm trên cùng.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/023-digit-flip-behind-roof/`, `work/2026-12-24-chu-melissaorta/day/065-3d-block-on-ground-and-roof/`, `work/2026-12-24-chu-melissaorta/day/093-neon-number-behind-roof/`

Luật chung: `../QUY-TAC-CHU.md`.
